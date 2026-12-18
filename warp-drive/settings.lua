---@type ModBoolSettingPrototype[]
local toggles = {
  {
    type = "bool-setting",
    name = "bte-warp-drive-severely-impatient",
    setting_type = "runtime-global",
    default_value = false,
    order = "a"
  }
}
data:extend(toggles)
