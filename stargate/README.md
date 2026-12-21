# Beyond the Edge: Stargate

**Beyond the Edge: Stargate** is a standalone mod for **Factorio**, with or without the **Space Age** expansion. It adds Stargates that players build on their planets. Activating a gate opens a wormhole to its paired gate. Characters, vehicles, wildlife, and trains (manual or automated) cross it instantly. Travel is one-way, from the sending gate to the receiving gate, until two-way travel is researched. Without Space Age, gates connect places on Nauvis and surfaces added by other mods.

The mod adds:
- **Stargates**: permanent buildings that open wormholes to each other.
- A construction process in two steps. A <img src="../docs/icons/bte-stargate-construction-kit.png" width="24" height="24" alt=""> **Stargate Construction Kit**, which fits in one rocket, places a **Stargate Construction Site**. Once the bulk materials are delivered to the site, it turns into a gate.
- Ten technologies for construction, operating time, trains, circuit control, and two-way travel.

## How it works

1. Research **Stargates** and craft one **Stargate Construction Kit** for each gate. If both gates are on the same surface, **Multiple gates per surface** is also required.
2. Place the kit on a planet to create a **Construction Site**, then deliver the bulk materials to it. The gate assembles itself in 60 s.
3. In the gate window, select the other gate under **Destination**, then select **Activate**. The sending gate first charges its capacitors to the full **10 GJ** from spare network power, at up to **1 GW**. While the connection is open, it needs another **1 GW**. The receiving gate needs no power. On Aquilo, the sending gate also needs **1 MW** of heat.
4. With the **Deadly opening burst** map setting on, keep both gates and the area in front of them clear while the wormhole forms.
5. Walk or drive into the open gate. The first connection stays open for up to 5 minutes. Travel is one-way, from the sending gate to the receiving gate. To return, wait until the connection closes, either by deactivation at the sending gate or at the time limit. Then activate the other gate.
6. After **Stargate rail transit** research, a gate can become a train station that sends whole trains to its partner.

## Technologies

With Space Age, the **Stargates** technology unlocks once **10,000 <img src="../docs/icons/scrap.png" width="24" height="24" alt=""> scrap** has been mined on Fulgora. Scrap mined before the mod was installed also counts. The technology unlocks only the kit recipe. Its ingredients still need their own research.

The upgrades come in three tiers. Each tier adds science packs to the cost, so the strongest upgrades come last.

| Tier | Science packs with Space Age | Science packs without Space Age |
| --- | --- | --- |
| 1 | <img src="../docs/icons/automation-science-pack.png" width="24" height="24" alt=""> Automation, <img src="../docs/icons/logistic-science-pack.png" width="24" height="24" alt=""> Logistic, <img src="../docs/icons/chemical-science-pack.png" width="24" height="24" alt=""> Chemical, <img src="../docs/icons/production-science-pack.png" width="24" height="24" alt=""> Production, <img src="../docs/icons/utility-science-pack.png" width="24" height="24" alt=""> Utility, <img src="../docs/icons/space-science-pack.png" width="24" height="24" alt=""> Space, <img src="../docs/icons/metallurgic-science-pack.png" width="24" height="24" alt=""> Metallurgic, and <img src="../docs/icons/electromagnetic-science-pack.png" width="24" height="24" alt=""> Electromagnetic | <img src="../docs/icons/automation-science-pack.png" width="24" height="24" alt=""> Automation, <img src="../docs/icons/logistic-science-pack.png" width="24" height="24" alt=""> Logistic, <img src="../docs/icons/chemical-science-pack.png" width="24" height="24" alt=""> Chemical, and <img src="../docs/icons/space-science-pack.png" width="24" height="24" alt=""> Space |
| 2 | Tier 1, plus <img src="../docs/icons/agricultural-science-pack.png" width="24" height="24" alt=""> Agricultural and <img src="../docs/icons/cryogenic-science-pack.png" width="24" height="24" alt=""> Cryogenic | Tier 1, plus <img src="../docs/icons/production-science-pack.png" width="24" height="24" alt=""> Production and <img src="../docs/icons/utility-science-pack.png" width="24" height="24" alt=""> Utility |
| 3 | Tier 2, plus <img src="../docs/icons/promethium-science-pack.png" width="24" height="24" alt=""> Promethium | Same as tier 2 |

Without Space Age, the **Stargates** technology requires <img src="../docs/icons/technology/space-science-pack.png" width="24" height="24" alt=""> Space Science Pack and the three tier 3 module technologies (Speed, Productivity, and Efficiency Module 3). It costs all six base game science packs.

Each upgrade requires **Stargates** and the technologies that unlock its tier's science packs. The operating time upgrades are researched in order. **Double track Stargates** also requires **Stargate rail transit** and **Stargate duplex mode**.

