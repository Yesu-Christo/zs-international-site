"""Model and render ZS International product shots + export GLB models.

Run:  blender -b -P tools/blender/products.py -- [--only name1,name2] [--samples 96] [--glb-only]
Outputs: assets/img/products/<name>.png  and  assets/models/<name>.glb
"""
import bpy, bmesh, math, sys, os
from mathutils import Vector

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
IMG = os.path.join(ROOT, "assets", "img", "products")
GLB = os.path.join(ROOT, "assets", "models")
os.makedirs(IMG, exist_ok=True); os.makedirs(GLB, exist_ok=True)

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
def arg(name, default=None):
    return argv[argv.index(name) + 1] if name in argv else default
ONLY = set(arg("--only", "").split(",")) - {""}
SAMPLES = int(arg("--samples", "96"))
GLB_ONLY = "--glb-only" in argv
RES = (int(arg("--w", "1200")), int(arg("--h", "900")))

# ---------------------------------------------------------------- scene setup
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    for dev in ("OPTIX", "CUDA"):
        try:
            prefs.compute_device_type = dev
            prefs.get_devices()
            if any(d.type == dev for d in prefs.devices):
                for d in prefs.devices: d.use = d.type == dev
                sc.cycles.device = "GPU"; break
        except Exception:
            pass
    sc.cycles.samples = SAMPLES
    sc.cycles.use_denoising = True
    sc.render.resolution_x, sc.render.resolution_y = RES
    sc.render.image_settings.file_format = "PNG"
    sc.view_settings.view_transform = "AgX"
    sc.view_settings.look = "AgX - Medium High Contrast"
    world = bpy.data.worlds.new("W"); sc.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs[0].default_value = (0.80, 0.83, 0.88, 1); bg.inputs[1].default_value = 0.12
    return sc

