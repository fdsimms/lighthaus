#pragma once
// The keeper: his face, his rain hat, his beard and his coat. Face is what his face does. WHITE=1 gives him a white coat, which says how light it is for dyeing. The knit hat is
// only in programs that are built with HAT, because one that can draw both hats gets a few dots of the other one wrong.
#include "sky.h"
#include <array>
#ifdef HAT
#include "hat.h"
static bool KNIT=getenv("KNIT")!=nullptr;
#endif
#ifndef PI_OK
#define PI_OK
static const F PI_=3.14159265f;
#endif
namespace man{
static bool ARMS=false,LONG=false;static bool WHITE=getenv("WHITE")!=nullptr;static V COAT=WHITE?v(.8f):hx(0xf7c932),COATD=WHITE?v(.56f):hx(0xe2a016);
struct Face{F mint=0,wet=0,pitch=0,lid=.0f,smile=0,brow=.5f,lx=0,ly=0,yaw=0,tilt=0,tear=0,twitch=0,see=0,small=0;}E;
static F strand(V p,F f,F a){return a*(fabsf(noise(p*f)-.5f)*2-.5f);}
static F brim(V p){F r=hyp(p.x,p.z*.94f),a=atan2f(p.x,p.z),back=.5f-.5f*cosf(a);F drop=mixf(.13f,.86f,ss(.03f,.60f,back))+.12f*ss(.7f,1,back)+.035f*sinf(a*5+1.2f)+.02f*sinf(a*9);F R0=.98f,R1=1.62f+.22f*ss(.4f,1,back)+.03f*sinf(a*3),s=cl((r-R0)/(R1-R0));F y=.60f-drop*powf(s,1.25f)+.05f*ss(.75f,1,s)*(1-back);
 F t=fabsf(p.y-y)*.80f-.040f+.010f*expf(-powf((fr(r*8.5f)-.5f)*7,2));t=max(t,max(R0-r,r-R1));F roll=hyp(r-R1,p.y-y)-.062f;return smin(t,roll,.02f)*.82f;}
static R map(V w){R r{1e9f,0};
 // coat, in the world
 {V p=w-v(0,-1.42f,-.05f);F fold=.05f*(noise(v(p.x*2.1f+p.y*1.2f,p.y*1.1f-p.x*.8f,p.z*1.5f))-.5f)*2+.009f*(noise(p*6)-.5f)*2+(ARMS?.10f*(noise(v(p.x*1.9f+.5f*sinf(p.y),p.y*.45f,2))-.5f):0);F b=ell(p-v(0,-1.62f,-.12f),v(1.95f,1.40f,1.10f));b=smin(b,caps(p,v(-1.05f,-.98f,-.1f),v(-1.75f,-2.2f,.1f),.52f),.3f);b=smin(b,caps(p,v(1.05f,-.98f,-.1f),v(1.75f,-2.2f,.1f),.52f),.3f);
  if(ARMS||LONG)b=smin(b,ell(p-v(0,-3.9f,-.1f),v(2.15f,2.9f,1.25f)),.40f);if(LONG)b=smin(b,caps(v(fabsf(p.x),p.y,p.z),v(1.62f,-1.15f,-.05f),v(2.15f,-4.2f,.1f),.44f,.42f),.12f);
  if(ARMS){b=smin(b,caps(v(fabsf(p.x),p.y,p.z),v(1.62f,-1.15f,-.05f),v(2.30f,-2.02f,.15f),.46f,.40f),.22f);b=smin(b,caps(v(fabsf(p.x),p.y,p.z),v(2.30f,-2.02f,.15f),v(2.20f,-2.12f,1.75f),.40f,.36f),.14f);b=smin(b,.0f+max(fabsf(p.x)-.03f,max(-p.z-1.4f,p.z))+.12f,.06f);}
  F seam=.03f*expf(-powf((p.x-.10f)*26,2))*(p.z>0);U(r,(b+fold+seam)*.8f,6);
  F q=hyp(p.x,p.z*1.05f),a=atan2f(p.x,p.z),h=cl((p.y+.62f)/.72f);F R0=mixf(.86f,1.16f,h)+.03f*sinf(a*4+.5f),open=.40f+.32f*h;F c=fabsf(q-R0)*.86f-.055f;c=max(c,max(p.y-(.13f+.10f*cosf(a+PI_)*0+.05f*sinf(a*3)),-.75f-p.y));F gap=(open-fabsf(a))*R0;c=smax(c,p.z>0?gap*.8f:-1.f,.05f);U(r,c*.8f,6);
  for(int i=0;i<3;i++){V k=v(.10f,-.62f-.52f*i,0);F z=1.0f;k.z=.80f+.16f*i-.03f*i*i;V o=p-k;o.z*=1.0f;U(r,max(len(v(o.x,o.y,0))-.105f,fabsf(o.z-.02f)-.10f)*.8f,9);}
 }
 V p=w;p=ry(p,-E.yaw);p=rz(p,E.tilt);p=rx(p-v(0,-.9f,0),E.pitch)+v(0,-.9f,0);p=p-v(0,.10f,0);F ax=fabsf(p.x);V q=v(ax,p.y,p.z);F clay=.020f*(fbm(p*5.0f)-.5f)+.006f*(noise(p*17)-.5f);
 // skin
 V H=v(.985f,0,0);F Ex=.40f,Ey=.12f,Ez=.80f,Er=.292f;
 F d=ell(p-v(0,.06f,0),v(.94f,1.16f,1.0f));d=smin(d,ell(p-v(0,-.72f,.20f),v(.76f,.66f,.74f)),.25f);d=smin(d,ell(p-v(0,-1.16f,.66f),v(.40f,.24f,.30f)),.16f);d+=.03f*expf(-powf(p.x*14,2))*ss(-1.0f,-1.12f,p.y)*ss(-1.45f,-1.25f,p.y);
 d=smin(d,ell(q-v(.54f,-.30f+.07f*E.smile,.66f),v(.30f+.03f*E.smile,.25f+.03f*E.smile,.28f)),.14f);
 d=smin(d,ell(q-v(.56f,-.86f+.05f*E.smile,.56f),v(.26f,.27f,.26f)),.12f); // jowls
 d=smin(d,caps(q,v(0,.42f,.92f),v(.58f,.42f,.76f),.15f),.12f);d=smax(d,-(len(q-v(Ex,Ey,1.08f))-.27f),.12f);
 for(int i=0;i<3;i++){F y=-.175f-.105f*i,x=.02f*i;d=smin(d,caps(q,v(.20f+x,y-.0f,1.005f-.01f*i),v(.40f+x,y-.075f,1.02f-.03f*i),.052f-.006f*i),.035f);d=smin(d,caps(q,v(.40f+x,y-.075f,1.02f-.03f*i),v(.66f+x,y+.02f,.85f-.03f*i),.052f-.006f*i,.03f),.035f);}
 F nose=caps(p,v(0,.26f,.99f),v(.0f,-.14f,1.27f),.12f,.18f);nose=smin(nose,ell(p-v(0,-.27f,1.42f),v(.31f,.275f,.275f)),.09f);nose=smin(nose,len(q-v(.255f,-.32f,1.21f))-.145f,.05f);nose=smax(nose,-(ell(q-v(.12f,-.525f,1.36f),v(.07f,.08f,.10f))),.03f);d=smin(d,nose,.06f);
 {auto cut=[&](V a,V b,F deep,F wide){F k=caps(q,a,b,0);d+=deep*expf(-k*k/(wide*wide));};cut(v(.76f,.20f,.80f),v(1.0f,.36f,.44f),.05f,.030f);cut(v(.78f,.10f,.79f),v(1.02f,.12f,.42f),.05f,.030f);cut(v(.77f,.00f,.80f),v(.99f,-.12f,.46f),.045f,.030f);
  cut(v(.31f,-.36f,1.12f),v(.50f,-.66f,.98f),.075f,.045f);cut(v(.50f,-.66f,.98f),v(.52f,-.98f,.90f),.07f,.045f);cut(v(.72f,-.42f,.86f),v(.80f,-.80f,.66f),.05f,.04f);cut(v(.08f,.34f,1.12f),v(.12f,.56f,1.02f),.055f,.032f);cut(v(0,.30f,1.13f),v(0,.44f,1.10f),.03f,.03f);cut(v(0,.60f,1.04f),v(.55f,.60f,.86f),.045f,.032f);}
 // the mouth: a groove between two lips, down at its ends until he smiles
 F mx=ax/.36f,mw=.36f+.07f*E.smile,my=-.795f+(E.smile*.17f-(1-E.smile)*.085f)*powf(min(ax/mw,1.3f),2),mz=1.02f-.42f*p.x*p.x;
 {F up=caps(v(max(ax-mw*.62f,0.f),(p.y-my-.052f),p.z-mz-.015f),v(0,0,0),v(.001f,0,0),.058f),lo=caps(v(max(ax-mw*.46f,0.f),(p.y-my+.066f),p.z-mz-.035f),v(0,0,0),v(.001f,0,0),.074f);d=smin(d,up,.045f);d=smin(d,lo,.045f);V g=v(max(ax-mw,0.f),p.y-my,(p.z-mz-.03f)*.45f);d=smax(d,.030f-len(g),.02f);F dim=len(v(q.x-mw-.05f,p.y-my-.03f*E.smile,(p.z-mz)*.5f));d+=.06f*(.4f+E.smile)*expf(-dim*dim/.004f);}
 F jaw=ss(-.42f,-.66f,p.y+.10f*(noise(p*4)-.5f)+.42f*cl(ax-.55f)*-1.f)*ss(-.1f,.25f,p.z+.35f)*ss(-1.62f,-1.44f,p.y);F mou=fabsf(p.y-my)<.15f&&ax<mw+.02f?ss(.02f,.15f,fabsf(p.y-my)):1;
 if(d<.12f){F st=noise(v(p.x*46,p.y*27,p.z*46));d-=.020f*jaw*mou*ss(.55f,.9f,st);}
 d=smin(d,caps(p,v(0,-.7f,-.12f),v(0,-1.8f,-.12f),.56f),.12f);
 if(p.z<.05f&&d<.2f){F hr=ss(.05f,-.25f,p.z)*ss(-1.02f,-.80f,p.y);F a=atan2f(p.x,p.z);d-=hr*(.05f+.075f*(fabsf(noise(v(a*13+p.y*1.5f,p.y*2.6f,3))-.5f)*2-.3f));}
 d+=clay*1.35f;
 // ears, as big as an old man's
 {V e=q-v(1.03f,-.04f,-.02f);e=ry(e,.35f);e=rz(e,-.16f);F a=ell(e,v(.13f,.40f,.27f));a=smax(a,-ell(e-v(.09f,.04f,.05f),v(.10f,.27f,.16f)),.05f);a=smin(a,ell(e-v(-.0f,-.33f,.06f),v(.11f,.14f,.12f)),.06f);a=smin(a,caps(e,v(.03f,-.10f,.02f),v(.05f,.14f,-.04f),.045f),.04f);d=smin(d,a+clay*.5f,.05f);}
 U(r,d*.80f,1);
 // lids and eyes
 {V c=v(Ex,Ey,Ez),e=q-c;F eye=len(e)-Er;U(r,eye,4);F sad=(e.x)*-.38f*E.brow;F lid=E.lid+(p.x<0?E.twitch:0);F top=mixf(.17f,-.19f,lid)+sad;F up=max(fabsf(len(e)-Er-.012f)-.034f,top-e.y);F lo=max(fabsf(len(e)-Er-.010f)-.030f,e.y+.175f-.07f*E.smile-.03f*lid-(p.x<0?.09f*E.twitch:0)-.10f*e.x*e.x);U(r,up*.95f+clay*.3f,11);U(r,lo*.95f+clay*.3f,11);}
 if(E.wet>0){V t=mixv(v(-.46f,-.075f,1.095f),v(-.60f,-.50f,1.03f),cl(E.wet-1));V o=p-t;F h=cl((o.y+.02f)/.11f);U(r,(len(v(o.x,o.y>0?o.y*.50f:o.y,o.z+.012f))-.046f*(1-.5f*h)*min(E.wet,1.f))*.6f,12);}
 // brows: a bush each, up in the middle when he's sad
 {V e=q-v(.42f,.475f+.03f*E.brow,1.0f);e=rz(e,-.16f+.55f*E.brow);e=ry(e,-.38f);e.y+=.35f*e.x*e.x;F b=ell(e,v(.36f,.115f,.15f));if(b<.2f){V h=v(e.x*9-e.y*8,e.y*15+e.x*7,e.z*12);b+=.10f*(fabsf(noise(h)-.5f)*2-.42f)+.05f*(fabsf(noise(h*2.2f)-.5f)*2-.4f);}U(r,b*.55f,3);}
 // hat
#ifdef HAT
 if(KNIT){R h=knit::map(p);if(h.d<r.d)r=h;}else
#endif
 {V h=rx(p-v(0,.66f,-.05f),.07f);F a=atan2f(h.x,h.z),sg=fabsf(fr(a/(2*PI_)*6+.5f)-.5f)/6*2*PI_*hyp(h.x,h.z);F c=ell(h,v(1.055f,.80f+.05f*sinf(a*2+1),1.07f));c=smax(c,-.02f-h.y,.03f);c-=.026f*expf(-powf(sg/.035f,2));c+=.085f*(noise(h*2.1f+v(3))-.5f)+clay*.7f;F band=max(fabsf(hyp(h.x,h.z*.985f)-1.055f)-.035f,fabsf(h.y-.085f)-.075f);c=smin(c,band,.02f);U(r,c*.85f,2);U(r,len(h-v(0,.80f,0))-.07f,2);U(r,brim(rx(p-v(0,.66f,-.05f),.07f)+v(0,.56f,0))+clay*.4f,2);
  // strap and buckle
  F s=caps(q,v(.97f,.58f,.42f),v(.93f,-.38f,.50f),.036f);s=min(s,caps(q,v(.93f,-.38f,.50f),v(.58f,-1.44f,.62f),.036f));s=min(s,caps(q,v(.58f,-1.44f,.62f),v(0,-1.66f,.62f),.036f));U(r,s,7);V b=rz(q-v(.855f,-.66f,.545f),-.28f);if(p.x>0)U(r,fabsf(max(max(fabsf(b.x)-.075f,fabsf(b.y)-.085f),fabsf(b.z)-.05f)+.012f)-.012f,9);}
 return r;}
static V eyeN;static const Sky*SK;static V reflC{0,0,0};
// What he sees: something with claws, a shell and a light on its forehead. x and y go from -1 to 1 in his pupil.
static V kaiju(V p){V c=v(0);F x=p.x,y=p.y,ax=fabsf(x);F body=hyp(x/.50f,(y+.52f)/.46f),claw=hyp((ax-.62f)/.20f,(y+.10f)/.24f),arm=max(fabsf(ax-.55f)-.07f,fabsf(y+.42f)-.25f),cut=max(fabsf(ax-.62f)-.035f,-(y+.10f));
 bool in=(body<1||(claw<1&&cut>0)||arm<0);if(in)c=hx(0x2f6f78)*(.55f+.5f*cl(y+1));if(y<-.80f)c=v(0);if(hyp(ax-.19f,(y+.38f)*1.2f)<.085f)c=hx(0xffd257)*1.5f;if(fabsf(y+.62f)<.05f&&ax<.30f)c=hx(0xf6efdc)*(fr(x*8)<.62f?.9f:.1f);
 F st=max(fabsf(x-.05f-.10f*(y+.05f))-.025f,max(-.08f-y,y-.30f));if(st<0)c=hx(0x2f6f78)*.8f;F l=hyp(x-.09f,y-.38f);c=c+hx(0x20e09a)*(1.3f*ss(.46f,.05f,l));if(l<.12f)c=hx(0xeafff4)*1.7f;return c;}
static Mat mat(int m,V w,V&n){Mat k;V p=ry(w,-E.yaw);p=rz(p,E.tilt);p=rx(p-v(0,-.9f,0),E.pitch)+v(0,-.9f,0);p=p-v(0,.10f,0);V q=v(fabsf(p.x),p.y,p.z);F f=fbm(p*7),g=noise(p*26);V bump=v(noise(p*30)-.5f,noise(p*30+v(9))-.5f,noise(p*30+v(19))-.5f);
 if(m==1||m==11){V c=mixv(hx(0xc9855a),hx(0xe8aa7c),f*1.3f);F red=cl(1.20f-len(p-v(0,-.28f,1.46f))/.44f);c=mixv(c,hx(0xc42a22),cl(red*1.25f)*.95f);F ch=cl(1.f-len(q-v(.60f,-.28f,.88f))/.42f);c=mixv(c,hx(0xc8442f),ch*.85f);F ba=cl(1.f-caps(q,v(.24f,-.24f,1.0f),v(.62f,-.22f,.9f),0)/.20f);c=mixv(c,hx(0x8f5674),ba*.55f);if(m==11)c=mixv(c,hx(0xb5604e),.65f);F ear=ss(.93f,1.08f,q.x);c=mixv(c,hx(0xcf5c48),ear*.65f);
  F mw=.36f+.07f*E.smile,my=-.795f+(E.smile*.17f-(1-E.smile)*.085f)*powf(min(q.x/mw,1.3f),2);F jaw=ss(-.42f,-.62f,p.y+.10f*(noise(p*4)-.5f)-.42f*cl(q.x-.55f))*ss(-.1f,.25f,p.z+.35f)*ss(-1.62f,-1.44f,p.y);F st=noise(v(p.x*46,p.y*27,p.z*46));F lips=q.x<mw*1.02f?ss(.15f,.09f,fabsf(p.y-my+.008f)):0;c=mixv(c,mixv(hx(0x5f5c6c),hx(0xdedbd4),ss(.45f,.85f,st)),jaw*(1-lips)*(.62f+.33f*ss(.5f,.75f,st)));if(p.z>.2f){c=mixv(c,hx(0xb84a44),lips*.85f);if(fabsf(p.y-my)<.022f&&q.x<mw)c=c*.35f;}{F hr=ss(.05f,-.12f,p.z)*ss(-1.04f,-.90f,p.y);F a=atan2f(p.x,p.z);c=mixv(c,mixv(hx(0x6a6878),hx(0xe6e3da),cl(noise(v(a*24,p.y*4,5))*1.2f)),hr);}
  c=c*(.86f+.28f*g);k.c=c;k.spec=.24f;k.shiny=16;k.wrap=.10f;n=norm(n+bump*.24f);}
 if(m==2||m==6){V c=m==6?mixv(COATD,COAT,f*1.4f):mixv(COATD,COAT,f*1.4f);c=c*(.92f+.14f*g);k.c=c;k.spec=.42f;k.shiny=34;k.wrap=.05f;n=norm(n+bump*.12f);if(m==2){V h=rx(p-v(0,.66f,-.05f),.07f);if(h.y<.1f){F r=hyp(p.x,p.z*.94f);if(r>1.0f){F s=fr((r-1.0f)*8.5f);F st=fr(atan2f(p.x,p.z)*21);if(s<.17f&&st<.62f)k.c=k.c*.58f;}}}}
 if(m==3){F s=noise(v(q.x*20,q.y*30,p.z*9));k.c=mixv(hx(0x7d8494),hx(0xe9e6da),cl(s*1.25f-.05f));k.spec=.10f;k.shiny=16;k.wrap=.12f;}
 if(m==4){V c0=v(p.x>0?.40f:-.40f,.12f,.80f),e=norm(p-c0);V look=norm(v(E.lx+(p.x>0?-.05f:.05f),E.ly,1));F a=acosf(cl(dot(e,look),-1,1));V c=hx(0xf1e6d6);F edge=ss(.55f,1.25f,a);c=mixv(c,hx(0xd2705f),edge*.75f);if(a<.50f){F t=atan2f(e.y-look.y,e.x-look.x),st=noise(v(t*6,a*4,1));c=mixv(hx(0x3f8fc4),hx(0xa8e0ee),cl(st*.9f+(a-.2f)*.7f));if(a>.43f)c=hx(0x1d3f66);F pu=E.see>0?.42f:E.small>0?.13f:.20f;if(a<pu)c=hx(0x07070f);if(E.see>0&&a<pu)k.glow=kaiju(v((e.x-look.x)/pu,(e.y-look.y)/pu,0))*E.see;}k.c=c*.95f;k.spec=1.3f;k.shiny=170;V hl=norm(look+v(-.26f,.30f,0));if(acosf(cl(dot(e,hl),-1,1))<.085f)k.glow=v(1.4f);V h2=norm(look+v(.20f,-.20f,0));if(E.mint>0){V h3=norm(look+v(.02f,-.03f,0));F z=acosf(cl(dot(e,h3),-1,1));if(z<.20f){k.glow=k.glow+mixv(hx(0xeafff4)*1.6f,hx(0x20e09a)*1.25f,ss(.035f,.06f,z))*(ss(.20f,.07f,z)*E.mint);}}else if(acosf(cl(dot(e,h2),-1,1))<.045f)k.glow=v(.55f);}
 if(m==12){k.c=hx(0xa8d4ea);k.spec=2.2f;k.shiny=60;k.glow=v(.04f,.08f,.12f);}
#ifdef HAT
 if(m>=13&&m<=19)return knit::mat(m,p,n);
#endif
 if(m==7){k.c=hx(0x5a3420);k.spec=.3f;}if(m==9){k.c=hx(0xb98a2e);k.spec=1.1f;k.shiny=40;}
 return k;}
}