| Technology | Tier | Cost | Unlocks |
| --- | --- | --- | --- |
| <img src="../docs/icons/technology/bte-stargate-experimental-gates.png" width="48" height="48" alt=""> Stargates | | Scrap milestone, or 1,000 × 60 s without Space Age | <img src="../docs/icons/bte-stargate-construction-kit.png" width="24" height="24" alt=""> Stargate Construction Kit, pairing, and one-way travel. |
| <img src="../docs/icons/technology/bte-stargate-operating-time-1.png" width="48" height="48" alt=""> Stargate operating time 1 | 1 | 2,000 × 60 s | Connections stay open for up to 10 minutes. |
| <img src="../docs/icons/technology/bte-stargate-circuit-control.png" width="48" height="48" alt=""> Stargate circuit control | 1 | 2,000 × 60 s | Destination selection, conditions, and readouts by circuit. |
| <img src="../docs/icons/technology/bte-stargate-rail-transit.png" width="48" height="48" alt=""> Stargate rail transit | 1 | 3,000 × 60 s | Single-track stations. |
| <img src="../docs/icons/technology/bte-stargate-operating-time-2.png" width="48" height="48" alt=""> Stargate operating time 2 | 2 | 3,000 × 60 s | 20 minutes. |
| <img src="../docs/icons/technology/bte-stargate-duplex.png" width="48" height="48" alt=""> Stargate duplex mode | 2 | 5,000 × 60 s | Two-way travel. |
| <img src="../docs/icons/technology/bte-stargate-operating-time-3.png" width="48" height="48" alt=""> Stargate operating time 3 | 2 | 4,000 × 60 s | 38 minutes. |
| <img src="../docs/icons/technology/bte-stargate-double-track.png" width="48" height="48" alt=""> Double track Stargates | 3 | 5,000 × 60 s | Separate arrival and departure tracks in two-way mode. |
| <img src="../docs/icons/technology/bte-stargate-unlimited.png" width="48" height="48" alt=""> Unlimited Stargate operating time | 3 | 5,000 × 60 s | No time limit. |
| <img src="../docs/icons/technology/bte-stargate-multiple-gates.png" width="48" height="48" alt=""> Multiple gates per surface | 3 | 10,000 × 60 s | More than one gate on a surface. |

## Construction

A gate is built in two steps. The kit carries the precision electronics and fits in one rocket. The heavy plates are delivered to the site on the ground.

At first, each surface can hold only **one gate**. A construction site takes that place from the moment it is placed, and a finished gate gives it up only when destroyed. A second gate on the same surface requires **Multiple gates per surface**. In multiplayer, the limit counts the gates of all forces together. The force placing the second gate needs the research itself, even if the owner of the first gate already has it.

### Stargate Construction Kit

Crafting a <img src="../docs/icons/bte-stargate-construction-kit.png" width="24" height="24" alt=""> **Stargate Construction Kit** takes **60 s**. Kits do not stack, and each weighs **1,000 kg**, a full rocket load.

| With Space Age | Without Space Age |
| --- | --- |
| <img src="../docs/icons/processing-unit.png" width="24" height="24" alt=""> 50 Processing Units | <img src="../docs/icons/processing-unit.png" width="24" height="24" alt=""> 50 Processing Units |
| <img src="../docs/icons/supercapacitor.png" width="24" height="24" alt=""> 10 Supercapacitors | <img src="../docs/icons/accumulator.png" width="24" height="24" alt=""> 20 Accumulators |
| <img src="../docs/icons/quality-module-3.png" width="24" height="24" alt=""> 8 Quality Module 3 (<img src="../docs/icons/speed-module-3.png" width="24" height="24" alt=""> 8 Speed Module 3 when Quality is disabled) | <img src="../docs/icons/speed-module-3.png" width="24" height="24" alt=""> 8 Speed Module 3 |
| <img src="../docs/icons/tungsten-plate.png" width="24" height="24" alt=""> 50 Tungsten Plates | <img src="../docs/icons/low-density-structure.png" width="24" height="24" alt=""> 50 Low Density Structures |
| <img src="../docs/icons/refined-concrete.png" width="24" height="24" alt=""> 100 Refined Concrete | <img src="../docs/icons/refined-concrete.png" width="24" height="24" alt=""> 100 Refined Concrete |
| <img src="../docs/icons/superconductor.png" width="24" height="24" alt=""> 50 Superconductors | <img src="../docs/icons/steel-plate.png" width="24" height="24" alt=""> 100 Steel Plates |
| <img src="../docs/icons/holmium-plate.png" width="24" height="24" alt=""> 50 Holmium Plates | |

### Site delivery and assembly

Placing the kit creates a **Stargate Construction Site**. With Space Age, it can be placed on any planet with gravity of at least 0.1 m/s², but not on a space platform. The site is a container and needs no power. It has **11 slots** with Space Age and **13 slots** without. Each slot accepts one material, up to exactly one stack, so the site never takes more than the gate needs. Materials can be delivered by hand, by inserter, or by robot.

