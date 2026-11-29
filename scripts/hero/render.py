"""Renders the homepage hero artwork: anvil, damascus blade, sparks, glyphs.

Original procedural scene, so the image carries no third-party licence.

    blender -b --factory-startup -P scripts/hero/render.py -- OUT.png [width] [samples]
"""

import math
import random
import sys

import bmesh
import bpy
from mathutils import Vector

args = sys.argv[sys.argv.index("--") + 1 :]
OUT = args[0]
WIDTH = int(args[1]) if len(args) > 1 else 1920
SAMPLES = int(args[2]) if len(args) > 2 else 160
random.seed(1128)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def material(name, base=(0.02, 0.02, 0.025), metallic=0.0, roughness=0.5,
             emission=None, strength=0.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    node = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    node.inputs["Base Color"].default_value = (*base, 1)
    node.inputs["Metallic"].default_value = metallic
    node.inputs["Roughness"].default_value = roughness
    if emission:
        node.inputs["Emission Color"].default_value = (*emission, 1)
        node.inputs["Emission Strength"].default_value = strength
    return mat


def noisy_roughness(mat, low, high, scale):
    tree = mat.node_tree
    bsdf = next(n for n in tree.nodes if n.type == "BSDF_PRINCIPLED")
    coords = tree.nodes.new("ShaderNodeTexCoord")
    noise = tree.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = scale
    noise.inputs["Detail"].default_value = 8
    remap = tree.nodes.new("ShaderNodeMapRange")
    remap.inputs["From Min"].default_value = 0.35
    remap.inputs["From Max"].default_value = 0.65
    remap.inputs["To Min"].default_value = low
    remap.inputs["To Max"].default_value = high
    bump = tree.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.25
    bump.inputs["Distance"].default_value = 0.03
    tree.links.new(coords.outputs["Object"], noise.inputs["Vector"])
    tree.links.new(noise.outputs["Fac"], remap.inputs["Value"])
    tree.links.new(remap.outputs["Result"], bsdf.inputs["Roughness"])
    tree.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    tree.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])


def damascus():
    mat = material("damascus", metallic=1.0, roughness=0.28)
    tree = mat.node_tree
    bsdf = next(n for n in tree.nodes if n.type == "BSDF_PRINCIPLED")
    coords = tree.nodes.new("ShaderNodeTexCoord")
    mapping = tree.nodes.new("ShaderNodeMapping")
    mapping.inputs["Scale"].default_value = (0.35, 2.4, 1.0)
    wave = tree.nodes.new("ShaderNodeTexWave")
    wave.bands_direction = "Y"
    wave.inputs["Scale"].default_value = 2.1
    wave.inputs["Distortion"].default_value = 9.0
    wave.inputs["Detail"].default_value = 3.0
    wave.inputs["Detail Scale"].default_value = 1.4
    ramp = tree.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.38
    ramp.color_ramp.elements[0].color = (0.035, 0.04, 0.05, 1)
    ramp.color_ramp.elements[1].position = 0.62
    ramp.color_ramp.elements[1].color = (0.42, 0.44, 0.48, 1)
    tree.links.new(coords.outputs["Object"], mapping.inputs["Vector"])
    tree.links.new(mapping.outputs["Vector"], wave.inputs["Vector"])
    tree.links.new(wave.outputs["Fac"], ramp.inputs["Fac"])
    tree.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    return mat


IRON = material("obsidian-iron", (0.045, 0.047, 0.055), 0.9, 0.42)
noisy_roughness(IRON, 0.22, 0.6, 3.5)
STONE = material("floor", (0.010, 0.010, 0.012), 0.1, 0.55)
noisy_roughness(STONE, 0.3, 0.8, 1.2)
WOOD = material("block", (0.028, 0.016, 0.009), 0.0, 0.8)
noisy_roughness(WOOD, 0.6, 0.95, 6)
STEEL = damascus()
EMBER = material("ember", emission=(1.0, 0.24, 0.025), strength=14)
HOT = material("hot", emission=(1.0, 0.5, 0.12), strength=30)
TRACE = material("trace", emission=(1.0, 0.26, 0.03), strength=1.7)
GLYPH = material("glyph", emission=(1.0, 0.42, 0.12), strength=3.2)
COOL = material("cool", emission=(0.25, 0.55, 0.9), strength=2.4)
COOL_DIM = material("cool-dim", emission=(0.2, 0.42, 0.7), strength=0.7)


