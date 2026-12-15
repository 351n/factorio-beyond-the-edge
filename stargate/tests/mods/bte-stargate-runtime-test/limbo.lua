-- Simultaneous crossings on independent pairs. Observe the real clones rather than the transfer's
-- bookkeeping, so a detached wagon, duplicate, early release, or second trip cannot pass silently.
local Limbo = {}
local STOCK = {name = {"locomotive", "cargo-wagon"}}

local function call(method, ...)
  return remote.call("bte-stargate-test", method, ...)
end

function Limbo.start(layout)
  storage.before_trials = call("free_slots")
  storage.limbo_trials = {}
  for name, count in pairs({curve = 3, slow = 11, sender = 1, lost = 1, receiver = 3, deleted = 2}) do
    local trial = layout({id = name, pairs = 1, trial = true, curve = name == "curve"})
    if name == "slow" or name == "deleted" then call("set_enabled", trial.b.unit_number, false) end
    local s = trial.a.surface
    trial.source, trial.destination = s, trial.b.surface
    trial.stock, trial.drivers, trial.entered, trial.arrived = {}, {}, {}, {}
    for i = 1, count do
      local y = 15 + 7 * (i - 1)
      local car = s.create_entity({name = i == 1 and "locomotive" or "cargo-wagon", position = {3, y},
        direction = defines.direction.north, force = "player"})
      trial.stock[i] = car
      car.insert({name = i == 1 and "coal" or "iron-plate", count = 20})
      if name == "lost" or name == "deleted" or name == "receiver" and i ~= 2 then
        local driver = s.create_entity({name = "character", position = {6, y}, force = "player"})
        car.set_driver(driver)
        trial.drivers[#trial.drivers + 1] = driver
      end
    end
    local train = trial.stock[1].train
    local schedule = train.get_schedule()
    schedule.add_record({station = call("station", trial.a.unit_number).backer_name, wait_conditions = {}})
    schedule.add_record({station = trial.stop.backer_name, wait_conditions = {{type = "time", ticks = 6000}}})
    schedule.go_to_station(1)
    train.manual_mode = false
    storage.limbo_trials[name] = trial
  end
end

local function observe_site(trial)
  local driver = trial.drivers[1]
  if not driver.valid or driver.surface.name == "bte-stargate-limbo" then return end
  local surface, point = driver.surface, driver.position
  local area = {{point.x - 22, point.y - 22}, {point.x + 22, point.y + 22}}
  local wrecks = surface.find_entities_filtered({name = {"locomotive-remnants", "cargo-wagon-remnants"}, area = area})
  trial.wrecks = #wrecks
  trial.spread = false
  for _, wreck in pairs(wrecks) do
    local dx, dy = wreck.position.x - point.x, wreck.position.y - point.y
    if dx * dx + dy * dy >= 9 then trial.spread = true end
  end
  trial.flames = 0
  for _, object in pairs(rendering.get_all_objects("bte-stargate")) do
    if object.type == "animation" and object.animation == "bte-stargate-wreck-flame" and object.surface == surface then
      trial.flames = trial.flames + 1
    end
  end
  trial.site = surface
end

function Limbo.tick()
  for name, trial in pairs(storage.limbo_trials) do
    local next_in = trial.stock[#trial.entered + 1]
    if next_in and not next_in.valid then trial.entered[#trial.entered + 1] = game.tick end
    if not trial.triggered and #trial.entered > 0 then
      local parked = call("parked", trial.source.name)
      if name == "slow" then
        if not trial.opening then
          for _, object in pairs(rendering.get_all_objects("bte-stargate")) do
            if object.surface == trial.destination and object.type == "animation" and object.animation == "bte-stargate-kawoosh" then
              trial.opening = true
            end
          end
        end
        for _, car in pairs(parked) do
          if car.train.speed ~= 0 then trial.moved = true end
        end
        if trial.count and #parked > 0 and not trial.legacy_free then
          -- The queue now has a hole at its head, parked stock, and outstanding reservations.
          trial.legacy_free = call("free_slots")
          call("legacy_parking")
        elseif trial.legacy_free then
          trial.upgraded = trial.legacy_free == call("free_slots")
          call("rebuild")
          trial.rebuilt = trial.legacy_free == call("free_slots")
          trial.triggered = game.tick
        end
      elseif name == "curve" or name == "sender" then
        if name == "curve" then
          trial.two_way = call("is_open", trial.b.unit_number) and trial.destination.count_entities_filtered({name = "bte-stargate-receive-block"}) == 0
        else
          -- A normal receiving gate loses power while the train and its sender are disappearing.
          trial.veil = trial.destination.find_entity("bte-stargate-veil-top", {1, 3})
          call("set_enabled", trial.b.unit_number, false)
        end
        trial.stop.destroy()
        if name == "sender" then trial.a.die() end
        trial.triggered = game.tick
      elseif name == "lost" then
        parked[1].destroy({raise_destroy = true})
        trial.triggered = game.tick
      elseif #parked == #trial.stock then
        if name == "deleted" then game.delete_surface(trial.destination) else trial.b.die() end
        trial.triggered = game.tick
      end
    end
    if name == "curve" or name == "slow" then
      for _, car in pairs(trial.destination.find_entities_filtered(STOCK)) do
        if not trial.arrived[car.unit_number] then
          if name == "slow" and (trial.destination.count_entities_filtered({name = {"bte-stargate-veil", "bte-stargate-veil-top"}}) ~= 2
              or call("is_open", trial.b.unit_number)) then trial.uncovered = true end
          trial.arrived[car.unit_number] = true
          trial.count = (trial.count or 0) + 1
          trial.max_wait = math.max(trial.max_wait or 0, game.tick - trial.entered[trial.count])
          trial.min_wait = math.min(trial.min_wait or math.huge, game.tick - trial.entered[trial.count])
          trial.max_y = math.max(trial.max_y or -math.huge, car.bounding_box.right_bottom.y)
        end
      end
    elseif name == "sender" and trial.triggered and trial.covered == nil and trial.destination.count_entities_filtered(STOCK) > 0 then
      trial.covered = trial.veil and trial.veil.valid and not call("is_open", trial.b.unit_number)
    elseif (name == "receiver" or name == "deleted") and trial.triggered and not trial.site then
      observe_site(trial)
    end
  end
end

function Limbo.check(expect)
  local trials = storage.limbo_trials
  for _, name in ipairs({"curve", "slow"}) do
    local trial = trials[name]
    local loco = trial.destination.find_entities_filtered({name = "locomotive"})[1]
    expect(name .. ": all carriages stay coupled", loco and #loco.train.carriages, #trial.stock)
    expect(name .. ": every carriage emerges behind the veil (" .. tostring(trial.max_y) .. ")", trial.max_y <= 3.5, true)
    expect(name .. ": earliest release", trial.min_wait, 192)
    expect(name .. ": latest release, allowing one tick for rail rounding (" .. trial.max_wait .. ")", trial.max_wait <= 193, true)
  end
  expect("parked stock stands still", trials.slow.moved, nil)
  expect("train admission starts the receiving burst before arrival", trials.slow.opening, true)
  expect("every carriage emerges through a receiving veil", trials.slow.uncovered, nil)
  expect("the receiving veil ends after the train clears", trials.slow.destination.count_entities_filtered({
    name = {"bte-stargate-veil", "bte-stargate-veil-top", "bte-stargate-receive-block"}}), 0)
  expect("already open gates keep two-way travel", trials.curve.two_way, true)
  expect("disengaging with a train inbound keeps the same veil", trials.sender.covered, true)
  expect("legacy reservations upgrade without losing capacity", trials.slow.upgraded, true)
  expect("a rebuild mid-transfer keeps the same capacity", trials.slow.rebuilt, true)
  local loco = trials.sender.destination.find_entities_filtered({name = "locomotive"})[1]
  expect("last locomotive clears the ring even after sender loss and no path", loco and loco.bounding_box.left_top.y >= 2.5, true)
  local lost = trials.lost.drivers[1]
  expect("a destroyed parking clone's driver stays at the receiver", lost.valid and lost.surface, trials.lost.destination)
  for _, name in ipairs({"receiver", "deleted"}) do
    local trial = trials[name]
    expect(name .. ": one wreck per carriage at the landing", trial.wrecks, #trial.stock)
    expect(name .. ": wreckage is scattered around the riders", trial.spread, true)
    expect(name .. ": burning wrecks", trial.flames and trial.flames >= #trial.stock, true)
    local first = trial.drivers[1]
    for _, driver in pairs(trial.drivers) do
      expect(name .. ": riders survive together on foot", driver.valid and driver.surface == trial.site and not driver.vehicle
        and driver.health == driver.max_health and math.abs(driver.position.x - first.position.x) < 8
        and math.abs(driver.position.y - first.position.y) < 8, true)
    end
  end
  expect("all transfers finished", call("rail_transfers"), 0)
  expect("all slots returned", call("free_slots"), storage.before_trials)
  expect("no rolling stock left in limbo", game.get_surface("bte-stargate-limbo").count_entities_filtered(STOCK), 0)
  for _, trial in pairs(trials) do
    for _, driver in pairs(trial.drivers) do if driver.valid then driver.destroy() end end
    game.delete_surface(trial.source)
    if trial.destination.valid then game.delete_surface(trial.destination) end
  end
  storage.limbo_trials, storage.before_trials = nil, nil
end

local function element(root, name)
  if root.name == name then return root end
  for _, child in pairs(root.children) do
    local found = element(child, name)
    if found then return found end
  end
end

-- Optional graphics run with a real player. Bare characters cannot reproduce the ghost controller
-- left by a skipped cross-surface cutscene, or the return from remote view during the wait.
function Limbo.player_tick(player, layout, expect)
  local test = storage.rider_test
  if not test then
    if player.controller_type == defines.controllers.cutscene then player.exit_cutscene() end
    if not player.character then player.create_character() end
    for _, tech in ipairs({"experimental-gates", "controlled-jumps", "rail-transit"}) do
      player.force.technologies["bte-stargate-" .. tech].researched = true
    end
    test = {character = player.character, pairs = {}, round = 1, capacity = call("free_slots")}
    storage.rider_test = test
    for i = 1, 3 do test.pairs[i] = layout({id = "rider" .. i, trial = true, pairs = 1}) end
    call("set_enabled", test.pairs[1].b.unit_number, false)
  end
  local pair, ch = test.pairs[test.round], test.character
  if not pair then return end
  local replay = Limbo.save_prefix and script.active_mods["zzz-bte-run-stop"]
  if replay and test.round > 1 then return end
  if not test.loco then
    if not call("is_open", pair.a.unit_number) then return end
    if ch.vehicle then ch.vehicle.set_driver(nil) end
    local source = pair.a.surface
    ch.teleport({5, 18}, source)
    local loco = source.create_entity({name = "locomotive", position = {3, 18}, direction = defines.direction.north, force = player.force})
    for i = 1, 3 do
      source.create_entity({name = "cargo-wagon", position = {3, 18 + 7 * i}, direction = defines.direction.north, force = player.force})
    end
    loco.insert({name = "nuclear-fuel", count = 2})
    loco.set_driver(ch)
    local schedule = loco.train.get_schedule()
    schedule.add_record({station = call("station", pair.a.unit_number).backer_name, wait_conditions = {}})
    schedule.add_record({station = pair.stop.backer_name, wait_conditions = {{type = "time", ticks = 6000}}})
    schedule.go_to_station(1)
    loco.train.manual_mode = false
    test.loco = loco
    if test.round == 2 then player.set_controller({type = defines.controllers.remote, surface = source, position = {1, 5}}) end
  elseif not test.loco.valid then
    test.entered = test.entered or game.tick
    local elapsed = game.tick - test.entered
    if Limbo.save_prefix and not replay and test.round == 1 and (elapsed == 6 or elapsed == 115 or elapsed == 202) then
      local parked = #call("parked", pair.a.surface.name)
      expect("snapshot covers entry, full parking, or partial arrival", parked, elapsed == 6 and 1 or elapsed == 115 and 4 or 3)
      test.snapshot = elapsed
      game.auto_save(Limbo.save_prefix .. elapsed)
    end
    if elapsed == 15 then
      if test.round == 1 then
        player.exit_cutscene()
      elseif test.round == 2 then
        expect("entry while looking remotely leaves the camera alone", player.controller_type, defines.controllers.remote)
        player.teleport(ch.position, ch.surface)
        player.set_controller({type = defines.controllers.character, character = ch})
      end
    elseif elapsed == 20 or elapsed == 131 then
      expect("rider stays parked", ch.surface.name, "bte-stargate-limbo")
      expect("rider watches a gate", player.controller_type, defines.controllers.cutscene)
      expect("skip and remote return show the exit", player.surface, test.round == 3 and elapsed == 20 and pair.a.surface or pair.b.surface)
    elseif elapsed == 55 and test.round == 1 then
      -- Exercise both handlers with a real character. This does not disconnect the local player.
      call("rider_disconnect", {player_index = player.index, name = defines.events.on_pre_player_left_game})
      expect("logout ends the cutscene and reattaches the character", player.character, ch)
      expect("logout does not release the rider", ch.surface.name, "bte-stargate-limbo")
      call("rider_reconnect", {player_index = player.index, name = defines.events.on_player_joined_game})
      expect("rejoining resumes the arrival shot", player.controller_type == defines.controllers.cutscene and player.surface == pair.b.surface, true)
    elseif elapsed == 135 and test.round == 3 then
      pair.b.die()
    elseif elapsed == 195 and test.round == 1 then
      player.opened = pair.b
    elseif elapsed == 198 and test.round == 1 then
      local window = player.gui.screen.bte_stargate_window
      expect("the receiver reports its direction", window and element(window, "bte_stargate_status").caption[1],
        "bte-stargate-gui.status-receiving")
      expect("the receiver cannot engage for departure", element(window, "bte_stargate_enabled").enabled, false)
      player.opened = nil
    elseif elapsed == 285 then
      expect("rider has character control", player.controller_type, defines.controllers.character)
      expect("original character is restored", player.character, ch)
      expect("the camera follows the character out of limbo", player.surface == ch.surface and ch.surface.name ~= "bte-stargate-limbo", true)
      if test.round == 1 then
        expect("the receiving veil survives reload", pair.b.surface.count_entities_filtered({name = "bte-stargate-veil-top"}), 1)
        expect("the receiver still cannot send", call("is_open", pair.b.unit_number), false)
      end
      expect("rider is seated only after a normal arrival", ch.vehicle ~= nil, test.round ~= 3)
      if test.round ~= 3 then
        expect("the rider's whole train arrives at the partner", ch.vehicle.surface == pair.b.surface and #ch.vehicle.train.carriages, 4)
      end
      expect("all rider transfers finished", call("rail_transfers"), 0)
      expect("all rider slots returned", call("free_slots"), test.capacity)
      if replay then log("STARGATE_RIDER_REPLAY_PASS: " .. test.snapshot) end
      test.round, test.entered, test.loco = test.round + 1, nil, nil
      if test.round == 4 then log("STARGATE_RIDER_PASS: skip, remote return, and emergency landing") end
    end
  end
end

return Limbo
