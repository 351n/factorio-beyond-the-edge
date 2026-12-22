# Renders the passes blender.js recorded (render.mjs --blender) with Blender Cycles.
#
#   blender -b --factory-startup -P blender.py -- <work dir> [--samples=N]
#
# Reads <work dir>/scene.json and writes job-<i>.png per pass: straight-alpha sRGB, the size of the
# WebGL canvas, tone mapped with three.js's ACES curve so the pictures sit beside the WebGL glow
# layers as the old ones did. Materials are rebuilt from the three.js ones: colour, roughness,
# metalness, bump, emissive and alpha maps, clipping planes, front-side culling, and lib/frost.js's
# frost, as shader nodes, plus the weathering of materials that ask for it (weather()). Occluded passes draw their occluders as holdouts; the shadow pass catches
# the sun's shadow alone on a ground plane.
import base64
import json
import math
import os
import struct
import sys
import zlib

import bpy
import numpy as np

args = sys.argv[sys.argv.index("--") + 1:]
WORK = args[0]
SAMPLES = next((int(a.split("=")[1]) for a in args if a.startswith("--samples=")), 128)
scene_data = json.load(open(os.path.join(WORK, "scene.json")))

# render.js: 64 px per tile, rendered at 2x. Three's bump map tilts normals by its height change per
# rendered pixel (bumpmap_pars_fragment), so a bump of `bumpScale` reads as that height over a pixel.
PIXELS_PER_TILE = 128
# Ambient light standing in for render.js's hemisphere light, room environment, and ring of sky
# lights: a sky dome, bluish above and warm-grey below.
SKY_COLOR = (0.83, 0.88, 1.0)
GROUND_COLOR = (0.42, 0.39, 0.35)
SKY_STRENGTH = 1.1
CAMERA_FILL = 0.6
COPLANAR_LIFT = 0.00005
SHADOW_OPACITY = 0.75


def log(*parts):
    print("bte:", *parts, flush=True)


bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# --- Textures -----------------------------------------------------------------------------------
tex_dir = os.path.join(WORK, "tex")
os.makedirs(tex_dir, exist_ok=True)
image_files = {}
for image in scene_data["images"]:
    path = os.path.join(tex_dir, image["id"] + ".png")
    with open(path, "wb") as f:
        f.write(base64.b64decode(image["png"]))
    image_files[image["id"]] = path
textures = {t["id"]: t for t in scene_data["textures"]}
bl_images = {}


def bl_image(texture):
    key = (texture["image"], texture["srgb"])
    if key not in bl_images:
        img = bpy.data.images.load(image_files[texture["image"]], check_existing=False)
        img.colorspace_settings.name = "sRGB" if texture["srgb"] else "Non-Color"
        img.alpha_mode = "STRAIGHT"
        bl_images[key] = img
    return bl_images[key]


# --- Node helpers ------------------------------------------------------------------------------
class Tree:
    def __init__(self, tree):
        self.tree = tree
        self.nodes = tree.nodes
        self.links = tree.links

    def node(self, kind, **props):
        n = self.nodes.new(kind)
        for k, v in props.items():
            setattr(n, k, v)
        return n

    def link(self, a, b):
        self.links.new(a, b)

    def value(self, v):
        n = self.node("ShaderNodeValue")
        n.outputs[0].default_value = v
        return n.outputs[0]

    def math(self, op, a, b=None, clamp=False):
        n = self.node("ShaderNodeMath", operation=op, use_clamp=clamp)
        for i, x in enumerate([a, b]):
            if x is None:
                continue
            if isinstance(x, (int, float)):
                n.inputs[i].default_value = x
            else:
                self.link(x, n.inputs[i])
        return n.outputs[0]

    def vmath(self, op, a, b=None, scale=None):
        n = self.node("ShaderNodeVectorMath", operation=op)
        for i, x in enumerate([a, b]):
            if x is None:
                continue
            if isinstance(x, (tuple, list)):
                n.inputs[i].default_value = x
            else:
                self.link(x, n.inputs[i])
        if scale is not None:
            if isinstance(scale, (int, float)):
                n.inputs[3].default_value = scale
            else:
                self.link(scale, n.inputs[3])
        return n.outputs["Value" if op in ("DOT_PRODUCT", "LENGTH", "DISTANCE") else "Vector"]

    def mix(self, factor, a, b, kind="FLOAT"):
        n = self.node("ShaderNodeMix", data_type=kind, clamp_factor=True)
        sockets = {"FLOAT": (0, 2, 3), "RGBA": (0, 6, 7), "VECTOR": (0, 4, 5)}[kind]
        for socket, x in zip(sockets, [factor, a, b]):
            if isinstance(x, (int, float, tuple, list)):
                if kind == "RGBA" and isinstance(x, (tuple, list)) and len(x) == 3:
                    x = (*x, 1.0)
                n.inputs[socket].default_value = x
            else:
                self.link(x, n.inputs[socket])
        return n.outputs[{"FLOAT": 0, "RGBA": 2, "VECTOR": 1}[kind]]

    def smoothstep(self, lo, hi, x):
        n = self.node("ShaderNodeMapRange", interpolation_type="SMOOTHSTEP", clamp=True)
        self.link(x, n.inputs["Value"])
        n.inputs["From Min"].default_value = lo
        n.inputs["From Max"].default_value = hi
        return n.outputs["Result"]

    def rgb(self, color):
        n = self.node("ShaderNodeRGB")
        n.outputs[0].default_value = (*color, 1)
        return n.outputs[0]


