// The island: the cliff, the lighthouse, the cottage and the dock, as a ruin or repaired. PAT paints the lighthouse in another way, and X0 and X1 draw only the part between them.
#include "sky.h"
#define PI_OK
static const F PI_=3.14159265f;static bool RU=false;static int TIME=0;static bool LIT=false;static V PAINT=getenv("WHITE")?v(.8f):hx(0xd2402f);
static F lump(V p,F k){return k*(noise(p)-.5f);}
static const V T=v(0,4,0);

// How it's painted (keepsakes.js): the same as `painted` in keepsakeart.js, where a pixel is PX here. The camera sees it from FRONT.
static const int PAT=getenv("PAT")?atoi(getenv("PAT")):0;static const F PX=7.6f/68,FRONT=atan2f(-14.f,30.f);
static F wrapd(F a){while(a>PI_)a-=2*PI_;while(a<-PI_)a+=2*PI_;return a;}
static bool has(V o){F y=(7.6f-o.y)/PX,t=wrapd(atan2f(o.x,o.z)-FRONT),side=t/(PI_/2);if(y<0)return false;
 if(PAT==1)return ((int)floorf((y+side*9+180)/9))%2;
 if(PAT==2){F m=fmodf(y+2,22.f);return fabsf(sinf(t))+fabsf(m-11)/11<.99f;}
 if(PAT==3)return ((int)floorf(y/9)+(int)floorf((side+3)*1.5f-.001f))%2!=0;
 return false;}
struct Bead{V c;F r;};static vector<Bead> ARM,SUCK;
static bool arm=[]{if(PAT!=4)return false;auto at=[](F th,F h,F out){F R0=mixf(1.72f,1.12f,cl(h/7.6f))+out;F a=FRONT+th;return v(sinf(a)*R0,h,cosf(a)*R0);};
 auto hgt=[](F t){const F K[4][2]={{-1.5f*PI_,1.45f},{0,3.65f},{2*PI_,6.25f},{3.42f*PI_,6.75f}};for(int i=0;i<3;i++)if(t<=K[i+1][0]){F k=(t-K[i][0])/(K[i+1][0]-K[i][0]);return mixf(K[i][1],K[i+1][1],k);}return K[3][1];};
 V up=v(0,1,0),rt=v(cosf(FRONT),0,-sinf(FRONT));
 for(int i=0;i<=14;i++){F k=i/14.f;V e=at(-1.5f*PI_,1.45f,.40f);V b=v(e.x,0,e.z)+rt*.55f;V c=b*(1-k)+e*k;c.y=-.3f+1.75f*k;c=c+rt*(.25f*sinf(k*PI_));ARM.push_back({c,mixf(.56f,.48f,k)});}
 for(int i=0;i<=190;i++){F k=i/190.f,t=mixf(-1.5f*PI_,3.42f*PI_,k),r=mixf(.52f,.31f,k);ARM.push_back({at(t,hgt(t),r*.8f),r});if(i%7==3&&i>8){V c=at(t,hgt(t)-r*.50f,r*1.55f);SUCK.push_back({c,r*.50f});}}
 V last=ARM.back().c,cc=last-rt*.35f+up*.62f*-1.f+up*.0f;for(int i=0;i<=40;i++){F k=i/40.f,t=PI_/2+k*5.4f,f=mixf(.62f,.22f,k);V c=cc+rt*(cosf(t)*f*1.05f)+up*(sinf(t)*f);ARM.push_back({c,mixf(.30f,.13f,k)});}
 return true;}();
