"""A fish on the hook: `fish.py mackerel|puffer|flounder <how far it's turned, in degrees> <0|1>`. Each has two pictures, turned a bit differently."""
from blend import *
def bycoord(name,stops,axis=0,span=(-1,1),wob=.25,wsc=2.5,rough=.32,bump=.35,scales=None,spots=None):
    m=clay(name,'#888888',bump,6,rough); n=m.node_tree.nodes; l=m.node_tree.links; b=n['Principled BSDF']
    tc=n.new('ShaderNodeTexCoord'); se=n.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['Object'],se.inputs[0])
    no=n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=wsc; l.new(tc.outputs['Object'],no.inputs['Vector'])
    def M(op,a,bb,c=None):
        x=n.new('ShaderNodeMath'); x.operation=op
        for i,v in enumerate((a,bb,c)):
            if v is None: continue
            if isinstance(v,(int,float)): x.inputs[i].default_value=v
            else: l.new(v,x.inputs[i])
        return x.outputs[0]
    v=M('MULTIPLY_ADD',M('SUBTRACT',no.outputs[0],.5),wob*2,se.outputs[axis]); mr=M('DIVIDE',M('SUBTRACT',v,span[0]),span[1]-span[0])
    r=n.new('ShaderNodeValToRGB'); e=r.color_ramp.elements
    while len(e)<len(stops): e.new(.5)
    for a,(p,c) in zip(e,stops): a.position=p; a.color=lin(c)
    l.new(mr,r.inputs[0]); out=r.outputs[0]
    if spots:
        vo=n.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value=spots[0]; l.new(tc.outputs['Object'],vo.inputs['Vector'])
        mx=n.new('ShaderNodeMix'); mx.data_type='RGBA'; l.new(M('LESS_THAN',vo.outputs['Distance'],spots[1]),mx.inputs[0]); l.new(out,mx.inputs[6]); mx.inputs[7].default_value=lin(spots[2]); out=mx.outputs[2]
    if scales:
        # dark bars on the back of a mackerel
        wa=n.new('ShaderNodeTexWave'); wa.bands_direction='Z'; wa.inputs['Scale'].default_value=1.15; wa.inputs['Distortion'].default_value=5; wa.inputs['Detail Scale'].default_value=1.2; l.new(tc.outputs['Object'],wa.inputs['Vector'])
        mx=n.new('ShaderNodeMix'); mx.data_type='RGBA'; l.new(M('MULTIPLY',M('GREATER_THAN',wa.outputs['Fac'],.56),M('GREATER_THAN',mr,.56)),mx.inputs[0]); l.new(out,mx.inputs[6]); mx.inputs[7].default_value=lin('#16324f'); out=mx.outputs[2]
    l.new(out,b.inputs['Base Color'])
    return m
def eye(p,r,look,mat_iris,lid=None,lidrot=0,cover=.5):
    p=Vector(p); ball('e',p,r,W); d=Vector(look).normalized()
    rot=d.to_track_quat('Z','Y').to_euler()
    ball('i',p+d*r*.62,r*.62,mat_iris,(1,1,.7),rot); ball('pu',p+d*r*.86,r*.36,PUP,(1,1,.7),rot); ball('gl',p+d*r*1.0+Vector((-r*.2,-r*.12,r*.22)),r*.1,GL)
    if lid:
        prof=[(r*1.12*math.cos(a),r*1.12*math.sin(a)) for a in [math.pi/2*(1-cover*2)+(math.pi/2-(math.pi/2*(1-cover*2)))*i/16 for i in range(16)]]+[(.002,r*1.12)]
        o=lathe('lid',prof,lid,48,cap=False); o.location=p; o.rotation_euler=(math.radians(28),math.radians(lidrot),0)
        o.modifiers.new('s','SOLIDIFY').thickness=.03
def fin(pts,base,mat,ribs=True):
    """fan: list of tip points and base points"""
    n=len(pts); v=[tuple(b) for b in base]+[tuple(p) for p in pts]; f=[(i,i+1,n+i+1,n+i) for i in range(n-1)]
    o=mesh('fin',v,f,mat); o.modifiers.new('s','SOLIDIFY').thickness=.03
    for a,b in zip(base,pts): tube('rib',[a,Vector(a).lerp(Vector(b),.5),Vector(b)],[.035,.028,.01],mat,k=3)