def noise_group():
    """lib/frost.js frostNoise(): trilinear value noise over a hashed integer lattice, smoothstepped."""
    if "frost_noise" in bpy.data.node_groups:
        return bpy.data.node_groups["frost_noise"]
    g = bpy.data.node_groups.new("frost_noise", "ShaderNodeTree")
    g.interface.new_socket("P", in_out="INPUT", socket_type="NodeSocketVector")
    g.interface.new_socket("Value", in_out="OUTPUT", socket_type="NodeSocketFloat")
    t = Tree(g)
    inp = t.node("NodeGroupInput")
    out = t.node("NodeGroupOutput")
    p = inp.outputs[0]
    i = t.vmath("FLOOR", p)
    f = t.vmath("FRACTION", p)
    # f * f * (3 - 2f)
    s = t.vmath("MULTIPLY", t.vmath("MULTIPLY", f, f), t.vmath("SUBTRACT", (3, 3, 3), t.vmath("SCALE", f, scale=2.0)))
    sep = t.node("ShaderNodeSeparateXYZ")
    t.link(s, sep.inputs[0])
    sx, sy, sz = sep.outputs

    def h(dx, dy, dz):
        w = t.node("ShaderNodeTexWhiteNoise", noise_dimensions="3D")
        t.link(t.vmath("ADD", i, (dx, dy, dz)), w.inputs["Vector"])
        return w.outputs["Value"]

    def lerp(fac, a, b):
        return t.mix(fac, a, b)

    z0 = lerp(sy, lerp(sx, h(0, 0, 0), h(1, 0, 0)), lerp(sx, h(0, 1, 0), h(1, 1, 0)))
    z1 = lerp(sy, lerp(sx, h(0, 0, 1), h(1, 0, 1)), lerp(sx, h(0, 1, 1), h(1, 1, 1)))
    t.link(lerp(sz, z0, z1), out.inputs[0])
    return g


def frost_noise(t, position, scale):
    n = t.node("ShaderNodeGroup")
    n.node_tree = noise_group()
    t.link(t.vmath("SCALE", position, scale=scale), n.inputs[0])
    return n.outputs[0]


