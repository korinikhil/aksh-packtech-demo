import bpy, sys, math, os, addon_utils, time
from mathutils import Vector

args = sys.argv[1:]
mode = args[0]
GLB = '/home/claude/blender/glb'

bpy.ops.wm.read_factory_settings(use_empty=True)
for a in ('cycles', 'io_scene_gltf2'):
    try: addon_utils.enable(a, default_set=True)
    except Exception as e: print('addon', a, e)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
cy = scene.cycles
cy.device = 'CPU'
cy.use_adaptive_sampling = True
cy.adaptive_threshold = 0.03
cy.use_denoising = True
cy.max_bounces = 8
cy.transparent_max_bounces = 16
cy.caustics_reflective = False
cy.caustics_refractive = False
scene.render.threads_mode = 'AUTO'
try: scene.view_settings.view_transform = 'Khronos PBR Neutral'
except Exception:
    scene.view_settings.view_transform = 'AgX'
print('view', scene.view_settings.view_transform)

def srgb(h):
    def f(c):
        c /= 255
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return (f((h >> 16) & 255), f((h >> 8) & 255), f(h & 255), 1)

# ---------- physical materials, matched to the model's material names ----------
def build(mat, kind):
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    N = nt.nodes.new
    out = N('ShaderNodeOutputMaterial')
    p = N('ShaderNodeBsdfPrincipled')
    bevel = N('ShaderNodeBevel'); bevel.samples = 4; bevel.inputs['Radius'].default_value = 0.004
    bump = N('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.0
    nt.links.new(bevel.outputs['Normal'], bump.inputs['Normal'])
    nt.links.new(bump.outputs['Normal'], p.inputs['Normal'])
    nt.links.new(p.outputs['BSDF'], out.inputs['Surface'])
    coord = N('ShaderNodeTexCoord')
    def noise(scale, detail=4.0, stretch=(1, 1, 1)):
        mp = N('ShaderNodeMapping'); mp.inputs['Scale'].default_value = stretch
        nz = N('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = scale; nz.inputs['Detail'].default_value = detail
        nt.links.new(coord.outputs['Object'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], nz.inputs['Vector'])
        return nz
    def setp(**kw):
        for k, v in kw.items(): p.inputs[k.replace('_', ' ')].default_value = v
    def rough_var(base, amount, nz):
        mr = N('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = base - amount; mr.inputs['To Max'].default_value = base + amount
        nt.links.new(nz.outputs['Fac'], mr.inputs['Value']); nt.links.new(mr.outputs['Result'], p.inputs['Roughness'])
    def bumpy(nz, strength, dist=0.002):
        bump.inputs['Strength'].default_value = strength; bump.inputs['Distance'].default_value = dist
        nt.links.new(nz.outputs['Fac'], bump.inputs['Height'])

    if kind in ('steel', 'hopper'):
        setp(Base_Color=(0.62, 0.63, 0.65, 1), Metallic=1.0, Anisotropic=0.55)
        rough_var(0.24, 0.08, noise(18, 6, (1, 1, 90)))
    elif kind == 'brushed':
        setp(Base_Color=(0.52, 0.54, 0.57, 1), Metallic=1.0, Anisotropic=0.7)
        rough_var(0.4, 0.1, noise(25, 6, (1, 120, 1)))
    elif kind == 'dark':
        setp(Base_Color=(0.02, 0.022, 0.026, 1), Metallic=0.85, Roughness=0.38)
    elif kind in ('paint', 'livery', 'yellow'):
        col = {'paint': srgb(0xeeeeec), 'livery': srgb(0x1a4a8a), 'yellow': srgb(0xf2c40d)}[kind]
        setp(Base_Color=col, Roughness=0.42, Coat_Weight=0.35, Coat_Roughness=0.18)
        bumpy(noise(900, 2), 0.06, 0.0006)
    elif kind == 'rubber':
        setp(Base_Color=(0.012, 0.012, 0.013, 1), Roughness=0.62)
        bumpy(noise(500, 3), 0.25, 0.0008)
    elif kind in ('accent', 'pack2', 'pack3'):
        col = {'accent': srgb(0xe8410a), 'pack2': srgb(0xf0b400), 'pack3': srgb(0x168a55)}[kind]
        setp(Base_Color=col, Roughness=0.3, Coat_Weight=0.5, Coat_Roughness=0.12)
        bumpy(noise(22, 3), 0.22, 0.003)
    elif kind == 'kraft':
        setp(Base_Color=srgb(0xb98d5a), Roughness=0.88)
        nz = noise(60, 5, (1, 1, 14)); bumpy(nz, 0.3, 0.0015)
    elif kind == 'cream':
        setp(Base_Color=srgb(0xf1ebdd), Roughness=0.45, Coat_Weight=0.2)
    elif kind == 'screen':
        setp(Base_Color=(0.01, 0.02, 0.05, 1), Roughness=0.08, Emission_Color=srgb(0x2a6bff), Emission_Strength=1.3)
    elif kind in ('red', 'amber', 'green'):
        col = {'red': srgb(0xd0161f), 'amber': srgb(0xf2a000), 'green': srgb(0x12b259)}[kind]
        setp(Base_Color=col, Roughness=0.2, Transmission_Weight=0.3, Emission_Color=col, Emission_Strength=(1.6 if kind == 'green' else 0.15))
    elif kind in ('glass', 'liquid'):
        if kind == 'glass': setp(Base_Color=(0.86, 0.93, 0.97, 1), Roughness=0.02, Transmission_Weight=1.0, IOR=1.2)
        else: setp(Base_Color=srgb(0xf2a000), Roughness=0.03, Transmission_Weight=0.85, IOR=1.33)
        # let light through to what is behind, instead of a black shadow
        lp = N('ShaderNodeLightPath'); tr = N('ShaderNodeBsdfTransparent'); mix = N('ShaderNodeMixShader')
        tr.inputs['Color'].default_value = (0.9, 0.95, 1, 1) if kind == 'glass' else srgb(0xf7c35a)
        nt.links.new(lp.outputs['Is Shadow Ray'], mix.inputs['Fac'])
        nt.links.new(p.outputs['BSDF'], mix.inputs[1]); nt.links.new(tr.outputs['BSDF'], mix.inputs[2])
        nt.links.new(mix.outputs['Shader'], out.inputs['Surface'])
    else:
        print('unknown material', kind)

def load(kind):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=f'{GLB}/{kind}.glb')
    objs = [o for o in bpy.data.objects if o not in before]
    for m in bpy.data.materials:
        base = m.name.split('.')[0]
        if not m.get('built'):
            build(m, base); m['built'] = 1
    for o in objs:
        if o.type == 'MESH':
            for poly in o.data.polygons: poly.use_smooth = True
    return objs

def bounds(objs):
    lo = Vector((1e9,) * 3); hi = Vector((-1e9,) * 3)
    bpy.context.view_layer.update()
    for o in objs:
        if o.type != 'MESH': continue
        for c in o.bound_box:
            w = o.matrix_world @ Vector(c)
            lo = Vector(map(min, lo, w)); hi = Vector(map(max, hi, w))
    return lo, hi

def area(name, loc, target, size, power, color=(1, 1, 1)):
    d = bpy.data.lights.new(name, 'AREA'); d.shape = 'RECTANGLE'; d.size = size[0]; d.size_y = size[1]; d.energy = power; d.color = color
    o = bpy.data.objects.new(name, d); scene.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return o

def camera(centre, radius, az, el, lens=85, margin=1.08, shift=(0, 0)):
    cd = bpy.data.cameras.new('cam'); cd.lens = lens; cd.sensor_width = 36
    cd.shift_x, cd.shift_y = shift
    cam = bpy.data.objects.new('cam', cd); scene.collection.objects.link(cam); scene.camera = cam
    aspect = scene.render.resolution_x / scene.render.resolution_y
    fov_x = 2 * math.atan(18 / lens)
    fov = fov_x if aspect <= 1 else 2 * math.atan(math.tan(fov_x / 2) / aspect)
    dist = radius / math.sin(fov / 2) * margin
    pos = Vector(centre) + dist * Vector((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el)))
    cam.location = pos
    cam.rotation_euler = (Vector(centre) - pos).to_track_quat('-Z', 'Y').to_euler()
    cd.clip_end = 200
    return cam

def world(color, strength):
    w = bpy.data.worlds.new('w'); scene.world = w; w.use_nodes = True
    bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = color; bg.inputs[1].default_value = strength

def plane(size, mat=None, z=0.0):
    bpy.ops.mesh.primitive_plane_add(size=size, location=(0, 0, z)); o = bpy.context.object
    if mat: o.data.materials.append(mat)
    return o

t0 = time.time()
if mode == 'still':
    kind, az, el, out = args[1], float(args[2]), float(args[3]), args[4]
    res = int(args[5]) if len(args) > 5 else 1100
    samples = int(args[6]) if len(args) > 6 else 72
    scene.render.resolution_x = scene.render.resolution_y = res
    cy.samples = samples
    scene.render.film_transparent = True; cy.film_transparent_glass = True
    objs = load(kind)
    lo, hi = bounds(objs); c = (lo + hi) / 2; r = (hi - lo).length / 2
    world((0.9, 0.92, 0.95, 1), 0.22)
    floor = plane(60); floor.is_shadow_catcher = True
    k = r / 1.9
    area('key', (c.x - 3.2 * k, c.y - 4.2 * k, hi.z + 3.2 * k), c, (4 * k, 4 * k), 440 * k * k, (1, 0.97, 0.93))
    area('fill', (c.x + 5 * k, c.y - 2.5 * k, c.z + 1.2 * k), c, (5 * k, 5 * k), 130 * k * k, (0.92, 0.96, 1))
    area('rim', (c.x + 1.8 * k, c.y + 5 * k, hi.z + 2.2 * k), c, (2.2 * k, 5 * k), 620 * k * k)
    area('top', (c.x, c.y, hi.z + 3.5 * k), c, (3 * k, 3 * k), 90 * k * k)
    camera(c, r, az, el, margin=0.86)
    scene.render.image_settings.file_format = 'PNG'; scene.render.image_settings.color_mode = 'RGBA'
    scene.render.filepath = out
    bpy.ops.render.render(write_still=True)

elif mode == 'hero':
    outdir = args[1]; frames = int(args[2]) if len(args) > 2 else 12
    W, H = (int(args[3]), int(args[4])) if len(args) > 4 else (1280, 720)
    only = [int(v) for v in args[5].split(',')] if len(args) > 5 else None
    scene.render.resolution_x, scene.render.resolution_y = W, H
    cy.samples = int(os.environ.get('SAMPLES', 64))
    scene.render.film_transparent = False
    objs = load('vffs')
    lo, hi = bounds(objs); c = (lo + hi) / 2; r = (hi - lo).length / 2
    world((0.012, 0.013, 0.016, 1), 1.0)
    fm = bpy.data.materials.new('floor'); fm.use_nodes = True
    fp = fm.node_tree.nodes['Principled BSDF']; fp.inputs['Base Color'].default_value = (0.012, 0.013, 0.015, 1); fp.inputs['Roughness'].default_value = 0.42
    plane(200, fm)
    area('key', (c.x - 3, c.y - 5, hi.z + 2.5), c, (4, 4), 1900, (1, 0.96, 0.9))
    area('front', (c.x + 2.5, c.y - 6, c.z), c, (3, 3), 140, (0.9, 0.95, 1))
    area('rimwarm', (c.x - 4.5, c.y + 4.5, c.z + 1.5), c, (1.5, 5), 1700, (1, 0.42, 0.12))
    area('rimcool', (c.x + 5, c.y + 4, hi.z + 1), c, (1.5, 5), 1500, (0.7, 0.82, 1))
    area('top', (c.x, c.y - 0.5, hi.z + 3), c, (2.5, 2.5), 420)
    camera(c, r, float(os.environ.get('AZ', -0.52)), 0.13, lens=70, margin=0.9, shift=(float(os.environ.get('SHIFT', -0.2)), 0.0))
    ob = {o.name.split('.')[0]: o for o in objs}
    drop = ob['drop']; riders = [ob[f'ride{i}'] for i in range(5)]
    scene.render.image_settings.file_format = 'PNG'; scene.render.image_settings.color_mode = 'RGB'
    for f in range(frames):
        if only and f not in only: continue
        cyc = f / frames
        sq = max(0.0, math.sin(cyc * math.tau)) * 0.11
        ob['jawL'].location.x = -0.22 + sq; ob['jawR'].location.x = 0.22 - sq
        # a pouch grows out of the jaws, falls, and lies down on the belt
        grow = min(1.0, cyc / 0.3)
        fall = max(0.0, (cyc - 0.25) / 0.75)
        drop.scale = (0.35 + 0.65 * grow,) * 3
        drop.location.z = 0.97 - (fall ** 2) * (0.97 - 0.655)
        drop.rotation_mode = 'XYZ'
        drop.rotation_euler = (-(math.pi / 2) * fall ** 1.5, 0, 0)
        drop.location.x = 0.02 * fall
        for i, rd in enumerate(riders):
            rd.rotation_mode = 'XYZ'
            if i < 4:
                rd.location.x = 0.02 + (i + cyc) * 0.42
            else:  # the last one tips off the end into the crate
                rd.location.x = 1.70 + cyc * 0.36
                rd.location.z = 0.655 - (cyc ** 2) * 0.4
                rd.rotation_euler = (0, cyc * 1.3, 0)
        scene.render.filepath = f'{outdir}/f{f:03d}.png'
        bpy.ops.render.render(write_still=True)
        print('frame', f, round(time.time() - t0), flush=True)
print('DONE', round(time.time() - t0), 's')
