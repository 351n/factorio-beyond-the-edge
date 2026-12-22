# Beyond the Edge: Mechanoids — Guardians of the Ruins — development plan

**Status:** Documentation only. The mod has no `info.json` and is not enrolled in the build. **Updated:** 2026-12-22.

[VISION.md](VISION.md) describes the player experience. This plan covers how to build it: units, guarding, raids, placement of deposits, and the API for the campaign. Campaign placement and rewards belong to [Homecoming Journey](../homecoming-journey/PLAN.md). Gate construction and transport belong to [Stargate](../stargate/PLAN.md). All numbers here are candidates until playtests confirm them.

## 1. Scope and independent play

- **Identity:** `bte-mechanoids`, titled `Beyond the Edge: Mechanoids — Guardians of the Ruins`.
- **Dependencies:** `base >= 2.1.0` and `space-age >= 2.1.0`. The mod requires no other Beyond the Edge mod, no gate, and no campaign victory condition.
- **Standalone play:** Mechanoids guard large, rich resource deposits, such as ancient scrap vaults, in Fulgoran ruins. For now, this is planned for Fulgora only. Playtests must set the richness of deposits, the distance between sites, and how sites relate to vanilla ruins.
- **Campaign play:** Homecoming can request encounters and raids on all five planets through a supported API. Installing Stargate alone never makes enemies appear.
- **Enrollment:** The mod joins the build and the tests with its first implementation.

The mod owns:

- enemy prototypes, attacks, animations, and sounds
- the portal flash effect that plays when raiders arrive
- the guardian force
- the garrison roster of each site, the limits on pursuit, and the record of damage and losses
- the repeated raids on cleared sites
- the placement of deposits in standalone play

## 2. Proposal for standalone placement

Build the combat in a test arena first. Then make a prototype of guarded deposits near suitable Fulgoran ruins. Measure how densely ruins generate, and inspect the terrain, before setting any rules. Do not assume one encounter per vanilla ruin.

**Candidate rules:**

- Place deposits deterministically on newly explored Fulgoran terrain, with a limit on the work done per tick.
- Give each deposit a fixed starting garrison. Repeated raids follow once it is cleared.
- In existing saves, add sites only where it is safe. Never remove a factory or place enemies inside one.
- Decide whether terrain that is generated but not yet charted is eligible. Generated terrain is not the same as explored terrain.

**Site checks:**

- The whole island must be usable, with enough open ground at a distance for raiders to land.
- Check the approaches and any player buildings nearby.
- Reject islands that are too small or cannot be reached. Do not change terrain, a factory, or the oil ocean to make a site fit.
- Test how lightning affects the site, both in prototypes and at runtime.

**Reward:** The deposit itself is the reward for clearing a site, so standalone play needs no gates or campaign items. Raids give the outpost's defenses a purpose afterwards. No random corpse contains a unique quest reward. Balance combat for the equipment players have when they reach Fulgora, not for the late campaign.

**Sites owned by Homecoming** have their own keys. Registering one must not also start a standalone encounter at the same place. Decide how close a campaign site and a standalone site can be. Changing modes must keep cleared sites and must not silently delete encounters.

## 3. Units and prototype requirements

Ordinary ground `unit` prototypes provide pathfinding and weapon actions. The machines do not need `car`, `spider-vehicle`, or `combat-robot` entities, which depend on an owner or a lifetime.

The following values are **candidates for the test arena**, not release balance. Speed is in tiles per tick at 60 ticks per second. Damage is per attack, before modifiers.

| Unit | Prototype | Role | Health | Speed | Range | Attack |
| --- | --- | --- | ---: | ---: | ---: | --- |
| **Skirmisher** | `bte-mechanoids-skirmisher` | Low four-legged machine that closes the distance | 1,400 | 0.14 | 1.5 (melee) | 40 physical every 30 ticks |
| **Sentinel** | `bte-mechanoids-sentinel` | Ranged defender of the approaches | 2,200 | 0.10 | 18 | 45 physical every 30 ticks |
| **Bulwark** | `bte-mechanoids-bulwark` | Slow, heavy machine with a visible projectile and a pause after each shot | 12,000 | 0.06 | 26 | 200 explosion every 120 ticks, small splash |

Start with the Skirmisher and the Sentinel. Add the Bulwark once fighting those two is fun. Give light units a modest physical resistance and heavy units stronger armor. Do not make any unit immune to all elemental damage or to artillery, so that different weapons stay useful.

The earlier names `bte-stargate-mechanoid-*` were never implemented or published.