static R tentacle(V p){R r{1e9f,61};F q=hyp(p.x,p.z);if(q>3.6f)return R{q-3.f,61};if(p.y>8.5f)return R{p.y-7.6f,61};for(auto&b:ARM){F d=len(p-b.c)-b.r;if(d<r.d)r.d=d;}R s{1e9f,62};for(auto&b:SUCK){F d=len(p-b.c)-b.r;if(d<s.d)s.d=d;}return s.d<r.d?s:r;}
static R tower(V w){R r{1e9f,0};V p=w-T;F q=hyp(p.x,p.z);if(q>5||p.y>16)return R{max(q-4.2f,.5f),1};
 F a=atan2f(p.x,p.z);
 // the tower
 {F R0=mixf(1.72f,1.12f,cl(p.y/7.6f));F row=p.y/.34f;int ri=floorf(row);F u=(a/(2*PI_)*20+(ri&1)*.5f);F jx=fabsf(fr(u)-.5f),jy=fabsf(fr(row)-.5f);F brick=max(ss(.42f,.5f,jx),ss(.40f,.5f,jy));int bi=floorf(u);F h=h3(bi,ri,3);
  F d=max(fabsf(p.y-3.8f)-3.8f,q-R0);d=q>R0?hyp(max(q-R0,0.f),max(fabsf(p.y-3.8f)-3.8f,0.f)):d;
  F bare=RU?ss(.38f,.60f,noise(v(a*1.5f+1,p.y*.42f,2.3f))+.10f):ss(.80f,.86f,noise(v(a*1.7f,p.y*.6f,5)));d+=(.020f+.055f*bare)*brick*.8f-(.03f*h*bare)+lump(p*2.2f,.07f)+.05f*bare;
  if(RU){d=smax(d,-(len(p-v(-1.25f,5.6f,.95f))-.72f+lump(p*5,.3f)),.04f);d=smax(d,-(len(p-v(1.3f,3.0f,1.1f))-.55f+lump(p*5,.3f)),.04f);d=smax(d,-(len(p-v(.35f,7.0f,1.3f))-.42f+lump(p*5,.25f)),.04f);}
  d=smin(d,max(q-R0-.22f,fabsf(p.y-.12f)-.22f),.08f);U(r,d*.7f,bare>.5f?2:1);
  // windows and the door, on the side that we see
  for(int i=0;i<2;i++){V o=ry(p,-.18f-.25f*i)-v(0,2.95f+2.3f*i,0);F z=mixf(1.72f,1.12f,cl((2.95f+2.3f*i)/7.6f));o.z-=z;F f=box(o,v(.30f,.42f,.13f))-.05f;f=max(f,-box(o-v(0,0,.12f),v(.21f,.33f,.14f)));U(r,f,3);U(r,box(o-v(0,0,.02f),v(.22f,.34f,.05f)),4);if(!RU){U(r,box(o-v(0,0,.075f),v(.022f,.34f,.02f)),3);U(r,box(o-v(0,0,.075f),v(.22f,.022f,.02f)),3);}else U(r,box(rz(o-v(0,.03f,.14f),.32f),v(.42f,.065f,.03f)),6);}
  {V o=ry(p,-.18f)-v(0,.95f,1.68f);F f=max(box(o,v(.50f,.98f,.16f)),-1e9f);F top=hyp(o.x,max(o.y-.45f,0.f));f=max(max(top-.52f,-.98f-o.y),fabsf(o.z)-.16f)-.02f;F in=max(max(hyp(o.x,max(o.y-.45f,0.f))-.40f,-.98f-o.y),fabsf(o.z-.12f)-.14f);U(r,max(f,-in),3);F pl=.012f*ss(.40f,.5f,fabsf(fr(o.x*5)-.5f));U(r,max(max(hyp(o.x,max(o.y-.45f,0.f))-.40f,-.98f-o.y),fabsf(o.z-.0f)-.06f)+pl,5);}
 }
 // the gallery
 {V o=p-v(0,7.65f,0);F dq=max(q-1.85f,fabsf(o.y)-.13f);F cor=max(q-mixf(1.15f,1.75f,cl((o.y+.65f)/.6f)),fabsf(o.y+.35f)-.32f);dq=min(dq,cor*.8f);if(RU){V c=p-v(1.55f,7.6f,.9f);dq=smax(dq,-(len(c)-.52f+lump(p*6,.3f)),.03f);}U(r,dq+lump(p*4,.03f),7);
  F n=16,s=(a/(2*PI_)*n);int id=floorf(s);F aa=(id+.5f)/n*2*PI_;bool gone=RU&&(id==2||id==1||id==-5);V po=v(sinf(aa)*1.74f,0,cosf(aa)*1.74f);if(!gone)U(r,caps(p,v(po.x,7.7f,po.z),v(po.x*(RU?1+.05f*sinf(id*3.f):1),8.5f,po.z),.045f),8);F rail=hyp(q-1.74f,p.y-8.5f)-.055f,mid=hyp(q-1.74f,p.y-8.12f)-.035f;if(RU){F g=ss(.0f,.1f,fabsf(a-.62f)-.42f);rail+=(1-g)*.3f;mid+=(1-g)*.3f;}U(r,min(rail,mid),8);if(RU)U(r,caps(p,v(1.65f,8.4f,.75f),v(2.15f,7.35f,.95f),.045f),8);}
 // the lamp room
 {V o=p-v(0,7.75f,0);F c=max(q-.98f,fabsf(o.y-.22f)-.24f);U(r,c+lump(p*4,.03f),1);F n=8,s=a/(2*PI_)*n;F aa=(floorf(s)+.5f)/n*2*PI_;U(r,caps(p,v(sinf(aa)*.90f,8.15f,cosf(aa)*.90f),v(sinf(aa)*.90f,9.75f,cosf(aa)*.90f),.050f),8);U(r,hyp(q-.90f,p.y-9.0f)-.030f,8);U(r,ell(p-v(0,8.98f,0),v(.44f,.62f,.44f))+.025f*sinf(p.y*34),9);U(r,max(q-.50f,fabsf(p.y-8.32f)-.08f),12);
  F h=cl((p.y-9.75f)/1.35f);F ro=(q-mixf(1.28f,.10f,powf(h,.85f)))*.68f;ro=max(ro,fabsf(p.y-10.42f)-.70f);ro=smin(ro,max(q-1.30f,fabsf(p.y-9.76f)-.07f),.05f);F rib=fabsf(fr(a/(2*PI_)*8)-.5f)/8*2*PI_*q;ro-=.030f*expf(-powf(rib/.05f,2));if(RU){V k=p-v(.75f,10.5f,.55f);ro=smax(ro,-(box(rz(ry(k,.5f),.45f),v(.62f,.75f,.62f))-.1f+lump(p*5,.35f)),.03f);ro=smax(ro,-(fabsf(q-.0f)-mixf(1.14f,.02f,powf(h,.85f))),.02f);for(int i=0;i<3;i++){F b=.25f+.55f*i;U(r,caps(p,v(sinf(b)*1.15f,9.8f,cosf(b)*1.15f),v(0,11.0f,0),.04f),6);}}
  U(r,ro+lump(p*4,.04f),10);U(r,len(p-v(0,11.15f,0))-.15f,12);V vt=RU?v(.35f,12.0f,.1f):v(0,12.15f,0);U(r,caps(p,v(0,11.1f,0),vt,.035f),8);
  if(!RU){V f=p-v(.40f,11.95f,0);F wv=.05f*sinf(p.x*7);f.z-=wv;U(r,(box(f,v(.40f,.22f,.02f))-.015f)*.8f,11);}else U(r,caps(p,vt,vt+v(.32f,.1f,0),.035f),8);}
 if(RU){// what holds it up, and what's fallen
  U(r,caps(p,v(1.35f,5.2f,.7f),v(3.1f,0,1.3f),.15f)+lump(p*8,.03f),6);U(r,caps(p,v(1.45f,3.6f,.9f),v(2.5f,1.7f,1.1f),.10f),6);
  for(int i=0;i<7;i++){V c=v(-2.1f+h3(i,1,1)*4.4f,.12f,1.9f+h3(i,2,1)*1.0f);U(r,(box(ry(p-c,i*1.3f),v(.24f,.14f,.17f))-.05f),2);}
  // ivy
  F R0=mixf(1.72f,1.12f,cl(p.y/7.6f));F iv=noise(v(a*2.2f+4,p.y*.55f,8))+.35f*noise(v(a*7,p.y*2.1f,3));F cover=ss(.60f,.80f,iv+.32f*cl(1-p.y/5.5f)-.03f*p.y+.22f*cosf(a-1.0f));F lf=.13f*(noise(p*7.5f)+.5f*noise(p*15))*cover;U(r,(max(q-R0-.02f-lf*1.3f,fabsf(p.y-3.2f)-3.3f)+.10f*(1-cover))*.55f,13);}
 return r;}
