// The lamp at the top of the lighthouse, with its cracked lens or a new one, and the keeper's hand with a match. ONLY=1 draws only the hand.
#include "sky.h"
static const F PI_=3.14159265f;static bool RU=true;static F HX=0,FL=0,FW=0;static int HAND=1;static bool WHITE=getenv("WHITE")!=nullptr,ONLY=getenv("ONLY")!=nullptr;static V SL=WHITE?v(.8f):hx(0xf7c932),SLD=WHITE?v(.56f):hx(0xe2a016);static F MT=1;
static F flame(V p,F s){p=p*(1/s);p.x+=.10f*sinf(p.y*3.2f+FW)*cl(p.y);F h=cl((p.y+.25f)/1.35f);F r=.30f*sinf(powf(h,.62f)*PI_)+.001f;return (max(hyp(p.x,p.z)-r,fabsf(p.y-.42f)-.68f))*.55f*s;}
static const V W=v(0,.35f,0);static V M;
static R map(V p){R r{1e9f,0};F L=.03f*(noise(p*3.2f)-.5f)+.012f*(noise(p*9)-.5f);
 if(!ONLY){ // the lens behind the flame, in rings
 {V o=p-v(0,.95f,-1.35f);F q=hyp(o.x,o.y);F ring=0;if(q>.62f){F s=fr((q-.62f)/.36f);ring=.20f*s-.02f;}else ring=.16f*sqrtf(cl(1-q*q/.42f));F d=max(q-2.75f,fabsf(o.z)-.10f-ring);if(RU){F a=o.x*.8f+o.y*.6f;V k=v(o.x-1.45f,o.y-1.55f,0);F miss=max(max(k.x*-.6f-k.y*.8f,k.x*.95f-k.y*.3f-.75f),k.x*-.2f+k.y-.95f);d=max(d,-(miss-.02f));(void)a;}U(r,d*.6f,1);
  F fz=fabsf(o.z)-.26f;F f=max(fabsf(q-2.90f)-.17f,fz)-.04f;U(r,f+L,2);for(int i=0;i<8;i++){F a=i*PI_/4+.2f;if(RU&&i==3)continue;V k=v(o.x-cosf(a)*2.90f,o.y-sinf(a)*2.90f,o.z-.30f);U(r,len(k)-.10f,2);}
  for(int i=0;i<4;i++){F a=i*PI_/2+PI_/4;V dr=v(cosf(a),sinf(a),0);U(r,caps(o,dr*.72f+v(0,0,.27f),dr*2.85f+v(0,0,.27f),.052f)+L*.5f,2);}U(r,hyp(q-.70f,o.z-.24f)-.065f,2);U(r,caps(p,v(0,-1.9f,-1.35f),v(0,-3.6f,-1.35f),.26f),2);}
 // what's behind it: the lamp room's window bars
 for(int i=-5;i<6;i++)U(r,caps(p,v(i*2.6f+.5f,-6,-5.2f),v(i*2.6f+.5f,14,-5.2f),.12f),6);U(r,box(p-v(0,-2.6f,-5.2f),v(24,.12f,.12f)),6);
 // the burner
 {V o=p;F q=hyp(o.x,o.z);F base=ell(o-v(0,-1.55f,0),v(1.02f,.62f,1.02f));base=smax(base,-1.9f-o.y,.08f);base=smin(base,max(q-1.12f,fabsf(o.y+1.98f)-.09f)-.03f,.08f);U(r,base+L,3);U(r,max(q-.34f,fabsf(o.y+.82f)-.30f)-.03f+L,2);U(r,max(q-.50f-.03f*cosf(atan2f(o.x,o.z)*18),fabsf(o.y+.42f)-.13f)*.8f,2);for(int i=0;i<4;i++){F a=i*PI_/2+.5f;U(r,caps(o,v(cosf(a)*.46f,-.35f,sinf(a)*.46f),v(cosf(a)*.40f,.05f,sinf(a)*.40f),.035f),2);}U(r,max(q-.15f,fabsf(o.y+.10f)-.26f)+.02f*(noise(o*14)-.5f),4);V k=o-v(-.72f,-.62f,.2f);U(r,caps(o,v(0,-.62f,.1f),v(-.72f,-.62f,.2f),.045f),2);U(r,max(hyp(k.y,k.z)-.17f-.02f*cosf(atan2f(k.y,k.z)*10),fabsf(k.x)-.05f),2);
  {F x=fr((p.x+.2f)/1.5f)*1.5f-.75f;U(r,max(fabsf(p.z+1.f)-.12f,p.y+2.6f)+.03f*ss(.68f,.75f,fabsf(x)),5);}U(r,box(o-v(0,-2.45f,0),v(16.f,.34f,1.5f))-.06f+L*2,5);}
 if(FL>0)U(r,flame(p-W-v(0,-.02f,0),FL),7);
 }
 if(HAND){// a hand that holds a match, from the right
  V h=p-v(HX,0,.15f);M=v(.12f,.22f,0);U(r,caps(h,M,v(1.22f,-.18f,.14f),.050f),8);U(r,ell(h-M-v(-.02f,.02f,0),v(.085f,.10f,.085f)),9);if(MT>0)U(r,flame(h-M-v(-.03f,.06f,0),.36f*MT),7);
  V q=h-v(1.05f,-.12f,.12f);F k=1e9f;auto fing=[&](V a,V b,V c,F r0,F r1){k=smin(k,smin(caps(q,a,b,r0,r1),caps(q,b,c,r1,r1*.86f),.05f),.07f);};
  k=ell(rz(q-v(1.05f,-.42f,-.02f),.25f),v(.62f,.46f,.34f));fing(v(.85f,-.10f,.20f),v(.42f,.24f,.26f),v(-.02f,.07f,.16f),.185f,.165f);fing(v(.75f,-.30f,-.10f),v(.22f,-.08f,-.12f),v(-.06f,-.10f,.02f),.19f,.165f);
  F k1=1e9f;k1=smin(caps(q,v(.72f,-.50f,.12f),v(.20f,-.44f,.26f),.19f,.17f),caps(q,v(.20f,-.44f,.26f),v(.48f,-.62f,.42f),.17f,.155f),.05f);k=smin(k,k1,.045f);k1=smin(caps(q,v(.80f,-.74f,.10f),v(.36f,-.76f,.26f),.18f,.16f),caps(q,v(.36f,-.76f,.26f),v(.62f,-.88f,.40f),.16f,.145f),.05f);k=smin(k,k1,.04f);
  {F nl=ell(rz(q-v(.02f,.20f,.30f),.30f),v(.125f,.075f,.05f));U(r,nl,10);}
  U(r,k+L*.9f,11);V a=v(1.45f,-.55f,-.05f),b=v(11.f,-4.15f,.4f);F sl=caps(q,a+v(.32f,-.12f,0),b,.62f,1.35f)+.10f*(noise(v(q.x*2.2f,q.y*1.1f,q.z*1.5f))-.5f);V ax=norm(b-a);F t=dot(q-a,ax);sl=smax(sl,.16f-t,.05f);U(r,sl*.85f+L*.5f,12);F rr=len(q-a-ax*t);U(r,hyp(rr-.60f,t-.24f)-.115f+L*.4f,12);U(r,len(q-a-ax*.62f-v(-.05f,.52f,.36f))-.085f,2);}
 return r;}