def weather(t, wear, base, roughness, metalness):
    """Ages a material the way vanilla buildings are painted: paint chipped to steel, rust, brown grime
    in crevices, runs down the walls, and edges rubbed bright. Everything is read from the shape
    itself (edges from a bevel normal, crevices from ambient occlusion) and world-space noise, so no
    geometry changes. `wear` is a material's `userData.wear` (lib/stargate-parts.js). Returns the
    colour, roughness, and metalness, and the normal with its hard edges eased."""
    geometry = t.node("ShaderNodeNewGeometry")
    position, normal = geometry.outputs["Position"], geometry.outputs["Normal"]
    axes = t.node("ShaderNodeSeparateXYZ")
    t.link(normal, axes.inputs[0])
    facing_up = t.smoothstep(0.35, 0.9, axes.outputs["Z"])
    wall = t.math("SUBTRACT", 1.0, t.smoothstep(0.3, 0.8, t.math("ABSOLUTE", axes.outputs["Z"])))

    def noise(stretch, detail, offset=0.0):
        n = t.node("ShaderNodeTexNoise", noise_dimensions="3D")
        n.inputs["Scale"].default_value = 1.0
        n.inputs["Detail"].default_value = detail
        n.inputs["Roughness"].default_value = 0.6
        t.link(t.vmath("ADD", t.vmath("MULTIPLY", position, stretch), (offset, offset * 1.7, offset * 0.6)), n.inputs["Vector"])
        return n.outputs[0]

    broad = noise((1.3, 1.3, 1.3), 5, wear.get("seed", 0))
    patchy = noise((4.5, 4.5, 4.5), 6, 11 + wear.get("seed", 0))
    fine = noise((19, 19, 19), 4, 23)
    runs = noise((10, 10, 0.9), 4, 37 + wear.get("seed", 0))

    bevel = t.node("ShaderNodeBevel", samples=4)
    bevel.inputs["Radius"].default_value = wear.get("bevel", 0.035)
    eased = bevel.outputs[0]
    edge = t.smoothstep(0.015, 0.2, t.math("SUBTRACT", 1.0, t.vmath("DOT_PRODUCT", eased, normal)))
    occlusion = t.node("ShaderNodeAmbientOcclusion", samples=4)
    occlusion.inputs["Distance"].default_value = 0.4
    crevice = t.math("SUBTRACT", 1.0, occlusion.outputs["AO"])

    def add(*terms):
        total = None
        for value, weight in terms:
            term = t.math("MULTIPLY", value, weight) if weight != 1 else value
            total = term if total is None else t.math("ADD", total, term)
        return total

    def coat(mask, color, rough, metal):
        nonlocal base, roughness, metalness
        base = t.mix(mask, base, color, "VECTOR")
        roughness = t.mix(mask, roughness, rough)
        metalness = t.mix(mask, metalness, metal)

    # Uneven tone: sun-bleached and sooty areas, and separate castings where the part is built of them.
    base = t.vmath("SCALE", base, scale=t.math("ADD", 0.55, t.math("MULTIPLY", broad, 0.9)))
    if wear.get("segments"):
        axis_height, count, amount = wear["segments"]
        at = t.node("ShaderNodeSeparateXYZ")
        t.link(position, at.inputs[0])
        angle = t.math("ARCTAN2", t.math("SUBTRACT", at.outputs["Z"], axis_height), at.outputs["X"])
        index = t.math("FLOOR", t.math("MULTIPLY", t.math("ADD", angle, 2 * math.pi), count / (2 * math.pi)))
        pick = t.node("ShaderNodeTexWhiteNoise", noise_dimensions="1D")
        # atan2 jumps by a whole turn at the west side; the same casting must get the same number.
        t.link(t.math("MODULO", index, count), pick.inputs["W"])
        shade = t.math("ADD", 1.0 - amount / 2, t.math("MULTIPLY", pick.outputs["Value"], amount))
        base = t.vmath("SCALE", base, scale=shade)

    rust_light, rust_dark = (0.30, 0.115, 0.035), (0.075, 0.03, 0.014)
    rust_color = t.mix(t.smoothstep(0.35, 0.65, fine), rust_dark, rust_light, "VECTOR")
    chips = wear.get("chips", 0)
    if chips:
        flake = add((patchy, 0.62), (fine, 0.38), (edge, 0.16), (crevice, 0.05))
        limit = 0.72 - 0.2 * chips
        coat(t.smoothstep(limit - 0.035, limit, flake), rust_color, 0.85, 0.0)
        coat(t.smoothstep(limit + 0.01, limit + 0.03, flake), wear.get("under", (0.085, 0.078, 0.07)), 0.5, 0.6)
    rust = wear.get("rust", 0)
    if rust:
        bloom = add((patchy, 0.55), (broad, 0.25), (fine, 0.2), (crevice, 0.14), (t.math("MULTIPLY", wall, runs), 0.12))
        limit = 0.78 - 0.24 * rust
        coat(t.math("MULTIPLY", t.smoothstep(limit, limit + 0.1, bloom), 0.85), rust_color, 0.9, 0.0)
        streaks = t.math("MULTIPLY", wall, t.smoothstep(0.55, 0.72, runs))
        coat(t.math("MULTIPLY", streaks, 0.55 * rust), (0.13, 0.055, 0.022), 0.85, 0.0)
    grime = wear.get("grime", 0)
    if grime:
        dirt = add((t.smoothstep(0.12, 0.62, crevice), 0.85), (t.smoothstep(0.42, 0.72, patchy), 0.32), (t.math("MULTIPLY", wall, t.smoothstep(0.5, 0.75, runs)), 0.35))
        coat(t.math("MULTIPLY", dirt, grime, clamp=True), (0.03, 0.021, 0.013), 0.8, 0.0)
    rubbed = wear.get("edge", 0)
    if rubbed:
        # Rubbed only where hands and tools reach: broken up by noise, and never down in a crevice.
        bare = t.math("MULTIPLY", t.smoothstep(0.42, 0.62, add((edge, 0.42), (patchy, 0.5))), t.math("SUBTRACT", 1.0, t.smoothstep(0.2, 0.55, crevice)))
        coat(t.math("MULTIPLY", bare, rubbed, clamp=True), wear.get("bare", (0.5, 0.45, 0.38)), 0.38, 0.75)
    dust = wear.get("dust", 0)
    if dust:
        settled = t.math("MULTIPLY", facing_up, t.smoothstep(0.38, 0.7, add((broad, 0.6), (fine, 0.4))))
        coat(t.math("MULTIPLY", settled, dust), (0.20, 0.15, 0.095), 0.95, 0.0)
    return base, roughness, metalness, eased