static R house(V w){R r{1e9f,0};V p=w-v(6.3f,4.0f,-.6f);p=ry(p,-.16f);if(len(p)>7)return R{len(p)-5.f,3};
 V o=p-v(0,1.0f,0);F jy=ss(.40f,.5f,fabsf(fr(p.y/.26f)-.5f)),jx=ss(.44f,.5f,fabsf(fr((p.x+p.z)/.6f+(((int)floorf(p.y/.26f))&1)*.5f)-.5f));F b=box(o,v(1.95f,1.05f,1.4f))-.04f+.025f*max(jy,jx)+lump(p*2.4f,.07f);U(r,b*.8f,14);{F g=max(fabsf(p.x)-1.93f,max(p.y-3.2f,(p.y-2.0f)+fabsf(p.z)*1.0f-1.35f));g=max(g,1.9f-p.y);U(r,g*.65f+.02f,14);}
 for(int i=0;i<2;i++){V k=p-v(-1.05f+2.1f*i,1.15f,1.42f);F f=max(box(k,v(.42f,.42f,.08f))-.03f,-box(k-v(0,0,.08f),v(.32f,.32f,.10f)));U(r,f,3);U(r,box(k-v(0,0,.02f),v(.34f,.34f,.03f)),4);U(r,box(k-v(0,0,.05f),v(.025f,.33f,.02f)),3);U(r,box(k-v(0,0,.05f),v(.33f,.025f,.02f)),3);}
 {V k=p-v(0,.82f,1.42f);U(r,box(k,v(.40f,.82f,.07f))-.02f+.010f*ss(.4f,.5f,fabsf(fr(k.x*6)-.5f)),5);U(r,len(k-v(.27f,0,.11f))-.05f,12);}
 // the roof, in rows of tiles that don't quite line up
 {F sag=RU?.32f*expf(-powf((p.x-.5f)*.9f,2)):.05f*cosf(p.x*1.4f);F zz=fabsf(p.z);F s=(p.y+sag-3.62f)+zz*.92f;F down=zz*1.36f;int ro=floorf(down/.30f);F u=p.x/.34f+(ro&1)*.5f+.2f*h3(ro,1,1);int c=floorf(u);F th=.07f*fr(down/.30f)+.05f*h3(c,ro,7)-.03f*ss(.40f,.5f,fabsf(fr(u)-.5f));F d=fabsf(s*.735f-.0f)-.085f-th*.8f;d=max(d,max(fabsf(p.x)-2.28f,zz-1.78f));if(RU){d=smax(d,-(len(v(p.x-.55f,(p.y-2.75f)*.8f,p.z-.95f))-.72f+lump(p*4,.45f)),.03f);for(int i=0;i<4;i++){F x=-.05f+.42f*i;U(r,caps(p,v(x,3.45f-sag,0),v(x,2.05f,1.60f),.05f),6);}}U(r,d*.6f,15);}
 {V k=p-v(1.35f,3.45f,-.35f);F d=box(k,v(.30f,RU?.62f:.82f,.30f))-.03f+.02f*ss(.38f,.5f,fabsf(fr(p.y/.22f)-.5f));d=min(d,box(k-v(0,RU?.60f:.80f,0),v(.38f,.09f,.38f))-.02f);if(RU)d=smax(d,-(len(k-v(-.25f,.75f,.3f))-.38f+lump(p*6,.2f)),.03f);U(r,d*.85f,2);}
 return r;}
