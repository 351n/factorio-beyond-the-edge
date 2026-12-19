# Beyond the Edge: Stargate

**Beyond the Edge: Stargate** is a standalone mod for **Factorio**, with or without the **Space Age** expansion. It adds player-built gates that link planetary surfaces. Without Space Age, gates link Nauvis with itself and with surfaces added by other mods. Characters, vehicles, wildlife, and trains (manual or automated) travel between paired gates on any planets.

The mod adds:
- Ten technologies for construction, operating time, trains, circuit control, and two-way travel.
- A <img src="../docs/icons/bte-stargate-construction-kit.png" width="24" height="24" alt=""> **Stargate Construction Kit** that fits in one rocket.
- A **Stargate Construction Site** that collects bulk materials on the ground.
- The permanent **Stargate**.

## How it works

1. Unlock **Stargates** and craft a **Stargate Construction Kit** for each end.
2. Place the kit on a planet and deliver bulk materials to the **Construction Site**. The gate assembles itself in 60 s.
3. Select the other gate under **Destination**. Power the sender and select **Activate**. Both platforms must be clear of people and vehicles during the opening burst.
4. Walk or drive into the open ring. The first connection allows one-way travel for up to 5 minutes. A return trip requires activation from the other end.
5. With **Stargate Rail Transit** research completed, a paired gate becomes a train station that passes whole trains to its partner.

## Technologies

With Space Age, the first gate unlocks when the force has mined **10,000 <img src="../docs/icons/scrap.png" width="24" height="24" alt=""> scrap on Fulgora**. The production total includes earlier progress in existing saves. This unlock grants the recipe. The components still require their own technologies.

Upgrades come in three tiers. Each tier adds science packs to the cost, so the strongest upgrades arrive last.

| Tier | Science packs with Space Age | Science packs without Space Age |
| --- | --- | --- |
| 1 | <img src="../docs/icons/automation-science-pack.png" width="24" height="24" alt=""> Automation, <img src="../docs/icons/logistic-science-pack.png" width="24" height="24" alt=""> Logistic, <img src="../docs/icons/chemical-science-pack.png" width="24" height="24" alt=""> Chemical, <img src="../docs/icons/production-science-pack.png" width="24" height="24" alt=""> Production, <img src="../docs/icons/utility-science-pack.png" width="24" height="24" alt=""> Utility, <img src="../docs/icons/space-science-pack.png" width="24" height="24" alt=""> Space, and <img src="../docs/icons/electromagnetic-science-pack.png" width="24" height="24" alt=""> Electromagnetic | <img src="../docs/icons/automation-science-pack.png" width="24" height="24" alt=""> Automation, <img src="../docs/icons/logistic-science-pack.png" width="24" height="24" alt=""> Logistic, <img src="../docs/icons/chemical-science-pack.png" width="24" height="24" alt=""> Chemical, and <img src="../docs/icons/space-science-pack.png" width="24" height="24" alt=""> Space |
| 2 | Tier 1, plus <img src="../docs/icons/metallurgic-science-pack.png" width="24" height="24" alt=""> Metallurgic, <img src="../docs/icons/agricultural-science-pack.png" width="24" height="24" alt=""> Agricultural, and <img src="../docs/icons/cryogenic-science-pack.png" width="24" height="24" alt=""> Cryogenic | Tier 1, plus <img src="../docs/icons/production-science-pack.png" width="24" height="24" alt=""> Production and <img src="../docs/icons/utility-science-pack.png" width="24" height="24" alt=""> Utility |
| 3 | Tier 2, plus <img src="../docs/icons/promethium-science-pack.png" width="24" height="24" alt=""> Promethium | Same as tier 2 |

Without Space Age, **Stargates** requires <img src="../docs/icons/technology/space-science-pack.png" width="24" height="24" alt=""> Space Science Pack and the three tier 3 module technologies (Speed, Productivity, and Efficiency Module 3), and costs the six base game packs.

Each upgrade requires **Stargates** and the technologies of its tier's science packs. Operating time upgrades follow one another. **Double track Stargates** requires both **Stargate rail transit** and **Stargate duplex mode**.