def texture_node(t, texture_id, uv):
    texture = textures[texture_id]
    n = t.node("ShaderNodeTexImage", interpolation="Linear", extension=texture["wrap"])
    n.image = bl_image(texture)
    rx, ry = texture["repeat"]
    ox, oy = texture["offset"]
    vector = t.vmath("ADD", t.vmath("MULTIPLY", uv, (rx, ry, 1)), (ox, oy, 0))
    if not texture["flipY"]:
        vector = t.vmath("ADD", t.vmath("MULTIPLY", vector, (1, -1, 1)), (0, 1, 0))
    t.link(vector, n.inputs["Vector"])
    return n


def channel(t, texture_node_, index):
    s = t.node("ShaderNodeSeparateColor")
    t.link(texture_node_.outputs["Color"], s.inputs[0])
    return s.outputs[index]


def clip_keep(t, planes):
    """1 where every clipping plane keeps the point (three.js clips where n . p + c < 0)."""
    if not planes:
        return None
    position = t.node("ShaderNodeNewGeometry").outputs["Position"]
    keep = None
    for nx, ny, nz, c in planes:
        d = t.math("ADD", t.vmath("DOT_PRODUCT", position, (nx, ny, nz)), c)
        k = t.math("GREATER_THAN", d, -1e-5)
        keep = k if keep is None else t.math("MULTIPLY", keep, k)
    return keep


def finish(t, shader, keep, side, alpha=None):
    """Mixes in transparency for alpha, clipping, and culled back faces, then outputs."""
    visible = keep
    if side == "front":
        geometry = t.node("ShaderNodeNewGeometry")
        path = t.node("ShaderNodeLightPath")
        culled = t.math("MULTIPLY", geometry.outputs["Backfacing"], path.outputs["Is Camera Ray"])
        front = t.math("SUBTRACT", 1.0, culled)
        visible = front if visible is None else t.math("MULTIPLY", visible, front)
    if alpha is not None:
        visible = alpha if visible is None else t.math("MULTIPLY", visible, alpha)
    if visible is not None:
        transparent = t.node("ShaderNodeBsdfTransparent")
        mix = t.node("ShaderNodeMixShader")
        t.link(visible, mix.inputs[0])
        t.link(transparent.outputs[0], mix.inputs[1])
        t.link(shader, mix.inputs[2])
        shader = mix.outputs[0]
    out = t.node("ShaderNodeOutputMaterial")
    t.link(shader, out.inputs["Surface"])


materials = {m["id"]: m for m in scene_data["materials"]}
bl_materials = {}