static F edge(F x){return 5.6f+1.1f*(noise(v(x*.33f,1,1))-.5f)*2+.35f*(noise(v(x*1.4f,2,1))-.5f)-1.9f*ss(-1.5f,-5.2f,x);}
static R rock(V p){R r{1e9f,0};
 // a plateau with a wall of slabs in front of it, and a beach below
 F left=-4.8f-.7f*(noise(v(p.z*.5f,p.y*.4f,3))-.5f)*2;V c=v(p.x,p.y,p.z);F lean=.14f*(4-p.y);int cy=floorf((p.y+.4f*noise(v(p.x*.5f,0,0)))/1.75f);F cx=p.x*.95f+(cy&1)*.37f+.35f*noise(v(p.x*.4f,cy,2));F jx=ss(.40f,.5f,fabsf(fr(cx)-.5f)),jy=ss(.42f,.5f,fabsf(fr((p.y+.4f*noise(v(p.x*.5f,0,0)))/1.75f)-.5f));F hh=h3((int)floorf(cx),cy,4);F slab=.42f*hh-.26f*max(jx,jy)+.34f*(fbm(p*1.1f)-.5f)+.07f*(noise(p*5)-.5f);
 F d=smax(p.z-edge(p.x)-lean-slab,left-lean*.8f-p.x-slab,.5f);d=smax(d,p.y-3.98f-.07f*(noise(v(p.x*.8f,p.z*.8f,1))-.5f)*2,.16f);d=max(d,p.x-26);d=max(d,-13-p.z);U(r,d*.62f,20);
 // grass that hangs over the edge
 {F g=smax(p.z-edge(p.x)-.10f-.12f*noise(v(p.x*3,1,2)),left-.12f-p.x,.35f);F tuft=.10f*noise(v(p.x*7,p.y*2,p.z*7))+.05f*noise(p*15);F low=3.86f-.34f*noise(v(p.x*3.6f,p.z*3.6f,6));g=max(g,max(p.y-4.05f-tuft,low-p.y));g=max(g,p.x-26);U(r,g*.5f,21);}
 {F h=.62f*ss(16,6.2f,p.z+.35f*fabsf(min(p.x+1,0.f)))*ss(-6.6f,-1.5f,p.x)*1.45f+.05f*(noise(v(p.x*1.6f,p.z*1.6f,2))-.5f)-.12f;F b=(p.y-h)*.8f;b=max(b,max(-7.5f-p.x,p.z-18));b=max(b,p.x-27);U(r,b,22);}
 for(int i=0;i<16;i++){V k=v(-5.6f+h3(i,3,1)*20,.10f,6.6f+h3(i,4,1)*1.4f);if(k.x<-1)k.z-=1.6f;F s=.22f+.50f*h3(i,5,1);V o=p-k;if(len(o)<2.2f)U(r,(ell(o,v(s*1.25f,s*.8f,s))+.16f*(noise(p*2.4f)-.5f))*.75f,20);else U(r,len(o)-1.5f,20);}
 return r;}
