"""Him from behind on the dock: `keeper.py hold|bite|pull`. With `b-mp` it's only the bucket, with the mackerel and the puffer in it, and so on (`m`, `p`, `f`).

It prints where the end of his rod is in the picture, which `TIP` in src/fishingart.js has to say too. His coat is `Y`."""
from blend import *
poses=sys.argv[1].split(',')
for pose in poses:
    random.seed(4); s=reset(640,800,56)
    Y=clay('coat','#eeb01a',.4,2.2,.4,'#c98a10',22); WOOD=clay('wood','#8d6650',.9,3,.8,'#5a3d38',14); DW=clay('dw','#5e4340',1,4,.85,'#3a2a30',16)
    ROD=clay('rod','#a5643a',.2,6,.5,'#7a4327'); SKIN=clay('skin','#d98458',.4,6,.5,'#b5623f'); HAIR=clay('hair','#c9bdb4',1,9,.8,'#6d6468',26)
    BL=clay('bucket','#5d86bd',.3,4,.4,'#46699d'); RIM=clay('rim','#9dbbe0',.2,4,.35); DARK=clay('dark','#241a2a',.1); ROPE=clay('rope','#c9a56c',.7,20,.8,'#8f6d42'); NAIL=shiny('nail','#83839a',.35)
    WEED=clay('weed','#4f7f4c',.8,8,.7,'#2f5743')
    K=Vector((.42,0,0)); lean={'pull':-.24,'bite':.06}.get(pose,0)
    new=lambda:set(bpy.data.objects)
    before=new()
    # hat: crown with seams, brim that slopes down at the back
    prof=smoothprof([(.02,.86),(.2,.83),(.42,.66),(.56,.38),(.62,.1),(.64,.02)],10)
    def crown(x,y,z,a,i):
        seam=max(0,1-abs(((a-math.pi/2+math.pi/4)%(math.pi/2))-math.pi/4)*16)*.028; k=1+seam/max(.2,math.hypot(x,y)); return (x*k,y*k*1.06,z+seam*.3)
    c=lathe('crown',prof,Y,128,fn=crown)
    br=[]
    for i in range(61):
        t=i/60; r=.62+t*.37; br.append((r,.05-.1*t-.24*t*t+(.012 if (i%8) in(0,1) and i>3 else 0)))
    br+= [(.995,-.31),(.97,-.34)]+[(.62+(1-i/20)*.34,.0-.1*(1-i/20)-.24*(1-i/20)**2-.05) for i in range(21)]
    def brim(x,y,z,a,i):
        back=max(0,-math.sin(a)); w=.035*math.sin(3*a+1)+.02*math.sin(5*a); t=(math.hypot(x,y)-.62)/.37
        return (x*(1-.06*back*t),y*(1+.12*back*t),z+w*t-.2*back*t+.06*max(0,math.sin(a))*t)
    lathe('brim',br,Y,128,fn=brim,cap=False)
    band=[(.655,.03),(.67,.05),(.67,.09),(.65,.11)]; lathe('band',band,Y,96,sy=1.06,cap=False)
    for o in new()-before: o.location=(0,.03,2.56); o.rotation_euler=(.05,0,-.12)
    # head and neck
    ball('head',(0,.05,2.3),.47,HAIR,(1,1.05,1)); tube('neck',[(0,.05,1.3),(0,.05,2.2)],[.3,.31],SKIN)
    for sx in(-1,1): ball('ear',(sx*.49,.08,2.12),.14,SKIN,(.5,.8,1.15))
    for i in range(150):
        a=random.uniform(math.pi*1.02,math.pi*1.98); zz=random.uniform(1.86,2.22); r=.36+.1*(zz-1.86)/.3
        ball('curl',(r*math.cos(a),.05+r*math.sin(a),zz),random.uniform(.035,.06),HAIR)
    # collar, turned up and open at the front
    cp=smoothprof([(.46,1.2),(.46,1.34),(.54,1.5),(.62,1.62)],8); cp=cp+[(r-.06,z) for r,z in cp[::-1]]
    lathe('collar',cp,Y,96,sx=1.06,fn=lambda x,y,z,a,i:(x*(1.0+.02*math.sin(7*a)),y,z-(.22*max(0,math.sin(a))+.03*math.sin(4*a+2))*max(0,(z-1.3)/.3)),cap=False)
    # coat with both arms
    body=lathe('b',smoothprof([(1.02,.0),(.98,.14),(.88,.5),(.84,.9),(.78,1.18),(.52,1.4),(.3,1.5)],8),Y,72,sx=1.0,sy=.72,fn=lambda x,y,z,a,i:(x*(1+.05*math.sin(6*a+.5)*max(0,.8-z)),y*(1+.07*math.sin(7*a)*max(0,.8-z)),z))
    HL=Vector((-1.0,.95,1.02)) ; HR=Vector((-.62,.95,.74))
    if pose=='pull': HL+=Vector((.02,-.35,.5)); HR+=Vector((.1,-.35,.42))
    if pose=='bite': HL+=Vector((-.02,.12,-.1)); HR+=Vector((0,.12,-.08))
    la=tube('la',[(-.62,0,1.16),(-1.04,.02,.82),(-1.16,.42,.74),HL-Vector((.03,.16,.02))],[.3,.29,.25,.21],Y); ra=tube('ra',[(.62,0,1.16),(1.08,.04,.8),(.8,.62,.62),HR],[.3,.3,.25,.2],Y)
    coat=fuse([body,la,ra],Y,.04,6)
    tube('seam',[(0,-.3-.02,1.42),(0,-.585,1.1),(0,-.63,.8),(0,-.655,.45),(0,-.73,.02)],[.016]*5,Y)
    ball('hl',HL,.17,SKIN,(1,1.1,.9)); ball('hr',HR,.17,SKIN)
    up=[o for o in new()-before]
    e=bpy.data.objects.new('tilt',None); bpy.context.collection.objects.link(e); e.location=(0,0,.1)
    for o in up: o.parent=e; o.matrix_parent_inverse=e.matrix_world.inverted()
    e.location=K+Vector((0,0,.0)); e.rotation_euler=(-lean,0,.0)
    bpy.context.view_layer.update()
    # rod
    M=e.matrix_world; a0=M@(HR+Vector((.18,-.25,-.18))); a1=M@(HL+Vector((0,.05,.0)))
    tip={'hold':(-1.75,2.3,3.55),'bite':(-1.72,3.0,2.62),'pull':(-1.5,1.4,4.35)}.get(pose,(-1.75,2.3,3.55)); T=Vector(tip)
    bend={'hold':.10,'bite':.62,'pull':.5}.get(pose,.1); pts=[a0,a1]
    for t in(.3,.55,.78,1): p=a1.lerp(T,t); p.z+=bend*math.sin(math.pi*t**.8)*(.95); pts.append(p)
    tube('rod',pts,[.07,.062,.05,.04,.03,.018],ROD,k=14)
    for t in(2,3,4,5): bpy.ops.mesh.primitive_torus_add(location=pts[t]+Vector((0,0,-.05)),major_radius=.05,minor_radius=.014); bpy.context.object.data.materials.append(NAIL)
    r=a0.lerp(a1,.45); bpy.ops.mesh.primitive_cylinder_add(radius=.17,depth=.13,location=r+Vector((-.02,0,-.18)),rotation=(0,math.pi/2,0)); bpy.context.object.data.materials.append(NAIL)
    # dock: planks across, the end of it just in front of him
    y=.95; i=0
    while y>-7.5:
        wd=random.uniform(.36,.46); x0=-1.75+random.uniform(-.1,.08); x1=1.95+random.uniform(-.08,.12)
        o=box('plank',((x0+x1)/2,y-wd/2,-.1+random.uniform(-.015,.015)),(x1-x0,wd-.035,.16),WOOD,.035,(random.uniform(-.02,.02),random.uniform(-.008,.008),random.uniform(-.012,.012))); o.data.transform(__import__('mathutils').Matrix.Translation((random.uniform(-9,9)*0,0,0)))
        for nx in(-1.45,1.65): ball('n',(nx+random.uniform(-.03,.03),y-wd/2,-.012),.035,NAIL,(1,1,.5))
        y-=wd
    for sx in(-1.3,1.5): box('beam',(sx,-3,-.3),(.22,8,.26),DW)
    for px,py,h in((-1.95,.75,.62),(2.15,.75,.5),(-1.98,-3.1,.55),(2.17,-3.1,.7)):
        tube('post',[(px,py,-2.6),(px,py,-1),(px+.02,py,h-.06),(px+.02,py,h)],[.2,.2,.19,.15],DW,k=8)
        for q in range(4): bpy.ops.mesh.primitive_torus_add(location=(px+.01,py,h-.2-q*.075),major_radius=.2,minor_radius=.042,rotation=(random.uniform(-.06,.06),random.uniform(-.06,.06),0)); bpy.context.object.data.materials.append(ROPE)
        for q in range(9): a=random.uniform(0,6.3); ball('w',(px+.2*math.cos(a),py+.2*math.sin(a),-1.15+random.uniform(-.1,.2)),.07,WEED,(1,1,2))
    # bucket at his right
    bx,by=1.62,-.75
    if True:
        lathe('buck',[(.3,0),(.33,.02),(.41,.52),(.44,.55),(.44,.6),(.41,.61),(.385,.58),(.3,.08)],BL,64,cap=True).location=(bx,by,0)
        for zz,rr in((.14,.352),(.42,.402)): bpy.ops.mesh.primitive_torus_add(location=(bx,by,zz),major_radius=rr,minor_radius=.022); bpy.context.object.data.materials.append(RIM)
        tube('handle',[(bx-.42,by,.56),(bx-.38,by-.32,.36),(bx,by-.5,.22),(bx+.38,by-.32,.36),(bx+.42,by,.56)],[.018]*5,NAIL)
    F=clay('mack','#7fa3b8',.3,9,.3,'#2f5570'); P=clay('puff','#e9c25a',.5,8,.5,'#c08a35'); L=clay('floun','#a5794f',.6,7,.6,'#6e4b3a'); W=shiny('white','#fff6e0'); Q=shiny('pup','#120a18')
    kept=pose[2:] if pose.startswith('b-') else ''
    if 'm' in kept:
        tube('m',[(bx-.1,by+.1,.3),(bx-.16,by+.1,.75),(bx-.26,by+.08,1.02)],[.17,.13,.05],F)
        for q in(-1,1): tube('mt',[(bx-.26,by+.08,1.0),(bx-.26+q*.12-.04,by+.08,1.2),(bx-.26+q*.26-.08,by+.08,1.36)],[.05,.075,.01],F)
    if 'p' in kept:
        ball('p',(bx+.17,by-.02,.72),.24,P)
        for q in range(40):
            v=Vector((random.gauss(0,1),random.gauss(0,1),random.gauss(0,1))).normalized(); c=Vector((bx+.17,by-.02,.72)); tube('sp',[c+v*.22,c+v*.31],[.02,.002],P,k=2)
        for q in(-1,1): ball('e',(bx+.17+q*.11,by-.2,.82),.085,W); ball('e',(bx+.17+q*.13,by-.275,.83),.035,Q)
    if 'f' in kept:
        ball('l',(bx-.12,by-.12,.78),.3,L,(.75,.16,1.15),(-.1,-.35,0))
        for q,(dx,dz,rr) in enumerate(((-.2,.2,.075),(-.02,.23,.095))): ball('e',(bx-.12+dx,by-.2,.78+dz),rr,W); ball('e',(bx-.12+dx+(.03 if q else -.03),by-.2-rr*.86,.78+dz+.01),rr*.42,Q)
    ambient('#8f9fe0',.36); sun((56,0,-58),4.0,'#ffdcaa',.03); sun((-68,0,40),1.6,'#ffb48c',.15)
    cam((0,-9,3.3),shift=-70/640,rot=(math.pi/2,0,0))
    from bpy_extras.object_utils import world_to_camera_view as wc
    c=wc(s,s.camera,T); bpy.context.view_layer.update(); c=wc(s,s.camera,T); print('TIP',pose,c.x*640,(1-c.y)*800)
    if kept: s.render.use_border=True; s.render.border_min_x=.62; s.render.border_max_x=.82; s.render.border_min_y=.2; s.render.border_max_y=.46
    render(pose)