| Technology | Tier | Cost | Unlocks |
| --- | --- | --- | --- |
| <img src="../docs/icons/technology/bte-stargate-experimental-gates.png" width="48" height="48" alt=""> Stargates | | Scrap milestone, or 1,000 × 60 s without Space Age | <img src="../docs/icons/bte-stargate-construction-kit.png" width="24" height="24" alt=""> Stargate Construction Kit, pairing, and one-way travel. |
| <img src="../docs/icons/technology/bte-stargate-operating-time-1.png" width="48" height="48" alt=""> Stargate operating time 1 | 1 | 2,000 × 60 s | 10 minutes per activation. |
| <img src="../docs/icons/technology/bte-stargate-circuit-control.png" width="48" height="48" alt=""> Stargate circuit control | 1 | 2,000 × 60 s | Destination selection, conditions, and readouts. |
| <img src="../docs/icons/technology/bte-stargate-rail-transit.png" width="48" height="48" alt=""> Stargate rail transit | 1 | 3,000 × 60 s | Single-track stations. |
| <img src="../docs/icons/technology/bte-stargate-operating-time-2.png" width="48" height="48" alt=""> Stargate operating time 2 | 2 | 3,000 × 60 s | 20 minutes. |
| <img src="../docs/icons/technology/bte-stargate-duplex.png" width="48" height="48" alt=""> Stargate duplex mode | 2 | 5,000 × 60 s | Two-way travel. |
| <img src="../docs/icons/technology/bte-stargate-operating-time-3.png" width="48" height="48" alt=""> Stargate operating time 3 | 2 | 4,000 × 60 s | 38 minutes. |
| <img src="../docs/icons/technology/bte-stargate-double-track.png" width="48" height="48" alt=""> Double track Stargates | 3 | 5,000 × 60 s | Separate arrival and departure tracks in two-way mode. |
| <img src="../docs/icons/technology/bte-stargate-unlimited.png" width="48" height="48" alt=""> Unlimited Stargate operating time | 3 | 5,000 × 60 s | No time limit. |
| <img src="../docs/icons/technology/bte-stargate-multiple-gates.png" width="48" height="48" alt=""> Multiple gates per surface | 3 | 10,000 × 60 s | Construction on occupied surfaces. |

## Construction

A gate is built in two parts. The kit holds the precision electronics and fits in one rocket. The heavy plates are delivered on the ground.

Each surface initially has **one gate slot**, shared by all forces. The site reserves it throughout assembly. Only complete destruction frees a finished gate's slot. The force placing another gate needs **Multiple gates per surface**, even if the owner of the first gate has that research.

Without Space Age, a force that has visited only one eligible world can build a second gate there if it owns the first. Visiting another world ends this exception for new sites. Existing gates remain.

### Stargate Construction Kit

One <img src="../docs/icons/bte-stargate-construction-kit.png" width="24" height="24" alt=""> **Stargate Construction Kit** takes **60 s** to craft. It stacks to 1 and weighs **1,000 kg** (one full rocket).

| With Space Age | Without Space Age |
| --- | --- |
| <img src="../docs/icons/quantum-processor.png" width="24" height="24" alt=""> 16 Quantum Processors | <img src="../docs/icons/processing-unit.png" width="24" height="24" alt=""> 50 Processing Units |
| <img src="../docs/icons/supercapacitor.png" width="24" height="24" alt=""> 10 Supercapacitors | <img src="../docs/icons/accumulator.png" width="24" height="24" alt=""> 20 Accumulators |
| <img src="../docs/icons/quality-module-3.png" width="24" height="24" alt=""> 8 Quality Module 3 (<img src="../docs/icons/efficiency-module-3.png" width="24" height="24" alt=""> 8 Efficiency Module 3 when Quality is disabled) | <img src="../docs/icons/speed-module-3.png" width="24" height="24" alt=""> 8 Speed Module 3 |
| <img src="../docs/icons/tungsten-plate.png" width="24" height="24" alt=""> 50 Tungsten Plates | <img src="../docs/icons/low-density-structure.png" width="24" height="24" alt=""> 50 Low Density Structures |
| <img src="../docs/icons/refined-concrete.png" width="24" height="24" alt=""> 100 Refined Concrete | <img src="../docs/icons/refined-concrete.png" width="24" height="24" alt=""> 100 Refined Concrete |
| <img src="../docs/icons/superconductor.png" width="24" height="24" alt=""> 50 Superconductors | <img src="../docs/icons/steel-plate.png" width="24" height="24" alt=""> 100 Steel Plates |
| <img src="../docs/icons/holmium-plate.png" width="24" height="24" alt=""> 50 Holmium Plates | |

### Site delivery and assembly

Placing the kit creates a **Stargate Construction Site**. With Space Age, it can be placed on any planetary surface with gravity of at least 0.1 m/s², but not on space platforms. The site is an unpowered container. Its slots are filtered to exact stacks of four materials, so it never overfills: **11 slots** with Space Age and **13 slots** without. Materials can be delivered by hand, inserter, or robot.