**Prototype requirements:**

- `attack_parameters` includes the attack animation and `ammo_type`. The engine handles attacks, damage, cooldowns, projectiles, and resistances.
- Set movement, vision and attack range, collision, pursuit, corpse, loot, and sounds. Remove inherited acid, blood, healing, and pollution behavior.
- Start with normal quality. Use weapon actions built into the unit, not hidden inventories or scripts that refill ammunition.
- Use no spawners. Set `absorptions_to_join_attack = {}`, and keep units out of automatic attack groups.
- Verify that normal weapons, personal lasers, combat robots, turrets, mines, artillery, and vehicles target and damage the machines.

Settings reviewed for Factorio **2.1.24**:

```lua
ai_settings = {
  destroy_when_commands_fail = false,
  allow_try_return_to_spawner = false,
  join_attacks = false,
  do_separation = true
}
```

The API field is `destroy_when_commands_fail`, but the Robot Army source contains `allow_destroy_when_commands_fail`. Correct borrowed field names and check the resolved prototypes in tests. A guard that finds no path must not be deleted, because that would count as clearing the site.

Commands for single units use `entity.commandable.set_command(...)`. The old `unit.set_command(...)` no longer applies.

Pylons with visible power supplies are an optional later addition. Destroying a supply could disable its pylon. It must not remove mobile guards or claim the site. Do not add pylons before the mobile encounter works.

## 4. Guarding, clearing, and raids

### Guarding

```text
guard / patrol -> engage intruder -> return to assigned area -> guard / patrol
       any live state -> removed
```

- Guards stay at fixed posts or on short patrols inside the defended area.
- An intruder alerts only a limited group nearby.
- A guard returns when it loses its target, the target changes surface, or it has pursued too far. It keeps its health and identity.
- **Candidate distances:** search for threats within **48 tiles**, and return beyond **96 tiles** from the site. Check active encounters every **30 ticks**. These are not hard limits. If a caller supplies safe zones around arrival points, they replace the defaults.
- Give a command only when the state or target changes, a command completes, or a scheduled retry is due. The engine handles movement and combat in between.
- Start with commands for single units. Native unit groups need their own lifecycle tests. Do not import a squad framework for six guards.
- When a path is blocked, retry nearby reachable points with growing delays, and log the failure. Do not kill, heal, respawn, or silently teleport guards to solve it.
- Walls, firing positions the guards cannot reach, and distant artillery are valid tactics. Guards do not pursue the source of the fire across the planet.

### Forces

The proposed force is `bte-mechanoids-guardians`, not the vanilla `enemy` force. Set friendship and cease-fire in **both** directions:

| Other force | Relation |
| --- | --- |
| Player forces | Hostile. Handle new forces and merged forces. |
| Vanilla `enemy` | Hostile, so native creatures and machines fight each other. |
| The guardian force itself | Friendly, with the usual friendly fire. |
| Neutral ruins and campaign anchors | Not hostile. The campaign protects its own anchors. |

Do not change biter evolution or research. Guards killed by native creatures count as losses. Native creatures that arrive later do not undo a cleared site. In the campaign, a demolisher can defeat the guards while the campaign's indestructible anchor survives.

### Clearing a site

Each site stores a fixed list of slots. A slot contains the role, home position, entity reference, registration, and status.

- Record each spawned guard on its own. A blocked slot stays pending and is retried a limited number of times. Never generate the whole roster again.
- When the retries run out, record a failed placement. The slot must not stay pending forever or count as cleared.
- A site is cleared when placement is complete and no required slot has a living guard.
- `on_entity_died` and the registered `on_object_destroyed` event use the same transition, which is safe to run twice. The second event can arrive at the end of the current or the next tick. Never count a loss twice.
- Repair after a configuration change restores references. It never respawns guards that were already lost.

### Raids on cleared sites

Once its garrison is defeated, a site has periodic raids instead of fixed guards.

- **Interval:** About **30 minutes** (108,000 ticks) with random variation. The timer is saved in `storage`.
- **Targets:** In standalone play, raids target cleared deposits. In Homecoming Journey, each raid targets **one or two cleared ancient gates**, chosen at random across the active planets.
- **Arrival:** Raiders have no nests. They appear on free open ground at a distance from the deposit or gate, on the same landmass. On Aquilo, this is the generated shelf.
- **Portal flash:** A shimmering flash plays on arrival and looks like Stargate's arrival flash. The mod generates its own version in `__bte-mechanoids__/`, so it does not depend on `bte-stargate`.
- **Attack:** Raiders receive compound orders through `entity.commandable.set_command(...)`. The orders use `attack_area` around the deposit or gate with `distraction = defines.distraction.by_anything`. The raiders attack miners, turrets, rails, the gate, and other buildings around the site.
- **Cleanup:** Track active raiders, so that stuck or abandoned ones do not accumulate.

