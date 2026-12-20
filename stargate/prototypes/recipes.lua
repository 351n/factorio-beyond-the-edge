---@type (RecipePrototype|RecipeCategory)[]
local recipes = {
  {
    type = "recipe",
    name = "bte-stargate-construction-kit",
    categories = {"crafting"},
    energy_required = 60,
    -- The scarce high-end parts and some of the structure; the bulk goes to the construction site
    -- (prototypes/construction.lua).
    -- Space Age materials when the expansion is present, otherwise the base game's highest tier.
    -- Space Age can run without Quality, so its quality modules then give way to speed modules, which
    -- like the rest of the kit need only Vulcanus and Fulgora research.
    ingredients = mods["space-age"] and {
      {type = "item", name = "processing-unit", amount = 50},
      {type = "item", name = "supercapacitor", amount = 10},
      {type = "item", name = mods["quality"] and "quality-module-3" or "speed-module-3", amount = 8},
      {type = "item", name = "tungsten-plate", amount = 50},
      {type = "item", name = "refined-concrete", amount = 100},
      {type = "item", name = "superconductor", amount = 50},
      {type = "item", name = "holmium-plate", amount = 50}
    } or {
      {type = "item", name = "processing-unit", amount = 50},
      {type = "item", name = "accumulator", amount = 20},
      {type = "item", name = "speed-module-3", amount = 8},
      {type = "item", name = "low-density-structure", amount = 50},
      {type = "item", name = "refined-concrete", amount = 100},
      {type = "item", name = "steel-plate", amount = 100}
    },
    results = {{type = "item", name = "bte-stargate-construction-kit", amount = 1}},
    main_product = "bte-stargate-construction-kit",
    enabled = false,
    subgroup = "space-related",
    order = "z[bte]-a[stargate]-a[construction-kit]"
  },
  -- The finished gate runs this empty recipe to loop its hum from charging until shutdown.
  {
    type = "recipe-category",
    name = "bte-stargate-portal"
  },
  {
    type = "recipe",
    name = "bte-stargate-portal",
    icon = "__bte-stargate__/graphics/icons/stargate.png",
    icon_size = 64,
    categories = {"bte-stargate-portal"},
    energy_required = 60,
    ingredients = {},
    results = {},
    enabled = true,
    hidden = true,
    hide_from_player_crafting = true
  }
}
data:extend(recipes)