| With Space Age | Amount | Slots | Without Space Age | Amount | Slots |
| --- | --- | --- | --- | --- | --- |
| <img src="../docs/icons/tungsten-plate.png" width="24" height="24" alt=""> Tungsten Plate | 250 | 5 | <img src="../docs/icons/steel-plate.png" width="24" height="24" alt=""> Steel Plate | 500 | 5 |
| <img src="../docs/icons/holmium-plate.png" width="24" height="24" alt=""> Holmium Plate | 300 | 3 | <img src="../docs/icons/low-density-structure.png" width="24" height="24" alt=""> Low Density Structure | 200 | 4 |
| <img src="../docs/icons/superconductor.png" width="24" height="24" alt=""> Superconductor | 200 | 1 | <img src="../docs/icons/processing-unit.png" width="24" height="24" alt=""> Processing Unit | 200 | 2 |
| <img src="../docs/icons/supercapacitor.png" width="24" height="24" alt=""> Supercapacitor | 200 | 2 | <img src="../docs/icons/accumulator.png" width="24" height="24" alt=""> Accumulator | 100 | 2 |
| **Total** | | **11** | **Total** | | **13** |

When every slot is full, the site uses up the materials and becomes an **Assembling Stargate**. After **60 s** of assembly, the finished **Stargate** replaces it.

**Note:** Mining a Construction Site returns the kit and all delivered materials. Once assembly starts, the gate is permanent. Neither an assembling nor a finished gate can be mined or deconstructed. Destroying the site or gate at any stage refunds nothing and leaves scorched remnants, which fade after 15 minutes.

### Specifications

| Property | <img src="../docs/icons/bte-stargate-construction-kit.png" width="48" height="48" alt=""><br>Construction Site | Assembling Stargate | Finished Stargate |
| --- | --- | --- | --- |
| **Dimensions** | 14×14 (2×2 rail grid) | 14×14 (2×2 rail grid) | 14×14 (2×2 rail grid) |
| **Health** | 3,000 | 5,000 | 20,000 |
| **Resistances** | 100% impact, 80% fire, 50% acid | 100% impact, 80% fire, 50% acid | 100% impact, 80% fire, 50% acid |
| **Placement** | Planetary surfaces (gravity ≥ 0.1 m/s²) | Automatic (60 s assembly) | Permanent (not minable or blueprintable) |
| **Aquilo heating** | Accepts materials while cold | Continues assembly while cold | Requires 1 MW from adjacent heat pipes |
| **Power bank** | None | None | 10 GJ capacitor bank (1 GW upkeep while open) |
| **Minable** | Refunds kit and all delivered items | No | No |

## Operation and travel

Selecting a destination and then **Activate** reserves both gates. The sending gate then charges its capacitors, unless they are already full.

A fully charged gate takes **4.2 s** to open. In the first second, it spends **8 GJ** while electric arcs strike across the ring.

The wormhole then forms over **3.2 s**. A ring of light closes inwards from the rim, and an unstable vortex, the **kawoosh**, bursts out of the gate. It looks like water, but it is a surge of raw energy. The vortex pulls back into the ring, which settles into a rippling blue surface. When the gate closes, the surface fades away over **1 s**.

**Opening hazard:** With the **Deadly opening burst** map setting on (it is off by default), every opening is dangerous at both gates. The burst strikes when the vortex reaches full length, about 1 s after the wormhole ignites. It covers the whole gate except its two back (north) rows, plus a strip 8 tiles wide and 6 tiles long in front of the gate (south). The strip's two far corner tiles are safe.
- **Destroyed:** vehicles, trains waiting at the entry signal, buildings, and trees.
- **Killed:** characters in the zone. They are held in place from ignition and die when the vortex strikes. The death screen names the Stargate as the cause.
- **Spared:** flooring, rails, rail signals, chain signals, and low objects such as belts, splitters, pipes, heat pipes, lamps, combinators, display panels, power switches, and land mines. Their wires survive too.
- **Ghosts:** the burst also removes construction ghosts in the zone, including those of the buildings it destroys, so robots do not rebuild them in its path.

Destroying a gate, open or closed, sets off explosions of different sizes across it and leaves its wreckage burning. This also happens to gates removed when a settings change allows only one gate per planet.

![An open Stargate: aqua ripples cross the ring above the concrete approach](docs/stargate-active.gif)

### Gate window

Selecting a finished gate opens its window. The title shows the gate's name, and its ID appears beside the name field. The header shows a live view of the gate, the current operation, and the connection timer. **Last shutdown** shows why the previous connection ended and how long it lasted. A gate keeps this record when it is paired with a different gate.