def frosted(t, amount, base, roughness, metalness):
    """lib/frost.js, node for node."""
    geometry = t.node("ShaderNodeNewGeometry")
    p = geometry.outputs["Position"]
    nz = t.node("ShaderNodeSeparateXYZ")
    t.link(geometry.outputs["Normal"], nz.inputs[0])
    up = t.smoothstep(0.2, 0.9, nz.outputs["Z"])
    fine = t.math("ADD", t.math("ADD", t.math("MULTIPLY", frost_noise(t, p, 3.0), 0.5), t.math("MULTIPLY", frost_noise(t, p, 8.0), 0.3)), t.math("MULTIPLY", frost_noise(t, p, 22.0), 0.2))
    if amount > 0.5:
        cover = t.math("MULTIPLY", t.smoothstep(0.42, 0.6, t.math("ADD", t.math("ADD", fine, amount - 0.5), t.math("MULTIPLY", up, 0.12))), 0.85)
    else:
        broad = t.math("ADD", t.math("MULTIPLY", frost_noise(t, p, 0.9), 0.6), t.math("MULTIPLY", frost_noise(t, p, 2.6), 0.4))
        cover = t.math("ADD", t.math("MULTIPLY", t.smoothstep(0.64, 0.67, t.math("ADD", broad, t.math("MULTIPLY", t.math("SUBTRACT", fine, 0.5), 0.22))), 0.9), 0.1)
    lum = t.vmath("DOT_PRODUCT", base, (0.3, 0.55, 0.15))
    lum_rgb = t.node("ShaderNodeCombineXYZ")
    for k in range(3):
        t.link(lum, lum_rgb.inputs[k])
    cold = t.vmath("MULTIPLY", t.mix(0.45, base, lum_rgb.outputs[0], "VECTOR"), (0.9, 1.0, 1.15))
    if amount > 0.5:
        cold = t.mix(0.75, cold, (0.24, 0.27, 0.3), "VECTOR")
    ice_color = (0.2, 0.25, 0.3) if amount > 0.5 else (0.36, 0.43, 0.5)
    ice = t.vmath("SCALE", t.vmath("MULTIPLY", (1, 1, 1), ice_color), scale=t.math("ADD", 0.9, t.math("MULTIPLY", frost_noise(t, p, 40.0), 0.2)))
    base = t.mix(cover, cold, ice, "VECTOR")
    roughness = t.mix(cover, roughness, 0.6)
    metalness = t.mix(cover, metalness, 0.0)
    return base, roughness, metalness


