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

-- Scrap discovers the gates on Fulgora, before the other planets' science. Each first upgrade waits
-- for the science packs it costs, so the tree does not offer research that no lab can run yet.
local roots = {first.name}
if space_age then
  for _, pack in pairs({"metallurgic-science-pack", "agricultural-science-pack", "electromagnetic-science-pack",
      "cryogenic-science-pack"}) do
    roots[#roots + 1] = pack
  end
end

---@param key string
---@param cost integer
---@param item string
---@param prerequisites string[]?
---@return string
local function upgrade(key, cost, item, prerequisites)
  local icon = "__base__/graphics/icons/" .. item .. ".png"
  local name = "bte-stargate-" .. key
  data:extend({{
    type = "technology", name = name, order = "z-stargate-b-" .. key,
    icons = {base_icon, {icon = icon, icon_size = 64, scale = 0.65, shift = {-42, 42}}},
    prerequisites = prerequisites or roots,
    effects = {{type = "nothing", effect_description = {"technology-description." .. name}, icon = icon, icon_size = 64}},
    unit = {count = cost, time = 60, ingredients = packs}
  }})
  return name
end

local time1 = upgrade("operating-time-1", 500, "accumulator")
local time2 = upgrade("operating-time-2", 1000, "accumulator", {time1})
local time3 = upgrade("operating-time-3", 2000, "accumulator", {time2})
upgrade("unlimited", 10000, "nuclear-reactor", {time3})
upgrade("circuit-control", 1000, "decider-combinator")
upgrade("multiple-gates", 5000, "radar")
local rail = upgrade("rail-transit", 5000, "locomotive")
local duplex = upgrade("duplex", 2000, "processing-unit")
upgrade("double-track", 5000, "rail-signal", {rail, duplex})