- **Name:** A new gate gets the next free name on its planet, such as *Nauvis gate 1*. Its **ID** is a separate number that no other gate in the game shares. Renaming a gate keeps its ID, and the ID of a destroyed gate is never reused.
- **Destination:** Chooses another gate by name. In multiplayer, the list shows only gates of the same force. The chosen gate's ID shows to the right of the list. Each gate keeps its own destination, so choosing one never changes another gate's choice, and several gates can share a destination.
  - Gates in another connection are marked **Busy**. A busy gate can still be chosen, and the window explains what it is doing. Activation then waits until that connection closes and all its crossings finish.
  - A gate cannot change its destination while it is connected or while crossings are still in transit.
  - A gate without a destination cannot open. When a gate is destroyed, every gate that had chosen it loses its destination.
- **Direction:** In **One-way** mode, only the gate that activates can send. In **Two-way** mode, both gates must be warm and fully charged before either one discharges. Each gate pays its own upkeep. If either gate freezes or runs out of power, both shut down.
- **Activate** connects the gate to its destination and locks the direction at both ends. While connected, the receiving gate shows which gate is sending to it, whatever destination it has chosen itself. **Deactivate** cancels activation or closes the connection. In one-way mode, only the sending gate can deactivate, and the receiving gate's button stays disabled. In two-way mode, either gate can. Unused charge stays in the capacitors. Both gates stay locked until every accepted crossing finishes.
- **Stored energy:** Shows this gate's charge in MJ. In two-way mode, where both gates send, it also shows the partner's charge. Hovering over a bar shows its power draw for upkeep, charging, and leakage. **Keep buffer charged**, below the bars, keeps the capacitors full with a steady **50 MW**, even while receiving a one-way connection. Without it, a one-way receiver draws no power.
- **Train station:** The bottom section chooses the track layout and shows a plan of it.
- **Header bar:** Shows the progress of the current phase: charging, the opening burst, the remaining operating time, or the cooldown.

### Operating time and cooldown

The operating time starts once the connection accepts departures. It counts game time, regardless of the planet's day and night, and traffic does not reset it. After shutdown, each sending gate cools down for 10% of the time it was open, up to 60 s. For example, a 90 s connection gives 9 s of cooldown, a 5-minute one gives 30 s, and a 38-minute one gives 60 s. Cancelling before the gate opens gives no cooldown.

The receiving gate of a one-way connection has no cooldown. It can start a return trip as soon as the last crossing finishes.

### Receiving only

In one-way mode, only the **sending** gate needs power and heat. Both ends of the wormhole open together. The receiving gate works even when frozen or off the grid. It draws **0 W** unless **Keep buffer charged** is on. With this option on, the receiving gate keeps its capacitors full during the connection.

- **Opening:** Both gates start their kawoosh at the same moment, after the sending gate's 1 s discharge. Both bursts are equally dangerous. Both gates settle 3.2 s later.
- **Receiving:** The open receiving gate blocks the passage between its towers from both sides. Travelers come out on its south side. Incoming trains pass through, but nothing can depart.
- **No cancelling:** The receiving gate stays open for the whole connection, even between arrivals. It cannot close the connection, by hand or by circuit. Only the sending gate, the time limit, or a power failure at the sending gate can close it.
- **Closing:** Both gates fade out together over **1 s**. A trip still in transit keeps the receiving gate open. It then closes **3 s** after the last traveler arrives or the last carriage clears the ring. Until it closes, nothing can depart from it.

For example, if the sending gate opens at 0 s and closes after 5 minutes, the receiving gate stays open for the whole 5 minutes, even if nobody crosses. If a car is still in transit when the sending gate closes, the receiving gate stays open until the car arrives, and then 3 s more.

### Control console

The console at the front west corner of the gate shows the gate's role from activation to shutdown:

| Console | Meaning |
| --- | --- |
| Green | Sending gate of a one-way connection |
| Red | Receiving gate of a one-way connection, including while it fades out after shutdown |
| Amber | Either gate of a two-way connection |

Without a connection, the console shows the same color as the status lights. The chevrons stay amber in every state.

### Circuit network

After **Stargate circuit control** research, red and green wires connect to the west tower. As on a roboport, every signal in the circuit section can be changed, and each signal picker shows its current value in its corner.

With **Set destination by signal** ticked, the destination signal (`G` by default) chooses a gate by ID without opening it. For example, `G=3` chooses gate ID 3. A missing or zero signal keeps the destination chosen by hand. A new value takes effect once the gate is no longer connected. The box starts unticked on a new gate.

**Activate if** and **Deactivate if** each compare a signal with a number. Each condition applies only while its box is ticked, and both start unticked on a new gate. Unticking a box keeps its signal, comparison, and number for later. For example, `X>0` activates the gate and `Y>0` closes the connection. Deactivation takes priority. Removing `X` does not close an open connection. While `X` stays on and `Y` is absent, the gate reopens after each cooldown.

With **Read stargate signals** ticked (the default), the gate outputs these values on the chosen signals:

