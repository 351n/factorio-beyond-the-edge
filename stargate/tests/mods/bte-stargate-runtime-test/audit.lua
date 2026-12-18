-- Regression checks for the 0.2.0 code audit, numbered as in that audit. Each one first reproduced the reported
-- fault; the step that checks it names the issue.
local Audit = {}
local GATE = "bte-stargate"
local SPACE_AGE = script.active_mods["space-age"] ~= nil
local RED, GREEN = defines.wire_connector_id.circuit_red, defines.wire_connector_id.circuit_green

---@param method string
---@param ... unknown
---@return unknown
local function call(method, ...)
  return remote.call("bte-stargate-test", method, ...)
end

---@param name string
---@return LuaSurface
local function lab(name)
  local s = game.create_surface(name)
  s.generate_with_lab_tiles = true
  s.request_to_generate_chunks({0, 0}, 3)
  s.force_generate_chunk_requests()
  return s
end

---@param s LuaSurface
---@param x number?
---@param force LuaForce?
---@return LuaEntity
local function gate(s, x, force)
  return assert(s.create_entity({name = GATE, position = {x or 0, 0}, force = force or "player", raise_built = true}))
end

---@param g LuaEntity
local function feed(g)
  local s, p = g.surface, g.position
  s.create_entity({name = "substation", position = {p.x + 11, p.y - 6}, force = g.force})
  local supply = s.create_entity({name = "bte-stargate-test-power", position = {p.x + 14, p.y - 6}, force = g.force})
  supply.power_production, supply.electric_buffer_size, supply.energy = 1e9, 1e10, 1e10
end

---@param s LuaSurface
---@return boolean
local function yellow(s)
  local body = s.find_entities_filtered({name = "bte-stargate-body"})[1]
  return body ~= nil and body.graphics_variation >= 17
end

---@param g LuaEntity
---@return boolean,LocalisedString?
local function station_single(g)
  return call("set_station", g.unit_number, "single")
end

---@param force LuaForce
---@param keys string[]
local function research(force, keys)
  for _, key in ipairs(keys) do force.technologies["bte-stargate-" .. key].researched = true end
end

