# Power bank mechanics

The [Warp Drive](../warp-drive/README.md) and the [Stargate](../stargate/README.md) use up to several gigawatts. A consumer with a fixed demand of that size would slow down every other machine on the network whenever power is short. Both machines therefore draw power through an internal **power bank** that uses only spare power.

This document explains how a power bank stores and loses energy, how it activates, and how it shares spare power with other machines. The Warp Drive manual calls the stored energy the **warp reserve**. The Stargate manual calls it the **capacitor bank**.

## Capacitor storage and self-discharge

Each power bank stores up to its **capacity** $C$ in joules. Unlike an accumulator, it supplies only its own machine. Stored energy never flows back into the electric network, and the bank does not appear in the network's accumulator charge bar.

The bank loses **0.5% of its current charge every second**, whether the machine is idle or running:

$$
P_{\mathrm{leak}} = \lambda E, \qquad \lambda = 0.005\ \mathrm{s^{-1}}
$$

The loss is proportional to the stored energy $E$, so a full bank loses the most. Without power, the charge decays exponentially:

$$
E(t) = E_0\,e^{-\lambda t}
$$

An unpowered bank falls to **37%** charge after **200 s** and to **5%** after **10 minutes** (600 s). Keeping an idle bank full takes a constant $\lambda C$ from the network.

While active, the bank supplies the machine's continuous **operating load** $L$ (wormhole upkeep for a Stargate, or warp support for a Warp Drive) alongside self-discharge, replenished by whatever power $P_{\mathrm{in}}$ the electric network delivers:

$$
\frac{dE}{dt} = P_{\mathrm{in}} - L - \lambda E, \qquad 0 \leq E \leq C
$$

## Activation and outage reserve

Both machines require a **full** capacitor ($E = C$) and spend **80%** of capacity on activation. Warp Drive spends it immediately. Stargate draws it from the store over one second with no grid refill. The wormhole then forms for 3.2 seconds with only leakage replacement. Ignoring leakage, the operating reserve is:

$$
E_{\mathrm{initial}} = (1 - \alpha)\,C = 0.2\,C
$$

If grid power fails completely ($P_{\mathrm{in}} = 0$), the machine continues operating from its remaining charge $E$ until the capacitor reaches 0 J, lasting:

$$
t_{\mathrm{cover}} = \frac{1}{\lambda}\ln\!\left(1 + \frac{\lambda E}{L}\right) \;\approx\; \frac{E}{L + \tfrac{1}{2}\lambda E}
$$

As spare power refills the bank toward $C$ during operation, $t_{\mathrm{cover}}$ grows, so the machine can run longer without power.

## Stargate and Warp Drive parameters

A bank never requests more power from the electric network than its maximum draw ceiling:

$$
P_{\max} = L + \lambda C + R
$$

where $R$ is the **refill allowance**, the extra power that restores the energy spent on activation. A full bank draws only $L + \lambda C$.