| Default signal | Value |
| --- | --- |
| `E` | This gate's charge in whole MJ. Full capacitors give 10,000. |
| `A` | 1 on both gates while active, otherwise 0. |
| `T` | Whole seconds since the connection opened. |
| `R` | Seconds remaining, or −1 for unlimited operation. |
| `I` | Incoming travelers and carriages still in transit. A vehicle counts once, together with its crew. Each carriage counts separately. |
| `L` | Seconds since the last crossing at this gate in either direction. Before the first crossing, seconds since opening. |
| `D` | Gate ID of the chosen destination, or zero with no destination. |

Clearing a signal turns that reading off. Two readings on the same signal add up. Both gates of a connection report the same `A`, `T`, and `R`. While the gate is inactive, `T`, `R`, and `L` are zero, but `I` keeps counting arrivals. By default, an open gate stays open without traffic. **Deactivate if** `L>60` closes it after more than a minute without a crossing.

### Characters, vehicles, and wildlife

When the gate is closed, characters, cars, tanks, Spidertrons, and ground units can move freely across its floor and through the ring. Only the capacitor banks at the sides, the towers, and the corner cabinets block them.

A cyan halo marks each entry and exit: a tall oval around a character, and a circle around a vehicle. After arriving, a traveler must stay out of the ring for **1 s** before going back through the same gate. This delay applies only to that traveler at that gate.

Each crossing takes **5.2 s**. The camera shows each gate for 2.6 s. Skipping the cutscene moves the view but does not shorten the crossing. If both gates are destroyed during a crossing, characters and vehicles that are not on a train return near the gate they entered.

- **On foot:** A character walking in from the front crosses about one tile into the ring. The character steps out of the partner gate and walks 6.5 tiles south, clear of it.
- **Vehicles:** Cars, tanks, and Spidertrons cross once their center enters the ring, whether driven, carrying passengers, empty, or driven remotely. Crew, cargo, fuel, ammunition, and equipment grids travel with the vehicle.
  - A remote driver's view returns to the starting surface when the vehicle enters the gate.
  - Arriving vehicles face south and drive 6.5 tiles clear of the gate. Spidertrons lose their autopilot queue.
  - A vehicle that cannot exist on the destination surface stays at the starting gate.
- **Hostile wildlife:** Biters, spitters, and pentapods that wander into an open gate also cross to the partner gate. They come out south of it. Gates near active nests need defenses.

### Freezing on Aquilo

On planets that require heating, such as Aquilo, a finished gate needs **1 MW of heat** from adjacent heat pipes. For comparison, an assembling machine needs 100 kW and a Rocket Silo needs 300 kW.

Without heat, the gate freezes:
- Ice covers the gate and its status lights go dark.
- Charging stops, and the stored charge leaks away.
- The gate cannot open to send.

A frozen gate still **receives** travelers and trains from a warm partner. Construction Sites and Assembling Stargates keep accepting materials and assembling in the cold. They show frost while unheated, so the heat pipes can be checked before the gate is finished.

### Map settings

| Setting | Default | Effect |
| --- | --- | --- |
| **Deadly opening burst** | Off | The opening burst kills characters and destroys vehicles, trains, buildings, and trees on the gate and up to 6 tiles in front of it. |
| **Allow two-way travel** | On | Paired gates can send in both directions. |
| **Allow double tracks** | On | Two-way station gates can use separate arrival and departure tracks. |
| **Allow multiple gates per planet** | On | A planet can hold more than one gate. Turning it off destroys every gate except the oldest on each planet. |
| **Allow unlimited operation** | On | Connections can stay open with no time limit. Otherwise, they close after 38 minutes at most. |
| **Cheat: easy research for gate features** | Off | Every upgrade costs only tier 1 science packs. |

Each "Allow" setting also shows or hides the matching research. Turning one off takes that feature away from existing gates. Two-way pairs switch to one-way, double-track stations switch to single track once their tracks are clear, and every gate except the oldest on each planet is destroyed, whoever owns it. Research already completed works again when the setting is turned back on. Turning off only double tracks keeps two-way travel available.

With **Cheat: easy research for gate features** on, every upgrade costs only tier 1 science packs: 1,000 × 60 s, or 2,000 × 60 s for tier 3 upgrades. For example, Multiple gates per surface drops from 10,000 units with Promethium science to 2,000 units without it. In the research tree, their names end in **(Easy mode)**. The setting can be changed at any time. Completed upgrades stay completed either way. Research in progress keeps its share of the work, so an upgrade half done at 10,000 units is still half done at 2,000.

The **settings review** window lists each setting with its short description. Below the list, it previews what the chosen values would change in the current game, such as hidden research, destroyed gates, or stations switched to single track. If nothing existing would change, it says so. The window opens:
- For every player, when an update adds new settings. Saves from 0.1 keep the research their gates already use.
- For an admin who changes a setting under Mod settings, if the change would affect existing gates. The change then waits until the admin selects **Apply** in the review. Other setting changes take effect at once.

