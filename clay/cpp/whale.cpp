// The whale: from the side out at sea, and up close, with the squid's arm in her mouth and the scars that its suckers left.
#include "sky.h"
static F LID=.35f,GX=0,GY=0,ARM=0,WIG=0,JAW=0,WL=-99;static bool ALPHA=false;static V TOCAM{0,0,1};
static F pw(F a,F n){return powf(max(a,1e-5f),n);}
static F lerpT(const vector<pair<F,F>>&g,F x){if(x<=g[0].first)return g[0].second;for(size_t i=1;i<g.size();i++)if(x<g[i].first)return mixf(g[i-1].second,g[i].second,ss(0,1,(x-g[i-1].first)/(g[i].first-g[i-1].first)));return g.back().second;}
static const vector<pair<F,F>> TOP={{-25,.35f},{-21,.75f},{-17,1.35f},{-15.2f,2.0f},{-14.0f,2.55f},{-12.6f,2.35f},{-8,2.75f},{-4,2.85f},{-2,2.75f},{1,3.25f},{5,3.55f},{8,3.3f}};
static const vector<pair<F,F>> BOT={{-25,-.35f},{-20,-1.0f},{-14,-2.6f},{-7,-3.6f},{-3,-3.35f},{-1.6f,-2.7f},{-.6f,-1.40f},{1.5f,-1.62f},{6,-1.75f},{8,-1.6f}};
static const vector<pair<F,F>> WID={{-25,.20f},{-20,.55f},{-14,2.0f},{-7,3.25f},{-3,3.05f},{0,2.8f},{4,2.55f},{8,2.2f}};
static const V EYE{-1.75f,-.90f,2.86f};static const F ER=.52f;
static F ridge(V p){return 1-fabsf(noise(p)*2-1);}
static F body(V p){F t=lerpT(TOP,p.x),b=lerpT(BOT,p.x),w=lerpT(WID,p.x),cy=(t+b)*.5f,h=(t-b)*.5f,n=mixf(2.1f,3.3f,ss(-3,2,p.x));
 F q=pw(pw(fabsf(p.z)/w,n)+pw(fabsf(p.y-cy)/h,n),1/n);F d=(q-1)*min(w,h);
 d=smax(d,(p.x+.10f*p.y-7.1f)*.98f,1.9f);d=max(d,-25-p.x);return d;}
struct Rg{F x,y,r;};static const Rg RINGS[]={{2.6f,1.5f,.42f},{3.6f,.7f,.30f},{1.6f,.3f,.24f},{4.6f,1.9f,.36f},{5.3f,.2f,.28f},{.4f,1.7f,.33f},{-3.6f,.6f,.36f},{-4.6f,-.5f,.26f},{2.7f,-.6f,.22f},{4.3f,-.9f,.3f},{-.4f,.7f,.2f},{-2.4f,1.7f,.28f}};
static F skin(V p){F wr=ss(1.2f,-3.f,p.x);V q=v(p.x*.55f+noise(p*.7f)*1.3f,p.y*1.9f+noise(p*.5f)*1.6f,p.z*1.9f);F r=ridge(q);F d=-(r*r)*mixf(.035f,ALPHA?.10f:.20f,wr)+.03f*fbm(p*1.3f);
 F e=len(v(p.x-EYE.x,(p.y-EYE.y)*1.1f,(p.z-EYE.z)*.6f));d+=.05f*sinf(e*13.f+noise(p*2)*2.2f)*ss(1.9f,.7f,e)*ss(.45f,.62f,e);return d;}
static F jawTop(F x){F o=x+1.3f,t=cl(o/7.0f);return -1.95f-o*tanf(JAW)+mixf(.55f,.30f,t);}
static F jawWide(F x){return mixf(1.25f,.42f,ss(0,.75f,cl((x+1.3f)/7.0f)));}
static const F AX=2.15f;
static V armAt(F s){// s from where it leaves her mouth: it lies on her tongue, bends over her lower lip and hangs down
 F top=jawTop(AX)+.34f,out=jawWide(AX);
 if(s<0){F t=-s;return v(AX-.25f*t,top+.06f*t+.10f*ss(0,.5f,t),out-.05f-t);}
 F k=ss(0,.55f,s);F d=max(0.f,s-.22f);
 F x=AX+.50f*sinf(d*.95f+WIG)*ss(0,2.0f,d)-.50f*sinf(WIG)*0+.08f*d,y=top-d*.93f+max(0.f,d-2.0f)*max(0.f,d-2.0f)*.62f,z=out-.05f+.42f*k;x+=max(0.f,d-1.9f)*.75f;return v(x,y,z);}