---@param strict fun(label:string,actual:unknown,expected:unknown)
---@return GateTestStep[]
function Audit.steps(strict)
  local a = {}
  -- Every check runs, so one run shows all the faults; the last step fails if any did.
  local failures = 0
  ---@param label string
  ---@param actual unknown
  ---@param expected unknown
  local function expect(label, actual, expected)
    if actual ~= expected then
      failures = failures + 1
      log("AUDIT_FAIL " .. label .. ": expected " .. tostring(expected) .. ", got " .. tostring(actual))
    end
  end
  return {
    -- 1.2 and 2.4.1: a one-way connection cancelled while its veils form.
    {5, function()
      storage.audit = a
      research(game.forces["player"], {"experimental-gates", "duplex", "double-track", "rail-transit", "circuit-control",
        "multiple-gates"})
      a.sa, a.sb = lab("bte-audit-form-a"), lab("bte-audit-form-b")
      a.ga, a.gb = gate(a.sa), gate(a.sb)
      feed(a.ga)
      call("harmless_kawoosh", {a.sa.name, a.sb.name})
      a.caught = a.sb.create_entity({name = "character", position = {1, 3}, force = "player"})
      a.rider = a.sb.create_entity({name = "character", position = {-3, 6}, force = "player"})
      a.car = a.sb.create_entity({name = "car", position = {-3, 6}, force = "player"})
      a.car.set_passenger(a.rider)
      call("pair", a.ga.unit_number, a.gb.unit_number)
      call("set_charge", a.ga.unit_number, 1e15)
      expect("audit: the pair activates", call("set_enabled", a.ga.unit_number, true), true)
    end},
    {1, function()
      expect("audit: the receiver forms", call("field", a.gb.unit_number, "receiving"), "forming")
    end, ready = function()
      return call("field", a.gb.unit_number, "receiving") == "forming"
    end},
    {20, function()
      expect("2.4.3: a held passenger leaves the vehicle", a.rider.valid and a.rider.vehicle, nil)
      call("set_enabled", a.ga.unit_number, false)
    end},
    {5, function()
      expect("1.2: a receiver cancelled while forming stops forming", call("field", a.gb.unit_number, "veil_from"), nil)
    end},
    {300, function()
      expect("1.2: a receiver cancelled while forming keeps no formation", call("field", a.gb.unit_number, "veil_from"), nil)
      expect("1.2: and stops receiving", call("field", a.gb.unit_number, "receiving"), nil)
      expect("1.2: and its lamps leave yellow", yellow(a.sb), false)
      expect("2.4.1: a burst cancelled before it strikes kills no one", a.caught.valid, true)
      expect("2.4.1: and releases the held", a.caught.valid and a.caught.character_running_speed_modifier, 0)
      call("harmless_kawoosh", true)
      for _, s in pairs({a.sa, a.sb}) do game.delete_surface(s) end
    end},

    -- 1.3: the gate's own readings, read back with both wire colours attached.
    {5, function()
      a.sc = lab("bte-audit-wires")
      a.gc = gate(a.sc)
      feed(a.gc)
      for i, id in ipairs({RED, GREEN}) do
        local pole = a.sc.create_entity({name = "medium-electric-pole", position = {-10, i * 2}, force = "player"})
        ---@cast pole -nil
        a.gc.get_wire_connector(id, true).connect_to(pole.get_wire_connector(id, true), false)
      end
      call("set_charge", a.gc.unit_number, 2e9)
    end},
    {120, function()
      local own = call("state", a.gc.unit_number).signals.E
      expect("1.3: the gate has energy to read", own > 0, true)
      expect("1.3: with red and green wired, the input counts the gate's own reading once",
        call("circuit_input", a.gc.unit_number, {type = "virtual", name = "signal-E"}), own)
      -- 2.3.1: a reading on a signal of another quality keeps that quality.
      if prototypes.quality["rare"] then
        call("set_circuit", a.gc.unit_number, "signal", "E", {type = "virtual", name = "signal-E", quality = "rare"})
      end
      -- 2.3.2: a 0.1 save's native condition on a special signal is not carried over.
      local behavior = a.gc.get_or_create_control_behavior()
      ---@cast behavior LuaAssemblingMachineControlBehavior
      behavior.circuit_enable_disable = true
      behavior.circuit_condition = {first_signal = {type = "virtual", name = "signal-anything"}, comparator = ">", constant = 0}
      call("set_field", a.gc.unit_number, "activate", nil)
      local migrated = call("circuits_init", a.gc.unit_number)
      expect("2.3.2: a special signal is not migrated", migrated.activate, nil)
    end},
    {10, function()
      if prototypes.quality["rare"] then
        local output = a.sc.find_entities_filtered({name = "bte-stargate-circuit-output"})[1]
        local behavior = output.get_control_behavior()
        ---@cast behavior LuaConstantCombinatorControlBehavior
        local slot = behavior.get_section(1).get_slot(1)
        expect("2.3.1: the published reading keeps its quality", slot.value and slot.value.quality, "rare")
      end
      game.delete_surface(a.sc)
    end},

    -- 1.4: pairing with a double-track gate.
    {5, function()
      a.sd, a.se, a.sf = lab("bte-audit-pair-a"), lab("bte-audit-pair-b"), lab("bte-audit-pair-c")
      a.gd, a.ge, a.gf = gate(a.sd), gate(a.se), gate(a.sf)
      call("set_duplex", a.ge.unit_number, true)
      expect("audit: a double-track gate", call("set_station", a.ge.unit_number, "right"), true)
      call("pair", a.gd.unit_number, a.ge.unit_number)
      call("pair", a.gd.unit_number, a.gf.unit_number)
      expect("1.4: a dialer leaving a double-track gate returns to one-way", call("state", a.gd.unit_number).duplex, false)
      call("set_setting", "allow-two-way", false)
      call("pair", a.gd.unit_number, a.ge.unit_number)
      expect("1.4: pairing never turns on two-way travel that is not allowed", call("state", a.gd.unit_number).duplex, false)
      call("set_setting", "allow-two-way", true)
      call("set_setting", "allow-double-track", true)
    end},

    -- 2.1.4: an unpaired two-way gate is listed as a change.
    {5, function()
      call("pair", a.gd.unit_number, nil)
      call("set_duplex", a.gd.unit_number, true)
      local found = false
      for _, line in ipairs(call("review_changes", {["allow-two-way"] = false})) do
        if line[1] == "bte-stargate-review.change-one-way" then found = true end
      end
      expect("2.1.4: an unpaired two-way gate counts as a change", found, true)
      for _, s in pairs({a.sd, a.se, a.sf}) do game.delete_surface(s) end
    end},

    -- 1.5: cloning a linked gate leaves no console behind.
    {5, function()
      a.sg, a.sh = lab("bte-audit-clone-a"), lab("bte-audit-clone-b")
      a.gg, a.gh = gate(a.sg), gate(a.sh)
      feed(a.gg)
      call("pair", a.gg.unit_number, a.gh.unit_number)
      call("set_enabled", a.gg.unit_number, true)
    end},
    {10, function()
      expect("audit: a linked gate has a console", a.sg.count_entities_filtered({name = "bte-stargate-console"}), 1)
      a.sg.clone_area({source_area = {{-8, -8}, {10, 10}}, destination_area = {{-8, 42}, {10, 60}}})
    end},
    {5, function()
      local consoles = a.sg.count_entities_filtered({name = "bte-stargate-console", area = {{-8, 40}, {10, 62}}})
      local gates = a.sg.count_entities_filtered({name = GATE, area = {{-8, 40}, {10, 62}}})
      expect("1.5: a cloned unlinked gate has no stray console", consoles, 0)
      expect("audit: the clone is a gate", gates, 1)
      for _, s in pairs({a.sg, a.sh}) do game.delete_surface(s) end
    end},

    -- 2.2: a station gate that selected nothing routes back through the station gate that selected it.
    {5, function()
      a.routes = {}
      local back = lab("bte-audit-route-hub")
      local hub = gate(back)
      station_single(hub)
      a.routes[#a.routes + 1] = back
      -- Foot gates first, so a scan in any order meets one before the station.
      for i = 1, 4 do
        local s = lab("bte-audit-route-foot-" .. i)
        call("pair", gate(s).unit_number, hub.unit_number)
        a.routes[#a.routes + 1] = s
      end
      local s = lab("bte-audit-route-station")
      local far = gate(s)
      station_single(far)
      call("pair", far.unit_number, hub.unit_number)
      a.routes[#a.routes + 1] = s
      local hub_id, far_id = call("state", hub.unit_number).id, call("state", far.unit_number).id
      local function routed()
        for _, link in ipairs(call("route_links")) do
          if link == hub_id .. ">" .. far_id then return true end
        end
        return false
      end
      expect("2.2: a one-way station gives its destination no way back", routed(), false)
      call("set_duplex", far.unit_number, true)
      expect("2.2: the hub routes back through the two-way station gate that selected it", routed(), true)
      for _, r in pairs(a.routes) do game.delete_surface(r) end
    end},

    -- 2.1.2: construction sites count as gates when only one gate per planet is allowed.
    {5, function()
      a.si = lab("bte-audit-sites")
      -- A gate on a second world, so the base game's single-world allowance does not apply.
      a.sk = lab("bte-audit-sites-other")
      gate(a.sk, 0)
      gate(a.si, 0)
      a.site = a.si.create_entity({name = "bte-stargate-construction-site", position = {40, 0}, force = "player", raise_built = true})
      expect("audit: a second site is allowed with multiple gates", a.site ~= nil and a.site.valid, true)
      call("set_setting", "allow-multiple-gates", false)
      expect("2.1.2: one gate per planet removes the extra construction site", a.site.valid, false)
      call("set_setting", "allow-multiple-gates", true)
      game.delete_surface(a.si)
      game.delete_surface(a.sk)
    end},

    -- 2.5: a site's ghost on an occupied planet is refused when placed, before a kit is sent.
    {5, function()
      local tech = game.forces["player"].technologies["bte-stargate-multiple-gates"]
      tech.researched = false
      local s = lab("bte-audit-ghost")
      local other = lab("bte-audit-ghost-other")
      gate(other, 0)
      gate(s, 0)
      local ghost = s.create_entity({name = "entity-ghost", inner_name = "bte-stargate-construction-site",
        position = {40, 0}, force = "player", raise_built = true})
      expect("2.5: a site's ghost on an occupied planet is removed", ghost ~= nil and ghost.valid, false)
      tech.researched = true
      game.delete_surface(s)
      game.delete_surface(other)
    end},

    -- 2.1.1: in the base game a force that knows one world may keep two gates there.
    {5, function()
      if SPACE_AGE then return end
      local force = game.forces["bte-audit"] or game.create_force("bte-audit")
      research(force, {"experimental-gates"})
      a.sj = lab("bte-audit-one-world")
      a.first, a.second = gate(a.sj, 0, force), gate(a.sj, 40, force)
      expect("audit: a single-world force builds a second gate", a.second ~= nil and a.second.valid, true)
      call("set_setting", "allow-multiple-gates", false)
      expect("2.1.1: one gate per planet keeps a single-world force's second gate", a.first.valid and a.second.valid, true)
      call("set_setting", "allow-multiple-gates", true)
      game.delete_surface(a.sj)
    end},
    {5, function()
      storage.audit = nil
      strict("audit checks that failed (see AUDIT_FAIL)", failures, 0)
    end},
  }
end

return Audit