static Mat mat(int m,V p,V&n){Mat k;F f=fbm(p*2.2f),g=noise(p*14);V bump=v(noise(p*17)-.5f,noise(p*17+v(9))-.5f,noise(p*17+v(19))-.5f);F amt=.18f;
 if(m==1){V o=p-v(0,.95f,-1.35f);F q=hyp(o.x,o.y);k.c=mixv(hx(0x7ea6b0),hx(0xc4e2de),fr((q-.62f)/.36f));k.spec=1.1f;k.shiny=26;amt=.05f;F lit=FL*1.0f;k.glow=mixv(hx(0xf08a28),hx(0xffd884),fr((q-.62f)/.36f))*(lit*(.95f*expf(-q*q*.22f)+.16f));k.c=k.c*(1-.55f*lit);if(RU){F c1=fabsf(o.y-.35f*o.x+.18f*sinf(o.x*7)-.25f),c2=fabsf(o.x+.5f*o.y+.14f*sinf(o.y*8)-.55f),c3=fabsf(o.y+1.1f*o.x+.10f*sinf(o.x*11)+.9f);F c=min(c1,max(c2,-o.y));c=min(c,max(c3,o.x+.2f));F e=ss(.055f,.02f,c);k.c=mixv(k.c,hx(0x141019),e);k.glow=k.glow*(1-e)*(.62f+.5f*noise(o*1.6f));F dirt=ss(.42f,.75f,fbm(o*1.8f));k.c=mixv(k.c,hx(0x5a4c40),dirt*.6f);k.glow=k.glow*(1-.55f*dirt);}}
 if(m==2||m==3){k.c=m==2?mixv(hx(0xa8762a),hx(0xd9aa4a),f*1.3f):mixv(hx(0x9a5a30),hx(0xcf8a4a),f*1.3f);if(RU){F ru=ss(.52f,.68f,fbm(p*2.6f+v(3)));k.c=mixv(k.c,hx(0x4f7a68),ru*.75f);k.spec=.45f;}else k.spec=1.0f;k.shiny=26;}
 if(m==4)k.c=FL>0?hx(0x3a2018):hx(0xcabfa8)*(p.y>.08f?.25f:.9f);if(m==5){k.c=mixv(hx(0x4e3428),hx(0x86603f),noise(v(p.x*.9f,p.y*7,p.z*7)));}if(m==6)k.c=hx(0x2e2848);
 if(m==7){F h=p.y;k.c=v(0);V o=p-W;bool small=HAND&&p.x>HX-.25f&&len(p-v(HX+.1f,.45f,.15f))<.6f&&FL<.99f?true:(HAND&&HX>.6f&&p.x>HX-.3f);F t=small?cl((p.y-.18f)/.42f):cl((o.y+.15f*FL)/(1.15f*FL+.01f));(void)h;k.glow=mixv(hx(0xfff8d8)*3.f,hx(0xff9a30)*2.3f,ss(.42f,1.05f,t));k.glow=mixv(hx(0xe07a24)*1.1f,k.glow,ss(.02f,.20f,t));}
 if(m==8)k.c=hx(0xe6c890);if(m==9)k.c=hx(0x3a1a18);if(m==10){k.c=hx(0xf0c0a0);k.spec=.5f;}if(m==11){k.c=mixv(hx(0xcf8a62),hx(0xecb088),f*1.3f);V q=p-v(HX+1.05f,-.12f,.27f);k.c=mixv(k.c,hx(0xd0604c),.45f*ss(.35f,.0f,len(q-v(-.02f,.05f,.1f)))+.25f*ss(.6f,.8f,noise(p*3.1f)));k.wrap=.12f;k.spec=.18f;amt=.24f;}if(m==12){k.c=mixv(SLD,SL,f*1.4f);k.spec=.4f;k.shiny=30;}
 k.c=k.c*(.84f+.30f*g);k.spec=max(k.spec,.08f);n=norm(n+bump*amt);k.wrap=max(k.wrap,.05f);return k;}