static R armD(V p){R r{1e9f,0};if(ARM<=.02f)return r;const int N=20;const F in=1.1f;for(int i=0;i<N;i++){F a=-in+(ARM+in)*i/N,b=-in+(ARM+in)*(i+1)/N;V A=armAt(a),B=armAt(b);F ra=.075f+.085f*(ARM-a),rb=.075f+.085f*(ARM-b);U(r,caps(p,A,B,min(ra,.39f),min(rb,.39f)),7);
  if(b<.05f)continue;V m=(A+B)*.5f;F rr=min(.075f+.085f*(ARM-(a+b)*.5f),.39f);V side=norm(cross(B-A,v(0,0,1)));V c=m+side*(rr*.62f)+v(0,0,rr*.72f);F k=rr*.52f;V o=p-c;V ax=norm(side*.65f+v(0,0,.76f));F al=dot(o,ax),rad=len(o-ax*al);U(r,hyp(rad-k*.72f,al)-k*.34f,8);}
 return r;}
static F fluke(V p){V q=p-v(-24.6f,.15f,0);q=rz(q,-.62f);F z=fabsf(q.z),ch=mixf(2.0f,.25f,ss(0,4.6f,z)),off=-.32f*z-.4f*ss(0,.5f,z);F d=max(fabsf(q.x-off+ch*.1f)-ch*.62f,z-4.5f);F th=.20f*(1-z/6);return smax(d,fabsf(q.y-.05f*z)-th,.2f);}
static F PITCH=0,BEND=0;static R map(V p){V P=p;if(PITCH!=0){p=p-v(-6,WL,0);p=rz(p,-PITCH);p=p+v(-6,-2.2f,0);F t=min(p.x+13.5f,0.f);p.y-=t*t*BEND;}R r{1e9f,0};F b=body(p);if(b<1.2f)b+=skin(p);
 if(p.x<-20){F f=fluke(p);b=smin(b,f,.6f);}
 // where her eye is, a bump with a hole in it
 V q=p-EYE;F e=len(q);if(e<3){b=smin(b,len(q-v(0,.02f,-.12f))-.66f,.42f);b=smax(b,-(e-ER*1.19f),.04f);
  F el=atan2f(q.y,max(q.z,.001f)),mid=-.22f;F up=mixf(mid,.62f,LID),lo=mixf(mid,-.66f,LID);F sag=.18f*q.x*q.x/(ER*ER);
  F sh=fabsf(e-ER*1.10f)-.055f;F cu=max(sh,(up-sag*.6f-el)*ER);F cd=max(sh,(el-lo-sag*.6f)*ER);F fold=.018f*sinf((el-up)*17);
  F front=-(q.z-.02f);U(r,max(cu+fold,front)*.7f,2);U(r,max(cd,front)*.7f,2);
  U(r,e-ER,3);}
 U(r,b*.62f,1);
 // her lower jaw, long and thin, with teeth
 {V o=p-v(-1.3f,-1.95f,0);o=rz(o,JAW);F t=cl(o.x/7.0f);F jw=mixf(1.25f,.42f,ss(0,.75f,t)),jh=mixf(.55f,.30f,t);F yy=o.y+.10f*sinf(t*3.f);F qn=pw(pw(fabsf(o.z)/jw,2.4f)+pw(fabsf(yy)/jh,2.4f),1/2.4f);F d=(qn-1)*jh;d=smax(d,fabsf(o.x-3.3f)-3.3f,.5f);U(r,(d+.02f*noise(p*4))*.6f,4);
  if(JAW>.02f&&o.x>.2f&&o.x<6.0f){const F gap=.50f;F at=floorf(o.x/gap)*gap+gap*.5f,ax=AX+1.3f;F away=fabsf(at-ax)<.52f?0:1;F tx=o.x-at,q=h3((int)floorf(o.x/gap),3,1);
   // short, thick cones that lean back a little, in a bit of gum
   if(away){V u=v(tx,yy,fabsf(o.z)-jw*.56f);F top=jh+.20f+.07f*q;U(r,smin(caps(u,v(0,jh-.02f,0),v(-.03f,top-.10f,.0f),.205f,.125f),caps(u,v(-.03f,top-.10f,0),v(-.07f,top,0),.125f,.075f),.05f)*.6f,5);U(r,ell(u-v(0,jh-.06f,.06f),v(.27f,.15f,.26f))*.6f,4);}}
  // the inside of her mouth, from her tongue up to the roof of it
  if(JAW>.02f){F lo=jawTop(p.x)-.25f,hi=-1.2f,h=(p.y-lo)/max(hi-lo,.1f)-.45f,end=3.1f+3.2f*h*h;F d2=max(max(fabsf(p.z)-jw*.50f,max(-1.8f-p.x,p.x-end)),max(p.y-hi,lo-p.y));U(r,d2*.45f,9);}}
 // a flipper, for the card
 {V o=p-v(-5.2f,-2.5f,3.0f);o=rx(o,-.5f);F d=ell(rz(o-v(-.9f,-.6f,.5f),.6f),v(1.7f,.75f,.22f));U(r,smax(d,-99,.1f)*.7f,1);}
 R a=armD(p);if(a.d<r.d)r=a;
 if(ALPHA)r.d=max(r.d,WL-P.y);
 return r;}