| Parameter | Stargate | Warp Drive (platform of mass $m$ in kg) |
| --- | --- | --- |
| **Capacity ($C$)** | 10 GJ | $m \cdot 100\ \mathrm{J/kg}$ |
| **Full self-discharge ($\lambda C$)** | 50 MW | $m \cdot 0.5\ \mathrm{W/kg}$ |
| **Idle trickle (keep charged)** | 50 MW | none |
| **Charging closed ($L = 0$)** | $R = 1\ \mathrm{GW}$ → up to 1.05 GW | $R = m \cdot 10\ \mathrm{W/kg}$ → up to $m \cdot 10.5\ \mathrm{W/kg}$ |
| **Activation expenditure (80%)** | 8 GJ spent, 2 GJ retained | $m \cdot 80\ \mathrm{J/kg}$ spent, $m \cdot 20\ \mathrm{J/kg}$ retained |
| **Operating load ($L$)** | 1 GW (open wormhole) | $m \cdot 10\ \mathrm{W/kg}$ per warp level $\ell$ |
| **Operating refill ($R$)** | 200 MW → up to 1.25 GW | $m \cdot 10\ \mathrm{W/kg}$ (plus next level's support while climbing) |
| **Steady draw when full ($L + \lambda C$)** | 1.05 GW | $(\ell \cdot 10 + 0.5)\,m\ \mathrm{W/kg}$ |

With enough spare power, charging an empty bank from 0% to 100% takes $\frac{1}{\lambda}\ln\!\left(\frac{R + \lambda C}{R}\right) \approx 9.8\ \mathrm{s}$ on both machines. Replenishing the 80% activation expenditure while running takes roughly **37 s** on a Stargate and **8 s** on a Warp Drive.

![Stargate power cycle](power/stargate-cycle.svg)

*Stargate power cycle: the gate stays full at 50 MW until activation at 15 s. Discharge ends at 16 s with about 2 GJ left. The gate opens for traffic at 19.2 s. The gate draws up to 1.25 GW while refilling and settles to 1.05 GW once full.*

![Warp Drive power cycle](power/warp-drive-cycle.svg)

*Warp Drive power cycle on a 10,000 t platform: charges its 1 GJ capacitor at 105 MW, enters warp, and climbs 0.5 levels/s to Warp-5 while refilling the reserve, settling at 505 MW (500 MW support + 5 MW leakage).*

## Sharing spare power

In Factorio, when demand exceeds generation, all secondary-priority consumers receive the same fraction of the power they request. If a Stargate requested **1.25 GW** at once on a **500 MW** network, every machine on it would slow down.

Instead, each power bank **probes** for spare power by adjusting its power request $Q$ every tick (1/60 s):

- **Fully satisfied ($P_{\mathrm{in}} \geq 0.999\,Q$):** Demand steps upward by $s$, and the step size accelerates by 10% per satisfied tick from **10 MW** up to **50 MW**:

$$
Q \leftarrow Q + s, \qquad s \leftarrow \min(1.1\,s,\ 50\ \mathrm{MW})
$$

- **Grid shortfall ($P_{\mathrm{in}} < 0.999\,Q$):** The grid was overloaded. Demand backs off below delivered power by the greater of $s$ or twice the shortfall (floored at half of delivered power), resets $s$ to **10 MW**, and **holds steady for 2 s** before probing upward again:

$$
Q \leftarrow \max\!\Big(\tfrac{1}{2}P_{\mathrm{in}},\ \min\!\big(P_{\mathrm{in}},\ Q - \max(s,\ 2\,(Q - P_{\mathrm{in}}))\big)\Big), \qquad s \leftarrow 10\ \mathrm{MW}
$$

Backing off by twice the bank's own shortfall also makes up for the power the factory machines were missing. They are fully powered again within one or two ticks. Upon warp activation, $s$ resets to **50 MW**. Stargate instead resumes the adaptive request when the wormhole has formed.

![Three gates sharing spare power](power/shared-gates.svg)

*Three Stargates activate 0.33 s apart next to a 300 MW factory with 200 MW of spare power. The factory loses a little power for a single tick every 2 s while the three gates divide the rest.*

In headless in-game verification with three Stargates competing for **100 MW** of spare power alongside a **300 MW** factory load, the factory retains **99.97%** of its required energy and the gates receive roughly **80%** of the spare power (95–99% with a single gate or with plenty of spare power).

## Practical grid behavior

- **Steam turbines, nuclear, and fusion generators** throttle output to match demand, so their unused capacity counts as spare power: a charging bank raises their output without slowing factory machines.
- **Solar panels** contribute whatever power remains above active factory demand.
- **Accumulators** sit at tertiary priority below secondary consumers. When generators alone cannot cover $Q$, accumulators discharge to satisfy the power bank like for any other machine. A Stargate left open at night on a network of solar panels and accumulators therefore drains the accumulators.
- **Arrival order:** Because banks back off proportionally to current draw, an earlier-activated gate keeps a larger share of limited spare power than gates switched on later, though their combined draw tracks total grid headroom closely.
- **Steady-state handoff:** Once a bank has remained 100% full and fully satisfied for **5 s**, per-tick script probing suspends completely and Factorio's native C++ electric network handles the constant $L + \lambda C$ draw directly. Network power statistics are checked once per second (10 ticks during active warp); if any shortfall occurs, the deficit is deducted from $E$ and per-tick adaptive probing resumes within a second.

## Implementation notes

The power bank is implemented in `warp-drive/scripts/power_bank.lua` and mirrored verbatim in `stargate/scripts/power_bank.lua` (since Factorio mods are packaged independently; charts are generated from the same equations by `tools/power-charts.py`, and sharing dynamics are modeled in `stargate/tests/power-model.py`):

- **Hidden `secondary-input` interface:** Factorio displays any `tertiary` electric interface buffer inside the network's accumulator bar even when `output_flow_limit = 0`. Both mods therefore use a hidden `electric-energy-interface` configured as `secondary-input` with a `1`-tick `electric_buffer_size`, drained into `bank.charge` in script `storage` each active tick. Using a multi-tick buffer drained less frequently caused `input_flow_limit` spikes that dipped grid satisfaction.
- **Direct steady mode:** In steady draw, the interface's `power_usage` is set to the exact steady load with a `1`-tick buffer so that active gates and steady `1 GW` tachyon detectors leave `on_tick` entirely. Network delivery is verified by comparing summed `PowerBank.expected` joules against `electric_network.parent_network.statistics.get_input_count(...)`. Switched-off gates zero their interface immediately and evaluate exponential self-discharge analytically from `decay_from` when inspected or re-enabled.
- **Why local probing beats reading `flow_last_tick`:** Querying network spare capacity directly caused multiple banks on the same grid to observe identical spare headroom on the same tick and oscillate against one another. Independent additive-increase / multiplicative-backoff probing converges without cross-entity coordination.