def link(obj, mat=None):
    scene.collection.objects.link(obj)
    if mat:
        obj.data.materials.append(mat)
    return obj


def prism(name, outline, depth, mat, bevel=0.04, y=0.0):
    """Extrudes an (x, z) outline along Y."""
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    front = [bm.verts.new((x, y - depth / 2, z)) for x, z in outline]
    back = [bm.verts.new((x, y + depth / 2, z)) for x, z in outline]
    bm.faces.new(front)
    bm.faces.new(list(reversed(back)))
    count = len(outline)
    for i in range(count):
        j = (i + 1) % count
        bm.faces.new((front[j], front[i], back[i], back[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    obj = link(bpy.data.objects.new(name, mesh), mat)
    if bevel:
        mod = obj.modifiers.new("bevel", "BEVEL")
        mod.width = bevel
        mod.segments = 3
    return obj


def horn(name, x0, length, radius, z, mat):
    """Tapered, slightly rising cone for the anvil horn."""
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    rings, sides = 18, 32
    loops = []
    for r in range(rings + 1):
        t = r / rings
        rad = radius * (1 - t) ** 0.75 + 0.012
        cx = x0 - length * t
        cz = z - rad + 0.0 + 0.1 * t * t
        loops.append([
            bm.verts.new((cx, math.cos(a) * rad * 1.35, cz + math.sin(a) * rad))
            for a in (2 * math.pi * s / sides for s in range(sides))
        ])
    for r in range(rings):
        for s in range(sides):
            t = (s + 1) % sides
            bm.faces.new((loops[r][s], loops[r][t], loops[r + 1][t], loops[r + 1][s]))
    bm.faces.new(loops[0])
    bm.faces.new(list(reversed(loops[-1])))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    for face in bm.faces:
        face.smooth = True
    bm.to_mesh(mesh)
    bm.free()
    return link(bpy.data.objects.new(name, mesh), mat)


# Anvil, face top at z = 0.
prism("face", [(-1.35, 0), (1.9, 0), (1.9, -0.42), (1.35, -0.55), (-1.1, -0.55), (-1.35, -0.45)], 1.15, IRON, 0.05)
horn("horn", -1.28, 1.85, 0.27, -0.02, IRON)
prism("waist", [(-0.85, -0.5), (1.15, -0.5), (0.72, -0.9), (0.68, -1.2), (1.05, -1.5), (-0.8, -1.5), (-0.45, -1.2), (-0.48, -0.9)], 0.78, IRON, 0.07)
prism("foot", [(-1.12, -1.46), (1.38, -1.46), (1.45, -1.78), (1.05, -1.78), (0.8, -1.66), (-0.52, -1.66), (-0.78, -1.78), (-1.18, -1.78)], 1.08, IRON, 0.05)
prism("block", [(-1.25, -1.78), (1.55, -1.78), (1.62, -3.0), (-1.32, -3.0)], 1.35, WOOD, 0.12)

floor_mesh = bpy.data.meshes.new("floor")
floor_mesh.from_pydata([(-30, -12, -3.0), (30, -12, -3.0), (30, 30, -3.0), (-30, 30, -3.0)], [], [(0, 1, 2, 3)])
link(bpy.data.objects.new("floor", floor_mesh), STONE)


def blade_object():
    """Unfinished blade lying flat on the anvil face (outline in x, y)."""
    outline = [(-2.05, -0.02), (-1.55, -0.2), (-0.9, -0.27), (0.2, -0.28), (1.15, -0.25),
               (1.22, -0.1), (2.35, -0.085), (2.42, 0.0), (2.35, 0.085), (1.22, 0.1),
               (1.15, 0.23), (0.1, 0.25), (-0.9, 0.22), (-1.55, 0.13)]
    mesh = bpy.data.meshes.new("blade")
    bm = bmesh.new()
    base = [bm.verts.new((x, y, 0.0)) for x, y in outline]
    face = bm.faces.new(base)
    result = bmesh.ops.extrude_face_region(bm, geom=[face])
    top = [e for e in result["geom"] if isinstance(e, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, verts=top, vec=(0, 0, 0.075))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    obj = link(bpy.data.objects.new("blade", mesh), STEEL)
    mod = obj.modifiers.new("bevel", "BEVEL")
    mod.width = 0.028
    mod.segments = 2
    obj.location = (0.05, -0.12, 0.012)
    return obj


blade = blade_object()


def curve(name, points, radius, mat):
    data = bpy.data.curves.new(name, "CURVE")
    data.dimensions = "3D"
    data.bevel_depth = radius
    data.bevel_resolution = 1
    spline = data.splines.new("POLY")
    spline.points.add(len(points) - 1)
    for i, p in enumerate(points):
        spline.points[i].co = (*p, 1)
    return link(bpy.data.objects.new(name, data), mat)


def sphere(location, radius, mat):
    mesh = bpy.data.meshes.new("node")
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=2, radius=radius)
    bm.to_mesh(mesh)
    bm.free()
    obj = link(bpy.data.objects.new("node", mesh), mat)
    obj.location = location
    return obj


# Circuit traces etched into the blade.
TOP = 0.092
for lane, y0 in enumerate((-0.27, -0.2, -0.12, -0.04, 0.04)):
    x = -0.35 + random.random() * 0.45
    y = y0
    points = [(x, y, TOP)]
    while x < 0.95 - lane * 0.04:
        x += random.uniform(0.18, 0.42)
        points.append((x, y, TOP))
        if random.random() < 0.55:
            step = random.choice((-0.045, 0.045))
            y = max(-0.31, min(0.07, y + step))
            x += abs(step)
            points.append((x, y, TOP))
    curve("trace", points, 0.0026, TRACE)
    for p in (points[0], points[-1]):
        sphere(p, 0.01, TRACE)

STRIKE = Vector((-0.75, -0.15, 0.12))

# Sparks: short ballistic streaks leaving the strike point.
for i in range(520):
    angle = random.uniform(-0.25, math.pi + 0.35)
    speed = random.uniform(0.5, 3.6) ** 1.0
    velocity = Vector((math.cos(angle) * speed * 0.9, random.uniform(-0.8, 1.1),
                       abs(math.sin(angle)) * speed + random.uniform(0.1, 0.9)))
    t = random.uniform(0.06, 0.62)

    def at(time):
        p = STRIKE + velocity * time + Vector((0, 0, -2.2)) * time * time
        p.z = max(p.z, 0.1) if abs(p.x) < 1.9 else p.z
        return p

    tail = max(0.0, t - random.uniform(0.012, 0.05))
    points = [tuple(at(tail + (t - tail) * k / 3)) for k in range(4)]
    curve("spark", points, random.uniform(0.0014, 0.0058), HOT if i % 5 == 0 else EMBER)

sphere(STRIKE, 0.035, HOT)


def text(body, location, size, mat, tilt=0.0):
    data = bpy.data.curves.new("glyph", "FONT")
    data.body = body
    data.size = size
    data.align_x = "CENTER"
    obj = link(bpy.data.objects.new("glyph", data), mat)
    obj.location = location
    obj.rotation_euler = (math.radians(90), tilt, 0)
    return obj


# Sparks resolving into mathematics, code and bits.
FORMULAS = [
    ("∇θ L(θ, x, y)", -1.6, 0.5, 1.38, 0.2, GLYPH),
    ("x' = x + ε·sign(∇x J)", -0.8, 1.1, 1.62, 0.13, GLYPH),
    ("fn verify(sig: &[u8])", 2.1, 0.5, 0.62, 0.13, GLYPH),
    ("def forge(model):", -2.1, 1.2, 0.84, 0.13, GLYPH),
    ("H(X) = −Σ p log p", 0.15, 1.6, 1.22, 0.13, GLYPH),
    ("σ(Wx + b)", -1.0, 0.1, 0.95, 0.12, GLYPH),
    ("gᵃ mod p", 2.95, 1.9, 1.0, 0.0, GLYPH),
]
for body, x, y, z, size, mat in FORMULAS:
    if size:
        text(body, (x, y, z), size, mat)

for _ in range(150):
    x = random.gauss(-0.55, 1.1)
    z = abs(random.gauss(0.8, 0.75)) + 0.25
    if any(abs(x - fx) < 0.85 and abs(z - fz - 0.05) < 0.24 for _, fx, _, fz, _, _ in FORMULAS):
        continue
    text(random.choice("0101010110∂∑λ"), (x, random.uniform(0.2, 2.6), z),
         random.uniform(0.035, 0.075), GLYPH)

# Neural network forming above and behind the blade.
layers = [4, 6, 7, 5, 3]
nodes = []
for i, count in enumerate(layers):
    column = []
    for j in range(count):
        p = Vector((0.75 + i * 0.55 + random.uniform(-0.08, 0.08),
                    1.9 + random.uniform(-0.25, 0.25),
                    0.98 + (j - (count - 1) / 2) * 0.23 + i * 0.07))
        sphere(p, 0.034, COOL)
        column.append(p)
    nodes.append(column)
for a, b in zip(nodes, nodes[1:]):
    for p in a:
        for q in b:
            if random.random() < 0.55:
                curve("edge", [tuple(p), tuple(q)], 0.0021, COOL_DIM)


def area(name, location, energy, color, size, target=(0, 0, 0)):
    data = bpy.data.lights.new(name, "AREA")
    data.energy = energy
    data.color = color
    data.size = size
    obj = link(bpy.data.objects.new(name, data))
    obj.location = location
    obj.rotation_euler = (Vector(target) - Vector(location)).to_track_quat("-Z", "Y").to_euler()
    return obj


area("rim", (3.8, 2.6, 1.9), 260, (0.35, 0.55, 1.0), 1.8)
area("key", (-3.4, -3.0, 2.4), 120, (1.0, 0.72, 0.48), 2.2)
area("top", (0.4, -0.6, 3.6), 70, (0.75, 0.82, 1.0), 3.0)
strip = area("blade-strip", (0.3, 2.3, 1.7), 55, (0.78, 0.85, 1.0), 4.2, (0.2, -0.1, 0.05))
strip.data.shape = "RECTANGLE"
strip.data.size_y = 0.35
area("forge", (-5.5, 3.5, -1.2), 420, (1.0, 0.27, 0.04), 2.0, (-0.5, 0, -0.8))
spark_light = bpy.data.lights.new("strike", "POINT")
spark_light.energy = 38
spark_light.color = (1.0, 0.4, 0.08)
spark_light.shadow_soft_size = 0.12
glow = link(bpy.data.objects.new("strike", spark_light))
glow.location = STRIKE + Vector((0, -0.1, 0.35))

world = bpy.data.worlds.new("night")
scene.world = world
world.use_nodes = True
background = next(n for n in world.node_tree.nodes if n.type == "BACKGROUND")
background.inputs["Color"].default_value = (0.0031, 0.0037, 0.0052, 1)
background.inputs["Strength"].default_value = 1.0

camera_data = bpy.data.cameras.new("camera")
camera_data.lens = 47
camera_data.dof.use_dof = True
camera_data.dof.focus_distance = 8.6
camera_data.dof.aperture_fstop = 1.1
camera = link(bpy.data.objects.new("camera", camera_data))
camera.location = (-1.15, -7.9, 3.3)
target = Vector((0.15, 0.2, -0.12))
camera.rotation_euler = (target - camera.location).to_track_quat("-Z", "Y").to_euler()
scene.camera = camera

scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = SAMPLES
scene.cycles.use_adaptive_sampling = True
scene.cycles.use_denoising = True
scene.render.resolution_x = WIDTH
scene.render.resolution_y = int(WIDTH * 10 / 16)
scene.render.image_settings.file_format = "PNG"
scene.render.filepath = OUT
bpy.ops.render.render(write_still=True)
