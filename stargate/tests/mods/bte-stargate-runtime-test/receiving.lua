-- Put a charged but disengaged station on the receiving end. Watch real movement, the power
-- interface, and the same veil companions across overlapping trips and the gap between them.
local Receiving = {}

local function call(method, ...)
  return remote.call("bte-stargate-test", method, ...)
end

local function effect(surface, name)
  for _, object in pairs(rendering.get_all_objects("bte-stargate")) do
    if object.surface == surface and object.type == "animation" and object.animation == "bte-stargate-" .. name then
      return object
    end
  end
end

local function walker(surface, x, y)
  return surface.create_entity({name = "character", position = {x, y}, force = "player"})
end

function Receiving.start(layout)
  local test = layout({id = "receive", trial = true, pairs = 1})
  storage.receiving_test = test
  call("set_enabled", test.b.unit_number, false)
  call("set_keep_charged", test.b.unit_number, true)
  test.legs = layout({id = "legs", trial = true, pairs = 1})
  call("set_enabled", test.legs.b.unit_number, false)
  call("set_keep_charged", test.legs.b.unit_number, true)
  local s = test.b.surface
  test.cap = s.find_entities_filtered({name = "bte-stargate-capacitor"})[1]
  for y = 9, 25, 2 do
    s.create_entity({name = "straight-rail", position = {-1, y}, direction = defines.direction.north, force = "player"})
  end
end

-- Spider legs can step over the whole block. Approach on autopilot from one side and command
-- a pentapod from the other. A second arrival interrupts the fade before the passage clears.
local function check_legs(pair, t, expect)
  local s, id = pair.b.surface, pair.b.unit_number
  if t == 1 then
    call("set_enabled", id, true)
    pair.first = walker(pair.a.surface, 1, 3)
  elseif t == 15 then
    pair.spider = s.create_entity({name = "spidertron", position = {1, 14}, force = "player"})
    pair.spider.autopilot_destination = {1, -20}
    if script.active_mods["space-age"] then
      pair.unit = s.create_entity({name = "small-strafer-pentapod", position = {1, -10}, force = "player"})
      pair.unit.commandable.set_command({type = defines.command.go_to_location, destination = {1, 20}, radius = 1,
        distraction = defines.distraction.none})
    end
  elseif t == 170 then
    expect("an approaching Spidertron cannot step over the receiving veil", pair.spider.position.y >= 4.5, true)
    if pair.unit then
      expect("a pentapod cannot pass from behind the receiving veil", pair.unit.position.y <= 2, true)
      pair.unit.destroy()
    end
  elseif t == 400 then
    expect("the incoming trip interrupted local activation", not call("is_open", id) and effect(s, "veil-fade-front") ~= nil, true)
    pair.second = walker(pair.a.surface, 1, 3)
  elseif t == 460 then
    expect("another trip during the fade reignites a single veil", effect(s, "kawoosh") ~= nil
      and not effect(s, "veil-fade-front") and s.count_entities_filtered({name = "bte-stargate-receive-block"}) == 1, true)
  elseif t == 700 then
    expect("a powered gate stays locked while receiving", not call("is_open", id) and pair.second.surface == s, true)
  elseif t == 850 then
    pair.spider.autopilot_destination = {1, -20}
  elseif t == 990 then
    expect("the Spidertron can cross once the receiving veil is gone", pair.spider.position.y < 2, true)
  end
end

