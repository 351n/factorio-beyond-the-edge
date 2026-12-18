local Destinations = require("scripts.destinations")
local Progression = {}
local SPACE_AGE = script.active_mods["space-age"] ~= nil
local FIRST = "bte-stargate-experimental-gates"

-- Research that needs an "allow" map setting. Without it the research counts as missing and
-- stays hidden.
local REQUIRES = {
  duplex = {"allow-two-way"},
  ["double-track"] = {"allow-two-way", "allow-double-track"},
  ["multiple-gates"] = {"allow-multiple-gates"},
  unlimited = {"allow-unlimited"}
}
Progression.REQUIRES = REQUIRES

-- states: optional {setting = bool} to test settings before they are applied.
---@param key string
---@param states GateSettings?
---@return boolean
function Progression.banned(key, states)
  for _, name in ipairs(REQUIRES[key] or {}) do
    local value = states and states[name]
    if value == nil then value = settings.global["bte-stargate-" .. name].value == true end
    if not value then return true end
  end
  return false
end

---@param force LuaForce
---@param key string
---@return boolean
function Progression.has(force, key)
  local tech = force.technologies["bte-stargate-" .. key]
  return tech and tech.researched and not Progression.banned(key) or false
end

-- Keep features already in use in 0.1 saves. These are permanent research completions;
-- map settings can hide them and suspend their effects without erasing progress.
---@param force LuaForce
---@param key string
function Progression.grant_legacy(force, key)
  local tech = force.technologies["bte-stargate-" .. key]
  if tech and not tech.researched then tech.researched = true end
end

-- A disabled technology is hidden from the tree (visible_when_disabled is false by default).
function Progression.apply_settings()
  for _, force in pairs(game.forces) do
    for key in pairs(REQUIRES) do
      local tech = force.technologies["bte-stargate-" .. key]
      if tech then tech.enabled = not Progression.banned(key) end
    end
  end
end

-- Read the saved lifetime total, including production before the mod was installed.
function Progression.discover()
  if not SPACE_AGE then return end
  local surface = game.planets["fulgora"] and game.planets["fulgora"].surface
  if not surface then return end
  for _, force in pairs(game.forces) do
    local tech = force.technologies[FIRST]
    if tech and not tech.researched and tech.enabled then
      local stats = force.get_item_production_statistics(surface)
      if stats and stats.get_input_count("scrap") >= 10000 then force.script_trigger_research(FIRST) end
    end
  end
end

-- Capture one duration for both ends when the connection opens. Nil means unlimited.
---@param force LuaForce
---@return integer?
function Progression.limit(force)
  if Progression.has(force, "unlimited") then return nil end
  if Progression.has(force, "operating-time-3") then return 136800 end
  if Progression.has(force, "operating-time-2") then return 72000 end
  if Progression.has(force, "operating-time-1") then return 36000 end
  return 18000
end

-- Only checked at placement, never during adoption. Count the new entity separately from
-- existing reservations, including sites belonging to other forces or placed this tick.
---@param entity LuaEntity
---@return boolean
function Progression.may_build(entity)
  local surface, force = entity.surface, entity.force
  if Progression.has(force, "multiple-gates") then return true end
  local existing
  for _, other in pairs(surface.find_entities_filtered({name = {
      "bte-stargate-construction-site", "bte-stargate-assembling", "bte-stargate"}, limit = 3})) do
    if other ~= entity then
      if SPACE_AGE or existing or other.force ~= force then return false end
      existing = other
    end
  end
  if not existing then return true end
  return Progression.single_world(force, surface)
end

-- In a base game where the force knows only this world, it may keep a second gate here: a single-world
-- game needs both ends on one planet, even before the first gate is finished.
---@param force LuaForce
---@param surface LuaSurface
---@return boolean
function Progression.single_world(force, surface)
  if SPACE_AGE then return false end
  for _, world in pairs(Destinations.surfaces(force)) do
    if world ~= surface and (not prototypes.surface_property["gravity"] or world.get_property("gravity") >= 0.1) then
      return false
    end
  end
  return true
end

return Progression