static R bits(V p){R r{1e9f,0};
 // the dock, with a lamp at its end
 {V o=p-v(-6.2f,.95f,7.3f);if(len(o)<6.5f){F pl=.03f*ss(.38f,.5f,fabsf(fr(o.x*2.6f)-.5f));F br=RU?.25f*ss(.62f,.70f,noise(v(floorf(o.x*2.6f)*3.1f,1,4))):0;U(r,(box(o-v(0,-br,0),v(2.7f,.07f,.62f))+pl)*.8f,6);for(int i=0;i<4;i++)for(int k=0;k<2;k++)U(r,caps(p,v(-8.7f+1.65f*i,-1,6.75f+1.1f*k),v(-8.7f+1.65f*i+(RU?.12f*sinf(i*5.f):0),1.12f+.25f*(i==0),6.75f+1.1f*k),.11f),6);U(r,caps(p,v(-8.7f,1,7.85f),v(-8.7f+(RU?.22f:0),2.5f,7.85f),.06f),6);U(r,box(p-v(-8.7f+(RU?.22f:0),2.62f,7.85f),v(.13f,.17f,.13f))-.02f,16);}else U(r,len(o)-5.5f,6);}
 // the ladder up the wall
 {V o=p-v(-3.35f,2.3f,4.2f);F z=4.45f+.32f*(4-p.y)-1.2f;V a=v(-4.0f,.6f,5.9f),b=v(-3.6f,4.5f,4.05f),s=v(.62f,0,.12f);if(len(o)<4.5f){U(r,min(caps(p,a,b,.065f),caps(p,a+s,b+s,.065f)),6);for(int i=0;i<10;i++){if(RU&&(i==3||i==6))continue;V k=mixv(a,b,(i+.5f)/10);U(r,caps(p,k,k+s,.045f),6);}}else U(r,len(o)-3.6f,6);(void)z;}
 // on the grass: a fence with sunflowers when it's all been repaired, tall weeds when it hasn't
 {V o=p-v(11.8f,4.4f,1.6f);if(len(v(o.x*.6f,o.y,o.z))<4.2f){if(!RU){for(int i=0;i<9;i++){V k=p-v(9.2f+.62f*i,4.0f,2.7f);F d=box(k-v(0,.38f,0),v(.09f,.42f,.04f))-.02f;U(r,d,3);}U(r,min(box(p-v(11.7f,4.32f,2.72f),v(2.7f,.05f,.03f)),box(p-v(11.7f,4.62f,2.72f),v(2.7f,.05f,.03f)))-.01f,3);for(int i=0;i<5;i++){V k=v(9.5f+1.05f*i,4,1.7f+.4f*(i&1));F hh=1.55f+.35f*h3(i,8,1);U(r,caps(p,k,k+v(.05f,hh,0),.045f),21);V f=p-k-v(.05f,hh+.05f,.09f);F a=atan2f(f.x,f.y),q=hyp(f.x,f.y);U(r,max(q-.34f-.07f*cosf(a*12),fabsf(f.z)-.045f)*.6f,17);U(r,len(v(f.x,f.y,f.z*1.6f))-.17f,18);}}}else U(r,len(v(o.x*.6f,o.y,o.z))-3.6f,3);}
 {F dy=p.y-4.0f;if(dy<1.6f&&dy>-.5f&&p.z<edge(p.x)-.1f&&p.x>-4.4f&&p.x<20){int X=floorf(p.x*1.7f),Z=floorf(p.z*1.7f);F best=1e9f;for(int i=-1;i<2;i++)for(int k=-1;k<2;k++){F h=h3(X+i,Z+k,9);if(h<(RU?.45f:.62f))continue;F cx=(X+i+.2f+.6f*h3(X+i,Z+k,2))/1.7f,cz=(Z+k+.2f+.6f*h3(X+i,Z+k,3))/1.7f;if(cz>edge(cx)-.25f||hyp(cx,cz)<1.95f||cx<-4.2f)continue;F hh=(RU?.75f:.36f)*(.6f+.7f*h);for(int j=0;j<3;j++){F t=(j-1)*.22f;best=min(best,caps(p,v(cx,3.95f,cz),v(cx+t*hh*1.6f,4+hh*(1-.2f*fabsf(t*4)),cz+t*.3f),.055f,.012f));}}U(r,min(best,.35f)*.8f,21);}}
 return r;}