| With Space Age | Amount | Slots | Without Space Age | Amount | Slots |
| --- | --- | --- | --- | --- | --- |
| <img src="../docs/icons/tungsten-plate.png" width="24" height="24" alt=""> Tungsten Plate | 250 | 5 | <img src="../docs/icons/steel-plate.png" width="24" height="24" alt=""> Steel Plate | 500 | 5 |
| <img src="../docs/icons/holmium-plate.png" width="24" height="24" alt=""> Holmium Plate | 300 | 3 | <img src="../docs/icons/low-density-structure.png" width="24" height="24" alt=""> Low Density Structure | 200 | 4 |
| <img src="../docs/icons/superconductor.png" width="24" height="24" alt=""> Superconductor | 200 | 1 | <img src="../docs/icons/processing-unit.png" width="24" height="24" alt=""> Processing Unit | 200 | 2 |
| <img src="../docs/icons/supercapacitor.png" width="24" height="24" alt=""> Supercapacitor | 200 | 2 | <img src="../docs/icons/accumulator.png" width="24" height="24" alt=""> Accumulator | 100 | 2 |
| **Total** | | **11** | **Total** | | **13** |

When all slots are full, the site consumes the materials and becomes an **Assembling Stargate**. Assembly takes **60 s**. The finished **Stargate** then replaces it and keeps its quality and health percentage.

**Note:** A Construction Site can be mined, which returns the kit and all delivered materials. Once assembly starts, the gate is permanent: neither an assembling nor a finished gate can be mined or deconstructed. Destruction at any stage leaves only scorched remnants (they fade after 15 minutes) and refunds nothing.

### Specifications

| Property | <img src="../docs/icons/bte-stargate-construction-kit.png" width="48" height="48" alt=""><br>Construction Site | Assembling Stargate | Finished Stargate |
| --- | --- | --- | --- |
| **Dimensions** | 14×14 (2×2 rail grid) | 14×14 (2×2 rail grid) | 14×14 (2×2 rail grid) |
| **Health** | 3,000 | 5,000 | 20,000 |
| **Resistances** | 100% impact, 80% fire, 50% acid | 100% impact, 80% fire, 50% acid | 100% impact, 80% fire, 50% acid |
| **Placement** | Planetary surfaces (gravity ≥ 0.1 m/s²) | Automatic (60 s assembly) | Permanent (not minable or blueprintable) |
| **Aquilo heating** | Accepts materials while cold | Continues assembly while cold | Requires 1 MW from adjacent heat pipes |
| **Power bank** | None | None | 10 GJ capacitor (1 GW active upkeep) |
| **Minable** | Refunds kit and all delivered items | No | No |

## Operation and portal travel

Select a destination and **Activate** to reserve both gates. The sender starts humming as it charges. An idle gate with **Keep charged while idle** selected charges silently. If the bank is already full, the hum starts at discharge. It continues until shutdown.

Opening a fully charged gate takes **4.2 s**. The gate spends **8 GJ over 1 s** on activation. Arcs strike across the ring at their fastest, then stop when the veil ignites.

The veil forms over **3.2 s**. A short blast sounds as a white ring of light closes inwards, drawing mist behind it. The mist surges out in a column of water called the **kawoosh**. The column pulls back into the ring and settles into a rippling blue veil. When the gate closes, the veil dissolves over **1 s**. The hum stops and a rising hiss cuts off as the veil disappears.

**Opening hazard:** Each new burst destroys everything on the 14×14 platform and in an **8-tile-wide strip 6 tiles out of the front** (south), less its two far corner tiles. It strikes when the column reaches full length, about 1 s after ignition. This includes trains waiting at the entry signal, vehicles, buildings, and trees. This applies at both ends, even behind the ring. Flooring, rails, rail signals, and chain signals survive, as do low objects: belts, splitters, pipes, heat pipes, lamps, combinators, display panels, power switches, and land mines. Their wires survive too. The burst also clears construction ghosts in the zone, including those of the buildings it destroys, so robots do not rebuild them in its path. Characters in the zone at ignition are held in place and die when the column strikes, with the Stargate named as the cause. Destroying a gate, open or not, sets off explosions of mixed sizes across its footprint and leaves its wreckage in flames. This includes gates removed when a settings change allows only one gate per planet.

The **Deadly opening burst** map setting (off by default) turns the hazard on.

### Map settings

| Setting | Default | Research | When turned off |
| --- | --- | --- | --- |
| **Deadly opening burst** | Off | None | The burst is harmless. |
| **Allow two-way travel** | On | Duplex mode, Double track | Gates send one way only. Two-way pairs switch to one-way, and double-track stations to single track once clear. |
| **Allow double tracks** | On | Double track | Double-track stations switch to single track once clear. |
| **Allow multiple gates per planet** | On | Multiple gates | Every gate except the oldest on each planet is destroyed, across all forces. |
| **Allow unlimited operation** | On | Unlimited operation | Connections close after 38 minutes at most. |
| **Cheat: easy research for gate features** | Off | Every upgrade | Upgrades follow the normal tiers and costs. |