function Receiving.tick(expect)
  local test = storage.receiving_test
  local id, s = test.b.unit_number, test.b.surface
  if not test.first then
    if not call("bank", id).direct or not call("is_open", test.a.unit_number) then return end
    test.inside = walker(s, 1, 3)
    test.car = s.create_entity({name = "car", position = {-0.5, 3}, force = "player"})
    test.driver = walker(s, -1, 6)
    test.car.set_driver(test.driver)
    test.south, test.north = walker(s, 3.5, 7), walker(s, -1.5, -1)
    test.first = walker(test.a.surface, 1, 3)
  elseif not test.start then
    if test.first.surface == test.a.surface then return end
    test.start = game.tick
    test.burst = effect(s, "kawoosh")
    expect("the receiving burst starts on entry", test.burst ~= nil, true)
    expect("a character in the ring is moved clear", test.inside.position.y < 2 or test.inside.position.y > 4.5, true)
    local box = test.car.bounding_box
    expect("a parked car moves clear with its driver", test.car.get_driver() == test.driver and
      (box.right_bottom.y <= 2 or box.left_top.y >= 4.5), true)
    test.inside.destroy()
    test.car.destroy()
    test.driver.destroy()
    call("set_enabled", id, true)
    expect("an incoming jump locks the engage switch", call("state", id).enabled, false)
    -- Already inside the red signal, where an automatic train can normally finish a reservation.
    local loco = s.create_entity({name = "locomotive", position = {-1, 7.5}, direction = defines.direction.north, force = "player"})
    loco.insert({name = "coal", count = 10})
    local schedule = loco.train.get_schedule()
    schedule.add_record({station = call("station", id).backer_name, wait_conditions = {}})
    schedule.add_record({station = "bte-test-wait-across", wait_conditions = {}})
    schedule.go_to_station(1)
    loco.train.manual_mode = false
    test.reverse = loco
  else
    local t = game.tick - test.start
    check_legs(test.legs, t, expect)
    if not test.closed then
      expect("the receiver cannot send", call("is_open", id), false)
      expect("the receiving station draws nothing even with keep charged", test.cap.input_flow_limit == 0 and test.cap.power_usage == 0, true)
      test.south.walking_state = {walking = true, direction = defines.direction.north}
      test.north.walking_state = {walking = true, direction = defines.direction.south}
    end
    if t == 90 then
      test.second = walker(test.a.surface, 1, 3)
    elseif t == 120 then
      expect("overlapping traffic does not restart the burst", test.burst.valid, true)
      expect("the south approach stops at the edge of the portal", test.south.position.y >= 4.5 and test.south.position.y < 5, true)
      expect("the north approach stops at the edge of the portal", test.north.position.y <= 2 and test.north.position.y > 1.5, true)
      expect("a reserved train cannot leave a receiving gate", test.reverse.valid and test.reverse.train.manual_mode and test.reverse.train.speed == 0, true)
    elseif t == 200 then
      expect("the first arrival is clear of the barrier", test.first.surface == s and test.first.position.y > 4.5, true)
      test.veil = s.find_entity("bte-stargate-veil-top", {1, 3})
      expect("the receiving burst gives way to the veil", test.veil ~= nil and not test.burst.valid, true)
    elseif t == 400 then
      expect("the grace period runs from the second arrival", test.second.surface == s and test.veil.valid, true)
      test.last = walker(test.a.surface, 1, 3)
    elseif t == 530 then
      expect("traffic on the way holds the veil past the last deadline", test.veil.valid and not effect(s, "kawoosh"), true)
    end
    if test.last and test.last.surface == s then
      test.arrival = test.arrival or game.tick
      local age = game.tick - test.arrival
      if age == 179 then
        expect("the same veil lasts three seconds after the last arrival", test.veil.valid, true)
        local flow = call("power_flow", id)
        expect("receiving has no power cost in the window", flow.charging + flow.upkeep + flow.leak, 0)
        expect("the capacitor only leaks", math.abs(call("charge", id) - (1 - 0.005 / 60) ^ t) < 0.001, true)
      elseif age == 181 then
        expect("both halves dissolve after three seconds", not test.veil.valid and effect(s, "veil-fade-front") ~= nil
          and effect(s, "veil-fade-back") ~= nil, true)
        call("set_enabled", id, true)
        expect("the switch stays locked through shutdown", call("state", id).enabled, false)
      elseif age == 239 then
        expect("the fading ring is still solid", test.south.position.y >= 4.5 and test.north.position.y <= 2, true)
        test.closed = true
      elseif age == 245 then
        expect("the shutdown removes the fade and barrier", not effect(s, "veil-fade-front") and
          s.count_entities_filtered({name = "bte-stargate-receive-block"}) == 0, true)
        expect("the capacitor resumes charging", test.cap.input_flow_limit > 0, true)
        expect("the held train still needs a powered gate", test.reverse.valid and test.reverse.train.speed == 0, true)
        test.reverse.destroy()
        call("set_enabled", id, true)
      elseif age == 530 then
        expect("normal activation works after shutdown", call("is_open", id), true)
        test.finished = true
      end
    end
  end
end

function Receiving.check(expect)
  local test = storage.receiving_test
  expect("the receiver finishes a full cycle", test.finished, true)
  game.delete_surface(test.a.surface)
  game.delete_surface(test.b.surface)
  game.delete_surface(test.legs.a.surface)
  game.delete_surface(test.legs.b.surface)
  storage.receiving_test = nil
end

return Receiving