def lit_material(spec):
    mat = bpy.data.materials.new(spec["id"])
    mat.use_nodes = True
    t = Tree(mat.node_tree)
    t.nodes.clear()
    uv = t.node("ShaderNodeTexCoord").outputs["UV"]
    alpha = None
    base = t.rgb(spec["color"])
    if spec["map"]:
        tex = texture_node(t, spec["map"], uv)
        base = t.mix(1.0, base, t.vmath("MULTIPLY", base, tex.outputs["Color"]), "RGBA")
        if spec["transparent"]:
            alpha = tex.outputs["Alpha"]
    if spec["transparent"]:
        opacity = t.value(spec["opacity"])
        alpha = opacity if alpha is None else t.math("MULTIPLY", alpha, opacity)
        if spec["alphaMap"]:
            alpha = t.math("MULTIPLY", alpha, channel(t, texture_node(t, spec["alphaMap"], uv), 1))
    keep = clip_keep(t, spec["clip"])
    if spec["type"] == "MeshBasicMaterial":
        emission = t.node("ShaderNodeEmission")
        t.link(base, emission.inputs["Color"])
        finish(t, emission.outputs[0], keep, spec["side"], alpha)
        return mat

    roughness = t.value(spec["roughness"])
    if spec["roughnessMap"]:
        roughness = t.math("MULTIPLY", roughness, channel(t, texture_node(t, spec["roughnessMap"], uv), 1))
    metalness = t.value(spec["metalness"])
    if spec["metalnessMap"]:
        metalness = t.math("MULTIPLY", metalness, channel(t, texture_node(t, spec["metalnessMap"], uv), 2))
    emissive = t.vmath("SCALE", t.rgb(spec["emissive"]), scale=spec["emissiveIntensity"])
    if spec["emissiveMap"]:
        emissive = t.vmath("MULTIPLY", emissive, texture_node(t, spec["emissiveMap"], uv).outputs["Color"])

    amount = spec["frost"]
    ice = (lambda *surface: frosted(t, amount, *surface)) if amount is not None else (lambda *surface: surface)
    eased = plain = None
    if spec.get("wear"):
        # Edges and crevices are traced per shading point, so only what the camera sees pays for them;
        # light bouncing off the part sees its plain colour (Cycles skips the unused side of a mix).
        plain = t.node("ShaderNodeBsdfPrincipled")
        for value, socket in zip(ice(base, roughness, metalness), ("Base Color", "Roughness", "Metallic")):
            t.link(value, plain.inputs[socket])
        base, roughness, metalness, eased = weather(t, spec["wear"], base, roughness, metalness)
    base, roughness, metalness = ice(base, roughness, metalness)
    if amount is not None:
        emissive = t.vmath("SCALE", emissive, scale=0.0)

    bsdf = t.node("ShaderNodeBsdfPrincipled")
    t.link(base, bsdf.inputs["Base Color"])
    t.link(roughness, bsdf.inputs["Roughness"])
    t.link(metalness, bsdf.inputs["Metallic"])
    t.link(emissive, bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.0
    if spec["bumpMap"]:
        bump = t.node("ShaderNodeBump")
        bump.inputs["Strength"].default_value = 1.0
        bump.inputs["Distance"].default_value = spec["bumpScale"] / PIXELS_PER_TILE
        t.link(channel(t, texture_node(t, spec["bumpMap"], uv), 0), bump.inputs["Height"])
        if eased is not None:
            t.link(eased, bump.inputs["Normal"])
        t.link(bump.outputs["Normal"], bsdf.inputs["Normal"])
    elif eased is not None:
        t.link(eased, bsdf.inputs["Normal"])
    shader = bsdf.outputs[0]
    if plain is not None:
        seen = t.node("ShaderNodeMixShader")
        t.link(t.node("ShaderNodeLightPath").outputs["Is Camera Ray"], seen.inputs[0])
        t.link(plain.outputs[0], seen.inputs[1])
        t.link(shader, seen.inputs[2])
        shader = seen.outputs[0]
    finish(t, shader, keep, spec["side"], alpha)
    return mat


def holdout_material(planes):
    mat = bpy.data.materials.new("holdout")
    mat.use_nodes = True
    t = Tree(mat.node_tree)
    t.nodes.clear()
    holdout = t.node("ShaderNodeHoldout")
    finish(t, holdout.outputs[0], clip_keep(t, planes), "double")
    return mat


def material_for(item):
    if item["as"] == "holdout":
        key = ("holdout", json.dumps(item["clip"]))
        if key not in bl_materials:
            bl_materials[key] = holdout_material(item["clip"])
        return bl_materials[key]
    key = ("lit", item["material"])
    if key not in bl_materials:
        bl_materials[key] = lit_material(materials[item["material"]])
    return bl_materials[key]


# --- Geometry -----------------------------------------------------------------------------------
geometries = {g["id"]: g for g in scene_data["geometries"]}
meshes = {}


def mesh_for(geometry_id):
    if geometry_id in meshes:
        return meshes[geometry_id]
    g = geometries[geometry_id]
    positions = np.frombuffer(base64.b64decode(g["positions"]), dtype=np.float32).reshape(-1, 3)
    normals = np.frombuffer(base64.b64decode(g["normals"]), dtype=np.float32).reshape(-1, 3)
    index = np.frombuffer(base64.b64decode(g["index"]), dtype=np.uint32)
    tris = index.reshape(-1, 3)
    mesh = bpy.data.meshes.new(geometry_id)
    mesh.vertices.add(len(positions))
    mesh.vertices.foreach_set("co", positions.ravel())
    mesh.loops.add(len(index))
    mesh.loops.foreach_set("vertex_index", index.astype(np.int32))
    mesh.polygons.add(len(tris))
    mesh.polygons.foreach_set("loop_start", np.arange(0, len(index), 3, dtype=np.int32))
    mesh.polygons.foreach_set("loop_total", np.full(len(tris), 3, dtype=np.int32))
    if g["uvs"]:
        uvs = np.frombuffer(base64.b64decode(g["uvs"]), dtype=np.float32).reshape(-1, 2)
        layer = mesh.uv_layers.new(name="UV")
        layer.data.foreach_set("uv", uvs[index].ravel())
    mesh.update(calc_edges=True)
    mesh.validate(clean_customdata=False)
    mesh.polygons.foreach_set("use_smooth", np.ones(len(mesh.polygons), dtype=bool))
    lengths = np.linalg.norm(normals, axis=1, keepdims=True)
    mesh.normals_split_custom_set_from_vertices(list(map(tuple, normals / np.maximum(lengths, 1e-8))))
    meshes[geometry_id] = mesh
    vertices[geometry_id] = positions
    return mesh


vertices = {}


def fully_clipped(item):
    """True when every vertex lies on the clipped side of one of the item's planes. Such parts are
    left out: drawn transparent, a stack of them exhausts Cycles' transparent bounces, which then
    renders opaque black (stray dark spots in the upper-arc layer)."""
    if not item["clip"]:
        return False
    mesh_for(item["geometry"])
    positions = vertices[item["geometry"]]
    return any(bool(np.all(positions @ np.array(p[:3]) + p[3] < -1e-5)) for p in item["clip"])


# --- Scene: camera, lights, world, render settings ---------------------------------------------
frame = scene_data["frame"]
W, H, el = frame["W"], frame["H"], frame["elevation"]
cam = bpy.data.objects.new("camera", bpy.data.cameras.new("camera"))
scene.collection.objects.link(cam)
scene.camera = cam
cam.data.type = "ORTHO"
cam.data.sensor_fit = "HORIZONTAL"
cam.data.ortho_scale = 2 * frame["halfW"]
cam.data.clip_start = 1
cam.data.clip_end = 500
cam.location = (0, -100 * math.cos(el), 100 * math.sin(el))
cam.rotation_euler = (math.pi / 2 - el, 0, 0)
scene.render.resolution_x = W
scene.render.resolution_y = H
# render.js stretches the image vertically so ground tiles stay square: each pixel covers sin(el)
# as much ground height as width.
scene.render.pixel_aspect_x = 1 / math.sin(el)
scene.render.pixel_aspect_y = 1


def sun_lamp(name, spec, angle):
    lamp = bpy.data.objects.new(name, bpy.data.lights.new(name, "SUN"))
    scene.collection.objects.link(lamp)
    lamp.data.energy = spec["intensity"]
    lamp.data.color = spec["color"]
    lamp.data.angle = math.radians(angle)
    d = spec["direction"]
    from mathutils import Vector
    lamp.rotation_euler = (-Vector(d)).to_track_quat("-Z", "Y").to_euler()
    return lamp


sun = sun_lamp("sun", scene_data["sun"], 1.5)
fills = [sun_lamp(f"fill{i}", spec, 10) for i, spec in enumerate(scene_data["lights"])]
for lamp in fills:
    lamp.data.use_shadow = False
# render.js's environment light reaches every face the camera sees, shadowed or not, which keeps
# shaded machinery readable; a shadowless light from the camera stands in for it.
camera_fill = sun_lamp("camera-fill", {"intensity": CAMERA_FILL, "color": (0.85, 0.9, 1.0), "direction": (0, -math.cos(el), math.sin(el))}, 10)
camera_fill.data.use_shadow = False
fills.append(camera_fill)

world = bpy.data.worlds.new("sky")
scene.world = world
world.use_nodes = True
wt = Tree(world.node_tree)
wt.nodes.clear()
direction = wt.node("ShaderNodeTexCoord").outputs["Generated"]
dz = wt.node("ShaderNodeSeparateXYZ")
wt.link(direction, dz.inputs[0])
sky_mix = wt.mix(wt.math("MULTIPLY", wt.math("ADD", dz.outputs["Z"], 1.0), 0.5), GROUND_COLOR, SKY_COLOR, "RGBA")
background = wt.node("ShaderNodeBackground")
wt.link(sky_mix, background.inputs["Color"])
world_out = wt.node("ShaderNodeOutputWorld")
wt.link(background.outputs[0], world_out.inputs["Surface"])

scene.render.engine = "CYCLES"
prefs = bpy.context.preferences.addons["cycles"].preferences
prefs.compute_device_type = "METAL"
prefs.get_devices()
for device in prefs.devices:
    device.use = True
scene.cycles.device = "GPU"
scene.cycles.samples = SAMPLES
scene.cycles.use_adaptive_sampling = True
scene.cycles.use_denoising = True
scene.cycles.denoiser = "OPENIMAGEDENOISE"
scene.cycles.filter_width = 1.0
scene.cycles.max_bounces = 6
scene.cycles.transparent_max_bounces = 128
scene.render.film_transparent = True
scene.view_settings.view_transform = "Standard"
scene.render.image_settings.file_format = "OPEN_EXR"
scene.render.image_settings.color_depth = "32"
scene.render.image_settings.color_mode = "RGBA"

catcher = bpy.data.objects.new("ground", bpy.data.meshes.new("ground"))
catcher.data.from_pydata([(-200, -200, 0), (200, -200, 0), (200, 200, 0), (-200, 200, 0)], [], [(0, 1, 2, 3)])
scene.collection.objects.link(catcher)
catcher.is_shadow_catcher = True


# --- Output -------------------------------------------------------------------------------------
def aces(color):
    """three.js ACESFilmicToneMapping (exposure 1), on linear RGB of shape (..., 3)."""
    color = color / 0.6
    input_mat = np.array([[0.59719, 0.35458, 0.04823], [0.07600, 0.90834, 0.01566], [0.02840, 0.13383, 0.83777]])
    output_mat = np.array([[1.60475, -0.53108, -0.07367], [-0.10208, 1.10813, -0.00605], [-0.00327, -0.07276, 1.07602]])
    v = color @ input_mat.T
    a = v * (v + 0.0245786) - 0.000090537
    b = v * (0.983729 * v + 0.4329510) + 0.238081
    return np.clip((a / b) @ output_mat.T, 0, 1)


def srgb(c):
    return np.where(c <= 0.0031308, c * 12.92, 1.055 * np.power(np.maximum(c, 0), 1 / 2.4) - 0.055)


def write_png(path, rgba):
    h, w, _ = rgba.shape
    raw = b"".join(b"\x00" + rgba[y].tobytes() for y in range(h))
    chunk = lambda tag, data: struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)
    with open(path, "wb") as f:
        f.write(b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 6, 0, 0, 0)) + chunk(b"IDAT", zlib.compress(raw, 6)) + chunk(b"IEND", b""))