Turning off an "Allow" setting hides its research. Completed research takes effect again when the setting is restored. Turning off double tracks alone keeps two-way travel available.

With **Cheat: easy research for gate features** on, every upgrade costs only the tier 1 science packs: 1,000 × 60 s, or 2,000 × 60 s for tier 3. For example, Multiple gates per surface drops from 10,000 units with Promethium science to 2,000 units without it. Their names end in **(Easy mode)** in the research tree. The setting can change at any time. Completed upgrades stay completed in both modes. Research in progress keeps its share of the work done, so an upgrade half finished at 10,000 units is half finished at 2,000.

The **settings review** window lists each setting with what it does and its research. Below the list, it shows what applying the chosen values would change in the current game, such as research hidden, gates destroyed, or stations switched to single track, or confirms that nothing existing changes. It opens:
- For everyone, when an update adds settings. Saves from 0.1 keep the research their gates already use.
- For the admin who changes a setting under Mod settings, when that change would alter existing gates. The change waits for **Apply** in the review. Other changes take effect at once.

If the gates or sites due for removal change while the window is open, **Apply** refreshes the preview. The admin must confirm the updated selection before anything is destroyed.

Each crossing plays one of six short whooshes. Characters and vehicles also make a splash as they enter and leave the veil. Each train carriage makes a separate whoosh over the bubbling sound of the train passing through.

![The open Stargate: aqua ripples cross the veil above the concrete approach](docs/stargate-active.gif)

Selecting a finished gate opens its control panel. The title shows the gate name. The header shows a live view, the current operation, and the connection timer. The gate ID appears beside the name field. **Last shutdown** shows why the previous connection ended and how long it was active. Each gate keeps this information when paired with another gate.

- **Name:** A new gate takes the next free local name, such as *Nauvis gate 1*. Its **ID** is a separate number shared across all forces and surfaces. Renaming the gate does not change its ID. Destroyed IDs are never reused.
- **Destination:** Selects another gate of the same force by name. The selected gate's ID shows to the right of the list. Each gate keeps its own destination: selecting one never changes another gate's choice, so several gates may select the same destination. The list marks gates in another connection as **Busy**. A busy gate can still be selected, and the window then explains what it is doing, but activation waits until its connection closes and all its crossings finish. A gate cannot change its own destination while it is connected or has crossings in flight. A gate without a destination cannot open. Destroying a gate clears it from every gate that selected it.
- **Direction:** In **One-way** mode only the activating gate can send. In **Two-way** mode both gates must be warm and fully charged before either discharges. Each supplies its own upkeep. If either freezes or runs out of power, both shut down.
- **Activate** connects the gate to its destination and locks the direction at both ends. While connected, the receiving gate shows its sender, whatever destination it has selected itself. **Deactivate** cancels activation or closes the connection. In one-way mode only the sending gate can deactivate. The receiving gate's button stays disabled. In two-way mode either end can. Unspent charge stays in the bank. Both gates stay locked until all accepted crossings finish.
- **Stored energy:** Shows the local charge in MJ, and the partner's too in two-way mode, where both gates send. Hovering over either bar shows its power draw for upkeep, charging, and leakage. **Keep charged while idle** below the bars maintains a full capacitor with a **50 MW** trickle. Charging pauses while receiving only.
- **Train station:** The bottom section selects the track layout and shows a plan of the chosen layout.
- **Header bar:** Shows progress of the current phase: charging, the opening burst, the remaining operating time, or the cooldown.

The operating clock starts when the connection accepts departures. It runs in game time, independently of planetary daylight. Traffic does not reset the clock. After shutdown, each sending gate cools down for **10% of the active time**, up to **60 s**. A 90 s run gives 9 s of cooldown, a 5-minute run gives 30 s, and a 38-minute run gives 60 s. Cancelling before opening gives no cooldown. A one-way receiver can initiate a return trip as soon as outstanding transfers clear.

Characters, cars, tanks, Spidertrons, and ground units can move freely across the floor and through a closed ring. They collide only with the side capacitor banks, towers, and corner cabinets.

### Receiving only

In one-way mode only the **sending** gate needs power and heat. Its activation engages the receiving gate at once, as both ends of one wormhole. The receiver draws **0 W** and works even when frozen or off the grid.

