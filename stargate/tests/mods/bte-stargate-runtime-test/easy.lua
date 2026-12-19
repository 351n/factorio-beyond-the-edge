-- The "easy research" map setting: each Stargate upgrade has a cheap twin shown instead, both
-- versions stay researched together, and switching carries progress and the queue across.
local Easy = {}

---@param method string
---@param ... unknown
---@return unknown
local function call(method, ...)
  return remote.call("bte-stargate-test", method, ...)
end

local UPGRADES = {"operating-time-1", "operating-time-2", "operating-time-3", "unlimited", "circuit-control",
  "duplex", "rail-transit", "double-track", "multiple-gates"}

---@param expect fun(label:string, actual:unknown, expected:unknown)
---@return table[]
function Easy.steps(expect)
  ---@param force LuaForce
  ---@param easy boolean
  ---@param label string
  local function shown(force, easy, label)
    for _, key in ipairs(UPGRADES) do
      expect(label .. ": " .. key .. " shown", force.technologies["bte-stargate-" .. key].enabled, not easy)
      expect(label .. ": easy " .. key .. " shown", force.technologies["bte-stargate-easy-" .. key].enabled, easy)
    end
  end
  ---@param force LuaForce
  ---@return string
  local function queue(force)
    local names = {}
    for _, tech in ipairs(force.research_queue) do names[#names + 1] = tech.name end
    return table.concat(names, ",")
  end
  return {
    {5, function()
      local force = game.create_force("bte-test-easy")
      force.research_all_technologies()
      for _, key in ipairs(UPGRADES) do
        force.technologies["bte-stargate-" .. key].researched = false
        force.technologies["bte-stargate-easy-" .. key].researched = false
      end
      storage.easy_force = force
      -- Researching everything enables every technology, the hidden twins too; applying the settings hides them again.
      call("set_setting", "easy-research", false)
      shown(force, false, "new force")
      local techs = force.technologies
      techs["bte-stargate-operating-time-1"].researched = true
      expect("researching an upgrade researches its easy twin", techs["bte-stargate-easy-operating-time-1"].researched, true)
      techs["bte-stargate-operating-time-1"].researched = false
      expect("reversing an upgrade reverses its easy twin", techs["bte-stargate-easy-operating-time-1"].researched, false)
      techs["bte-stargate-operating-time-1"].researched = true

      force.research_queue = {"bte-stargate-circuit-control", "bte-stargate-operating-time-2"}
      expect("queue the normal upgrades", queue(force), "bte-stargate-circuit-control,bte-stargate-operating-time-2")
      force.research_progress = 0.4
      techs["bte-stargate-rail-transit"].saved_progress = 0.25
      call("set_setting", "easy-research", true)
      shown(force, true, "easy research on")
      expect("the queue moves to the easy upgrades", queue(force),
        "bte-stargate-easy-circuit-control,bte-stargate-easy-operating-time-2")
      expect("current progress moves to the easy upgrade", math.abs(force.research_progress - 0.4) < 1e-6, true)
      expect("saved progress moves to the easy upgrade",
        math.abs(techs["bte-stargate-easy-rail-transit"].saved_progress - 0.25) < 1e-6, true)
      expect("research already done stays done", techs["bte-stargate-easy-operating-time-1"].researched, true)

      techs["bte-stargate-easy-duplex"].researched = true
      expect("researching an easy upgrade researches the normal one", techs["bte-stargate-duplex"].researched, true)
      expect("the easy upgrade grants the feature", call("has_research", force.name, "duplex"), true)

      force.research_progress = 0.6
      call("set_setting", "easy-research", false)
      shown(force, false, "easy research off")
      expect("the queue moves back to the normal upgrades", queue(force),
        "bte-stargate-circuit-control,bte-stargate-operating-time-2")
      expect("current progress moves back", math.abs(force.research_progress - 0.6) < 1e-6, true)
      expect("saved progress moves back", math.abs(techs["bte-stargate-rail-transit"].saved_progress - 0.25) < 1e-6, true)
      expect("the feature stays after switching back", call("has_research", force.name, "duplex"), true)
      storage.easy_force = nil
    end},
  }
end

return Easy
