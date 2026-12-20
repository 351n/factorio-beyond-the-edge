local space_age = mods["space-age"] ~= nil

local packs = {
  {"automation-science-pack", 1}, {"logistic-science-pack", 1}, {"chemical-science-pack", 1},
  {"production-science-pack", 1}, {"utility-science-pack", 1}, {"space-science-pack", 1}
}
if space_age then
  for _, pack in pairs({"metallurgic-science-pack", "agricultural-science-pack", "electromagnetic-science-pack",
      "cryogenic-science-pack"}) do
    packs[#packs + 1] = {pack, 1}
  end
end

local base_icon = {icon = "__bte-stargate__/graphics/technology/stargate.png", icon_size = 256, scale = 0.5, shift = {0, 0}}

-- Keep the published name so old saves retain the kit and their research progress.
local first = {
  type = "technology", name = "bte-stargate-experimental-gates",
  icon = base_icon.icon, icon_size = 256, order = "z-stargate-a",
  effects = {{type = "unlock-recipe", recipe = "bte-stargate-construction-kit"}}
}
if space_age then
  first.research_trigger = {type = "scripted", icon = "__space-age__/graphics/icons/scrap.png",
    trigger_description = {"bte-stargate-technology.scrap"}}
else
  first.prerequisites = {"space-science-pack", "speed-module-3", "productivity-module-3", "efficiency-module-3"}
  first.unit = {count = 1000, time = 60, ingredients = packs}
end
data:extend({first})

-- Upgrades come in three tiers. Each tier adds science packs and the technologies that unlock them, so
-- the tree never offers research that no lab can run yet: Vulcanus and Fulgora first, matching the
-- kit's materials, then every planet, then promethium.
local tiers = space_age and {
  {"automation-science-pack", "logistic-science-pack", "chemical-science-pack", "production-science-pack",
    "utility-science-pack", "space-science-pack", "metallurgic-science-pack", "electromagnetic-science-pack"},
  {"agricultural-science-pack", "cryogenic-science-pack"},
  {"promethium-science-pack"},
} or {
  {"automation-science-pack", "logistic-science-pack", "chemical-science-pack", "space-science-pack"},
  {"production-science-pack", "utility-science-pack"},
  {},
}
-- In the base game the first technology already requires every pack technology up to tier 2.
local unlocks = space_age and {
  {"production-science-pack", "utility-science-pack", "metallurgic-science-pack", "electromagnetic-science-pack"},
  {"agricultural-science-pack", "cryogenic-science-pack"},
  {"promethium-science-pack"},
} or {{}, {}, {}}
local FINAL_TIER = #tiers

---@param tier integer
---@return [string, integer][], string[]
local function tier_packs(tier)
  local ingredients, roots = {}, {first.name}
  for i = 1, tier do
    for _, pack in pairs(tiers[i]) do ingredients[#ingredients + 1] = {pack, 1} end
    for _, tech in pairs(unlocks[i]) do roots[#roots + 1] = tech end
  end
  return ingredients, roots
end

---@param key string
---@param tier integer
---@param cost integer
---@param icon string Overlay drawn in the lower left corner, and the effect's icon.
---@param after string[]? Earlier upgrades; the tier's own pack technologies are added to them.
---@param icons table[]? Replaces the gate with the overlay.
---@return string
local function upgrade(key, tier, cost, icon, after, icons)
  local name = "bte-stargate-" .. key
  local ingredients, roots = tier_packs(tier)
  local prerequisites = roots
  if after then
    prerequisites = {table.unpack(after)}
    for _, tech in pairs(unlocks[tier]) do prerequisites[#prerequisites + 1] = tech end
  end
  local tech = {
    type = "technology", name = name, order = "z-stargate-b-" .. key,
    icons = icons or {base_icon, {icon = icon, icon_size = 64, scale = 0.65, shift = {-42, 42}}},
    prerequisites = prerequisites,
    effects = {{type = "nothing", effect_description = {"technology-description." .. name}, icon = icon, icon_size = 64}},
    unit = {count = cost, time = 60, ingredients = ingredients}
  }
  -- The "easy research" map setting (scripts/progression.lua) shows this twin instead: the same
  -- upgrade for tier 1 packs only, 1000 units (2000 in the final tier). It starts hidden, and the script
  -- keeps both versions researched together.
  local easy_ingredients, easy_roots = tier_packs(1)
  local easy_prerequisites = easy_roots
  if after then
    easy_prerequisites = {}
    for _, tech_name in pairs(after) do
      easy_prerequisites[#easy_prerequisites + 1] = (tech_name:gsub("^bte%-stargate%-", "bte-stargate-easy-"))
    end
  end
  local easy = table.deepcopy(tech)
  easy.name, easy.order = "bte-stargate-easy-" .. key, "z-stargate-c-" .. key
  -- "(Easy mode)" reminds players the cheat is on, and tells the versions apart if both show.
  easy.localised_name = {"bte-stargate-technology.easy-name", {"technology-name." .. name}}
  easy.localised_description = {"technology-description." .. name}
  easy.prerequisites, easy.enabled = easy_prerequisites, false
  easy.unit = {count = tier == FINAL_TIER and 2000 or 1000, time = 60, ingredients = easy_ingredients}
  data:extend({tech, easy})
  return name
end

local signal = "__base__/graphics/icons/signal/signal-hourglass.png"
local own = "__bte-stargate__/graphics/technology/"
local time1 = upgrade("operating-time-1", 1, 2000, signal)
upgrade("circuit-control", 1, 2000, "__base__/graphics/icons/decider-combinator.png")
local rail = upgrade("rail-transit", 1, 3000, "__base__/graphics/icons/train-stop.png")
local time2 = upgrade("operating-time-2", 2, 3000, signal, {time1})
local duplex = upgrade("duplex", 2, 5000, "__base__/graphics/icons/arrows/signal-rightwards-leftwards-arrow.png")
local time3 = upgrade("operating-time-3", 2, 4000, signal, {time2})
upgrade("double-track", 3, 5000, own .. "double-track.png", {rail, duplex}, {
  -- The tracks run into the ring as on a double-track gate, 7 tiles across at about 9 px a tile in
  -- the 128 px frame (see tools/sprites/stargate-tech-overlays.mjs).
  base_icon, {icon = own .. "double-track.png", icon_size = 64, scale = 1, shift = {0, 32}},
})
upgrade("unlimited", 3, 5000, own .. "infinity.png", {time3})
-- Three small gates and no corner overlay. The first layer sets the icon's frame, so a transparent
-- full-size gate keeps the others from being scaled to fit; the back gate is drawn before the front two.
---@param shift [number, number]
---@return table
local function small_gate(shift) return {icon = base_icon.icon, icon_size = 256, scale = 0.3, shift = shift} end
upgrade("multiple-gates", 3, 10000, "__bte-stargate__/graphics/icons/stargate.png", nil, {
  {icon = base_icon.icon, icon_size = 256, scale = 0.5, tint = {0, 0, 0, 0}},
  small_gate({0, -26}), small_gate({-34, 22}), small_gate({34, 22}),
})
