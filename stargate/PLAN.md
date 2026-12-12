# Beyond the Edge: Stargate — Backlog and Future Scope

This is the single planning document for `bte-stargate`. Everything here is a proposal, not a promise. Shipped behaviour lives in [README.md](README.md) and [`docs/`](docs/).

All standalone mechanics of the first release are implemented, tested, and documented:

- Three-technology progression: **Experimental Gates**, then a first random jump, then **Controllable Stargate Jumps**, then **Stargate Rail Transit**.
- Random landings on solid ground.
- Construction.
- Adaptive power bank.
- Reciprocal pairing.
- Travel for characters, vehicles, and enemies.
- Train station transit, one carriage at a time.

The **Asked** column counts players who asked for an item after the 0.1 launch (YouTube video comments, Mod Portal threads, and the Reddit post, up to 2026-12-12). It shows demand, not priority.

---

## 1. Next Release

Items already promised in public replies.

| Item | Asked | Notes |
| --- | --- | --- |
| **Quieter travel sound** | 3 | A volume setting, and a passing sound closer to the show. The rework waits for new reference recordings. Method: [`docs/dev/generated-assets.md`](../docs/dev/generated-assets.md). |
| **Kawoosh** | 5 | The opening splash, animation, and sound. It ships only if it looks good; otherwise it stays out. Top Reddit comment (145 upvotes). |
| **Combat robots follow the player** | — | Robots following a character cross the gate with it. |

---

## 2. Lore Mode

A **Hardcore lore** map setting, plus separate settings for each rule, for players who want the show's rules. Normal play stays as it is.

Lore framing: the engineer did not copy the show's gate. He built his own from references found in Fulgoran ruins, and the Fulgorans were not the original builders either. That is why the first gates follow the old limits, and why research can lift them.

| Rule | Asked | Behaviour |
| --- | --- | --- |
| **38-minute limit** | 5 | A gate closes after 38 minutes open. A cooldown follows, longer after a longer activation. |
| **One-way travel** | 5 | Only the dialling side can be entered. The return trip needs the other gate to dial. |
| **One active gate per planet** | 5 | Only one gate per planet can be open at a time, for sending or receiving. |
| **Travel energy cost** | 3 | Energy per person, vehicle, wagon, and cargo, maybe scaled by distance. The gate does not check first. It exposes circuit signals (energy level, destination, estimated cost per person, empty wagon, and loaded wagon), so players can sort trains in a depot before the gate. If energy runs out mid-transfer, the gate closes: the train is cut, and the middle wagons are destroyed. |
| **Distance-based opening cost** | 4 | Opening costs more for farther worlds, such as Aquilo. |
| **Deadly kawoosh** | 2 | Anything standing in front of the gate when it opens is destroyed. A later iris could protect the gate. |
| **Late unlocks** | 8 | Two-way travel, several gates per planet, and other conveniences need very late research using every science pack. Lore mode raises the cost a lot, or locks them out. Answers the "makes space platforms useless" comments. |

Open questions:

- Whether a receiving gate should still need power for automatic trains, so rail signals can confirm a clear exit.
- Whether a gate should close early when nothing has passed through for a while (asked once).

---

## 3. Circuit Dialling

Asked 5 times (Mod Portal, YouTube).

- Circuit signals set a gate's destination, so one gate can serve several worlds on a timer or on demand. Signal symbol sequences could act as gate addresses.
- Trains already on their way are not redirected. A train only enters when its next stop is on the dialled world; otherwise it waits at the signal before the gate. Chain signals and a stacker before the gate let several trains wait for their world.
- LTN and Cybersyn 2 trains can try to reroute when a gate changes its target.
- A player asked that the usual "no path" alert apply when no gate leads to the next stop, the same as when a rail is removed.

---

## 4. Visuals