def hook(p,top):
    p=Vector(p); tube('hook',[Vector((p.x+.02,p.y-.1,top)),p+Vector((.02,-.1,.4)),p+Vector((0,-.12,0)),p+Vector((-.13,-.12,-.17)),p+Vector((-.27,-.08,-.05)),p+Vector((-.28,0,.12))],[.035,.035,.036,.036,.034,.006],HOOK,k=12)
kind,yaw=sys.argv[1],float(sys.argv[2]); random.seed(7)
s=reset(480,860,40)
W=shiny('w','#f7ecd0',.12); PUP=shiny('p','#0b0610',.08); HOOK=shiny('hook','#c9cede',.2); HOOK.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value=.8
GL=bpy.data.materials.new('gl'); GL.use_nodes=True; GL.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=(1,1,1,1); GL.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=1
LIP=clay('lip','#dd8f74',.4,7,.28,'#b9604f'); IN=clay('in','#4a1522',.3); FT=clay('ft','#f1e3bd',.3)
IR=lambda c:clay('ir',c,.1,20,.15)
if kind=='mackerel':
    M=bycoord('m',[(0,'#f3ead2'),(.35,'#cfd8d2'),(.52,'#8fb3bd'),(.62,'#3f8a97'),(1,'#235f80')],0,(-1,1),.12,3,.25,.4,True)
    prof=smoothprof([(.02,1.62),(.3,1.5),(.52,1.2),(.72,.7),(.82,.05),(.8,-.8),(.62,-1.8),(.3,-2.9),(.12,-3.4)],10)
    body=lathe('b',prof,M,96,sy=.62)
    # gill cover
    tube('gill',[(-.62,-.3,.3),(-.2,-.5,-.1),(.28,-.48,.02),(.6,-.3,.5)],[.02,.05,.05,.02],M,k=10)
    # open mouth on top
    ball('mo',(-.06,-.02,1.58),.4,IN,(1,.7,.95))
    tube('l1',[(-.42,-.12,1.34),(-.5,-.3,1.62),(-.36,-.3,1.95),(-.22,-.12,2.02)],[.09,.15,.14,.08],LIP); tube('l2',[(.3,-.12,1.34),(.36,-.32,1.6),(.3,-.3,1.92),(.16,-.12,2.02)],[.09,.16,.15,.08],LIP)
    tube('l3',[(-.42,-.12,1.36),(-.2,-.42,1.28),(.08,-.44,1.26),(.3,-.12,1.36)],[.09,.13,.13,.09],LIP)
    eye((.08,-.44,.78),.31,(-.35,-1,.12),IR('#d9b23c'),M,-14,.27)
    fin([(-.55+.12*i,-.78,-.95-.16*abs(i-2)**1.0*.6-.35) for i in range(6)],[(-.12+.05*i,-.5,-.35) for i in range(6)],FT)
    fin([(.98+.1*math.sin(i),-.02,-.1-.23*i+.28) for i in range(6)],[(.76,0,-.35-.2*i) for i in range(6)],M)
    for q in(-1,1): fin([(q*(.25+.17*i),0,-4.35+.13*i) for i in range(6)],[(q*(.02+.02*i),0,-3.25-.02*i) for i in range(6)],M)
    hook((-.08,-.34,1.62),2.75); C=(0,0,.65)
