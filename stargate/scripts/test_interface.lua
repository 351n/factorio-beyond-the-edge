local Gate = require("scripts.gate")
local Circuits = require("scripts.circuits")
local Gui = require("scripts.gui")
local Transfer = require("scripts.transfer")
local Destinations = require("scripts.destinations")
local Railway = require("scripts.railway")
local Parking = require("scripts.rail_parking")
local Riders = require("scripts.rail_riders")
local Routes = require("scripts.routes")
local Review = require("scripts.settings_review")

return function(rebuild)
  -- A chunk list ({{x, y}, ...}) as a "charted" check for Destinations, or nil.
  local function charted_set(charted)
    if not charted then
      return nil
    end
    local set = {}
    for _, chunk in pairs(charted) do
      set[chunk[1] .. "," .. chunk[2]] = true
    end
    return function(_, chunk) return set[chunk.x .. "," .. chunk.y] == true end
  end

  remote.add_interface("bte-stargate-test", {
    set_name = function(id, name)
      Gate.set_name(Gate.get(id), name)
    end,
    -- The gate networks Cybersyn 2 sees, as surface name to the name of its network's first surface.
    -- The trains Cybersyn 2 has handed over that are still on their way, or were lost.
    cybersyn_records = function()
      local count = 0
      local cs = storage.cybersyn
      for _, list in pairs({cs and cs.trains or {}, cs and cs.moving or {}, cs and cs.failed or {}}) do
        for _ in pairs(list) do
          count = count + 1
        end
      end
      return count
    end,
    cybersyn_networks = function()
      local result = {}
      for surface, root in pairs(storage.cybersyn and storage.cybersyn.networks or {}) do
        result[game.get_surface(surface).name] = game.get_surface(root).name
      end
      return result
    end,
    ltn_links = function()
      return table_size(storage.ltn and storage.ltn.links or {})
    end,
    ltn_records = function()
      local ltn = storage.ltn
      return table_size(ltn and ltn.homes or {}) + table_size(ltn and ltn.moving or {})
    end,
    state = function(id)
      local record = Gate.get(id)
      return record and {name = record.name, partner = record.partner, enabled = record.enabled, open = record.open,
        id = record.id, duplex = record.duplex or false, locked = Gate.locked(record), cooldown = Gate.cooldown(record),
        signals = Gate.signals(record), activate = record.activate, deactivate = record.deactivate,
        last_shutdown = record.last_shutdown, railway = record.railway, receiving = record.receiving,
        console = record.console and record.console.valid and record.console.color or nil}
    end,
    pair = function(a, b)
      return Gate.pair(Gate.get(a), b and Gate.get(b))
    end,
    set_duplex = function(id, duplex)
      return Gate.direction(Gate.get(id), duplex)
    end,
    elapsed = function(id, ticks)
      local link = Gate.get(id).link
      link.opened = game.tick - ticks
    end,
    can_station = function(force)
      return Railway.can_enable(game.forces[force])
    end,
    rebuild = rebuild,
    force_legacy_state = function(a, b, mode)
      local ra, rb = Gate.get(a), b and Gate.get(b) or nil
      if ra and rb then
        ra.partner, rb.partner = b, a
      end
      if ra and mode then
        ra.railway = mode
      end
      for _, record in pairs({ra, rb}) do
        storage.addresses[record.id], record.id = nil, nil
      end
    end,
    set_enabled = function(id, enabled)
      return Gate.set_enabled(Gate.get(id), enabled)
    end,
    set_keep_charged = function(id, keep)
      Gate.set_keep_charged(Gate.get(id), keep)
    end,
    rail_transfers = function()
      return #storage.rail_transfers
    end,
    free_slots = Parking.free,
    -- Recreate the old dense queue and concrete reservations mid-crossing. The next tick must
    -- upgrade them even on a same-version install, without a configuration change.
    legacy_parking = function()
      local pool = storage.rail_slots
      for _, transfer in pairs(storage.rail_transfers) do
        local queue, reserved = {}, {}
        for i = transfer.next_out, transfer.sent do queue[#queue + 1] = transfer.queue[i] end
        for i = 1, transfer.reserved or 0 do
          reserved[i] = table.remove(pool.free)
          if not reserved[i] then
            reserved[i] = pool.next
            pool.next = pool.next + 1
          end
        end
        transfer.queue, transfer.reserved = queue, reserved
        transfer.next_out, transfer.sent, transfer.forward = nil, nil, nil
      end
      pool.reserved, storage.rail_receiving = nil, nil
      storage.rail_riders, storage.rail_viewers = nil, nil
    end,
    rider_disconnect = Riders.disconnect,
    rider_reconnect = Riders.reshow,
    -- Takes parking slots until `leave` are free, or gives back those taken (`leave` nil).
    hog_slots = function(leave)
      local pool = storage.rail_slots
      if leave then
        local taken = math.max(0, Parking.free() - leave)
        storage.test_hogged = (storage.test_hogged or 0) + taken
        pool.reserved = pool.reserved + taken
      else
        pool.reserved = pool.reserved - (storage.test_hogged or 0)
        storage.test_hogged = nil
      end
    end,
    -- The carriages parked in limbo by transfers out of or into a gate on surface `name`.
    parked = function(name)
      local cars = {}
      for _, transfer in pairs(storage.rail_transfers) do
        local from, to = Gate.get(transfer.from), Gate.get(transfer.to)
        if from and from.entity.surface.name == name or to and to.entity.surface.name == name then
          for _, entry in pairs(transfer.queue or {}) do
            if entry.car.valid then
              cars[#cars + 1] = entry.car
            end
          end
        end
      end
      return cars
    end,
    rail_guards = function()
      return table_size(storage.rail_guard or {})
    end,
    active_gates = function()
      return table_size(storage.active_gates or {})
    end,
    exits = function()
      return table_size(storage.exits or {})
    end,
    keep_charged = function(id)
      local record = Gate.get(id)
      return record and record.keep_charged == true
    end,
    -- Circuit settings as the window sets them: "address_on" or "read_on" to a boolean, or "signal"
    -- with a key (G or an output) and a SignalID, nil to clear it.
    set_circuit = function(id, field, value, signal)
      local record = Gate.get(id)
      if field == "signal" then Circuits.set_signal(record, value, signal) else record[field] = value end
    end,
    write_condition_values = function(id, signal, comparator_index, constant_text, key)
      Gui.write_condition_values(Gate.get(id), signal, comparator_index, constant_text, key)
      -- Tests write a condition to use it, as a player ticks its box.
      Gui.use_condition(Gate.get(id), key or "activate", true)
    end,
    selection_changed = Gui.on_selection_changed,
    -- Opens a gate's window as a click would; graphics probes screenshot it.
    open_window = function(player_index, id)
      Gui.on_opened({player_index = player_index, entity = Gate.get(id).entity})
    end,
    -- Answers the settings review for a force without a player.
    review_changes = function(states)
      return Review.changes(states)
    end,
    review_apply = function(states)
      Review.apply(states)
    end,
    review_cancel = function()
      Review.cancel()
      return storage.review_held == nil
    end,
    set_setting = function(key, value)
      local states = {}
      for _, k in ipairs({"deadly-kawoosh", "allow-two-way", "allow-double-track", "allow-multiple-gates", "allow-unlimited"}) do
        states[k] = settings.global["bte-stargate-" .. k].value
      end
      states[key] = value
      Review.apply(states)
    end,
    downgrades = function()
      return table_size(storage.downgrades or {})
    end,
    -- on: true to spare every burst, or a list of the only surface names where it stays deadly.
    harmless_kawoosh = function(on)
      if type(on) == "table" then
        local set = {}
        for _, name in pairs(on) do set[game.surfaces[name].index] = true end
        on = set
      end
      storage.test_harmless_kawoosh = on or nil
    end,
    -- Ticks a checkbox or presses a button in the settings review through its real handlers.
    review_gui = function(player_index, name, state)
      local window = game.get_player(player_index).gui.screen.bte_stargate_review_window
      local function find(element)
        if element.name == name then return element end
        for _, child in pairs(element.children) do
          local found = find(child)
          if found then return found end
        end
      end
      local element = window and find(window)
      if not element then return false end
      local event = {element = element, player_index = player_index}
      if state ~= nil then
        element.state = state
        return Review.on_checked(event)
      end
      return Review.on_click(event)
    end,
    show_review = function(player_index)
      local states = {}
      for _, key in ipairs({"deadly-kawoosh", "allow-two-way", "allow-double-track", "allow-multiple-gates", "allow-unlimited"}) do
        states[key] = settings.global["bte-stargate-" .. key].value
      end
      Review.show(game.get_player(player_index), states)
    end,
    -- As if changed under Mod settings by a player.
    change_setting = function(key, value)
      settings.global["bte-stargate-" .. key] = {value = value}
    end,
    set_station = function(id, mode)
      return Railway.set_mode(Gate.get(id), mode)
    end,
    -- Makes a station gate look built by an earlier layout: no hidden rails, the station at the ring.
    forget_layout = function(id)
      local record = Gate.get(id)
      for _, rail in pairs(record.rails) do
        if rail.valid and rail.name == "bte-stargate-rail-hidden" then
          rail.destroy()
        end
      end
      record.station.teleport({record.station.position.x, record.station.position.y - 4})
      record.rail_layout = nil
    end,
    station = function(id)
      return Railway.station(Gate.get(id))
    end,
    can_enter = function(entity, id)
      return Transfer.can_enter(entity, {entity = {unit_number = id}})
    end,
    mark_arrived = function(entity, id)
      Transfer.mark_arrived(entity, Gate.get(id).entity)
    end,
    is_open = function(id)
      return Gate.is_open(Gate.get(id))
    end,
    -- Reads or writes one field of a gate's record, for audits of internal state.
    field = function(id, key)
      local record = Gate.get(id)
      return record and record[key]
    end,
    set_field = function(id, key, value)
      Gate.get(id)[key] = value
    end,
    -- Each route link as "from gate id>to gate id".
    route_links = function()
      local list = {}
      for _, link in ipairs(Routes.get().links) do
        list[#list + 1] = link.gate.id .. ">" .. link.partner.id
      end
      return list
    end,
    circuit_input = function(id, signal)
      return Circuits.input(Gate.get(id), signal)
    end,
    circuits_init = function(id)
      Circuits.init(Gate.get(id))
      local record = Gate.get(id)
      return {activate = record.activate, deactivate = record.deactivate}
    end,
    enforce = function()
      Review.enforce()
    end,
    charge = function(id)
      return Gate.charge(Gate.get(id))
    end,
    -- Empties the store and returns what arrived from the network in the last update.
    take_charge = function(id)
      return Gate.take_charge(Gate.get(id))
    end,
    set_charge = function(id, joules)
      local store = Gate.get(id).bank
      store.charge = joules
      store.decay_from = nil
    end,
    bank = function(id)
      return Gate.get(id).bank
    end,
    power_flow = function(id)
      return Gate.power_flow(Gate.get(id))
    end,
    destinations = function(force)
      local names = {}
      for _, surface in pairs(Destinations.surfaces(game.forces[force])) do
        names[#names + 1] = surface.name
      end
      return names
    end,
    -- `charted`, if given, lists the chunks to treat as charted ({{x, y}, ...}); headless runs never chart.
    uncharted_candidates = function(force, surface, charted)
      return Destinations.candidate_count(game.forces[force], game.get_surface(surface), charted_set(charted))
    end,
    random_location = function(force, surface, name, charted)
      local position = Destinations.location(game.forces[force], game.get_surface(surface), name, charted_set(charted))
      return position and {x = position.x or position[1], y = position.y or position[2]}
    end,
    destination = function(id, x, y)
      local surface, position = Gate.destination(Gate.get(id), {x = x, y = y})
      return surface and {surface = surface.name, x = position.x or position[1], y = position.y or position[2]}
    end
  })
end
