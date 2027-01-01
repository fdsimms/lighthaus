// The keeper from behind: rowing his boat to the island, or at the railing of the ship that takes him home.
#include "man.h"
static int MODE=0,TIME=0;static F WL=-3.55f;
static V turn(V p){return v(-p.x,p.y,-p.z);} // he has his back to us
static F plank(F x,F w){return .03f*ss(.42f,.5f,fabsf(fr(x/w)-.5f));}
static R things(V p){R r{1e9f,0};F L=.03f*(noise(p*3)-.5f);
 if(MODE==0){ // a rowing boat, its stern to us
  F t=cl((2.4f-p.z)/11.f),wd=3.35f*powf(max(1-powf(t,2.4f),.0f),.62f)+.02f,gy=-2.55f+1.15f*t*t,h=cl((p.y+4.6f)/(gy+4.6f)),pr=powf(max(h,.001f),.30f);F s=fabsf(p.x)-wd*pr;F sh=fabsf(s*.80f)-.085f+plank(p.y+.3f*t*t*1.2f,.46f)*.9f;sh=max(sh,max(p.y-gy,p.z-2.4f));sh=max(sh,-8.7f-p.z);U(r,sh*.62f+L*.5f,21);
  F gun=hyp(s,p.y-gy)-.17f;gun=max(gun,max(p.z-2.45f,-8.6f-p.z));U(r,gun*.6f+L*.5f,22);
  {V q=p-v(0,0,2.4f);F w=3.35f*powf(max(cl((p.y+4.6f)/2.05f),.001f),.30f);F tr=max(fabsf(p.x)-w,max(fabsf(q.z)-.10f,p.y-(-2.50f+.16f*cosf(p.x*.9f))));U(r,(tr+plank(p.y,.46f))*.7f+L*.5f,21);F tg=max(fabsf(p.x)-3.1f,hyp(q.z,p.y-(-2.46f+.16f*cosf(p.x*.9f)))-.15f);U(r,tg*.8f,22);}
  U(r,box(p-v(0,-3.0f,-.35f),v(3.0f,.10f,.55f))-.03f+L,22);U(r,box(p-v(0,-2.85f,-4.2f),v(2.6f,.09f,.45f))-.03f+L,22);
  // his things: a suitcase with a sticker, and a kettle
  {V q=ry(p-v(-2.0f,-2.42f,-3.9f),.35f);q=rz(q,.05f);F d=box(q,v(.95f,.62f,.32f))-.09f;d+=-.02f*expf(-powf((fabsf(q.x)-.55f)*14,2));U(r,d+L,23);U(r,fabsf(max(fabsf(q.x)-.24f,fabsf(q.y-.72f)-.14f))-.045f>0?max(fabsf(max(fabsf(q.x)-.24f,fabsf(q.y-.72f)-.14f))-.045f,fabsf(q.z)-.06f):fabsf(q.z)-.06f,22);U(r,len(v(q.x-.25f,q.y+.05f,(q.z-.40f)*2))-.22f,24);}
  // the oars, pulled in
  for(int i=-1;i<2;i+=2){V a=v(3.55f*i,-2.15f,1.9f),b=v(1.4f*i,-2.05f,-6.5f);U(r,caps(p,a,b,.085f)+L*.5f,22);V q=p-v(3.70f*i,-2.16f,2.7f);U(r,(box(ry(q,.24f*i),v(.26f,.05f,.85f))-.05f)*.8f,22);}
 }else{ // the ship's rail
  F sag=.06f*sinf(p.x*.35f);U(r,box(p-v(0,-2.55f+sag,-2.0f),v(18,.13f,.34f))-.05f+L,22);U(r,box(p-v(0,-4.3f,-2.0f),v(18,.16f,.20f))-.03f+L,21);{F x=fr((p.x+.9f)/1.8f)*1.8f-.9f;F yy=p.y+3.4f;F rr=.13f+.10f*expf(-yy*yy*7)+.05f*expf(-powf(fabsf(yy)-.55f,2)*60);U(r,max(hyp(x,p.z+2.0f)-rr,fabsf(yy)-.85f)*.8f,21);}
  U(r,max(p.y+4.45f,-9.0f-p.y)*1.f>0?max(p.y+4.45f,fabsf(p.z+2.0f)-.25f):max(p.y+4.45f,fabsf(p.z+2.0f)-.25f)+plank(p.y,.6f),25);
  // a lantern on a post
  {V q=p-v(-3.3f,0,-2.0f);U(r,caps(q,v(0,-2.6f,0),v(0,.75f,0),.12f)+L*.5f,22);U(r,caps(q,v(0,.70f,0),v(.75f,.95f,0),.075f),26);V l=q-v(.78f,.12f,0);U(r,caps(l,v(0,.80f,0),v(0,.45f,0),.03f),26);U(r,max(hyp(l.x,l.z)-mixf(.40f,.10f,cl((l.y-.20f)/.32f)),fabsf(l.y-.33f)-.15f)*.7f,26);U(r,max(hyp(l.x,l.z)-.36f,fabsf(l.y+.46f)-.07f),26);F a=atan2f(l.x,l.z)/(2*PI_)*6;F aa=(floorf(a)+.5f)/6*2*PI_;U(r,caps(l,v(sinf(aa)*.31f,-.42f,cosf(aa)*.31f),v(sinf(aa)*.31f,.22f,cosf(aa)*.31f),.03f),26);U(r,ell(l-v(0,-.12f,0),v(.24f,.30f,.24f)),27);}
  // rope around the rail
  {V q=p-v(5.6f,-2.55f,-2.0f);for(int i=0;i<4;i++){V o=q-v(-.33f+.21f*i,0,0);F d=fabsf(max(fabsf(o.y)-.22f,fabsf(o.z)-.44f))-.02f;U(r,hyp(o.x,max(fabsf(box(v(0,o.y,o.z),v(0,.17f,.38f))-.10f),0.f))-.095f+.02f*sinf((o.y+o.z)*22+o.x*16),28);(void)d;}U(r,caps(q,v(.32f,-.1f,.42f),v(.45f,-1.25f,.46f),.095f)+.02f*sinf(p.y*22+p.x*14),28);}
 }
 return r;}