| Item | Asked | Notes |
| --- | --- | --- |
| **Turning inner ring and chevrons** | 6 | The ring turns and the chevrons light one by one while dialling. Fits circuit dialling and the ancient gates of Homecoming Journey best. |
| **Rougher look** | 1 | The ring looks too clean for an engineer working from scraps. |
| **Entry ramp** | 1 | A ramp in front of the ring, so cars do not drive over the lip. |
| **Other orientations** | 2 | Entry from the sides or the top. The current angle relies on the ring hiding wagons while they pass, so other angles may not look right. |

---

## 5. Integrations

- **Space Exploration recipes** (asked once, publicly proposed). With SE installed, the kit and the site use SE materials:
  - Kit: 16 naquium processors, 4 naquium tessaracts, 10 holmium solenoids, 8 efficiency modules 6, and 100 refined concrete.
  - Site: 300 naquium plates, 200 aeroframe scaffolds, 200 heavy composites, and 200 superconductive cables.
  - Research needs deep space science 4. No arcospheres.
  - Needs checking: the SE 0.7 item names, and random jumps to SE orbits and asteroid fields.
- **Project Cybersyn:** LTN and Cybersyn 2 are supported ([README](README.md#logistic-train-networks), [`docs/logistic-trains.md`](docs/logistic-trains.md)). The original Project Cybersyn has no API for surface connections added by another mod. Support waits for one.

---

## 6. Ideas Under Evaluation

Mentioned by players, not yet decided.

- **Hardcore trains** (2): no automatic choice of exit track, trains keep their side, a double-track gate cannot send to a single-track gate, and a bad layout derails the train. Alternatively, allow only one centred track.
- **Whole train arrives at once** (1): carriages appear only after the whole train has entered.
- **Gates on space platforms** (1).
- **Incoming visitors** (2): others dial in from outside, bringing hostile forces.
- **Earlier unlock** (1): a shorter tech tree, reachable around Fulgora.
- **Multi-gate routing:** whether a station gate should address several destination gates through circuit signals. Standalone gates currently keep one reciprocal partner by design.
- **Interactive client spot checks** in a live client window:
  - Cutscene skipping with several riders.
  - Spidertron leg settling on crowded pads.
  - Grid snapping for blueprints and the cursor.

  Automated screenshot probes are documented in [`docs/testing.md`](docs/testing.md#seeing-what-is-drawn).

---

## 7. Homecoming Journey Integration Boundary (`S4`)

This work is owned jointly with [Homecoming Journey](../homecoming-journey/PLAN.md) once the campaign mod is implemented. `bte-stargate` stays standalone. It has no hard dependency on [Mechanoids](../mechanoids/PLAN.md), Warp Drive, Space Lab, or Homecoming Journey.

- **Versioned `remote` interface and custom events:**
  - Register campaign-owned ancient gate anchors and unrestored receivers by a stable ID owned by the caller. Registration is idempotent across reloads.
  - Configure campaign gate power profiles and locked links without reading or changing the private `storage` of `bte-stargate`:
    - Lock out manual **Paired gate** re-pairing on campaign-managed ancient gates.
    - Exclude these gates from the target pickers of player gates.
    - Still allow **Train station** mode once **Stargate Rail Transit** is researched.
    - Keep enforcing energy, collision, and train transfer safety checks.
  - Support campaign technology gating hooks:
    - Unlock **Stargate Rail Transit** after the first completed return trip between any restored ancient gate pair. Standalone **Controllable Stargate Jumps** is not required.
    - Hold the standalone technologies for craftable player gates until all eight ancient gates are restored.
  - Handle a campaign gate collapsing back to ruin while trains are active. This can happen, for example, during a Mechanoid reclamation raid. Any train in transit must finish or reroute without orphaned carriages or broken station state, and a clear alert fires.
  - Emit events and query hooks for completed construction, player transfer, and train transfer.
- **Ancient Fulgoran gate art (`tools/sprites/`):**
  - A separate 3D model and generated sprite sheets for the ancient gate network of Homecoming Journey, on the same `14x14` rail-aligned footprint.
