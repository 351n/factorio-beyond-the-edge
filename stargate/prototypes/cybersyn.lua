-- Optional Cybersyn 2 support (scripts/cybersyn.lua): names its callbacks to Cybersyn 2, which reads
-- them from its mod-data when it loads. Cybersyn 2 loads first (an optional dependency).
---@class CybersynModData : ModData
---@field data {route_plugins:table<string, {route_callback:string[]}>, node_topology_plugins:string[][], vehicle_topology_plugins:string[][]}

local cybersyn = data.raw["mod-data"] and data.raw["mod-data"]["cybersyn2"]
if not (mods["cybersyn2"] and cybersyn and cybersyn.data) then
  return
end

---@cast cybersyn CybersynModData
local interface = "bte-stargate-cybersyn"
cybersyn.data.route_plugins["bte-stargate"] = {route_callback = {interface, "route_callback"}}
table.insert(cybersyn.data.node_topology_plugins, {interface, "node_topology_callback"})
table.insert(cybersyn.data.vehicle_topology_plugins, {interface, "vehicle_topology_callback"})