If the gates or sites due for removal change while the window is open, **Apply** first refreshes the preview. The admin must then confirm the new selection before anything is destroyed.

## Power consumption

Instead of drawing a fixed amount of power, each gate has its own **10 GJ superconducting capacitor bank**. The bank powers only its own gate. It never feeds power back into the grid and does not count as accumulator capacity.

| Gate state | Capacitor behavior | Network power draw |
| --- | --- | --- |
| **Idle** | Loses 0.5% of its charge per second (50 MW when full), falling to 37% in 200 s | 0 W (50 MW with **Keep buffer charged**) |
| **Receiving only** | No activation cost or upkeep. **Keep buffer charged** keeps the capacitors full. | 0 W by default. With the option on, up to 1.05 GW while charging and 50 MW when full. |
| **Charging (closed)** | Fills from 0 to 10 GJ in about 10 s with plenty of spare power | Up to 1.05 GW (1 GW charge + 50 MW leak) |
| **Opening** | Full capacitors spend 8 GJ in 1 s (8 GW), then the wormhole forms over 3.2 s | About 2 GJ remains, less normal leakage |
| **Open (refilling)** | Covers the 1 GW upkeep while refilling 8 GJ in about 37 s | Up to 1.25 GW (1 GW upkeep + 50 MW leak + 200 MW refill) |
| **Open (full)** | Holds 10 GJ steady | 1.05 GW (1 GW upkeep + 50 MW leak) |

In two-way mode, both banks charge at the same time. The first to fill keeps drawing enough power to replace leakage while the other charges.

The window estimates the time to full charge at the current power supply. Leakage rises with the charge. For example, a steady **10 MW** can charge an empty bank but can only sustain **2 GJ**. The window omits the estimate when the supply cannot cover **50 MW** of leakage at full charge or when the estimate exceeds one hour.

The bank protects factory production:
- It raises its demand gradually while the grid is **100%** satisfied.
- It backs off at once when generation falls short.
- Several gates on one grid share the spare power automatically.

If generators fall behind, accumulators on the grid still discharge into an open gate. If the bank drains to **0 J**, the gate closes. It must recharge to the full **10 GJ** before it can open again.