- **Opening:** Both gates start their kawoosh on the same tick, after the sender's 1 s discharge. Both bursts are equally dangerous. Both veils settle together 3.2 s later.
- **Receive only:** The receiving veil blocks the passage between the towers from both sides. Travellers emerge on its south side. Incoming trains pass through, but no traveller or train can depart.
- **No cancelling:** The veil stays open between arrivals for as long as the connection lasts. The receiving gate cannot deactivate it, by hand or by circuit. Only the sending gate, its time limit, or a power failure at the sender closes it.
- **Closing:** Both veils dissolve together over **1 s**. A trip still in transit holds the receiving veil open. It then closes **3 s** after the last traveller arrives or the last carriage clears the ring. Departures stay locked until it disappears.

For example, a sender that opens at 0 s and closes after 5 minutes keeps the receiving veil up for the whole 5 minutes, even if nobody crosses. If a car is still in transit when the sender closes, the receiving veil stays up until the car arrives, then 3 s more.

### Control console

The console at the front west corner of the gate shows its role while the gate is linked, from activation to shutdown:

| Console | Meaning |
| --- | --- |
| Green | Sending gate of a one-way connection |
| Red | Receiving gate of a one-way connection, including a veil still closing after shutdown |
| Amber | Either end of a two-way connection |

Without a connection the console shows the colour of the status lights. The chevrons stay amber in every state.

### Circuit network

After **Circuit control** research, red and green wires connect at the west tower. Every signal in the circuit section can be changed, as on a roboport, and each picker shows its current value in its corner.

With **Set destination by signal** ticked, the destination signal (`G` by default) selects a gate by ID without opening it. For example, `G=3` selects gate ID 3. A missing or zero signal leaves manual selection. A changed address takes effect once the gate is no longer connected. A new gate starts with the box unticked.

**Activate if** and **Deactivate if** each compare a signal with a number. Each takes effect only while its checkbox is ticked. A new gate starts with both unticked. Unticking keeps the signal, comparator, and number for later. For example, `X>0` activates the gate and `Y>0` closes the connection. Deactivation takes priority. Clearing `X` leaves an active connection open. Holding `X` restarts the connection after cooldown if `Y` is clear.

With **Read stargate signals** ticked (the default), the gate sends these readings on the chosen signals:

| Default signal | Value |
| --- | --- |
| `E` | Local charge in whole MJ. A full bank gives 10,000. |
| `A` | 1 on both gates while active, otherwise 0. |
| `T` | Whole seconds active. |
| `R` | Seconds remaining, or −1 for unlimited operation. |
| `I` | Incoming objects still in transit. A vehicle counts once with its crew. Each carriage counts separately. |
| `L` | Seconds since the last local crossing in either direction, or since opening before the first crossing. |
| `D` | Gate ID of the selected destination, or zero with no destination. |

Clearing a signal leaves that reading out. Two readings set to the same signal add up. Both ends share `A`, `T`, and `R`. While inactive, `T`, `R`, and `L` return to zero. `I` continues to count arrivals. The gate stays open without traffic by default. **Deactivate if** `L>60` closes it after more than a minute without a crossing.

### Characters, vehicles, and wildlife

A cyan halo marks entry and exit. It forms a tall oval around a character and a circle around a vehicle. Before returning through the same gate, a traveller must stay clear of its portal for **1 s**. This delay applies only to that traveller at that gate.

Each crossing lasts **5.2 s**. The camera shows each end for 2.6 s. Skipping the cutscene changes the view without shortening transit. If both gates are destroyed, characters and vehicles outside trains return near their entry point.

- **On foot:** When a character approaches from the front, the jump starts about one tile inside the veil. The character steps out of the partner's veil and walks 6.5 tiles south, clear of the gate.
- **Vehicles:** Cars, tanks, and Spidertrons jump once their center enters the ring. This works with a crew, with passengers, with no one aboard, or with a remote driver. Crew, cargo, fuel, ammunition, and equipment grids travel with the vehicle.
  - Remote drivers return to normal view on the origin surface when the vehicle enters.
  - Arriving vehicles face south and drive 6.5 tiles clear. Spidertron autopilot queues are cleared.
  - Vehicles that cannot exist on the destination surface stay at the origin ring.
- **Hostile wildlife:** Biters, spitters, and pentapods that wander into an open gate cross to the partner gate as well. They emerge south of the destination ring. Gates near active nests need defending.

### Freezing on Aquilo

On surfaces that require heating, such as Aquilo, a finished gate needs **1 MW of heat** from adjacent heat pipes. For comparison, an assembling machine needs 100 kW and a Rocket Silo 300 kW.

