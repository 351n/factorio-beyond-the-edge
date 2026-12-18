-- What an overhaul mod would do: replace the construction site's bill. 150 is not a whole stack of
-- iron plates (100), so the site must round it up to 200.
---@type {name:string, amount:integer}[]
local bill = {{name = "iron-plate", amount = 150}}
data.raw["mod-data"]["bte-stargate-construction-bill"].data.requirements = bill
