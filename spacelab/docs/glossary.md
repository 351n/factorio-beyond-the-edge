# Space Lab glossary

This glossary fixes the terms and descriptions used for Space Lab in every text. The [writing guide](../../docs/writing-guide.md) has the general rules on style, structure, and shared terms.

## Approved descriptions

Use these texts word for word. When one changes, update every place listed with it in the same change.

**One-line summary.** Used in `info.json` (`description`), `strings.cfg` (`[mod-description]`), the Mod Portal summary, and the opening line of the Mod Portal description.

> Adds asteroid recipes, the mineral Flurolite, and the Growth Facility, so that space platforms can produce all 12 science packs without supplies from planets.

**Growth Facility description.** Used in `strings.cfg` for the entity.

> Grows Yumako and Jellynut from seeds and multiplies biter and pentapod eggs. Products do not spoil until they are removed.

## Preferred terms

| Concept | Use | Avoid | Notes |
| --- | --- | --- | --- |
| The building | **Growth Facility**, or **facility** after the first mention | bioreactor, bio-lab, greenhouse | |
| Its glass containers | **vats** | cloning vats, tanks, capsules, chambers | Only needed in the background section and technical docs. |
| Growing fruit | **grow**; recipe names use **Cultivation** | farm, harvest | |
| Producing eggs | **multiply**; recipe names use **Incubation** | clone, breed, hatch | One egg goes in and 19 come out. |
| The new mineral | **Flurolite**, a **rare mineral** | trace mineral, feedstock, ore | It comes from every type of asteroid chunk, not only from promethium. It is never mined on planets. |
| Crushing for stone | **stone-focused crushing** | bulk crushing, tier 1 | |
| Crushing for Flurolite | **Flurolite-focused crushing** | fine crushing, tier 2 | |
| Promethium chunk recipe | **Shattered Synthesis** | promethium crushing | "Red asteroids" is fine on the Mod Portal, together with "promethium". |
| Flurolite processing | **condensation**, **lithium-focused** or **fluorine-focused** | splitting, cracking | |
| The four planetary packs | **Agricultural, Cryogenic, Electromagnetic, and Metallurgic Science Packs** | regional science packs | List them by name at least once. |
| Removing the planet limit | "can be crafted on space platforms" | surface conditions, lifted restrictions | "Surface conditions" is an engine term for technical docs. |
| Chance outputs | "5% Flurolite" | rolls, trace yield | |

The manual capitalizes recipe names in bold and in tables. The locale uses Factorio's sentence case, such as "Yumako cultivation".

## Describing what the mod does

- **Main feature:** a platform that produces all 12 science packs without supplies from planets.
- On the Mod Portal, list the features in this order: Shattered Synthesis, Growth Facility, science packs in orbit, then the other recipes.
- Describe a recipe by what goes in and what comes out. Do not explain why it is useful.
- Give growth times with the building's crafting speed included, and say so.
- Name efficiency modules as the only modules the Growth Facility accepts.
- Keep chemistry and biology in the **Scientific background** section of the manual. Do not repeat them in recipes or tooltips.