### Garrison sizes and difficulty

Candidate garrisons for the campaign:

| Site | Skirmishers | Sentinels | Bulwarks |
| --- | ---: | ---: | ---: |
| First campaign site | 4 | 2 | 0 |
| Small site | 2 | 3 | 0 |
| Heavy site | 6 | 4 | 1 |

Homecoming chooses the garrisons and raids of the campaign. Standalone deposits on Fulgora need their own balance tests. Difficulty is either fixed or scaled by a documented rule. Loading a save must not change living units.

**Open question:** what happens in standalone play when enemies are peaceful or disabled. The preferred start is that players are never forced into combat without warning. Homecoming can disable the guards and ask only for restoration, but it owns that replacement objective. Changing the setting must not refill defeated garrisons.

Test lightning on Fulgora and requested encounters on Aquilo. Do not add hidden power or heat requirements for mobile units.

## 5. Architecture and integration

`control.lua` stays a small composition root. Proposed files:

| File | Content |
| --- | --- |
| `prototypes/mechanoids.lua` | Units, with separate files for attacks and corpses if needed |
| `scripts/encounters.lua` | Garrison slots and clearing |
| `scripts/guardians.lua` | Commands and the guardian force |
| `scripts/sites.lua` | Standalone placement |

Sites, jobs, rosters, and losses are saved in the mod's own `storage`.

**Planned API**, with a version number:

- A caller registers or queries an encounter by its own name and a stable site ID.
- The caller provides the position, surface, formation, and safe zones.
- The caller can observe when a site is cleared or removed.
- Repeated calls are safe, and a query restores the state after a reload or when events arrive in a different order.
- The API returns limited status data. It never exposes private tables or reads another mod's `storage`.
- Canceling an encounter or deleting a surface removes only the mod's own entities, never unrelated ruins or gates.

Mechanoids owns the state of each encounter. Homecoming decides whether clearing a site unlocks inspection, research, or campaign items. Gate pairing and campaign items do not belong in this mod. No supported combination of the three mods may create two garrisons at one site.

Use `bte-mechanoids-*` for prototype names, `bte_mechanoids_*` for GUI names, and `__bte-mechanoids__/` for assets. Generate graphics and sounds with the repository tools. Confirm that the sprite tools can export idle, run, attack, and death animations in every direction. The existing building renders do not prove this.

## 6. Milestones and tests

| Milestone | Scope | Complete when |
| --- | --- | --- |
| **M0** | Arena with two units | Native units and targeting work, damage is kept, combat is easy to read, and force relations are correct. |
| **M1** | Garrisons and raids | Clearing a garrison, retrying paths, returning to the site, raids about every 30 minutes, and reloading a save all work. |
| **M2** | Standalone deposits on Fulgora | Deposits are placed safely and deterministically. Players can clear a site, mine it, and defend it. The rules for existing saves and peaceful mode are decided. |
| **M3** | Campaign API | Homecoming can request encounters on five planets, including the Aquilo shelf. Raids target one or two gates. Safe zones, queries, and events work, and no standalone site is duplicated. |
| **M4** | Bulwark and release | The Bulwark is tested, formations vary, unit and portal flash graphics are generated, and the documentation, package, and runtime checks are complete. |

**Prototype tests** check locale, unit settings, attacks, ranges, cooldowns, corpses, collisions, portal flash sprites, and that inherited biological actions are gone.

**Runtime tests** cover:

- targeting, guarding, returning, kept damage, and failed paths
- pending slots, repeated removal events, and kills by native creatures
- raid timing and arrival at a distance
- merged forces, deleted surfaces, peaceful mode, reloads, and repeated campaign requests

**A visible playtest** checks silhouettes, whether the portal flash and attacks are easy to read, friendly fire, lightning, real pursuit, and the pace of deposits on Fulgora.

**Performance:** Profile recorded encounters and local searches. Never scan a whole surface for enemies every tick. Test at the expected density of standalone sites and with the campaign's five gate sites, not only in one arena.