static R map(V p){R r=rock(p);auto j=[&](R b){if(b.d<r.d)r=b;};j(tower(p));if(PAT==4)j(tentacle(p-T));j(house(p));j(bits(p));return r;}
static Mat mat(int m,V p,V&n){Mat k;F f=fbm(p*1.7f),g=noise(p*11);V bump=v(noise(p*13)-.5f,noise(p*13+v(9))-.5f,noise(p*13+v(19))-.5f);F amt=.20f;
 V o=p-T;if(m==1){int b=floorf(o.y/1.58f);V c=(b&1)?hx(0xf1e6d2):PAINT;if(PAT)c=has(o)?PAINT:hx(0xf1e6d2);if(o.y>7.6f)c=hx(0xf1e6d2);if(RU)c=mixv(c,hx(0xb08a78),.35f+.35f*f);F dirt=ss(.45f,.75f,fbm(v(p.x*2.5f,p.y*.7f,p.z*2.5f)));c=mixv(c,c*hx(0xc79a80),dirt*(RU?.9f:.5f));k.c=c*(.86f+.26f*g);k.spec=.12f;}
 else if(m==61){k.c=PAINT*(.86f+.26f*g);k.spec=.35f;} else if(m==62){k.c=hx(0xffe6d0);}
 else if(m==2){k.c=mixv(hx(0x8e3a2c),hx(0xbf6040),noise(p*3.3f))*(.75f+.45f*g);}
 else if(m==3)k.c=hx(0xeadfca)*(RU?.62f:.95f)*(.88f+.2f*g);
 else if(m==4){k.c=RU?hx(0x15121f):hx(0x3a4a78);k.spec=.7f;k.shiny=50;if(!RU&&TIME==1){k.glow=hx(0xffb23c)*1.7f;}if(!RU&&TIME!=1)k.c=hx(0x5a7fb0);}
 else if(m==5)k.c=(RU?hx(0x4c3a34):hx(0x2f6f78))*(.8f+.4f*g);
 else if(m==6)k.c=mixv(hx(0x7a4c30),hx(0xb98050),noise(v(p.x*3,p.y*9,p.z*3)))*(.8f+.4f*g);
 else if(m==7)k.c=hx(0x5a4a70)*(RU?.7f:1.f)*(.85f+.3f*g);
 else if(m==8){k.c=RU?mixv(hx(0x40303c),hx(0x9a4c2c),ss(.4f,.6f,noise(p*5))):hx(0x564a72);k.spec=.4f;}
 else if(m==9){k.c=hx(0xbfd8dc);k.spec=1.2f;k.shiny=60;if(RU){F cr=fabsf(o.x*.7f+.25f*sinf(o.y*9)+.12f*sinf(o.y*23))-.02f;if(cr<.012f)k.c=k.c*.12f;}if(LIT)k.glow=hx(0xffe9a8)*(RU?2.2f:3.2f);}
 else if(m==10){k.c=(RU?mixv(hx(0x8e3328),hx(0x9a5a3a),f):PAINT)*(.85f+.3f*g);k.spec=.25f;k.shiny=20;}
 else if(m==11)k.c=hx(0xf2b92e);else if(m==12){k.c=hx(0xc9962f);k.spec=.9f;k.shiny=30;}
 else if(m==13){k.c=mixv(hx(0x2f6a34),hx(0x76a83e),ss(.3f,.75f,noise(p*6)))*(.7f+.6f*g);k.spec=.12f;amt=.5f;}
 else if(m==14)k.c=mixv(hx(0xb55c42),hx(0xd98a62),noise(p*2.6f))*(RU?.75f:1.f)*(.82f+.32f*g);
 else if(m==15)k.c=mixv(hx(0x4a3560),hx(0x7a5a88),noise(v(floorf(p.x/.34f)*1.7f,floorf(p.z/.22f)*2.3f,2)))*(.8f+.4f*g);
 else if(m==16){k.c=hx(0xffe08a);if(!RU||TIME==1)k.glow=hx(0xffb84a)*(TIME==1?2.6f:.4f);}
 else if(m==17)k.c=hx(0xf7c02a);else if(m==18)k.c=hx(0x5a3420);
 else if(m==20){F wet=ss(1.0f,.1f,p.y);V c=mixv(hx(0x6f6480),hx(0x9d92a8),f*1.2f);c=mixv(c,hx(0x8a7a72),ss(.55f,.75f,noise(p*.8f+v(7)))*.5f);F mo=ss(.62f,.75f,noise(p*1.3f+v(3)))*ss(.0f,.5f,n.y+.3f);c=mixv(c,hx(0x5f8a48),mo*.65f);c=mixv(c,c*.45f,wet*.8f);k.c=c*(.82f+.34f*g);k.spec=.10f+.4f*wet;k.shiny=24;amt=.45f;}
 else if(m==21){k.c=mixv(hx(0x3f8038),hx(0x9ac24a),ss(.25f,.8f,noise(p*2.3f)))*(RU?hx(0xe8dca0):v(1))*(.72f+.5f*g);k.wrap=.25f;amt=.5f;}
 else if(m==22){F wet=ss(.42f,.02f,p.y);V c=mixv(hx(0xe6c186),hx(0xf4d9a2),f);c=mixv(c,hx(0xa8805c),wet*.8f);if(noise(p*9)>.86f)c=c*.75f;k.c=c*(.86f+.24f*g);k.spec=.05f+.5f*wet;k.shiny=22;}
 n=norm(n+bump*amt);k.wrap=max(k.wrap,.06f);return k;}
