# The final pictures of Departures: lights the scenes of tools/campaigns.mjs and renders them with Cycles.
# blender -b -P campaigns.blend.py -- <local|express> <folder> [width] [samples]
import bpy, sys, math
from mathutils import Vector
name, folder, *more = sys.argv[sys.argv.index('--') + 1:]
W = int(more[0]) if more else 1400; SAMPLES = int(more[1]) if len(more) > 1 else 160; DAY = name == 'local'
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=f'{folder}/{name}.glb')
S = bpy.context.scene; S.camera = next(o for o in S.objects if o.type == 'CAMERA'); S.camera.data.clip_end = 1200
lin = lambda h: tuple(((c / 12.92) if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4) for c in (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)))

# materials: small differences from piece to piece and within one, glow, painted ground
for m in bpy.data.materials:
    if not m.use_nodes: continue
    N, L = m.node_tree.nodes, m.node_tree.links; b = next((n for n in N if n.type == 'BSDF_PRINCIPLED'), None)
    if not b: continue
    base = b.inputs['Base Color']; col = tuple(base.default_value); src = base.links[0].from_socket if base.is_linked else None; key = m.name.split('.')[0]
    if key.startswith('glow'):
        b.inputs['Emission Color'].default_value = col; base.default_value = (0, 0, 0, 1)
        b.inputs['Emission Strength'].default_value = 14 if 'bolt' in key else 3.4 if 'flame0' in key else 2.4 if 'flame' in key else 3 if 'fire' in key else 2.2 if 'hot' in key else 1.6
        continue
    if key == 'ground':
        a = N.new('ShaderNodeVertexColor'); a.layer_name = next(o.data.color_attributes[0].name for o in S.objects if o.type == 'MESH' and o.data.color_attributes); src = a.outputs[0]
    g = N.new('ShaderNodeHueSaturation'); t = N.new('ShaderNodeTexNoise'); c = N.new('ShaderNodeTexCoord'); r = N.new('ShaderNodeObjectInfo'); v = N.new('ShaderNodeMath'); q = N.new('ShaderNodeMath')
    t.inputs['Scale'].default_value = 1.1; t.inputs['Detail'].default_value = 3; L.new(c.outputs['Object'], t.inputs['Vector'])
    v.operation = 'MULTIPLY_ADD'; L.new(t.outputs['Fac'], v.inputs[0]); v.inputs[1].default_value = 0.34; v.inputs[2].default_value = 0.76
    q.operation = 'MULTIPLY_ADD'; L.new(r.outputs['Random'], q.inputs[0]); q.inputs[1].default_value = 0 if key in ('skin', 'model', 'ground') else 0.16; L.new(v.outputs[0], q.inputs[2])
    L.new(q.outputs[0], g.inputs['Value']); g.inputs['Saturation'].default_value = 1.12
    if key == 'skin':  # the grey paint of the hull, much lighter: it has to stand out
        k = N.new('ShaderNodeGamma'); k.inputs['Gamma'].default_value = 0.42; L.new(src, k.inputs['Color']); src = k.outputs[0]; b.inputs['Roughness'].default_value = 0.4; b.inputs['Metallic'].default_value = 0.1
    if src: L.new(src, g.inputs['Color'])
    else: g.inputs['Color'].default_value = col
    L.new(g.outputs[0], base)
    if key in ('smoke', 'cloud'): b.inputs['Subsurface Weight'].default_value = 0.35; b.inputs['Subsurface Radius'].default_value = (1, 1, 1)
    if key == 'model': b.inputs['Roughness'].default_value = 0.5
    if key == 'smoke' or key == 'skin' and not DAY: L.new(g.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 0.22 if DAY else 0.12
    # haze by distance, only what the camera sees
    o = next(n for n in N if n.type == 'OUTPUT_MATERIAL'); y = N.new('ShaderNodeLightPath'); d = N.new('ShaderNodeCameraData'); u = N.new('ShaderNodeMapRange'); h = N.new('ShaderNodeEmission'); x = N.new('ShaderNodeMixShader'); k = N.new('ShaderNodeMath'); k.operation = 'MULTIPLY'
    u.inputs['From Min'].default_value = 55; u.inputs['From Max'].default_value = 330; u.inputs['To Max'].default_value = 0.8; L.new(d.outputs['View Distance'], u.inputs['Value']); L.new(u.outputs[0], k.inputs[0]); L.new(y.outputs['Is Camera Ray'], k.inputs[1])
    h.inputs[0].default_value = (*lin('#bcd9ea' if DAY else '#7a3050'), 1); L.new(k.outputs[0], x.inputs[0]); L.new(b.outputs[0], x.inputs[1]); L.new(h.outputs[0], x.inputs[2]); L.new(x.outputs[0], o.inputs['Surface'])

# worn edges on everything built of blocks
flame = None
for o in S.objects:
    if o.type != 'MESH': continue
    key = o.data.materials[0].name if o.data.materials else ''
    if 'flame1' in key: flame = o
    if len(o.data.vertices) < 1200 and not any(k in key for k in ('ground', 'smoke', 'cloud', 'glow')) and max(o.dimensions) > 1.6:
        w = o.modifiers.new('w', 'WELD'); w.merge_threshold = 0.001; e = o.modifiers.new('b', 'BEVEL'); e.width = 0.09; e.segments = 1; e.limit_method = 'ANGLE'; e.angle_limit = math.radians(40)

def lamp(kind, at, to, power, colour, size):
    d = bpy.data.lights.new(kind, kind); d.energy = power; d.color = lin(colour); o = bpy.data.objects.new(kind, d); S.collection.objects.link(o); o.location = at; o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat('-Z', 'Y').to_euler()
    if kind == 'SUN': d.angle = size
    elif kind == 'AREA': d.size = size
    else: d.shadow_soft_size = size
    return o
at = lambda x, y, z: (x, -z, y)  # three.js to Blender
bpy.context.view_layer.update(); f = flame.matrix_world.translation
if DAY:
    lamp('SUN', at(60, 78, 62), at(0, 0, -20), 4.3, '#ffe9c4', 0.02); lamp('POINT', f, at(0, 0, 0), 900, '#ff8a30', 0.8)
else:
    lamp('SUN', at(-70, 80, 40), at(0, 0, -40), 1.5, '#a99aff', 0.05); lamp('SUN', at(30, 26, -120), at(0, 12, -40), 2.2, '#ff5a6a', 0.05); lamp('POINT', f, at(0, 0, 0), 2600, '#ff8a30', 0.8); lamp('AREA', at(-14, 20, 20), at(-4, 12.5, 5), 1500, '#c8d0ff', 6)
    lamp('AREA', at(3, 9, -38), at(3, 0, -20), 5200, '#ff7a24', 9); lamp('AREA', at(-5, 33, -40), at(3, 27, -50), 1900, '#ffc27a', 3)
    lamp('POINT', at(-40, 60, -108), at(0, 0, 0), 260000, '#aab4ff', 3); lamp('POINT', at(56, 62, -128), at(0, 0, 0), 200000, '#aab4ff', 3)

# sky: the colours of the level's own light, from the horizon up
w = bpy.data.worlds.new('sky'); S.world = w; w.use_nodes = True; N, L = w.node_tree.nodes, w.node_tree.links
bg = next(n for n in N if n.type == 'BACKGROUND'); c = N.new('ShaderNodeTexCoord'); z = N.new('ShaderNodeSeparateXYZ'); ramp = N.new('ShaderNodeValToRGB')
L.new(c.outputs['Generated'], z.inputs[0]); L.new(z.outputs['Z'], ramp.inputs[0]); L.new(ramp.outputs[0], bg.inputs[0]); e = ramp.color_ramp.elements
stops = [(0, '#dcecee'), (0.14, '#93c9ee'), (0.5, '#2f7fd0')] if DAY else [(0, '#e0564a'), (0.12, '#a03a5c'), (0.32, '#3c2258'), (0.7, '#150f2c')]
while len(e) < len(stops): e.new(0.5)
for q, (p, h) in zip(e, stops): q.position = p; q.color = (*lin(h), 1)
bg.inputs[1].default_value = 0.95 if DAY else 0.8

# glow round everything that burns
S.use_nodes = True; T = S.node_tree; N, L = T.nodes, T.links; N.clear(); R = N.new('CompositorNodeRLayers'); out = N.new('CompositorNodeComposite')
gl = N.new('CompositorNodeGlare'); gl.glare_type = 'FOG_GLOW'; gl.quality = 'HIGH'; gl.threshold = 1.6 if DAY else 1.0; gl.size = 8; gl.mix = -0.55 if DAY else -0.3
L.new(R.outputs['Image'], gl.inputs[0]); L.new(gl.outputs[0], out.inputs[0])

S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = SAMPLES; S.cycles.max_bounces = 5; S.cycles.sample_clamp_indirect = 4; S.view_settings.view_transform = 'Standard'
S.render.resolution_x = W; S.render.resolution_y = W * 4 // 5; S.render.resolution_percentage = 100; S.render.filepath = f'{folder}/{name}-final.png'; S.render.image_settings.file_format = 'PNG'
try: S.cycles.use_denoising = True; S.cycles.denoiser = 'OPENIMAGEDENOISE'
except TypeError as x: S.cycles.use_denoising = False; print('== no denoiser', x)
bpy.ops.render.render(write_still=True); print('== done', name)