int main(int n,char**a){// out W H ruin handx(99: none) match flame wobble sleeve ss
 string out=a[1];int Wd=atoi(a[2]),H=atoi(a[3]);RU=atoi(a[4]);HX=atof(a[5]);HAND=HX<90;MT=atof(a[6]);FL=atof(a[7]);FW=atof(a[8]);if(atoi(a[9])){SL=hx(0x5fc0b0);SLD=hx(0x2f8086);}
 Scene s;s.map=map;s.mat=mat;Sky k;k.time=0;k.sun=norm(v(-3,-.2f,-1));k.hills=false;s.sky=[k](V d){V c=skyOf(k,norm(v(d.x,max(d.y*.8f+.17f,.02f),d.z)));V blue=hx(0x2c3076);return mixv(c,blue,.45f)*.42f;};
 s.sun=norm(v(-.75f,.5f,.6f));s.sunC=v(.36f,.34f,.60f);s.ambUp=v(.12f,.13f,.27f);s.ambDown=v(.06f,.05f,.12f);s.rim=norm(v(.7f,.4f,-.4f));s.rimC=v(.10f,.09f,.22f);s.far=40;s.eps=.0025f;s.steps=260;s.step=.8f;s.soft=8;
 if(FL>0){s.lamps.push_back({W+v(0,.35f,.35f),v(4.2f,2.6f,1.1f)*FL,5,true});s.lamps.push_back({v(0,1.2f,-.2f),v(1.7f,1.2f,.6f)*FL,8,false});}if(HAND&&MT>0)s.lamps.push_back({v(HX+.05f,.62f,.55f),v(1.9f,1.05f,.36f)*MT,2.6f,true});
 Cam c;c.at=v(.35f,.9f,11);c.to=v(.35f,.55f,0);c.foc=atof(a[11]);if(ONLY)s.far=16;render(s,c,Wd,H,out,ONLY,atoi(a[10]));}