def mat(name, color, metal=0.0, rough=0.4, coat=0.0, noise=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; p = nt.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = (*color, 1)
    p.inputs["Metallic"].default_value = metal
    p.inputs["Roughness"].default_value = rough
    try: p.inputs["Coat Weight"].default_value = coat
    except KeyError: pass
    if noise:
        tex = nt.nodes.new("ShaderNodeTexNoise"); tex.inputs["Scale"].default_value = 60; tex.inputs["Detail"].default_value = 8
        ramp = nt.nodes.new("ShaderNodeMapRange")
        ramp.inputs["To Min"].default_value = rough - noise; ramp.inputs["To Max"].default_value = rough + noise
        nt.links.new(tex.outputs["Fac"], ramp.inputs["Value"])
        nt.links.new(ramp.outputs["Result"], p.inputs["Roughness"])
    return m

def link(ob):
    bpy.context.scene.collection.objects.link(ob); return ob

def mesh_obj(name, verts, faces):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    return link(bpy.data.objects.new(name, me))

def extrude_poly(name, pts, length, holes=None):
    """pts: closed 2D outline (x, y) in the section plane; extruded along +Z then laid along X."""
    bm = bmesh.new()
    if holes is None:
        vs = [bm.verts.new((x, y, 0)) for x, y in pts]
        f = bm.faces.new(vs)
        geom = bmesh.ops.extrude_face_region(bm, geom=[f])
    else:  # annulus: outer and inner loops with equal vertex counts
        o = [bm.verts.new((x, y, 0)) for x, y in pts]
        i = [bm.verts.new((x, y, 0)) for x, y in holes]
        n = len(o); fs = []
        for k in range(n):
            fs.append(bm.faces.new((o[k], o[(k + 1) % n], i[(k + 1) % n], i[k])))
        geom = bmesh.ops.extrude_face_region(bm, geom=fs)
    nv = [g for g in geom["geom"] if isinstance(g, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, verts=nv, vec=(0, 0, length))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    ob = link(bpy.data.objects.new(name, me))
    ob.rotation_euler = (math.radians(90), 0, math.radians(90))  # section x->Y, y->Z, length->X
    return ob

def sheet(name, fn, width, length, steps=240, thick=0.006):
    verts, faces = [], []
    for z in (0, length):
        for s in range(steps + 1):
            x = -width / 2 + width * s / steps
            verts.append((x, fn(x + width / 2), z))
    n = steps + 1
    for s in range(steps):
        faces.append((s, s + 1, n + s + 1, n + s))
    ob = mesh_obj(name, verts, faces)
    sol = ob.modifiers.new("t", "SOLIDIFY"); sol.thickness = thick; sol.offset = 0
    ob.rotation_euler = (math.radians(-90), 0, 0)  # lie flat, length along +Y
    return ob

def bevel(ob, w=0.004, seg=2):
    b = ob.modifiers.new("b", "BEVEL"); b.width = w; b.segments = seg; b.limit_method = "ANGLE"
    return ob

def assign(ob, m):
    ob.data.materials.clear(); ob.data.materials.append(m); return ob

# ---------------------------------------------------------------- profiles (units: metres, display scale)
def H(h=0.40, b=0.40, tw=0.028, tf=0.042):
    return [(-b/2, -h/2), (b/2, -h/2), (b/2, -h/2+tf), (tw/2, -h/2+tf), (tw/2, h/2-tf), (b/2, h/2-tf),
            (b/2, h/2), (-b/2, h/2), (-b/2, h/2-tf), (-tw/2, h/2-tf), (-tw/2, -h/2+tf), (-b/2, -h/2+tf)]

def I(h=0.46, b=0.22, tw=0.022, tf=0.034, taper=0.016):
    return [(-b/2, -h/2), (b/2, -h/2), (b/2, -h/2+tf-taper/2), (tw/2, -h/2+tf+taper), (tw/2, h/2-tf-taper),
            (b/2, h/2-tf+taper/2), (b/2, h/2), (-b/2, h/2), (-b/2, h/2-tf+taper/2), (-tw/2, h/2-tf-taper),
            (-tw/2, -h/2+tf+taper), (-b/2, -h/2+tf-taper/2)]

def C(h=0.40, b=0.16, lip=0.05, t=0.016):
    return [(0, -h/2), (b, -h/2), (b, -h/2+lip), (b-t, -h/2+lip), (b-t, -h/2+t), (t, -h/2+t),
            (t, h/2-t), (b-t, h/2-t), (b-t, h/2-lip), (b, h/2-lip), (b, h/2), (0, h/2)]

def Z(h=0.40, b=0.15, lip=0.05, t=0.016):
    return [(-b, -h/2+lip), (-b, -h/2), (t/2, -h/2), (t/2, h/2-t), (b, h/2-t), (b, h/2-lip), (b+t, h/2-lip),
            (b+t, h/2), (-t/2, h/2), (-t/2, -h/2+t), (-b+t, -h/2+t), (-b+t, -h/2+lip)]

def L(a=0.30, t=0.03):
    return [(0, 0), (a, 0), (a, t), (t, t), (t, a), (0, a)]

def box(w, h):
    return [(-w/2, -h/2), (w/2, -h/2), (w/2, h/2), (-w/2, h/2)]

def rounded_box(w, h, r, seg=6):
    pts = []
    for cx, cy, a0 in ((w/2-r, -h/2+r, -90), (w/2-r, h/2-r, 0), (-w/2+r, h/2-r, 90), (-w/2+r, -h/2+r, 180)):
        for s in range(seg + 1):
            a = math.radians(a0 + 90 * s / seg); pts.append((cx + r*math.cos(a), cy + r*math.sin(a)))
    return pts

def circle(r, n=96):
    return [(r*math.cos(2*math.pi*k/n), r*math.sin(2*math.pi*k/n)) for k in range(n)]

def ibr(x):  # trapezoidal IBR: ribs every 0.19 of 0.76 cover width
    p = 0.19; u = (x % p) / p
    if u < 0.12: return 0.0
    if u < 0.22: return 0.034 * (u - 0.12) / 0.10
    if u < 0.36: return 0.034
    if u < 0.46: return 0.034 * (0.46 - u) / 0.10
    return 0.0

def corrugated(x): return 0.009 * math.sin(2 * math.pi * x / 0.076)

def longspan(x):  # wide-pan trapezoid
    p = 0.2; u = (x % p) / p
    if u < 0.08: return 0.0
    if u < 0.16: return 0.028 * (u - 0.08) / 0.08
    if u < 0.24: return 0.028
    if u < 0.32: return 0.028 * (0.32 - u) / 0.08
    return 0.002 * math.sin(u * 30)

def selflock(x):  # standing seam: tall narrow seams
    p = 0.38; u = (x % p) / p
    if u < 0.05: return 0.05 * u / 0.05
    if u < 0.09: return 0.05
    if u < 0.14: return 0.05 * (0.14 - u) / 0.05
    return 0.0

def steptile(x): return 0.012 * (1 - math.cos(2 * math.pi * x / 0.2)) / 2

# ---------------------------------------------------------------- studio
def studio(sc, target=(0, 0, 0.18), dist=4.1, elev=24, az=-38, lens=50, floor=(0.93, 0.94, 0.96)):
    # cyclorama
    verts, faces, ny = [], [], 40
    for j in range(ny + 1):
        y = -12 + 24 * j / ny
        z = 0 if y < 3 else (y - 3) ** 2 / 3.0
        verts += [(-20, y, z), (20, y, z)]
    for j in range(ny):
        a = 2 * j; faces.append((a, a + 1, a + 3, a + 2))
    cyc = mesh_obj("cyc", verts, faces)
    for p in cyc.data.polygons: p.use_smooth = True
    assign(cyc, mat("floor", floor, 0, 0.75))
    cyc.rotation_euler = (0, 0, math.radians(az + 90 + 180))

    def area(name, loc, size, energy, color=(1, 1, 1)):
        ld = bpy.data.lights.new(name, "AREA"); ld.size = size; ld.energy = energy; ld.color = color
        ob = link(bpy.data.objects.new(name, ld)); ob.location = loc
        d = Vector(target) - Vector(loc); ob.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
        return ob
    area("key", (3.5, -3.0, 4.0), 3.5, 380)
    area("fill", (-4.0, -2.5, 2.2), 5.0, 90, (0.85, 0.9, 1.0))
    area("rim", (-1.5, 4.0, 3.2), 2.5, 420, (1.0, 0.95, 0.88))

    cd = bpy.data.cameras.new("cam"); cd.lens = lens
    cam = link(bpy.data.objects.new("cam", cd))
    e, a = math.radians(elev), math.radians(az)
    cam.location = (target[0] - dist * math.cos(e) * math.sin(a),
                    target[1] - dist * math.cos(e) * math.cos(a),
                    target[2] + dist * math.sin(e))
    d = Vector(target) - cam.location; cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    sc.camera = cam
    cd.dof.use_dof = True; cd.dof.focus_distance = d.length; cd.dof.aperture_fstop = 5.6
    return cam

def render(sc, name):
    if GLB_ONLY: return
    sc.render.filepath = os.path.join(IMG, name + ".png")
    bpy.ops.render.render(write_still=True)
    print("RENDERED", name)

def export_glb(objs, name):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.export_scene.gltf(filepath=os.path.join(GLB, name + ".glb"), use_selection=True,
                              export_apply=True, export_format="GLB")
    print("GLB", name)

# ---------------------------------------------------------------- materials
def M():
    return {
        "black": mat("hot_rolled", (0.16, 0.17, 0.19), 1.0, 0.48, 0, 0.12),
        "galv": mat("galvanised", (0.56, 0.58, 0.61), 1.0, 0.34, 0, 0.14),
        "bright": mat("bright_steel", (0.80, 0.81, 0.83), 1.0, 0.18),
        "primer": mat("red_oxide", (0.36, 0.09, 0.05), 0.2, 0.55),
    }

COLORS = {"red": (0.55, 0.04, 0.03), "blue": (0.03, 0.12, 0.42), "green": (0.03, 0.28, 0.12),
          "charcoal": (0.06, 0.065, 0.07), "brick": (0.33, 0.07, 0.03), "white": (0.85, 0.85, 0.83),
          "silver": (0.70, 0.72, 0.75)}

def coated(color):
    c = COLORS[color]
    if color == "silver": return mat("az_" + color, c, 1.0, 0.25)
    return mat("pp_" + color, c, 0.1, 0.5, 0.12)

# ---------------------------------------------------------------- product builders
def build_section(kind, m):
    length = 1.25
    if kind == "h-beam": ob = extrude_poly(kind, H(), length); mm = m["black"]
    elif kind == "i-beam": ob = extrude_poly(kind, I(), length); mm = m["black"]
    elif kind == "c-purlin": ob = extrude_poly(kind, C(), length); mm = m["galv"]
    elif kind == "z-purlin": ob = extrude_poly(kind, Z(), length); mm = m["galv"]
    elif kind == "angle-bar": ob = extrude_poly(kind, L(), length); mm = m["black"]
    elif kind == "flat-bar": ob = extrude_poly(kind, box(0.30, 0.04), length); mm = m["black"]
    elif kind == "square-tube":
        ob = extrude_poly(kind, rounded_box(0.30, 0.30, 0.03), length, rounded_box(0.26, 0.26, 0.012)); mm = m["galv"]
    elif kind == "rect-tube":
        ob = extrude_poly(kind, rounded_box(0.38, 0.22, 0.03), length, rounded_box(0.34, 0.18, 0.012)); mm = m["galv"]
    elif kind == "round-pipe":
        ob = extrude_poly(kind, circle(0.17), length, circle(0.15)); mm = m["galv"]
    elif kind == "steel-plate":
        ob = extrude_poly(kind, box(1.0, 0.025), 1.3); mm = m["bright"]
    else: raise ValueError(kind)
    assign(ob, mm); bevel(ob, 0.003)
    # centre the bar
    bpy.context.view_layer.update()
    bb = [ob.matrix_world @ Vector(c) for c in ob.bound_box]
    cx = sum(v.x for v in bb) / 8; cy = sum(v.y for v in bb) / 8; zmin = min(v.z for v in bb)
    ob.location -= Vector((cx, cy, zmin))
    return ob

def build_stack(kind, m, n=3):
    """small stack for 'bundle' look: n bars side by side + one on top."""
    obs = []
    base = build_section(kind, m); obs.append(base)
    bpy.context.view_layer.update()
    w = base.dimensions.y + 0.05
    for k in range(1, n):
        c = base.copy(); c.data = base.data; link(c); c.location.y += w * k * (1 if k % 2 else -1) * 0.999; obs.append(c)
    return obs

PROFILES = {"ibr": ibr, "corrugated": corrugated, "longspan": longspan, "selflock": selflock, "steptile": steptile}

def build_sheets(profile, colors, fan=True):
    obs = []
    fn = PROFILES[profile]
    for k, col in enumerate(colors):
        ob = sheet(f"{profile}_{col}", fn, 1.14, 1.9)
        assign(ob, coated(col))
        if profile == "steptile":  # add the step every 0.35
            pass
        ob.location = (k * 0.05 - 0.05, -0.95 + k * 0.10, 0.012 + k * 0.045)
        ob.rotation_euler.z = math.radians(-10 + k * 7) if fan else 0
        obs.append(ob)
    return obs

def build_bucket(color, size=1.0, label=(0.95, 0.95, 0.95), loc=(0, 0, 0)):
    m_body = mat("bucket", label, 0, 0.35, 0.3)
    m_band = mat("band_" + str(color), color, 0, 0.3, 0.5)
    m_lid = mat("lid", (0.9, 0.9, 0.9), 0, 0.3)
    r, h = 0.28 * size, 0.62 * size
    bpy.ops.mesh.primitive_cone_add(vertices=96, radius1=r * 0.92, radius2=r, depth=h, location=(loc[0], loc[1], h / 2))
    body = bpy.context.object; assign(body, m_body); bpy.ops.object.shade_smooth()
    bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=r * 0.985 + 0.002, depth=h * 0.46, location=(loc[0], loc[1], h * 0.52))
    band = bpy.context.object; assign(band, m_band); bpy.ops.object.shade_smooth()
    band.scale = (1.0, 1.0, 1.0)
    bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=r * 1.03, depth=0.05 * size, location=(loc[0], loc[1], h + 0.02 * size))
    lid = bpy.context.object; assign(lid, m_lid); bpy.ops.object.shade_smooth()
    bpy.ops.mesh.primitive_torus_add(major_radius=r * 1.0, minor_radius=0.012 * size, location=(loc[0], loc[1], h * 0.86),
                                     rotation=(math.radians(90), 0, 0), major_segments=96)
    handle = bpy.context.object; assign(handle, mat("handle", (0.08, 0.08, 0.09), 0.0, 0.5)); bpy.ops.object.shade_smooth()
    # paint swirl on lid
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=r * 0.55, depth=0.012 * size, location=(loc[0], loc[1], h + 0.05 * size))
    sw = bpy.context.object; assign(sw, m_band); bpy.ops.object.shade_smooth()
    return [body, band, lid, handle, sw]

