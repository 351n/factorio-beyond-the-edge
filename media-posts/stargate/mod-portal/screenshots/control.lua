-- Takes the Mod Portal gallery and thumbnail screenshots in a copy of the author's save
-- "Continents - trains demo 3" (screenshots.sh). Its gates on Nauvis, Gleba, and Fulgora are open.
local n = 0

---@param surface string
---@param position MapPosition
---@param size TilePosition
---@param zoom number
---@param daytime number
---@param name string
local function shot(surface, position, size, zoom, daytime, name)
  game.take_screenshot{surface = surface, position = position, resolution = size, zoom = zoom, daytime = daytime,
    show_entity_info = false, path = name .. ".png"}
end

-- A train on the Nauvis track that leads into the Nauvis-Fulgora gate (the left one of two).
---@return LuaEntity locomotive
local function train()
  local surface, first = game.surfaces["nauvis"], nil
  for i = 0, 5 do
    local car = assert(surface.create_entity{name = i == 0 and "locomotive" or i < 3 and "fluid-wagon" or "cargo-wagon",
      position = {102, -150 + i * 7}, direction = defines.direction.north, force = "player"})
    first = first or car
  end
  first.insert{name = "nuclear-fuel", count = 3}
  return first
end

-- The second train goes in while the first comes out on Fulgora, about 5 s after it left.
local SENT = {5, 330}
local lead, sent, spider

script.on_event(defines.events.on_tick, function()
  n = n + 1
  for _, tick in pairs(SENT) do
    if n == tick then lead, sent = train(), n end
  end
  -- Pushed until its locomotive is in the ring; the gate drives it from there.
  if lead and lead.valid and n < sent + 60 then lead.train.speed = 0.3 end
  if n == 5 then
    game.surfaces["gleba"].create_entity{name = "character", position = {235, -4.5}, force = "player"}
  elseif n == 60 then
    shot("gleba", {238, -11.5}, {1920, 1080}, 1.45, 0, "gleba")
    shot("nauvis", {344, -117.7}, {1152, 1152}, 1.8, 0, "thumbnail")
    -- Closer to the gate, it would walk in before the picture is taken.
    spider = game.surfaces["fulgora"].create_entity{name = "spidertron", position = {206, -299}, force = "player"}
  elseif n == 90 then
    shot("fulgora", {206, -308}, {1920, 1080}, 1.45, 0.42, "fulgora")
  elseif n == 95 then
    spider.destroy()
  elseif n == 440 then
    shot("nauvis", {104, -163}, {958, 1080}, 1, 0, "train-in")
    shot("fulgora", {206, -305}, {958, 1080}, 1, 0, "train-out")
  end
end)
