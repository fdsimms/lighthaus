"""What the models of fishing are made with: clay, shapes, the light and the camera. All of it runs in Blender, without opening it."""
import bpy, math, os, random, sys
from mathutils import Vector, noise
def reset(w,h,samples=48,clear=True):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=samples
    s.cycles.use_denoising=True; s.render.resolution_x=w; s.render.resolution_y=h; s.render.film_transparent=clear
    s.cycles.filter_width=0.8; s.view_settings.view_transform='Standard'; s.render.image_settings.color_mode='RGBA'
    s.render.threads_mode='FIXED'; s.render.threads=2; s.cycles.max_bounces=5
    return s
def lin(h): return [ (int(h[i:i+2],16)/255)**2.2 for i in (1,3,5)]+[1]
def clay(name,col,bump=.35,scale=5,rough=.5,col2=None,fine=30,stripes=None):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=n['Principled BSDF']
    b.inputs['Roughness'].default_value=rough; b.inputs['Specular IOR Level'].default_value=.4
    tc=n.new('ShaderNodeTexCoord'); a=n.new('ShaderNodeTexNoise'); a.inputs['Scale'].default_value=scale; a.inputs['Detail'].default_value=5
    l.new(tc.outputs['Object'],a.inputs['Vector'])
    r=n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.38; r.color_ramp.elements[1].position=.62
    c=lin(col); r.color_ramp.elements[1].color=c; r.color_ramp.elements[0].color=lin(col2) if col2 else [v*.72 for v in c[:3]]+[1]
    l.new(a.outputs['Fac'],r.inputs['Fac']); l.new(r.outputs['Color'],b.inputs['Base Color'])
    f=n.new('ShaderNodeTexNoise'); f.inputs['Scale'].default_value=fine; f.inputs['Detail'].default_value=3; l.new(tc.outputs['Object'],f.inputs['Vector'])
    add=n.new('ShaderNodeMath'); add.operation='MULTIPLY_ADD'; add.inputs[1].default_value=.35
    l.new(f.outputs['Fac'],add.inputs[0]); l.new(a.outputs['Fac'],add.inputs[2])
    bp=n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.12
    l.new(add.outputs[0],bp.inputs['Height']); l.new(bp.outputs['Normal'],b.inputs['Normal'])
    return m
def shiny(name,col,rough=.12):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=lin(col); b.inputs['Roughness'].default_value=rough; return m
def mesh(name,v,f,mat,smooth=True):
    me=bpy.data.meshes.new(name); me.from_pydata(v,[],f); me.validate(); me.update(); o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o)
    if mat: me.materials.append(mat)
    for p in me.polygons: p.use_smooth=smooth
    return o
def lathe(name,prof,mat,n=64,sx=1,sy=1,fn=None,cap=True):
    """prof [(r,z)]; fn(x,y,z,a,i)->xyz"""
    v=[];f=[]
    for i,(r,z) in enumerate(prof):
        for k in range(n):
            a=2*math.pi*k/n; p=(r*math.cos(a)*sx,r*math.sin(a)*sy,z); v.append(fn(*p,a,i) if fn else p)
    for i in range(len(prof)-1):
        for k in range(n): f.append((i*n+k,i*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k))
    if cap: f.append(tuple(range(n))[::-1]); f.append(tuple((len(prof)-1)*n+k for k in range(n)))
    return mesh(name,v,f,mat)
def smoothprof(p,n=40):
    out=[]
    for i in range(len(p)-1):
        p0=p[max(i-1,0)];p1=p[i];p2=p[i+1];p3=p[min(i+2,len(p)-1)]
        for t in [k/n for k in range(n)]:
            out.append(tuple(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3) for a,b,c,d in zip(p0,p1,p2,p3)))
    return out+[tuple(p[-1])]
def tube(name,pts,rad,mat,n=20,k=10):
    """rad: list per ctrl pt"""
    cu=bpy.data.curves.new(name,'CURVE'); cu.dimensions='3D'; cu.bevel_depth=1; cu.bevel_resolution=6; cu.use_fill_caps=True
    q=smoothprof([tuple(p)+(r,) for p,r in zip(pts,rad)],k); s=cu.splines.new('POLY'); s.points.add(len(q)-1)
    for a,(x,y,z,r) in zip(s.points,q): a.co=(x,y,z,1); a.radius=max(r,.001)
    s.use_smooth=True
    o=bpy.data.objects.new(name,cu); bpy.context.collection.objects.link(o); cu.materials.append(mat); return o
def ball(name,p,r,mat,s=(1,1,1),rot=(0,0,0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=32,radius=r,location=p,rotation=rot); o=bpy.context.object; o.scale=s; o.name=name
    o.data.materials.append(mat); bpy.ops.object.shade_smooth(); return o
def box(name,p,size,mat,bev=.03,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=p,rotation=rot); o=bpy.context.object; o.scale=size; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    m=o.modifiers.new('b','BEVEL'); m.width=bev; m.segments=3; o.data.materials.append(mat); return o
def fuse(objs,mat,vox=.035,smooth=8,name='fused'):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active=objs[0]; bpy.ops.object.convert(target='MESH'); bpy.ops.object.join(); o=bpy.context.object
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    m=o.modifiers.new('r','REMESH'); m.mode='VOXEL'; m.voxel_size=vox; m.use_smooth_shade=True
    s=o.modifiers.new('s','SMOOTH'); s.iterations=smooth; s.factor=.6
    o.data.materials.clear(); o.data.materials.append(mat); return o
def sun(rot,power,col,angle=.06):
    d=bpy.data.lights.new('sun','SUN'); d.energy=power; d.color=lin(col)[:3]; d.angle=angle; o=bpy.data.objects.new('sun',d); o.rotation_euler=[math.radians(v) for v in rot]; bpy.context.collection.objects.link(o); return o
def aim(o,to): o.rotation_euler=(Vector(to)-o.location).to_track_quat('-Z','Y').to_euler()
def cam(p,to=None,fpx=690,w=640,shift=0,rot=None):
    c=bpy.data.cameras.new('c'); c.sensor_fit='HORIZONTAL'; c.sensor_width=36; c.lens=fpx/w*36; c.shift_y=shift; c.clip_end=5000
    o=bpy.data.objects.new('c',c); o.location=p; bpy.context.collection.objects.link(o); bpy.context.scene.camera=o
    if rot: o.rotation_euler=rot
    else: aim(o,to)
    return o
def ambient(col,k):
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True; b=w.node_tree.nodes['Background']; b.inputs[0].default_value=lin(col); b.inputs[1].default_value=k; return w
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'out')
def render(name): bpy.context.scene.render.filepath=os.path.join(OUT,name+'.png'); bpy.ops.render.render(write_still=True)