static Mat mat(int m,V p,V&n){Mat k;if(PITCH!=0){p=p-v(-6,WL,0);p=rz(p,-PITCH);p=p+v(-6,-2.2f,0);}F f=fbm(p*.8f),g=noise(p*9),sp=noise(p*22);V bump=v(noise(p*12)-.5f,noise(p*12+v(9))-.5f,noise(p*12+v(19))-.5f);
 V dark=hx(0x3a3f63),mid=hx(0x646b90),pale=hx(0xa3aac8);
 if(m==1||m==2||m==4){V c=mixv(dark,mid,ss(.3f,.62f,f));c=mixv(c,pale,.45f*ss(.60f,.74f,noise(p*1.7f+v(5))));F rd=ridge(v(p.x*.55f+noise(p*.7f)*1.3f,p.y*1.9f+noise(p*.5f)*1.6f,p.z*1.9f));c=c*mixf(1.f,.62f,ss(.80f,.98f,rd)*ss(1.5f,-2.5f,p.x));
  // white around her mouth
  F ml=p.y-(p.x<-.6f?-1.40f:lerpT(BOT,p.x));F lip=ss(.95f,.55f,fabsf(ml-.02f)+.22f*(noise(p*2.3f)-.5f))*ss(-1.3f,-.5f,p.x);if(m==4)lip=ss(-2.20f,-1.90f,p.y+.22f*(noise(p*2.3f)-.5f));c=mixv(c,hx(0xf4eee2),lip);
  if(m==1&&p.z>0){for(auto&o:RINGS){F d=hyp(p.x-o.x,p.y-o.y),a=atan2f(p.y-o.y,p.x-o.x);F w=ss(.075f,.035f,fabsf(d-o.r))*(.55f+.45f*ss(-.2f,.5f,sinf(a*9+o.x*5)));c=mixv(c,hx(0xd9dbe6),w*.50f*ss(.30f,.55f,noise(p*2.1f+v(2))));}
   for(int i=0;i<9;i++){F ax=h3(i,1,0)*8-1.2f,ay=h3(i,2,0)*3.6f-.6f,an=h3(i,3,0)*1.4f-1.1f,L=.5f+h3(i,4,0)*1.1f;F dx=(p.x-ax)*cosf(an)+(p.y-ay)*sinf(an),dy=-(p.x-ax)*sinf(an)+(p.y-ay)*cosf(an)+.10f*dx*dx;F w=ss(.05f,.02f,fabsf(dy))*ss(L,L*.7f,fabsf(dx));c=mixv(c,hx(0xcdd0de),w*.75f);}}
  k.c=c*(.84f+.30f*g)*(.94f+.12f*sp);k.spec=.30f;k.shiny=26;k.wrap=.10f;n=norm(n+bump*.16f);if(m==2)k.c=k.c*.92f;k.glow=c*(lip*.10f);if(m==4){k.wrap=.8f;k.glow=k.c*v(.075f,.085f,.13f);}return k;}
 if(m==3){V q=norm(p-EYE);V gz=norm(v(GX,GY,0)+TOCAM);F a=acosf(cl(dot(q,gz),-1,1));V c=hx(0xefe6d2);if(a<.80f){F t=atan2f(q.y-gz.y,q.x-gz.x);F st=noise(v(t*7,a*5,1));c=mixv(hx(0xb06a24),hx(0xf0b04a),st);c=mixv(c,hx(0x4a2410),ss(.62f,.80f,a));c=mixv(c,hx(0x3a1a0c),ss(.46f,.36f,a));}if(a<.42f)c=hx(0x07060c);
  V r=norm(cross(v(0,1,0),gz)),u=cross(gz,r);F X=dot(q,r),Y=dot(q,u);k.c=c;k.spec=.5f;k.shiny=90;if(hyp(X+.26f,Y-.26f)<.145f)k.glow=v(1.5f);if(hyp(X-.20f,Y+.20f)<.075f)k.glow=v(1.2f);n=norm(p-EYE);return k;}
 if(m==5){k.c=mixv(hx(0xf6ecd0),hx(0xcdb98c),g);k.spec=.5f;k.shiny=40;k.wrap=.3f;k.glow=k.c*v(.34f,.32f,.31f);return k;}
 if(m==9){F low=ss(jawTop(p.x)+.75f,jawTop(p.x)+.05f,p.y+.12f*noise(p*2.5f));k.c=mixv(hx(0x35101f),hx(0x8a3048),low);k.spec=.12f;k.shiny=18;k.wrap=.4f;k.glow=k.c*v(.07f,.06f,.08f);return k;}
 if(m==7){k.c=mixv(hx(0x8e1a2c),hx(0xe2473c),ss(.35f,.62f,noise(p*5)));k.c=mixv(k.c,hx(0xff8a6a),.6f*ss(.6f,.72f,noise(p*9+v(3))));k.spec=.7f;k.shiny=34;k.wrap=.15f;return k;}
 if(m==8){k.c=hx(0xf6c3ae);k.spec=.5f;k.shiny=30;k.wrap=.2f;return k;}
 return k;}