int main(int n,char**a){// out W H time ruin lit camx camy camz tox toy toz foc cx cy alpha ss
 string out=a[1];int W=atoi(a[2]),H=atoi(a[3]);TIME=atoi(a[4]);RU=atoi(a[5]);LIT=atoi(a[6]);auto f=[&](int i){return (F)atof(a[i]);};Cam c;c.at=v(f(7),f(8),f(9));c.to=v(f(10),f(11),f(12));c.foc=f(13);c.cx=f(14);c.cy=f(15);bool al=atoi(a[16]);int ssn=atoi(a[17]);F saz=n>18?f(18):-.24f;
 Scene s;s.map=map;s.mat=mat;Sky k;k.time=TIME;bool moon=n>19?atoi(a[19]):true;V fw=norm(v(c.to.x-c.at.x,0,c.to.z-c.at.z));F base=atan2f(fw.x,-fw.z);k.az0=base;k.sun=norm(v(sinf(base+saz),TIME==0?.085f:.16f,-cosf(base+saz)));if(TIME==1){k.moon=moon;F ma=base+saz;k.moonAt=norm(v(sinf(ma),.30f,-cosf(ma)));}
 s.sky=[k](V d){return skyOf(k,d);};{Sky k2=k;k2.stars=0;s.mirror=[k2](V d){return skyOf(k2,d);};}F D=len(v(1.2f,6,0)-c.at);s.far=max(95.f,D+45);s.eps=.004f*max(1.f,D/40);s.steps=230;s.step=.9f;s.soft=9;s.sea=true;s.foam=.9f;s.waves=1.0f;V side=v(-fw.z,0,fw.x);
 if(TIME==0){s.sun=norm(fw*.12f+side*-.88f+v(0,.34f,0));s.sunC=v(2.5f,1.28f,.58f);s.ambUp=v(.34f,.25f,.46f);s.ambDown=v(.26f,.12f,.16f);s.deep=hx(0x43306c);s.rim=norm(side*.8f+fw*.5f+v(0,.4f,0));s.rimC=v(.22f,.20f,.50f);s.fog=hx(0xc86f86);s.fogK=.0022f;}
 else if(TIME==1){s.sun=norm(k.moonAt*.4f+side*-.7f+fw*-.25f+v(0,.45f,0));s.sunC=v(.26f,.36f,.72f);s.ambUp=v(.075f,.10f,.24f);s.ambDown=v(.05f,.05f,.13f);s.deep=hx(0x0a1238);s.fog=hx(0x1a2659);s.fogK=.0015f;if(LIT)s.lamps.push_back({T+v(0,9.0f,0),v(5.5f,3.9f,1.9f),7,false});if(!RU){s.lamps.push_back({v(5.6f,5.0f,2.6f),v(1.5f,.85f,.32f),3.5f,false});}s.lamps.push_back({v(-8.6f,2.7f,8.1f),v(1.6f,.95f,.38f),3.0f,false});}
 else{s.sun=norm(fw*-.25f+side*-.85f+v(0,.42f,0));s.sunC=v(2.3f,1.62f,1.02f);s.ambUp=v(.34f,.40f,.60f);s.ambDown=v(.24f,.20f,.26f);s.deep=hx(0x3a6a9c);s.rim=norm(side*.8f+fw*.5f+v(0,.3f,0));s.rimC=v(.25f,.30f,.45f);s.fog=hx(0xe8bfb0);s.fogK=.0013f;}
 render(s,c,W,H,out,al,ssn);}