When the mod can be loaded, add `tests/prototypes.py` and separate runtime test mods, then enroll it in the shared tools. Test it alone, with Stargate but without the campaign, and with all dependencies of Homecoming. Implemented values move to `mechanoids/README.md` and the tests. Exclude plans and helper mods from packages, and do not commit build outputs.

## 7. Reviewed reference mods

The sources were read on **2026-11-11** and not run. The API review used Factorio **2.1.24**. Check the engine and the minimum version again before implementation. No gameplay tests of Mechanoids have been run.

| Reference | License | Use |
| --- | --- | --- |
| Robot Army **2.4.28**, Factorio **2.1** | **MIT** | Main code reference for native mechanical units, built-in attacks, commands, and registration |
| Castra Prime **0.9.4**, Factorio **2.1** | **GPLv3** | Design reference only, for hostile mechanical outposts. Do not relabel copied GPL code as MIT. |
| AbandonedRuins, Factorio **1.1** source | **MIT** | Layouts and delayed placement. The old runtime code must be ported to 2.1. |

- **Robot Army**, commit `414343e60114af7134eecada1e1c7976fac36001` (2026-11-01): [unit prototypes](https://github.com/kyranf/robotarmyfactorio/blob/414343e60114af7134eecada1e1c7976fac36001/prototypes/entity.lua), [squad orders](https://github.com/kyranf/robotarmyfactorio/blob/414343e60114af7134eecada1e1c7976fac36001/robolib/Squad.lua), [guard AI](https://github.com/kyranf/robotarmyfactorio/blob/414343e60114af7134eecada1e1c7976fac36001/robolib/SquadControl.lua), [registration](https://github.com/kyranf/robotarmyfactorio/blob/414343e60114af7134eecada1e1c7976fac36001/robolib/eventhandlers.lua), [MIT notice](https://github.com/kyranf/robotarmyfactorio/blob/414343e60114af7134eecada1e1c7976fac36001/LICENSE).
  - Units: `droid_smg`, `droid_flame`, and `droid_rifle`.
  - Commands and registration: `orderSquadToWander(..., guard)`, `orderSquadToAttack`, `executeGuardAI`, `processSpawnedDroid`, and `processDroidGuardStations`.
  - The guard AI is **not evidence that a fixed pursuit limit works**.
  - Do not borrow factories that replace losses, flags for friendly players, radar reveal, pickup recipes, or the whole framework of squads, classes, and utilities.
- **Castra Prime**, commit `a122cab906bc233598b76f2a458c5b4cc4688099` (2026-10-12): [entity](https://github.com/pauldennis2/castra-prime/blob/a122cab906bc233598b76f2a458c5b4cc4688099/prototypes/entity.lua) (`castra-enemy-tank` from `medium-spitter`), [base generator](https://github.com/pauldennis2/castra-prime/blob/a122cab906bc233598b76f2a458c5b4cc4688099/base-generator.lua) (walls, turrets with supplies and power), [runtime](https://github.com/pauldennis2/castra-prime/blob/a122cab906bc233598b76f2a458c5b4cc4688099/control.lua) (`give_tank_random_command`), [GPLv3](https://github.com/pauldennis2/castra-prime/blob/a122cab906bc233598b76f2a458c5b4cc4688099/LICENSE). Its enemies expand their bases, unlike the planned raids on cleared sites.
- **AbandonedRuins**, commit `b344cd3d598cedc7a77a484ab3f9efe4c63e229d` (2022-01-27): [armed fort](https://github.com/Bilka2/AbandonedRuins/blob/b344cd3d598cedc7a77a484ab3f9efe4c63e229d/ruins/largeRuins/destroyedEnemyFort.lua), [placement](https://github.com/Bilka2/AbandonedRuins/blob/b344cd3d598cedc7a77a484ab3f9efe4c63e229d/control.lua) (`queue_ruin`, old `global`), [MIT](https://github.com/Bilka2/AbandonedRuins/blob/b344cd3d598cedc7a77a484ab3f9efe4c63e229d/LICENSE).
- **Factorio API:** [UnitPrototype](https://lua-api.factorio.com/2.1.24/prototypes/UnitPrototype.html), [UnitAISettings](https://lua-api.factorio.com/2.1.24/types/UnitAISettings.html), [LuaCommandable](https://lua-api.factorio.com/2.1.24/classes/LuaCommandable.html), [destruction event](https://lua-api.factorio.com/2.1.24/events.html#on_object_destroyed).

Keep the required MIT notices with adapted code, and record exactly where it came from. Generate all shipped graphics. Do not assume that other mods' graphics have the same license as their code.

**Next step:** M0, the arena with two units.