def build_coil(color, loc=(0, 0, 0), w=0.55):
    r_out, r_in = 0.48, 0.24
    ob = extrude_poly("coil", circle(r_out, 128), w, circle(r_in, 128))
    ob.rotation_euler = (0, 0, 0)
    ob.location = (loc[0], loc[1] - w / 2, loc[2] + r_out)
    ob.rotation_euler = (math.radians(-90), 0, 0)
    assign(ob, coated(color)); bevel(ob, 0.006)
    for p in ob.data.polygons: p.use_smooth = True
    return ob

# ---------------------------------------------------------------- jobs
SECTIONS = ["h-beam", "i-beam", "c-purlin", "z-purlin", "angle-bar", "flat-bar", "square-tube", "rect-tube", "round-pipe", "steel-plate"]
SHEETS = {"ibr": ["red", "blue", "charcoal"], "corrugated": ["silver", "green", "red"], "longspan": ["brick", "blue", "white"],
          "selflock": ["charcoal", "red", "green"], "steptile": ["brick", "charcoal", "blue"]}
PAINTS = {"paint-emulsion": (0.85, 0.55, 0.10), "paint-exterior": (0.05, 0.38, 0.20), "paint-gloss": (0.55, 0.05, 0.05),
          "paint-primer": (0.36, 0.09, 0.05), "paint-waterproof": (0.05, 0.20, 0.50), "paint-texture": (0.70, 0.62, 0.50)}