if kind=='puffer':
    M=bycoord('m',[(0,'#fbf0cf'),(.38,'#f6e2a4'),(.52,'#eabb42'),(1,'#c97f2c')],2,(-1.2,1.2),.16,3,.4,.5,None,(3.2,.2,'#8a4d2a'))
    b=ball('b',(0,0,0),1.22,M,(1.06,.95,.98)); random.seed(3)
    for i in range(230):
        z=1-2*(i+.5)/230; a=i*2.39996; q=math.sqrt(1-z*z); v=Vector((q*math.cos(a),q*math.sin(a),z))
        if v.y<-.72 and abs(v.x)<.62 and -.45<v.z<.62: continue
        c=Vector((v.x*1.06,v.y*.95,v.z*.98))*1.2; tube('s',[c,c+v*.27],[.055,.004],FT,k=2)
    eye((-.52,-.93,.42),.36,(-.38,-1,.1),IR('#58b7a8')); eye((.55,-.93,.45),.40,(.5,-1,-.12),IR('#58b7a8'))
    pts=[(.36*math.cos(a),-1.23+.06*abs(math.cos(a)),-.3+.2*math.sin(a)) for a in [2*math.pi*i/12 for i in range(13)]]
    ball('mo',(0,-1.1,-.3),.3,IN,(1.1,.5,.62)); tube('lip',pts,[.115]*13,LIP)
    for x in(-.09,.1): box('t',(x,-1.23,-.2),(.16,.1,.19 if x<0 else .15),W,.03,(0,.05,0))
    for q in(-1,1): fin([(q*(1.62+.1*math.sin(i*1.5)),-.25,.32-.16*i) for i in range(5)],[(q*1.18,-.2,.12-.07*i) for i in range(5)],FT)
    fin([(-.3+.15*i,-.1,1.6-.03*abs(i-2)) for i in range(5)],[(-.16+.08*i,0,1.12) for i in range(5)],FT)
    hook((.2,-1.22,-.12),2.1); C=(0,0,.18)
if kind=='flounder':
    M=bycoord('m',[(0,'#7a5238'),(.45,'#a87a4c'),(1,'#c79a62')],2,(-2,2),.6,2,.45,.7,None,(2.3,.2,'#e07f3a'))
    out=[(0,1.75),(.5,1.5),(1.05,.9),(1.3,.1),(1.16,-.75),(.7,-1.55),(.24,-2.1),(.2,-2.4)]
    ro=smoothprof(out,8); prof=[(max(r,.02),z) for r,z in ro]
    lathe('b',prof,M,96,sy=.2)
    for q in(-1,1):
        idx=[i for i in range(8,len(ro)-9,2)]
        fin([(q*(ro[i][0]+.3+.05*math.sin(i*1.9)),.04*math.sin(i),ro[i][1]-.1) for i in idx],[(q*(ro[i][0]-.06),0,ro[i][1]) for i in idx],FT if q>0 else FT)
    eye((-.42,-.3,.82),.3,(-.75,-1,.25),IR('#e0902f'),M,18,.25); eye((.2,-.34,.72),.42,(.42,-1,-.35),IR('#e0902f'))
    ball('mo',(.3,-.18,1.42),.2,IN,(1.2,.6,.9)); tube('lip',[(-.02,-.24,1.2),(.02,-.3,1.5),(.22,-.26,1.74),(.44,-.26,1.66),(.62,-.28,1.34),(.42,-.36,1.12),(.14,-.36,1.1),(-.02,-.24,1.2)],[.12,.11,.09,.1,.13,.13,.13,.12],LIP)
    tube('line',[(.02,-.26,.35),(-.06,-.27,-.4),(.02,-.24,-1.2),(0,-.1,-2)],[.02,.03,.03,.02],M,k=10)
    fin([(-.72+.1*i,-.62,-.5-.12*math.sin(i*.8)) for i in range(5)],[(-.3+.04*i,-.24,-.1) for i in range(5)],FT)
    fin([(-.62+.2*i,0,-3.15-.12*math.sin(i/6*math.pi)) for i in range(7)],[(-.17+.055*i,0,-2.3) for i in range(7)],FT)
    hook((.36,-.26,1.5),2.6); C=(0,0,.5)
e=bpy.data.objects.new('t',None); bpy.context.collection.objects.link(e)
for o in list(bpy.data.objects):
    if o is not e: o.parent=e
e.rotation_euler=(0,0,math.radians(yaw))
ambient('#93a3e2',.4); sun((52,0,-48),3.9,'#ffdfb0',.03); sun((-65,0,50),2.2,'#ffb48c',.15); sun((95,0,60),.5,'#7fb6e0',.3)
cam((C[0],-9.5,C[2]+.1),C,fpx=1180,w=480,shift=-150/480); render(f'{kind}{sys.argv[3]}')