Without heat, the gate freezes:
- Ice covers the gate and its status lights go dark.
- Charging stops, and the stored charge leaks away.
- The gate cannot open to send travellers.

A frozen gate still **receives** travellers and trains from a warm partner. Construction Sites and Assembling Stargates keep accepting materials and assembling in the cold. They show frost while unheated, so the 1 MW heat pipe coverage can be checked before the gate is finished.

## Power consumption

Each gate has its own **10 GJ superconducting capacitor bank** instead of drawing a fixed wattage. The bank powers only its own gate. It never discharges back into the grid and does not count as accumulator capacity.

| Gate state | Capacitor behavior | Network power draw |
| --- | --- | --- |
| **Idle** | Self-discharges at 0.5% per second (50 MW when full; drops to 37% in 200 s) | 0 W (50 MW with **Keep charged while idle**) |
| **Receiving only** | Normal self-discharge. No activation cost, upkeep, or charging, for the whole connection. | 0 W |
| **Charging (closed)** | Fills 0 → 10 GJ (~10 s on ample surplus power) | Up to 1.05 GW (1 GW charge + 50 MW leak) |
| **Opening** | A full 10 GJ store discharges 8 GW internally for 1 s, followed by 3.2 s of veil formation | About 2 GJ retained, less normal leakage |
| **Open (refilling)** | Sustains 1 GW wormhole upkeep while refilling 8 GJ (~37 s) | Up to 1.25 GW (1 GW upkeep + 50 MW leak + 200 MW refill) |
| **Open (full)** | Holds 10 GJ steady | 1.05 GW (1 GW upkeep + 50 MW leak) |

The bank protects factory production:
- It raises its demand gradually while the grid is **100%** satisfied.
- It backs off at once when generation falls short.
- Several gates on one grid share the surplus automatically.

Accumulators on the grid still discharge into an open gate if generators fall behind. If the bank drains to **0 J**, the gate closes and must recharge to the full **10 GJ** before it can reopen.

