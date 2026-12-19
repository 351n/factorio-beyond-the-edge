# Beyond the Edge: Stargate — Backlog and Future Scope

The [manual](README.md) and [technical references](docs/) describe the current mod. This plan tracks the remaining proposals and the requests addressed in 0.2.0.

## 1. Player backlog

**Asked** counts requests after the 0.1 launch on YouTube, the Mod Portal, and Reddit through 2026-12-12. About 15 players raised balance concerns. Several suggested delaying gates until promethium science or the Shattered Planet. One wanted an earlier unlock near Fulgora.

The 0.2.0 release incorporates requests for one-way travel (9), one active gate per planet (8), a 38-minute limit (8), and circuit dialling (7). The initial gate limit now applies to construction. A gate ID replaces the earlier idea of a signal sequence as an address. Requiring every science pack for the late upgrades remains a balance option.

### Sound

- **Quieter travel sounds** (4). **Done in 0.2.0:** The [crossing sounds](docs/portal-transit.md#crossing-sounds) use a quieter whoosh. Reconsider a separate travel volume setting only if more requests come in after the new sounds.
- **Sound pack** (1). **Done in 0.2.0:** The mod includes [gate sounds](docs/architecture.md#gate-sounds) reconstructed from film and series references.

### Opening and destruction feedback

The [opening animation and sound](docs/kawoosh.md) followed 8 requests, including the top Reddit comment with 146 upvotes. Version 0.2.0 also adds an optional deadly opening burst (3) and explosions when a gate is destroyed (1).

### Later proposals

- **Travel energy cost** (7). Revisit separately after the 0.2.0 gate changes. Opening cost could scale with distance, and travel cost with the mass of travellers, vehicles, wagons, and cargo. Destination and estimated cost signals could help sort trains. One player suggested 10 GW upkeep instead of 1 GW.
- **Optional auto-sleep** (1). Consider a built-in idle timer as a convenience. Leave it off by default. The `L` signal already covers circuit-controlled shutdown.
- **Hardcore lore.** Consider a map setting that groups optional restrictions, with a separate switch for each.
- **Easy research** (1). **Done in 0.2.0:** the [Cheat: easy research for gate features](README.md#map-settings) map setting.

### Dialling visuals (deferred)

| # | Item | Asked | Notes |
| --- | --- | --- | --- |
| 1 | **Turning inner ring and chevrons** | 10 | The ring turns and the chevrons lock one by one while dialling. Many upvotes on Reddit. Fits circuit dialling and the ancient gates of Homecoming Journey best. One player prefers the current look, without the show's symbols. |
| 2 | **Rougher look** | 1 | The ring looks too clean for an engineer working from scraps. |
| 3 | **Entry ramp** | 1 | A ramp in front of the ring, so cars do not drive over the lip. |
| 4 | **Other orientations** | 3 | Entry from the sides or the top. The current angle relies on the ring hiding wagons while they pass, so other angles do not look right. Low priority. |

## 2. Integrations

- **Space Exploration recipes** (asked twice). With SE installed, the kit and the site use SE materials:
  - Kit: 16 naquium processors, 4 naquium tessaracts, 10 holmium solenoids, 8 efficiency modules 6, and 100 refined concrete.
  - Site: 300 naquium plates, 200 aeroframe scaffolds, 200 heavy composites, and 200 superconductive cables.
  - Research needs deep space science 4. No arcospheres.
  - Needs checking: the SE 0.7 item names and emergency landings in SE orbits and asteroid fields.
- **Project Cybersyn:** LTN and Cybersyn 2 are supported ([README](README.md#logistic-train-networks), [`docs/logistic-trains.md`](docs/logistic-trains.md)). The original Project Cybersyn has no API for surface connections added by another mod. Support waits for one.

## 3. Ideas under evaluation

Mentioned by players, not yet decided. Ordered by demand.

- **Incoming visitors** (3): gates nobody dialled open from outside and bring hostile forces.
- **Hardcore trains** (2): no automatic choice of exit track, trains keep their side, a double-track gate cannot send to a single-track gate, and a bad layout derails the train. Alternatively, allow only one centred track.
- **Whole train arrives at once** (1): carriages appear only after the whole train has entered.
- **Gates on space platforms** (1): a setting that ignores the gravity limit. Trains on platforms would need another mod.
- **Interactive client spot checks** in a live client window:
  - Cutscene skipping with several riders.
  - Spidertron leg settling on crowded pads.
  - Grid snapping for blueprints and the cursor.

  Automated screenshot probes are documented in [`docs/testing.md`](docs/testing.md#seeing-what-is-drawn).

### Won't do

- A protective iris. The gate design should stay distinct from the TV series.
- Combat robots following a player through a gate, logistic robots crossing gates, or pollution passing through.
- Promethium fuel (2). Gates run on electricity alone.

## 4. Homecoming Journey integration boundary (`S4`)

This work is owned jointly with [Homecoming Journey](../homecoming-journey/PLAN.md) once the campaign mod is implemented. `bte-stargate` stays standalone. It has no hard dependency on [Mechanoids](../mechanoids/PLAN.md), Warp Drive, Space Lab, or Homecoming Journey.

- **Versioned `remote` interface and custom events:**
  - Register the five campaign-owned ancient gate anchors (one per planet), including unrestored `0 W` one-way receivers, by a stable ID owned by the caller. Registration is idempotent across reloads.
  - Configure campaign gate power profiles and address discovery without reading or changing the private `storage` of `bte-stargate`:
    - Filter undiscovered ancient gates out of the **Destination** picker and circuit `G` addresses until the campaign reveals them, while allowing discovered ancient gates to dial each other freely.
    - Exclude player-crafted gates from targeting ancient gates unless enabled by campaign progression, and keep ancient sites separate from the standalone surface gate limit until player gates unlock.
    - Allow **Train station** mode, **Duplex mode**, **Circuit control**, and **Operating time** upgrades on restored ancient gates once researched.
    - Keep enforcing energy, collision, and train transfer safety checks.
  - Support campaign technology gating hooks:
    - Unlock the Stargate upgrade researches after the first completed return trip between restored ancient gates, without waiting for `bte-stargate-experimental-gates`.
    - Hold `bte-stargate-experimental-gates` (craftable player gates) and `bte-stargate-multiple-gates` until all five ancient gates are restored.
  - Handle a campaign gate collapsing back to ruin while trains are active. This can happen during a Mechanoid reclamation raid. Any train in transit must finish or reroute without orphaned carriages or broken station state, and a clear alert fires.
  - Emit events and query hooks for completed construction, player transfer, and train transfer.
- **Ancient gate art (`tools/sprites/`):**
  - A separate 3D model and generated sprite sheets for the five ancient planetary gates of Homecoming Journey, combining precursor ring geometry with Fulgoran control hardware on the same `14x14` rail-aligned footprint.
