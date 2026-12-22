# Lua static type checking

The Factorio test runners check Lua before launching the game. [Lua Language Server](https://github.com/LuaLS/lua-language-server) (LuaLS) reads the annotations as types. Factorio reads them as comments.

## Setup

Install the LuaLS command line tool, Python 3.9 or later, and Node.js with npm. On macOS, `brew install lua-language-server` installs the checker. The check was tested with LuaLS 3.19.2, Factorio Modding Tool Kit (FMTK) 2.1.9, and Factorio 2.1.28.

The default game is `/Applications/factorio.app`. For Steam, [set the game paths](testing-and-probes.md#without-applicationsfactorioapp-steam-only-macos). On other installations set `FACTORIO_DOCS` to the directory containing `runtime-api.json` and `prototype-api.json`.

```sh
./tests/check-lua.py                       # all mods, test helpers, directors, and the screenshot mod
./tests/check-lua.py warp-drive stargate   # selected mods and their helpers
./tests/run-all-tests.sh                   # complete validation
```

The first run uses npm to generate the definitions under `tmp/luals/factorio/`. The checker regenerates them when the game or pinned generator version changes. To force regeneration, remove `tmp/luals/factorio/config.json`. The generated library and checker declarations under `tests/lua/` stay outside the mod packages.

The full suite runs LuaLS once, then the prototype, Warp Drive, Stargate, LTN, Cybersyn 2, and [emulator](../../tools/html-emulator/README.md) suites. The game runs share a cache, so they run in sequence. Each standalone game suite performs its own static check.

## Coverage

[`tests/check-lua.py`](../../tests/check-lua.py) inventories tracked and non-ignored untracked Lua sources. It rejects unclassified files. Each Factorio mod, test helper, video director, and screenshot mod has its own workspace for each load stage. This keeps `require("scripts.gui")` local to its mod. Runtime helpers that import a mod use a copy of its scripts under the published `__bte-…__` name.

| Stage | Sources | Types |
| --- | --- | --- |
| Settings | `settings.lua`, updates, and final fixes | Setting prototypes and `data` |
| Data | `data.lua`, updates, final fixes, and `prototypes/` | Prototype API, core helpers, base globals, and `defines` |
| Runtime | `control.lua`, `scripts/`, and helper modules | Runtime API, events, settings values, and remote interfaces |
| Graphics | `graphics/**/*.lua` | Exact sheet records in [`sheets.lua`](../../tests/lua/graphics/sheets.lua) |

Generated sheets declare the type of the exported table. Edit the [generators](generated-assets.md) when the format changes. LuaLS checks fields and types. The prototype tests check dimensions against image files.

## Annotation rules

- Type named parameters and return values. LuaLS also infers types for locals and inline callbacks. Modules containing only `require` calls need no artificial declarations.
- Use `integer` for counts and ticks. Use `number` for positions, speed, and energy. State units when they are not clear. Use literal unions for fixed choices such as `WarpMode`.
- Define saved records in their owning module. Narrow optional fields after a guard. Describe legacy fields separately. A non-nil `LuaEntity` can still be invalid.
- Keep casts at the point where the code establishes an invariant. For example, only a constant combinator supplies the section methods on a `LuaControlBehavior`. Document non-obvious assumptions. Avoid blanket diagnostic suppressions.
- Keep remote signatures in [`tests/lua/remote.txt`](../../tests/lua/remote.txt). The production library excludes the variadic test dispatcher. Keep runtime availability checks for optional mods.

```lua
---@param record StargateRecord
---@return integer
local function gate_key(record)
  return record.unit_number
end
```

The checker fails on warnings and errors. It checks table shapes, nil, every member of a union, and conversions from `number` to `integer`. It enables the signature diagnostics that LuaLS leaves off by default. The source check also catches a named function whose entire parameter block was removed. LuaLS alone checks signature completeness only after the first annotation. Dynamic values such as arbitrary test field lookups can still have type `unknown`.

## Checker compatibility

- A LuaLS 3.19.4 probe reported success when `--check` pointed at a file with a deliberate type error. Checking its directory detected it. Excluding `/data*.lua` also hid a library declaration in a settings probe. The runner copies exactly one stage into a temporary directory and verifies LuaLS's checked count against the inventory.
- The stock 3.19.2 CLI did not resolve FMTK's conditional `keyof`, `Parameters`, and `ReturnType` for `remote.call`. The initial scan rejected valid dispatcher names. The runner uses overloads instead. A disposable runtime probe rejected a boolean delivery ID with the dispatcher signatures alone. Including the test catch-all hid that error.
- The stock CLI resolves `RecipePrototype`, not `data.RecipePrototype`. Some FMTK core helpers still use the latter namespace. The runner adapts a temporary copy of the generated library. It also models the types read from `LuaControl.force`, `LuaControl.position`, and `LuaSpacePlatform.space_location`. Their assignment forms are broader. The CLI otherwise inferred a string or number where the game returns an object.
- The runner matches FMTK's generated text, so an API documentation change can stop it with `FMTK declaration changed`. Factorio 2.1.28 marked the `or_create` parameter of `LuaEntity.get_wire_connector` as optional and put `true` in backticks. The runner now accepts both forms. To fix a similar error, compare the pattern in `compatible_library` with the file under `tmp/luals/factorio/library/`.
- Disposable probes rejected a string setting default, a numeric `RecipePrototype.enabled`, a string `LuaEntity.health`, and a sprite with a missing `line_length` and string width. A data script referencing `game` failed with `undefined-global`. Repeat these probes when updating the checker or generator.

Static checks cannot verify event ordering, migrations, network behavior, rail movement, or rendering. Keep the corresponding Factorio tests.