def convert(exr, png, kind):
    image = bpy.data.images.load(exr, check_existing=False)
    pixels = np.array(image.pixels[:], dtype=np.float32).reshape(H, W, 4)[::-1]
    bpy.data.images.remove(image)
    alpha = np.clip(pixels[..., 3:4], 0, 1)
    if kind == "shadow":
        rgb = np.zeros_like(pixels[..., :3])
        alpha = alpha * SHADOW_OPACITY
    else:
        rgb = srgb(aces(np.where(alpha > 1e-4, pixels[..., :3] / np.maximum(alpha, 1e-4), 0)))
    alpha = np.where(alpha < 1 / 255, 0, alpha)
    out = np.concatenate([rgb, alpha], axis=2)
    write_png(png, np.round(np.clip(out, 0, 1) * 255).astype(np.uint8))


# --- Jobs ---------------------------------------------------------------------------------------
objects = {}


def object_for(geometry_id, occurrence):
    key = (geometry_id, occurrence)
    if key not in objects:
        obj = bpy.data.objects.new(f"{geometry_id}.{occurrence}", mesh_for(geometry_id))
        obj.data.materials.clear()
        obj.material_slots  # noqa: B018
        scene.collection.objects.link(obj)
        obj.data.materials.append(None)
        obj.material_slots[0].link = "OBJECT"
        objects[key] = obj
    return objects[key]


