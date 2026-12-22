# Stargate terminology and writing guide

This guide fixes the words and descriptions used for Stargate in every player-facing text:

- The manual (`stargate/README.md`) and the Stargate section of the root `README.md`.
- `info.json`, the locale (`locale/en/strings.cfg`), and the GUI.
- The Mod Portal copy (`media-posts/stargate/mod-portal/portal.md`), video scripts, YouTube descriptions, and announcement posts.

The general writing rules in [`AGENTS.md`](../../AGENTS.md#documentation-rules) still apply. This guide adds the rules specific to Stargate.

## Approved descriptions

Use these texts word for word. When one changes, update every place listed with it in the same change.

**One-line summary.** Used in `info.json` (`description`), `strings.cfg` (`[mod-description]`), and the Mod Portal summary. The opening line of the Mod Portal description repeats it and may set **trains** in bold.

> Build Stargates on your planets and open a wormhole between paired gates. Characters, cars, tanks, Spidertrons, and even whole trains pass through and arrive instantly at the other gate.

**Manual lead.** Used as the first paragraph of `stargate/README.md`.

> **Beyond the Edge: Stargate** is a standalone mod for **Factorio**, with or without the **Space Age** expansion. It adds Stargates that players build on their planets. Activating a gate opens a wormhole to its paired gate. Characters, vehicles, wildlife, and trains (manual or automated) cross it instantly. Travel is one-way, from the sending gate to the receiving gate, until two-way travel is researched. Without Space Age, gates connect places on Nauvis and surfaces added by other mods.

**Root README lead.** Used as the first sentence of the Stargate section in the root `README.md`, followed by its bullet list.

> Adds Stargates that open wormholes between planets, for one-way travel or two-way travel after research.

## Voice by channel

| Channel | Voice |
| --- | --- |
| Manual and root `README.md` | Third person, in the style of the Factorio Wiki. Use "players", never "you", except in **Tip** notes. |
| `info.json`, locale mod description, Mod Portal summary | May address the player directly ("your planets"). One or two sentences. |
| GUI labels and tooltips | Short imperatives and plain statements. Match the button and field names exactly. |
| Mod Portal description, posts, video narration | May use "you". Keep the terms in this guide. |

## No references to the TV series

Do not mention the films or TV series, and do not compare the mod with them. Avoid phrases such as "as in the series", "like in the show", or "canon". Fans recognize the references on their own, and other players do not need them.

This also rules out show terms the mod does not use (see the table below), quotes, character names, and logos.

## Preferred terms

Use one name for each concept everywhere, including diagrams and GUI text.

| Concept | Use | Avoid | Notes |
| --- | --- | --- | --- |
| The building | **Stargate**, or **gate** after the first mention | portal, ring (for the whole building) | "Ring" means only the circular part between the towers. |
| Two gates that work together | **paired gate**, **partner gate**, **destination** (GUI field) | linked gate, connected gate | "Pair" is also the verb: "pair it with another gate". |
| Starting a connection | **activate**, **open** | dial, dialling, engage | **Activate** and **Deactivate** are the GUI buttons. |
| Ending a connection | **deactivate**, **close**, **shutdown** (noun) | hang up, disengage | |
| The link between two open gates | **wormhole** in descriptions; **connection** for its gameplay state (timer, operating time, cooldown) | portal, tunnel, bridge | "The connection closes after 5 minutes", not "the wormhole closes". |
| The open gate | **open gate**, **ring** (where travelers enter), **wormhole** (what forms when the gate opens) | veil, event horizon, puddle, portal surface | Players walk or drive "into the open gate" or "into the ring". For the look, say "rippling blue surface" or "rippling blue light". "Veil" stays an internal name in code and technical docs only. |
| The dangerous opening effect | **opening burst** | kawoosh (in rules and settings), explosion | The setting is **Deadly opening burst**. |
| The opening vortex | **kawoosh**, **unstable vortex** | water column, column of water | It looks like water, but it is a surge of raw energy. Use "kawoosh" only to describe the opening itself, as in the manual's activation section and [`kawoosh.md`](kawoosh.md). |
| Roles in a connection | **sending gate** (sender), **receiving gate** (receiver) | origin gate, outgoing gate, incoming gate | |
| Travel direction | **one-way**, **two-way** | duplex (except in the technology name), bidirectional | **Stargate duplex mode** is the technology name only. |
| Passing through a gate | **cross**, **pass through**, **crossing** (noun), **in transit** | teleport, warp, jump (in descriptions), step through (for trains or vehicles) | Characters walk, vehicles drive, and trains pass through. "Step" applies only to characters. |
| Anything that crosses | **traveler** for characters and vehicles; **train** and **carriage** for rolling stock | object, entity | `I` "Incoming objects" is an existing circuit label and stays as it is. |
| Energy store | **capacitor bank** or **capacitors**; **charge**; **stored energy** (GUI) | battery, accumulator | The shared model is the [power bank](../../docs/power.md). Use "power bank" only in technical docs. |
| Time limit | **operating time** | duration, uptime | Matches the technology names. |
| Rest after shutdown | **cooldown** | recharge time | |
| Rail feature | **train station mode**, **station gate**, **single track**, **double track** | rail gate, train gate | |
| The panel in the bottom left corner of the gate | **control panel** | console, west tower | It shows the gate's role. Circuit wires connect next to it. |
| Building process | **Stargate construction kit** (item), **Stargate construction site**, **Assembling Stargate** | blueprint, ghost | The manual capitalizes these names in bold prose. The locale uses Factorio's sentence case. |
| Where gates are built | **planet** | planetary surface, world | Use **surface** only where it matters: space platforms, or surfaces added by other mods. |

## Describing what the mod does

- Lead with what players build and what crosses: gates, characters, vehicles, wildlife, and trains.
- Name the vehicle types players know: cars, tanks, and Spidertrons. Name wagons only when it matters.
- Say "instantly" or "arrive at the other gate". Each crossing still takes 5.2 s of cutscene, so do not promise zero travel time in rules text.
- One-way travel is the default and two-way travel is a research upgrade. Say so whenever both modes appear in a summary.
- Do not use exclamation marks or asides such as "of course".

## Writing natural sentences

Write what players do and see, in the order they do it. Read each sentence aloud. If it sounds like a translated specification, rewrite it.

- **Say what really happens.** A construction site does not "collect" materials. It needs them, and it turns into a gate once they are delivered. Travel does not last 5 minutes. The connection stays open for 5 minutes.
- **Name the subject.** Prefer "the sending gate charges" to "charging occurs". Avoid noun stacks such as "the local receiving veil clears" or "outstanding transfers clear". Write "the gate is no longer receiving" or "the last crossing finishes".
- **Explain the whole action.** Do not leave a step implied. For a return trip, say that the connection must close first (by deactivation at the sending gate or at the time limit), and that the other gate then activates.
- **State requirements where they apply.** A setup step that activates a gate also gives its power needs: a full 10 GJ charge from spare power at up to 1 GW, then 1 GW while open.
- **Mention heat only in the Aquilo section.** Heating and freezing matter on one planet. Do not repeat them in other sections, summaries, tooltips, or technology descriptions. The status messages of a frozen gate are the only exception.
- **Keep conditions honest.** If a rule depends on a map setting, name the setting in the same sentence. For example, the opening burst is only dangerous with **Deadly opening burst** on.
- **Keep engine words out.** Write "players", not "the force", outside multiplayer rules. Write "planet", not "surface", unless the difference matters. Write "the same moment", not "the same tick".
- **Split long lists of conditions.** When a rule has several outcomes (destroyed, killed, spared), use a short bullet list.
- **Leave out presentation details.** The manual explains rules, not sounds or effects. Do not describe how many sound variants play, what a crossing sounds like, or how an animation is drawn. Keep those in the technical docs. Also leave out details that change nothing for players, such as a finished gate keeping the site's quality and health.
- **Keep settings short.** Give each map setting one short sentence about what it allows. Say once, not per setting, that an "Allow" setting hides its research when off. Mod settings and the settings review use the same description text.

## Multiplayer terms

Use **force** only in sentences that are explicitly about multiplayer, and introduce it with "In multiplayer". For example: "In multiplayer, the list shows only gates of the same force." In every other sentence, write "players" or name nobody.

## Spelling

Use American spelling, as Factorio does: color, center, behavior, signaling, traveler, stabilize. Some existing texts still use British forms ("colour", "travellers", "stabilises"); convert them when editing those lines.