Status lights are cyan in normal operation. They turn yellow during activation and veil formation, and back to cyan once the gate is open. They turn red while charging, or when an open gate receives less than **1 GW**. A closed gate with no power reaching it (off the grid, or on a network with no generation) stays unlit. A receiving gate lights up with its veil even without power. Gates show no frozen or no-power icons; the frost, the unlit lamps, and the window show these states. The [control console](#control-console) shows the gate's role in a connection.

Formulas, decay curves, and sharing charts: [Power bank mechanics](../docs/power.md).

## Train station mode

Researching **Stargate Rail Transit** enables the **Train station** selector in the gate window. Each layout places ramped tracks through the gate. It also adds a hidden train stop named after the gate, which trains drive towards but never stop at.

Both ends need a station. A single track can serve either direction in turn. Double tracks require **Double track** research and **Two-way** mode. Selecting a double-track destination switches the sender to two-way mode when available. Changing the destination keeps two-way mode if the sender itself has double tracks. Both stations must return to single track or switch off before selecting **One-way**.

Station layouts lock at activation. Changes become available once the connection closes, outstanding crossings finish, and the local receiving veil clears. The tracks must be empty.

The gate's 14-tile width is split into 4 tiles of side platform, a 2-tile rail lane, a 2-tile center median, a second 2-tile rail lane, and 4 tiles of side platform. All build stages snap to the 2×2 rail grid, so player rails line up with the gate's tracks at its south edge.

- **Single track:** One central lane carries departures (northbound) and arrivals (southbound) in turn. A train cannot enter while another train is on the partner gate's track. Two trains waiting nose to nose at paired single-track gates deadlock unless there are passing sidings outside.
- **Double track, right-hand or left-hand running:** Separate departure and arrival lanes, each two tiles from the center line (4 tiles apart). Trains can run both ways at the same time.

Clicking a station gate, or its station on the map, opens the Stargate window. Renaming the gate renames its station.

Characters, vehicles, and units can still use a station gate. They emerge along the center median on double-track gates, or beside the rail on single-track gates.

### Cross-planet train schedules

Trains can only find paths on their current planet. For a cross-planet trip, the schedule lists the local gate as a stop. The train passes through the **open connection**, then heads for its next scheduled stop on the arrival planet.

The train schedule window only lists stations on the train's current planet. However, it keeps stops that were added on another planet. A two-planet route is therefore built in two steps:

1. On the first planet, add the local stations and then the gate leading to the second planet.
2. Send the train through the gate, either automatically or by driving it manually. On the second planet, add the stations there, followed by the gate leading back.

For example, an iron plate train uses a two-way connection between **Nauvis Gate** and **Vulcanus Gate**:

| Stop | Planet | Action |
| --- | --- | --- |
| Iron Plate Pickup | Nauvis | Load iron plates. |
| Nauvis Gate | Nauvis | Pass through to Vulcanus. |
| Iron Plate Drop | Vulcanus | Unload iron plates. |
| Vulcanus Gate | Vulcanus | Pass through to Nauvis. |

If **Nauvis Gate** is open to Gleba instead, the train crosses to Gleba and looks for **Iron Plate Drop** there. If it cannot reach a stop with that name, Factorio reports "No path".

**Tip:** A train sent to a station on another planet without a gate stop before it reports "No path". Manually driving the train through the gate also gets it moving again, but the schedule still needs the gate stop for the next trip.

### Signaling and transit rules

1. **Built-in entry signal:** Each gate has its own rail signal at the entrance of the departure lane. It is linked to the partner gate and shows whether the arrival side is free. It turns green when all of these are true:
   - The gate is open.
   - Its partner is in station mode, with no other train emerging.
   - The rail block just past the partner's south exit is clear.
   - There is spare transit capacity. A train must fit in full before the gate accepts it. If it does not fit, the signal stays red until there is room for it. All gates share a limit of 12,656 carriages, including reserved places.

   Otherwise the signal is red. Automatic trains wait at the entrance as usual, without "No path" alerts. Player signals cannot be placed inside the gate, and none are needed near it.
2. **Entering:** Trains head for the gate's hidden stop behind the ring. The gate accepts them at full speed when the front crosses the south edge. A reserved green signal alone does not guarantee entry. A closed gate holds automatic trains. Manually driven trains ignore red signals, but still need an open departure gate.
3. **Transfer and arrival:** Locomotives and wagons enter the veil one at a time. Each carriage spends at least 5.2 seconds in transit. It emerges southbound as soon as there is room to couple to the carriage ahead.
   - The train keeps its cargo, fluid temperature, fuel, equipment grid, quality, health, color, train group, interrupts, and seated drivers.
   - A seated driver watches the departure gate and then the arrival gate. Skipping the cutscene moves the view to the arrival gate. The driver returns to the seat when the carriage emerges. Remote drivers are ejected, as with vehicles.
   - An automatic train heads for its next stop from the first carriage. It takes branches normally while the rest emerge, even when a rear locomotive pushes the wagons out first. Logistic train networks still count a train in transit as on its delivery.
4. **Chained gates:** A train can be longer than the track between two station gates. Its front can enter a second gate while its rear is still emerging from the first. This works across any number of gates, as long as each next gate accepts the train.
5. **Blocked exits and collisions:** If the emerging train slows or stops before its tail clears the ring (a red signal, parked train, station, or dead end), the gate pushes it straight forward until every carriage is clear. If the front hits something that cannot move, any carriages still in the ring or not yet emerged collide and are destroyed with their cargo. Seated drivers are thrown clear onto the platform.
6. **Shutdown:** At timeout or manual or circuit deactivation, accepted trains finish crossing. If power fails, the carriage straddling the sending veil explodes with its cargo. A gap between carriages costs neither carriage. The rear stops at the sender. Carriages already through finish crossing. In two-way mode this applies in both directions.
7. **Gate destruction:** Carriages on the destroyed gate's tracks are wrecked. Carriages outside the gates keep their schedules. If only the departure gate is destroyed, carriages already in transit still arrive. If the receiver or both gates are destroyed, all drivers still in transit on that train land together on foot at a random site on a visited surface. Their locomotives, wagons, and cargo are lost. Burning wreckage scatters around the survivors. The flames cannot spread or injure them.

For example, if the receiving gate is destroyed while a locomotive and two wagons are in transit, three wrecks land together. A driver in the locomotive and another in the last wagon arrive at the same site. A fourth carriage still outside the departure gate stays behind.

**Tip:** On the arrival side, place the first rail signal at least one longest-train length past the gate. The track between the gate and that signal then always has room for an arriving train. Place junctions and stations after it.

The video below shows an arrival with too little free track. The wagons still in the gate when the train stops are destroyed.

https://github.com/user-attachments/assets/327e9706-8cbd-4cf7-bd67-c6efa6742ae1



## Logistic train networks

Station gates work with LTN and Cybersyn 2 automatically. For regular deliveries, use a fixed two-way connection or separate one-way connections for outbound and return traffic.

### Shared routing rules

Both supported dispatchers route across planets in the same way:

- **Multi-hop networks:** Planets linked by paired station gates form one rail network, directly or through other planets (such as Nauvis ↔ Fulgora ↔ Aquilo). Dispatchers route trains through every gate on the way to providers and requesters, and back to their depots.
- **Route choice:** The route with the **fewest gate hops** always wins. Among routes with equal hops, Factorio's train pathfinder picks the one with the lowest track penalty. Unreachable rail islands are skipped in favor of longer reachable routes.
- **Gate state is ignored:** Links stay active whether gates are open, closed, unpowered, or frozen. A dispatched train waits at a closed gate's red entry signal until it opens.
- **Destination changes:** Like any other train, a dispatched train takes the connection open when it enters the gate. Changing the exit does not rewrite the train's schedule. If its next stop is unreachable, the train can stop on the arrival track with "No path" and block following trains.
- **Unique station names:** Each station gate needs a name that no other train stop on its planet uses. A gate with a duplicate name is left out of automated routing until it is renamed.
- **Reachable tracks:** Single-headed trains must be able to drive forward out of each arrival gate to their target stop or depot. Use locomotives at both ends where tracks end in dead-end bays.

### LTN – Logistic Train Network

With [LTN – Logistic Train Network](https://mods.factorio.com/mod/LogisticTrainNetwork) (2.7.1 or newer) installed:

- Deliveries need a route in both directions. For example, one gate pair can send trains from Nauvis to Vulcanus and another can bring them back.
- Gate pairs serve all LTN networks at once. LTN Encoded Network IDs on depots, providers, and requesters still decide which stops serve each other.
- For a depot on one planet to send empty trains to a provider on another, enable LTN's **Advanced cross-surface delivery** map setting.

### Cybersyn 2

With [Cybersyn 2](https://mods.factorio.com/mod/cybersyn2) (0.6.1 or newer) installed:

- Connected planets share one Cybersyn 2 surface topology. Network masks work normally. Leave manual topology signals unset on train groups and stations that should use gates, because a custom topology overrides the shared one.
- While passing through gates, a dispatched train leaves its Cybersyn 2 train group for a while. Its schedule then shows the gate hops and target stop. It rejoins its group after the last gate.
- The original Project Cybersyn is not supported. It has no cross-surface API for other mods.

## Compatibility and technical details

- **Dependencies:** `base >= 2.1.0`. Space Age (`space-age >= 2.1.0`) is optional: with it, gates use Space Age materials and science, freeze on Aquilo, and cannot be built without gravity. Optional integrations turn on automatically with `LogisticTrainNetwork >= 2.7.1` or `cybersyn2 >= 0.6.1`.
- **Other mods:** Overhaul mods can replace the construction materials, kit recipe, and research costs. Site deliveries are rounded up to whole stacks.
- **Existing saves:** Gate pairings and station lines from earlier versions are kept. A 0.1 circuit condition still controls activation. Address selection and readouts start off on those gates, so existing wires keep their original purpose. Removing a mod clears its missing signals and disables conditions that used them.
- **Technical references:**
  - [Stargate architecture and grid geometry](docs/architecture.md): in-game appearance, rail grid alignment, exact-stack construction slots, ground artwork and elevated arch, collision barriers, and Aquilo frost.
  - [Kawoosh animation](docs/kawoosh.md): how the mist forms, obscures the tracks, and settles into the active veil.
  - [Gate sounds](docs/architecture.md#gate-sounds): playback levels, timing, and how the sounds overlap.
  - [Portal transit and emergency landings](docs/portal-transit.md): cross-surface cutscenes, vehicle and unit transfer, and choosing solid ground in uncharted areas.
  - [Stargate railway mechanics](docs/railway.md): stop braking geometry, carriage cloning, coupling guards at high speed, chaining several gates, curved-approach rendering quirks, and a comparison with RiftRail and the Space Exploration space elevator.
  - [Logistic train dispatcher integration](docs/logistic-trains.md): connected surface graphs, multi-hop pathfinding, LTN schedule injection, and the Cybersyn 2 plugin.
  - [Power bank mechanics](../docs/power.md): shared capacitor model, self-discharge, and surplus sharing.
  - [Remaining plan](PLAN.md): planned Homecoming Journey hooks and future evaluations.
- **Asset attribution:** Scripts in this repository generate the construction stages, ring and track sprites, remnants, map markers, GUI track diagrams, icons, and gate sounds. The crossing sounds use two CC0 recordings from Freesound: [Underwater Movement](https://freesound.org/people/Tim_Verberne/sounds/484187/) by Tim_Verberne and [Underwater Submerge Transition](https://freesound.org/people/KolbyRFX/sounds/852167/) by KolbyRFX. The electric arcs use the Tesla turret beam graphics from Space Age, or the Destroyer's electric beam from the base game without it. Each bolt plays the base game's accumulator window closing sound.
