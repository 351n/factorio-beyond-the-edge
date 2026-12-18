---@meta

---@class (exact) BteSpriteSheet
---@field width integer
---@field height integer
---@field shift [number, number]
---@field line_length integer

---@class (exact) BteOpeningSheet : BteSpriteSheet
---@field scale number
---@field veil_frames integer
---@field veil_columns integer
---@field cover_veil_back [integer, integer]
---@field cover_veil_front [integer, integer]
---@field cover_scale number

---@class (exact) BteLane
---@field x integer
---@field y integer
---@field width integer
---@field height integer
---@field shift [number, number]

---@class (exact) BteLaneSheet
---@field centre BteLane
---@field sides BteLane
---@field both BteLane