int main(int n,char**a){// out W H alpha lid gx gy arm wig jaw WL | at to foc cx cy ss
 string out=a[1];int W=atoi(a[2]),H=atoi(a[3]);ALPHA=atoi(a[4]);auto f=[&](int i){return (F)atof(a[i]);};LID=f(5);GX=f(6);GY=f(7);ARM=f(8);WIG=f(9);JAW=f(10);WL=f(11);
 Cam c;c.at=v(f(12),f(13),f(14));c.to=v(f(15),f(16),f(17));c.foc=f(18);c.cx=f(19);c.cy=f(20);int ssn=atoi(a[21]);bool card=n>22&&atoi(a[22]);TOCAM=norm(c.at-EYE);
 Scene s;s.map=map;s.mat=mat;Sky k{1,norm(v(0,-1,0))};k.hills=false;k.moon=k.bright=true;V d=norm(c.to-c.at),r=norm(cross(d,v(0,1,0))),u=cross(r,d);F mx=n>24?f(23):.30f,my=n>24?f(24):.20f;k.moonAt=norm(d+r*mx+u*my);k.az0=atan2f(d.x,-d.z);k.clouds=.8f;
 PITCH=n>25?f(25):0;BEND=n>26?f(26):0;bool sea=n>27&&atoi(a[27]);if(ALPHA)s.sky=[](V){return v(0);};else s.sky=[k](V d){V q=d;q.y=max(q.y+.30f,0.f);Sky z=k;z.moonAt=norm(v(k.moonAt.x,k.moonAt.y+.30f,k.moonAt.z));V c=skyOf(z,norm(q));return c*mixf(.20f,2.6f,ss(.9979f,.9981f,dot(norm(q),z.moonAt)));};
 s.far=90;s.eps=.003f;s.steps=260;s.step=.9f;s.soft=9;
 s.sun=norm(v(-.42f,.62f,.70f));s.sunC=v(1.75f,1.60f,1.35f);s.ambUp=v(.030f,.045f,.15f);s.ambDown=v(.016f,.02f,.09f);s.lamps.push_back({v(6,-7,13),v(.26f,.30f,.52f),16,false});s.rim=norm(v(.75f,.45f,-.40f));s.rimC=v(.75f,.95f,1.7f);if(ALPHA){s.rim=norm(v(-.55f,.75f,-.45f));s.lamps.push_back({v(26,4,10),v(.30f,.42f,.95f),18,false});}
 if(sea){s.map=[](V){return R{1e9f,0};};s.sea=true;s.deep=v(.004f,.007f,.03f);s.waves=1.5f;s.far=60;Sky z=k;z.moonAt=norm(d+r*mx+u*my);z.clouds=1;s.sky=[z](V q){V c=skyOf(z,norm(v(q.x,max(q.y,.001f),q.z)));return c*mixf(.20f,2.6f,ss(.9979f,.9981f,dot(norm(q),z.moonAt)));};s.mirror=[z](V q){Sky y=z;y.moon=false;y.stars=0;V c=skyOf(y,norm(v(q.x,max(q.y,.001f),q.z)))*.40f;V m=z.moonAt;F g=dot(norm(v(q.x,q.y*.25f,q.z)),norm(v(m.x,m.y*.25f,m.z)));return c+hx(0xcfd8ff)*(.10f*powf(cl(g),260));};}
 (void)card;render(s,c,W,H,out,ALPHA,ssn);}
