"""The sky and the sea behind everything: `sea.py`."""
from blend import *
s=reset(640,1000,32,False)
w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; n=w.node_tree.nodes; l=w.node_tree.links; bg=n['Background']
tc=n.new('ShaderNodeTexCoord'); sep=n.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['Generated'],sep.inputs[0])
def ramp(stops):
    r=n.new('ShaderNodeValToRGB'); e=r.color_ramp.elements
    while len(e)<len(stops): e.new(.5)
    for a,(p,c) in zip(e,stops): a.position=p; a.color=lin(c)
    return r
g=ramp([(0,'#f6d3a4'),(.05,'#f3c3ac'),(.13,'#cdb4cf'),(.27,'#8fa9dc'),(.5,'#5d83c9')]); l.new(sep.outputs[2],g.inputs[0])
def m(op,a,b=None,c=None):
    x=n.new('ShaderNodeMath'); x.operation=op
    for i,v in enumerate((a,b,c)):
        if v is None: continue
        if isinstance(v,(int,float)): x.inputs[i].default_value=v
        else: l.new(v,x.inputs[i])
    return x.outputs[0]
z=m('MAXIMUM',sep.outputs[2],.0); d=m('ADD',z,.07); X=m('DIVIDE',sep.outputs[0],d); Y=m('DIVIDE',sep.outputs[1],d)
co=n.new('ShaderNodeCombineXYZ'); l.new(X,co.inputs[0]); l.new(m('MULTIPLY',Y,1.0),co.inputs[1])
no=n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=.85; no.inputs['Detail'].default_value=7; no.inputs['Roughness'].default_value=.52; no.inputs['Distortion'].default_value=.35; l.new(co.outputs[0],no.inputs['Vector'])
cr=n.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position=.54; cr.color_ramp.elements[1].position=.63; l.new(no.outputs['Fac'],cr.inputs[0])
cc=ramp([(0,'#fbe0b4'),(.15,'#f8d9c0'),(.45,'#fff3e2')]); l.new(sep.outputs[2],cc.inputs[0])
mx=n.new('ShaderNodeMix'); mx.data_type='RGBA'; l.new(m('MULTIPLY',cr.outputs[0],.9),mx.inputs[0]); l.new(g.outputs[0],mx.inputs[6]); l.new(cc.outputs[0],mx.inputs[7]); l.new(mx.outputs[2],bg.inputs[0])
# sea
bpy.ops.mesh.primitive_plane_add(size=6000,location=(0,2900,-1.2)); o=bpy.context.object
ma=bpy.data.materials.new('sea'); ma.use_nodes=True; n2=ma.node_tree.nodes; l2=ma.node_tree.links; b=n2['Principled BSDF']
b.inputs['Base Color'].default_value=lin('#2b86a8'); b.inputs['Roughness'].default_value=.12; b.inputs['Specular IOR Level'].default_value=.5
t=n2.new('ShaderNodeNewGeometry'); mp=n2.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(.55,1.1,1); l2.new(t.outputs['Position'],mp.inputs[0])
h=None
for sc,st,dist in ((.35,.8,.55),(1.6,.55,.13)):
    q=n2.new('ShaderNodeTexNoise'); q.inputs['Scale'].default_value=sc; q.inputs['Detail'].default_value=4; q.inputs['Distortion'].default_value=.8; l2.new(mp.outputs[0],q.inputs['Vector'])
    bp=n2.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=st; bp.inputs['Distance'].default_value=dist; l2.new(q.outputs[0],bp.inputs['Height'])
    if h: l2.new(h.outputs[0],bp.inputs['Normal'])
    h=bp
l2.new(h.outputs[0],b.inputs['Normal']); o.data.materials.append(ma)
# far hills, as in the game by day
hm=bpy.data.materials.new('h'); hm.use_nodes=True; hb=hm.node_tree.nodes['Principled BSDF']; hb.inputs['Base Color'].default_value=(0,0,0,1); hb.inputs['Emission Color'].default_value=lin('#94a0c9'); hb.inputs['Emission Strength'].default_value=1
N=160; v=[];f=[]
for i in range(N+1):
    x=-1100+2200*i/N; hh=max(0,26*noise.noise((x*.0042+3,0,0))+14*noise.noise((x*.013,5,0))+8)
    v+=[(x,1800,-2),(x,1800,-1.2+hh*1.9)]
for i in range(N): f.append((2*i,2*i+2,2*i+3,2*i+1))
mesh('hills',v,f,hm,False)
sun((52,0,-28),2.6,'#ffe2b8')
cam((0,-9,3.3),shift=30/640,rot=(math.pi/2,0,0)); render('back')