def want(n): return not ONLY or n in ONLY

for kind in SECTIONS:
    if not want(kind): continue
    sc = reset(); m = M()
    ob = build_section(kind, m)
    if kind == "steel-plate":
        for k in range(1, 4):
            c = ob.copy(); c.data = ob.data; link(c); c.location.z += 0.03 * k; c.rotation_euler.z = math.radians(k * 2.5)
    export_glb([ob], kind)
    studio(sc, target=(0, 0, 0.2), dist=2.5 if kind != "steel-plate" else 3.4, elev=20, az=-56)
    render(sc, kind)

for prof, cols in SHEETS.items():
    name = "roof-" + prof
    if not want(name): continue
    sc = reset()
    obs = build_sheets(prof, cols)
    export_glb([obs[-1]], name)
    studio(sc, target=(0, 0, 0.0), dist=3.9, elev=40, az=-30)
    render(sc, name)

for name, col in PAINTS.items():
    if not want(name): continue
    sc = reset()
    build_bucket(col, 1.0, loc=(-0.22, 0.1, 0))
    build_bucket(col, 0.62, loc=(0.42, -0.25, 0))
    studio(sc, target=(0.05, 0, 0.30), dist=2.9, elev=24, az=-24)
    render(sc, name)

if want("coils"):
    sc = reset()
    build_coil("red", (-0.6, 0.2, 0)); build_coil("blue", (0.5, 0.0, 0)); build_coil("green", (-0.05, 0.9, 0))
    build_coil("silver", (0.0, -0.1, 0.96)) if False else None
    studio(sc, target=(0, 0.2, 0.45), dist=4.2, elev=24, az=-28)
    render(sc, "colour-coils")

print("DONE")
