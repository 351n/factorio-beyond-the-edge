# Space Lab Plan

This file lists proposals that are not implemented. Shipped behavior lives in [`README.md`](README.md).

## Proposed: Ammonia from coal

**Status:** proposal, not implemented.

**Source:** a player comment on the demo video (1:49), translated from Russian:

> I think the recipe for making ammonia from stone, steam, and water is strange. A recipe of coal, steam, and sulfuric acid would make much more sense. Coal contains a lot of organic compounds that hold nitrogen, and sulfuric acid would make the recipe more complex and add one more use for sulfuric acid.

### Assessment

- Coal has some nitrogen in it. In the past, factories made ammonia by heating coal with steam.
- Coal can be made in orbit with the vanilla Coal Synthesis recipe (5 Carbon, 1 Sulfur, and 10 Water make 1 Coal). So a coal recipe works on space platforms and on planets.
- Sulfuric acid does not release ammonia. It binds it as ammonium sulfate, a fertilizer. To get the ammonia out, a base like Calcite is needed.
- The current Ammonia Extraction recipe (Stone, Water, and Steam) is also plausible. Some asteroids have ammonia locked in their rock, and samples from the asteroids Ryugu and Bennu show this.
- Plan: keep the current recipe and add a second one.

### Proposed recipe

| Recipe | Building | Ingredients | Products |
| --- | --- | --- | --- |
| **Coal Ammonia Extraction** | Cryogenic Plant | Coal, Steam, Calcite | Ammonia |

Amounts and crafting time are open. Each Coal already costs 5 Carbon and 1 Sulfur, so this recipe should cost more than the Stone recipe for the same Ammonia.

### Open questions

- Whether to add a second step so Sulfuric Acid is used, as the comment asks. Coal, Steam, and Sulfuric Acid would make ammonium sulfate, and Calcite would turn it into Ammonia. This adds a new item.
- Whether a Chemical Plant fits better than a Cryogenic Plant.
- Which technology unlocks the recipe.
