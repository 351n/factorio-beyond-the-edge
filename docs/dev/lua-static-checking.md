# Lua static type checking

Space Lab, Warp Drive, and Stargate use Factorio's Lua 5.2 dialect. [Lua Language Server (LuaLS)](https://github.com/LuaLS/lua-language-server) can check Lua source against annotations and Factorio's API before the game starts. Factorio reads the annotations as comments. They add no runtime checks or mod dependencies.

**Current status:** The optional [gate check](#run-the-current-check) covers two Stargate modules. The other files have been inventoried for the [next rollout](#rollout-checklist). There is no repository-wide Lua check yet.

## Setup

Run commands from the repository root. The verified combination is LuaLS **3.19.4**, Factorio Modding Tool Kit (FMTK) **2.1.9**, and Factorio **2.1.25**. Use the API files from the installed game so the definitions match the version under test.

1. Install the [LuaLS CLI](https://github.com/LuaLS/lua-language-server/releases) (`brew install lua-language-server` on macOS) and Node.js with npm.
2. For the Steam installation on macOS, [set `FACTORIO_DATA`](testing-and-probes.md#without-applicationsfactorioapp-steam-only-macos). The default below is the standalone macOS app. On other platforms, replace the `docs=` line with the path to the game's `doc-html` directory.
3. Generate the library once and regenerate it after a game or generator update:

```sh
lua-language-server --version
docs="${FACTORIO_DATA:-/Applications/factorio.app/Contents/data}/../doc-html"
npm exec --yes --package=factoriomod-debug@2.1.9 -- fmtk luals-addon \
  --docs "$docs/runtime-api.json" --protos "$docs/prototype-api.json" tmp/luals
```

Check `factorioVersion` and `bundleVersion` in `tmp/luals/factorio/config.json`. The library is under `tmp/luals/factorio/library/`. Keep the generated files and logs in the ignored `tmp/` tree. Put project-specific declarations outside the generated directory so regeneration cannot overwrite them.

## Run the current check

```sh
lua-language-server --check=stargate \
  --configpath="$PWD/stargate/tests/luals-gate.json" \
  --logpath="$PWD/tmp/luals/log"
```

The [configuration](../../stargate/tests/luals-gate.json) includes [gate.lua](../../stargate/scripts/gate.lua) and [circuits.lua](../../stargate/scripts/circuits.lua). Expect `2/2`, no problems, and exit status `0`. A warning such as `assign-type-mismatch` produces a nonzero exit. For machine-readable results, add `--check_format=json --check_out_path="$PWD/tmp/luals/gate-report.json"`.

**Check a directory.** In a LuaLS 3.19.4 probe, passing a single `.lua` file to `--check` returned success despite a deliberate type error. The directory check detected that error. A report with no diagnostics does not prove the intended files were scanned. Check the file count and test a bad assignment in a disposable copy when changing the configuration.

## Coverage by mod

Inventory on 2026-12-18. The three mods ship **55 handwritten Lua files** across the settings, data, and runtime stages. This includes both copies of `power_bank.lua`. The graphics files are generated. Test helpers live under `tests/mods/` and are excluded from the ZIPs.

| Mod | Settings | Data | Runtime | Generated graphics | Test helpers | Total |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [Space Lab](../../spacelab/) | 0 | 9 | 0 | 12 | 0 | 21 |
| [Warp Drive](../../warp-drive/) | 1 | 5 | 10 | 11 | 10 | 37 |
| [Stargate](../../stargate/) | 1 | 10 | 19 | 40 | 13 | 83 |
| **Total** | **2** | **24** | **29** | **63** | **23** | **141** |

Recount before expanding coverage. Include new files that have not yet been staged:

```sh
git ls-files --cached --others --exclude-standard -- \
  'spacelab/*.lua' 'warp-drive/*.lua' 'stargate/*.lua'
```

`media-posts/` contains separate video director mods. The browser emulators have their own [TypeScript checks](../../tools/html-emulator/README.md).

## Separate the Factorio stages

Use each mod directory as its own workspace. This keeps `require("scripts.gui")` and `require("prototypes.entities")` local to the correct mod. Give each stage its own globals. Library paths below are relative to `tmp/luals/factorio/library/`.

| Stage | Source | Libraries to start with | What to check |
| --- | --- | --- | --- |
| Settings | `settings.lua`, `settings-updates.lua`, `settings-final-fixes.lua` when present | `lua`, `data`, `prototype-api` | `data:extend`, setting types, defaults, and allowed values. |
| Data | `data.lua`, `data-updates.lua`, `data-final-fixes.lua`, `prototypes/` | `lua`, `data`, `prototype-api`, `core/lualib`, `runtime-api/defines.lua` | Prototype fields, recipe ingredients, `data.raw` lookups, and optional dependencies. |
| Runtime | `control.lua`, `scripts/` | `lua`, `runtime`, `runtime-api`, `mod-settings` | Saved state, events, API calls, GUI elements, and remote interfaces. |
| Test helpers | Each directory containing its own `info.json` under `tests/mods/` | Match each helper's stage | Keep its `storage` separate. Resolve declared dependencies and `__bte-…__/` imports explicitly. |
| Generated graphics | `graphics/**/*.lua` | `lua` | Check the returned sprite metadata separately. Fix the [generator](generated-assets.md) and regenerate rather than editing individual sheets. |

`data/mod-settings.lua` describes setting **prototypes**. `mod-settings/` describes the **values** read from `settings` at runtime. Loading the entire runtime API into the data stage can hide accidental uses of `game` or `storage`.

**Settings pitfall:** An isolated copy of either `settings.lua` passed with `lua`, `data`, and `prototype-api`. Using `/data*.lua` in `workspace.ignoreDir` to isolate settings at the mod root also hid the generated `data` global in the probe. Use an isolated settings workspace with absolute library paths, or verify another filter with a deliberate error. Preserve relative paths and `require` resolution when copying modules.

### Reproduce a full runtime scan

For an exploratory run, save the following as `tmp/luals/runtime.json` after setup. The relative library paths start at the mod directory passed to `--check`. `diagnostics.libraryFiles` skips diagnostics inside generated definitions while keeping their types available to the mod.

```json
{
  "runtime.version": "Lua 5.2",
  "workspace.checkThirdParty": false,
  "workspace.library": [
    "../tmp/luals/factorio/library/lua",
    "../tmp/luals/factorio/library/runtime",
    "../tmp/luals/factorio/library/runtime-api",
    "../tmp/luals/factorio/library/mod-settings"
  ],
  "diagnostics.libraryFiles": "Disable",
  "workspace.ignoreDir": ["/data*.lua", "/settings*.lua", "/prototypes", "/graphics", "/tests"]
}
```

```sh
mod=warp-drive  # or stargate
lua-language-server --check="$mod" --configpath="$PWD/tmp/luals/runtime.json" \
  --logpath="$PWD/tmp/luals/log" --check_format=json \
  --check_out_path="$PWD/tmp/luals/$mod-runtime-report.json"
```

For a **data scan** of any of the three mods, use the data row's libraries, keeping the `../tmp/luals/factorio/library/` prefix. Replace the exclusions with `["/control.lua", "/settings*.lua", "/scripts", "/graphics", "/tests"]`. Give the config and report distinct names. These exploratory scans currently return nonzero results.

## Writing useful annotations

LuaLS uses [EmmyLua-style annotations](https://luals.github.io/wiki/annotations/). Define the record where it is owned. Annotate the functions that read and write it. For example, this function uses the existing `StargateRecord` declaration:

```lua
---@param record StargateRecord
---@return integer
local function gate_key(record)
  return record.unit_number
end
```

| Annotation | Purpose |
| --- | --- |
| `---@class StargateRecord` | Name the shape of a saved gate record. |
| `---@field unit_number integer` | Require the internal entity ID. The public gate address is `id`. |
| `---@field partner integer?` | Allow `nil` when no destination is selected. |
| `---@field circuit_signals table<string, SignalID\|false>` | Distinguish a chosen signal from a cleared picker. Rail signal entities belong in `rail_signals`. |
| `---@param record StargateRecord` | Apply the record type inside the function. |
| `---@return StargateRecord?` | Tell callers that the lookup can fail. |
| `---@type StargateLink` | Check a newly constructed table against the expected fields. |
| `---@alias WarpMode 'warp'\|'detector'` | Describe a fixed set of values for a mode. |

In the gate probe, `record.unit_number = "bad-number"` passed inside an untyped `geometry(record)` function. After adding `---@param record StargateRecord`, LuaLS rejected the string. A class declaration alone does not type every variable named `record`.

- Use `integer` for counts, tick numbers, and integer IDs. Use `number` for fractional positions, energy, and speed. Document units and distinguish absolute ticks from durations.
- Model missing fields in old saves separately from the normalized record. Check for `nil` before dereferencing optional objects. A non-nil `LuaEntity` can still have `valid == false`.
- Keep narrow types local. For example, `LuaEntity.unit_number` is optional in the API. `StargateEntity` makes it required only for a finished gate. Do not change the generated declaration for every entity.
- Use the type names the CLI resolves. With the versions above, `RecipePrototype` worked and `data.RecipePrototype` produced `undefined-doc-name`. Intentional string assignments to `RecipePrototype.enabled`, `ModBoolSettingPrototype.default_value`, and `LuaEntity.health` all produced `assign-type-mismatch`.
- For optional mods, describe only the methods actually called. Use small declaration files for `LuaRemote.InterfaceMap` and keep the runtime availability checks. Put declarations used only by the checker under `tests/` so `make.sh` excludes them.

## Rollout checklist

The following steps are for the next implementation session. The two-file configuration is a starting point, not a template to apply unchanged to every mod.

1. **Collect a baseline by mod and stage.** Record the tool versions, file count, diagnostic codes, and source locations. Keep reports under `tmp/luals/`. Keep project code in the workspace, not in the generated library.
2. **Space Lab:** Start with [prototype helpers](../../spacelab/prototypes/helpers.lua). Type recipe builders, item and fluid ingredients, and optional lookups. Include [final fixes](../../spacelab/data-final-fixes.lua) and `prototypes/overrides.lua`. Space Lab has no `control.lua`. Check base-game helpers such as `pipecoverspictures` against the installed data files before declaring them.
3. **Warp Drive:** Type [drive records](../../warp-drive/scripts/drive.lua) at `Drive.normalize_record`, `Drive.records`, and `Drive.get`. Follow those types into warp phases, research, GUI callbacks, and effects. Define the power bank and its options in [Warp Drive's original](../../warp-drive/scripts/power_bank.lua). Copy it verbatim to Stargate and follow the [shared module rules](../../AGENTS.md#mod-independence).
4. **Stargate:** Expand from gate and circuit records to construction, transfers, train parking, riders, routes, GUI, and settings review. Include `scripts/test_interface.lua`, which ships with the mod. Type the optional LTN and Cybersyn 2 calls against the supported versions. Preserve base-game operation without Space Age or Quality.
5. **Verify coverage.** Include the remaining settings, data, helper, and generated files. Compare the checked set against the inventory. Report missing or unclassified files. Check helper mods separately and validate sprite dimensions with the prototype suite. A clean scan of literal return tables alone does not validate their shape.
6. **Make the check repeatable.** Add one repository command with per-mod selection. Fail on missing definitions, an unexpectedly empty workspace, or diagnostics at the agreed threshold. Confirm a deliberately broken field or call fails each stage. Document the command in [Build and Validation](../../AGENTS.md#build-and-validation) once it works on a clean checkout.

### Diagnostic triage

Exploratory scans on 2026-12-18 used the versions and stage libraries above. Counts are diagnostics, not confirmed bugs or a warning budget. Settings were checked in isolated directories. The helper mods have not been scanned.

| Mod | Settings | Data | Runtime | Generated graphics |
| --- | ---: | ---: | ---: | ---: |
| Space Lab | No files | 3 | No files | 0 |
| Warp Drive | 0 | 4 | 15 | 0 |
| Stargate | 0 | 17 | 81 | 0 |

All three Space Lab diagnostics concern `pipecoverspictures`. The Stargate runtime count includes 38 `param-type-mismatch` reports on calls to optional dispatcher interfaces. Address missing declarations early, then reassess the remaining findings.

| Diagnostic | First checks |
| --- | --- |
| `undefined-global`, `undefined-doc-name` | Check the stage, library paths, API version, and module resolution. |
| `undefined-field`, `inject-field` | Check table ownership, the event type, and the declared fields. Verify GUI style reads separately from style assignments. |
| `need-check-nil` | Follow the lookup and failure path. Confirm the object exists and is still valid before use. |
| `assign-type-mismatch`, `param-type-mismatch`, `return-type-mismatch` | Compare the actual call or table with the installed API and any third-party contract. |
| `cast-local-type` | Check whether an initial literal was inferred too narrowly. Declare the actual union if the value changes legitimately. |

Fix the cause instead of globally disabling a diagnostic or casting a record to `any`. For a verified tool limitation, keep any suppression local and explain the evidence. Reproduce gameplay bugs in Factorio before changing behaviour.

## Validation after adoption

LuaLS cannot verify event order, save migrations, prototype availability in every mod combination, rail movement, or rendering. Keep the [prototype suite](../../tests/run-prototype-tests.sh), [Warp Drive runtime tests](../../warp-drive/docs/testing.md), and [Stargate runtime and dispatcher tests](../../stargate/docs/testing.md). Use the [repository validation commands](../../AGENTS.md#build-and-validation) for the affected modules. Keep annotation-only work separate from gameplay fixes so changes to executable Lua are easy to review.