static R map(V p){R r=things(p);V q=turn(p-v(MODE?2.05f:0,MODE?-.35f:0,MODE?-.55f:0));R m=man::map(q);if(m.d<r.d)r=m;if(!MODE)r.d=max(r.d,WL+.0f-p.y);return r;}
static Mat mat(int m,V p,V&n){Mat k;F f=fbm(p*1.6f),g=noise(p*12);V bump=v(noise(p*15)-.5f,noise(p*15+v(9))-.5f,noise(p*15+v(19))-.5f);
 if(m<20){V q=turn(p-v(MODE?2.05f:0,MODE?-.35f:0,MODE?-.55f:0)),nn=turn(n);k=man::mat(m,q,nn);n=turn(nn);return k;}
 F gr=noise(v(p.x*1.1f,p.y*6,p.z*1.1f));
 if(m==21)k.c=MODE?mixv(hx(0xe9e0cc),hx(0xf6efdf),f):mixv(hx(0x2f7f86),hx(0x57aba4),f*1.2f);if(m==21&&!MODE&&noise(p*2.6f)>.72f)k.c=hx(0x9a7450);if(m==22)k.c=mixv(hx(0x8a5430),hx(0xc68a55),gr);if(m==23)k.c=mixv(hx(0x7a3a28),hx(0xa8573a),f);if(m==24)k.c=hx(0xf3e6b8);if(m==25)k.c=mixv(hx(0x3b5f8a),hx(0x4f7aa8),f);if(m==26){k.c=hx(0xb08030);k.spec=1.0f;k.shiny=30;}if(m==27){k.c=hx(0xffe0a0);k.glow=hx(0xffb850)*(TIME==1?3.2f:TIME==0?1.4f:.25f);}if(m==28)k.c=mixv(hx(0xb89a68),hx(0xe2cb98),g);
 k.c=k.c*(.80f+.36f*g);k.spec=max(k.spec,.14f);n=norm(n+bump*.24f);k.wrap=.08f;return k;}
int main(int n,char**a){// out W H mode time pitch yaw tilt foc camx camy camz tox toy toz ss
 string out=a[1];int W=atoi(a[2]),H=atoi(a[3]);MODE=atoi(a[4]);TIME=atoi(a[5]);auto f=[&](int i){return (F)atof(a[i]);};man::ARMS=true;man::E.pitch=f(6);man::E.yaw=f(7);man::E.tilt=f(8);Cam c;c.foc=f(9);c.at=v(f(10),f(11),f(12));c.to=v(f(13),f(14),f(15));
 Scene s;s.map=map;s.mat=mat;s.sky=[](V){return v(0);};s.far=60;s.eps=.003f;s.steps=240;s.step=.85f;s.soft=8;
 if(TIME==0){s.sun=norm(v(-.80f,.34f,.10f));s.sunC=v(2.5f,1.28f,.58f);s.ambUp=v(.27f,.20f,.40f);s.ambDown=v(.20f,.10f,.16f);s.rim=norm(v(-.45f,.25f,-.85f));s.rimC=v(1.9f,1.0f,.45f);}
 else if(TIME==1){s.sun=norm(v(-.5f,.6f,-.3f));s.sunC=v(.16f,.24f,.55f);s.ambUp=v(.055f,.075f,.19f);s.ambDown=v(.03f,.03f,.09f);s.rim=norm(v(.5f,.3f,-.8f));s.rimC=v(.10f,.16f,.42f);if(MODE)s.lamps.push_back({v(-2.45f,.05f,-1.3f),v(4.6f,2.6f,1.0f),6,false});}
 else{s.sun=norm(v(-.80f,.42f,.22f));s.sunC=v(2.3f,1.62f,1.02f);s.ambUp=v(.27f,.32f,.50f);s.ambDown=v(.18f,.16f,.24f);s.rim=norm(v(-.4f,.3f,-.85f));s.rimC=v(1.0f,.75f,.5f);}
 render(s,c,W,H,out,true,atoi(a[16]));}