for number, job in enumerate(scene_data["jobs"]):
    shadow = job["kind"] == "shadow"
    for obj in objects.values():
        obj.hide_render = True
    seen = {}
    for item in job["items"]:
        if fully_clipped(item):
            continue
        occurrence = seen.get(item["geometry"], 0)
        seen[item["geometry"]] = occurrence + 1
        obj = object_for(item["geometry"], occurrence)
        obj.hide_render = False
        # Parts that overlap with coplanar faces (the floor's curbs at its corners) shadow each other
        # where they coincide, which Cycles renders black; a tiny lift per part, far under a pixel
        # (1/64 tile), breaks the tie.
        obj.location.z = (int(item["geometry"][1:]) % 64) * COPLANAR_LIFT
        obj.material_slots[0].material = material_for(item)
        obj.visible_camera = not shadow
        # render.js: transparent parts (decals, the veil) cast no shadow and light nothing else.
        opaque = item["as"] == "holdout" or not materials[item["material"]]["transparent"]
        obj.visible_shadow = opaque and not item.get("noCastShadow", False)
        for ray in ("visible_diffuse", "visible_glossy", "visible_transmission"):
            setattr(obj, ray, opaque)
    catcher.hide_render = not shadow
    for lamp in fills:
        lamp.hide_render = shadow
    background.inputs["Strength"].default_value = 0.0 if shadow else SKY_STRENGTH
    exr = os.path.join(WORK, f"job-{number}.exr")
    scene.render.filepath = exr
    bpy.ops.render.render(write_still=True)
    convert(exr, os.path.join(WORK, f"job-{number}.png"), job["kind"])
    os.remove(exr)
    log(f"pass {number + 1}/{len(scene_data['jobs'])} ({job['kind']}, {len(job['items'])} meshes)")