The status lights are cyan in normal operation. They turn yellow while the gate activates and the wormhole forms, and return to cyan once the gate is open. They turn red while charging, or when an open gate gets less than **1 GW**. A closed gate without power (off the grid, or on a network without generation) stays dark. A receiving gate lights up when it opens, even without power. Gates show no frozen or no-power icons. Instead, the frost, the dark lamps, and the gate window show these states. The [control console](#control-console) shows the gate's role in a connection.

Formulas, decay curves, and sharing charts: [Power bank mechanics](../docs/power.md).

## Train station mode

**Stargate rail transit** research enables the **Train station** selector in the gate window. Each layout lays ramped tracks through the gate. It also adds a hidden train stop named after the gate. Trains drive towards this stop but never stop at it.

Both gates of a pair need a station. A single track serves each direction in turn. Double tracks require **Double track Stargates** research and **Two-way** mode. Choosing a destination with double tracks switches the sending gate to two-way mode, if two-way travel is available. Changing the destination keeps two-way mode if the sending gate itself has double tracks. To select **One-way**, both stations must first return to single track or be switched off.

The station layout locks when the gate activates. It can change again once the connection has closed, all crossings have finished, and the gate is no longer receiving. The tracks must also be empty.

Across its 14-tile width, the gate has a 4-tile side platform, a 2-tile rail lane, a 2-tile center median, a second 2-tile rail lane, and another 4-tile side platform. Every construction stage snaps to the 2×2 rail grid, so rails built by players line up with the gate's tracks at its south edge.

- **Single track:** One central lane carries departures (northbound) and arrivals (southbound) in turn. A train cannot enter while another train is on the partner gate's track. Two trains waiting nose to nose at paired single-track gates deadlock unless there are passing sidings outside the gates.
- **Double track, right-hand or left-hand running:** Separate departure and arrival lanes, each 2 tiles from the center line and 4 tiles apart. Trains can run in both directions at the same time.

Clicking a station gate, or its station on the map, opens the gate window. Renaming the gate also renames its station.

Characters, vehicles, and wildlife can still use a station gate. They come out along the center median of a double-track gate, or beside the rail of a single-track gate.

### Cross-planet train schedules

Trains can only find paths on the planet they are on. For a trip to another planet, the schedule lists the local gate as a stop. The train passes through the open gate and then heads for its next stop on the other planet.

The schedule window lists only stations on the train's current planet, but it keeps stops that were added on another planet. A route between two planets is therefore set up in two steps:

1. On the first planet, add the local stations, then the gate leading to the second planet.
2. Send the train through the gate, automatically or by driving it. On the second planet, add the stations there, then the gate leading back.

For example, an iron plate train uses a two-way connection between **Nauvis Gate** and **Vulcanus Gate**:

| Stop | Planet | Action |
| --- | --- | --- |
| Iron Plate Pickup | Nauvis | Load iron plates. |
| Nauvis Gate | Nauvis | Pass through to Vulcanus. |
| Iron Plate Drop | Vulcanus | Unload iron plates. |
| Vulcanus Gate | Vulcanus | Pass through to Nauvis. |

If **Nauvis Gate** is open to Gleba instead, the train crosses to Gleba and looks for **Iron Plate Drop** there. If it cannot reach a stop with that name, Factorio reports "No path".

**Tip:** A train sent to a station on another planet reports "No path" if its schedule has no gate stop before that station. Driving the train through the gate by hand gets it moving again, but the schedule still needs the gate stop for the next trip.

### Signaling and transit rules

1. **Built-in entry signal:** Each gate has its own rail signal at the start of the departure lane. It follows the partner gate and shows whether the arrival side is free. It turns green only when all of these are true:
   - The gate is open.
   - The partner gate is a station, and no other train is coming out of it.
   - The rail block just past the partner gate's south exit is clear.
   - There is room in transit for the whole train. If the train does not fit, the signal stays red until it does. All gates together can hold 12,656 carriages in transit, including reserved places.

   Otherwise the signal is red, and automatic trains wait at it as usual, without "No path" alerts. Players cannot place signals inside the gate, and none are needed near it.
2. **Entering:** Trains drive towards the gate's hidden stop behind the ring. The gate takes a train at full speed once its front crosses the gate's south edge. A green signal reserved for the train does not guarantee entry on its own. A closed gate holds automatic trains. Manually driven trains ignore red signals, but a closed gate stops them before the ring.
   - On a single track, a barrier stops manual trains before the ring while a train is in transit. The barrier lifts when the first carriage is due. The arriving train emerges at speed even if another train is in its path.
3. **Transfer and arrival:** Locomotives and wagons enter the ring one at a time. Each carriage spends at least 5.2 seconds in transit. It comes out heading south as soon as there is room to couple to the carriage ahead.
   - The train keeps its cargo, fluid temperature, fuel, equipment grid, quality, health, color, train group, interrupts, and seated drivers.
   - A driver on board sees the departure gate and then the arrival gate. Skipping the cutscene moves the view to the arrival gate. The driver is back in the seat when the carriage comes out. Remote driving ends, as with vehicles.
   - An automatic train heads for its next stop as soon as its first carriage is out. It takes junctions normally while the rest of the train comes out, even when a rear locomotive pushes the wagons out first. Logistic train dispatchers still count a train in transit as on its delivery.
4. **Chained gates:** A train can be longer than the track between two station gates. Its front can enter a second gate while its rear is still coming out of the first. This works across any number of gates, as long as each gate along the way accepts the train.
5. **Blocked exits and collisions:** If an arriving train slows or stops before its last carriage clears the ring (at a red signal, a parked train, a station, or a dead end), the gate pushes it straight forward until every carriage is clear. If the front hits something that cannot move, carriages still in the ring or still in transit collide and are destroyed with their cargo. Drivers on board are thrown clear onto the platform.
6. **Shutdown:** When the time runs out, or the gate is deactivated by hand or by circuit, trains already accepted finish crossing. If the power fails instead, the carriage halfway through the sending gate explodes with its cargo. If the cut falls in a gap between carriages, no carriage is lost. The rest of the train stops at the sending gate, and carriages already through finish crossing. In two-way mode, this applies in both directions.
7. **Gate destruction:** Carriages on the destroyed gate's tracks are wrecked. Carriages outside the gates keep their schedules. If only the departure gate is destroyed, carriages already in transit still arrive. If the receiving gate or both gates are destroyed, all drivers still in transit on that train land together on foot at a random place on a surface they have visited. Their locomotives, wagons, and cargo are lost. Burning wreckage lands around the survivors, but its flames cannot spread or hurt them.

For example, if the receiving gate is destroyed while a locomotive and two wagons are in transit, three wrecks land together. A driver in the locomotive and another in the second wagon arrive at the same place. A fourth carriage still outside the departure gate stays behind.

**Tip:** On the arrival side, place the first rail signal at least the length of the longest train past the gate. The track before that signal then always has room for an arriving train. Place junctions and stations after it.

The video below shows an arrival with too little free track. The wagons still in the gate when the train stops are destroyed.

https://github.com/user-attachments/assets/327e9706-8cbd-4cf7-bd67-c6efa6742ae1



## Logistic train networks

Station gates work with LTN and Cybersyn 2 automatically. For regular deliveries, use a fixed two-way connection, or separate one-way connections for outbound and return traffic.

### Shared routing rules

Both supported dispatchers route trains across planets in the same way:

- **Multi-hop networks:** Planets joined by paired station gates form one rail network, either directly or through other planets (such as Nauvis ↔ Fulgora ↔ Aquilo). Dispatchers route trains through every gate on the way to providers and requesters, and back to their depots.
- **Route choice:** The route with the **fewest gate hops** always wins. Among routes with equal hops, Factorio's train pathfinder picks the one with the lowest track penalty. Unreachable rail islands are skipped in favor of longer reachable routes.
- **Gate state is ignored:** For routing, a gate pair always counts as a connection, whether its gates are open, closed, unpowered, or frozen. A dispatched train waits at a closed gate's red entry signal until the gate opens.
- **Destination changes:** Like any other train, a dispatched train goes wherever the gate is connected when it enters. Changing a gate's destination does not rewrite the train's schedule. If the next stop is then unreachable, the train can stop on the arrival track with "No path" and block the trains behind it.
- **Unique station names:** Each station gate needs a name that no other train stop on its planet uses. A gate with a duplicate name is left out of automated routing until it is renamed.
- **Reachable tracks:** Single-headed trains must be able to drive forward out of each arrival gate to their target stop or depot. Where tracks end in dead-end bays, use locomotives at both ends.

### LTN – Logistic Train Network

With [LTN – Logistic Train Network](https://mods.factorio.com/mod/LogisticTrainNetwork) (2.7.1 or newer) installed:

- Deliveries need a route in both directions. For example, one gate pair can send trains from Nauvis to Vulcanus and another can bring them back.
- Gate pairs serve all LTN networks at once. LTN Encoded Network IDs on depots, providers, and requesters still decide which stops serve each other.
- For a depot on one planet to send empty trains to a provider on another, enable LTN's **Advanced cross-surface delivery** map setting.

### Cybersyn 2

With [Cybersyn 2](https://mods.factorio.com/mod/cybersyn2) (0.6.1 or newer) installed:

- Connected planets share one Cybersyn 2 surface topology. Network masks work normally. Leave manual topology signals unset on train groups and stations that should use gates, because a custom topology overrides the shared one.
- While it passes through gates, a dispatched train temporarily leaves its Cybersyn 2 train group. Its schedule then shows the gate hops and the target stop. It rejoins its group after the last gate.
- The original Project Cybersyn is not supported. It has no cross-surface API for other mods.

## Compatibility and technical details

- **Dependencies:** `base >= 2.1.0`. Space Age (`space-age >= 2.1.0`) is optional. With it, gates use Space Age materials and science, freeze on Aquilo, and cannot be built without gravity. Optional integrations turn on automatically with `LogisticTrainNetwork >= 2.7.1` or `cybersyn2 >= 0.6.1`.
- **Other mods:** Overhaul mods can replace the construction materials, kit recipe, and research costs. Site deliveries are rounded up to whole stacks.
- **Existing saves:** Gate pairings and station tracks from earlier versions are kept. A circuit condition from 0.1 still controls activation. Destination selection by signal and readouts start turned off on those gates, so existing wires keep their original purpose. Removing a mod clears the signals it provided and turns off conditions that used them.
- **Technical references:**
  - [Stargate architecture and grid geometry](docs/architecture.md): in-game appearance, rail grid alignment, exact-stack construction slots, ground artwork and elevated arch, collision barriers, and Aquilo frost.
  - [Kawoosh animation](docs/kawoosh.md): how the mist forms, obscures the tracks, and settles into the open wormhole.
  - [Gate sounds](docs/architecture.md#gate-sounds): playback levels, timing, and how the sounds overlap.
  - [Portal transit and emergency landings](docs/portal-transit.md): cross-surface cutscenes, vehicle and unit transfer, and choosing solid ground in uncharted areas.
  - [Stargate railway mechanics](docs/railway.md): stop braking geometry, carriage cloning, coupling guards at high speed, chaining several gates, curved-approach rendering quirks, and a comparison with RiftRail and the Space Exploration space elevator.
  - [Logistic train dispatcher integration](docs/logistic-trains.md): connected surface graphs, multi-hop pathfinding, LTN schedule injection, and the Cybersyn 2 plugin.
  - [Power bank mechanics](../docs/power.md): shared capacitor model, self-discharge, and surplus sharing.
  - [Remaining plan](PLAN.md): planned Homecoming Journey hooks and future evaluations.
- **Asset attribution:** Scripts in this repository generate the construction stages, ring and track sprites, remnants, map markers, GUI track diagrams, icons, and gate sounds. The crossing sounds use two CC0 recordings from Freesound: [Underwater Movement](https://freesound.org/people/Tim_Verberne/sounds/484187/) by Tim_Verberne and [Underwater Submerge Transition](https://freesound.org/people/KolbyRFX/sounds/852167/) by KolbyRFX. The electric arcs use the Tesla turret beam graphics from Space Age, or the Destroyer's electric beam from the base game without it. Each bolt plays the base game's accumulator window closing sound.
