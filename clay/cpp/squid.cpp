// Builds the squid's intro pictures: distance fields, lit, and dithered down to a few colors for each material.
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <vector>
#include <thread>
#include <algorithm>
#include <string>
using namespace std; typedef float F;
struct V{F x,y,z;}; static V v(F x,F y,F z){return{x,y,z};}
static V operator+(V a,V b){return{a.x+b.x,a.y+b.y,a.z+b.z};} static V operator-(V a,V b){return{a.x-b.x,a.y-b.y,a.z-b.z};} static V operator*(V a,F k){return{a.x*k,a.y*k,a.z*k};}
static F dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} static F len(V a){return sqrtf(dot(a,a));} static V norm(V a){F l=len(a);return a*(1/(l?l:1));}
static F cl(F a,F l=0,F h=1){return max(l,min(h,a));} static F mixf(F a,F b,F t){return a+(b-a)*t;} static F ss(F a,F b,F x){F t=cl((x-a)/(b-a));return t*t*(3-2*t);}
static F smin(F a,F b,F k){F h=cl(.5f+.5f*(b-a)/k);return mixf(b,a,h)-k*h*(1-h);}
static F hashf(int x,int y,int z){unsigned h=x*374761393u+y*668265263u+z*2147483647u;h=(h^(h>>13))*1274126177u;h^=h>>16;return (h&0xffffff)/16777215.f;}
static F noise(V p){int X=floorf(p.x),Y=floorf(p.y),Z=floorf(p.z);F x=p.x-X,y=p.y-Y,z=p.z-Z;x=x*x*(3-2*x);y=y*y*(3-2*y);z=z*z*(3-2*z);
 auto g=[&](int a,int b,int c){return hashf(X+a,Y+b,Z+c);};
 return mixf(mixf(mixf(g(0,0,0),g(1,0,0),x),mixf(g(0,1,0),g(1,1,0),x),y),mixf(mixf(g(0,0,1),g(1,0,1),x),mixf(g(0,1,1),g(1,1,1),x),y),z);}
static F fbm(V p){return noise(p)*.5f+noise(p*2.03f)*.27f+noise(p*4.1f)*.15f+noise(p*8.3f)*.08f;}
// How far from the middle of the closest spot, and how big that one is.
static pair<F,F> cells(V p){int X=floorf(p.x),Y=floorf(p.y),Z=floorf(p.z);F best=9,id=0;for(int a=-1;a<2;a++)for(int b=-1;b<2;b++)for(int c=-1;c<2;c++){int i=X+a,j=Y+b,k=Z+c;V q=v(i+hashf(i,j,k),j+hashf(i+71,j,k),k+hashf(i,j+37,k));F d=len(q-p);if(d<best)best=d,id=hashf(i,j,k+91);}return{best,id};}
static F caps(V p,V a,V b,F ra,F rb){V pa=p-a,ba=b-a;F h=cl(dot(pa,ba)/dot(ba,ba));return len(pa-ba*h)-mixf(ra,rb,h);}
static F ell(V p,V r){F k0=len(v(p.x/r.x,p.y/r.y,p.z/r.z)),k1=len(v(p.x/(r.x*r.x),p.y/(r.y*r.y),p.z/(r.z*r.z)));return k0*(k0-1)/max(k1,1e-5f);}
enum{SKIN,INNER,WHITE,BRASS,GLASS,FLAME,LID,DARK};
struct Hit{F d;int m;int who;int eye;};
struct Arm{vector<V> p;F ra,rb;bool suck;V under;};
struct Squid{V at;F s,yaw,roll;vector<Arm> arms;V eye[2];F er;V look;F out=.62f;};
static vector<Squid> pack; static V lantern; static bool hasLantern=false; static F floorY=-1.02f; static bool cut=false;
static V turn(V p,F a){F c=cosf(a),s=sinf(a);return{p.x*c+p.z*s,p.y,-p.x*s+p.z*c};} static V rollv(V p,F a){F c=cosf(a),s=sinf(a);return{p.x*c-p.y*s,p.x*s+p.y*c,p.z};}
static V bez(V a,V b,V c,V d,F t){F u=1-t;return a*(u*u*u)+b*(3*u*u*t)+c*(3*u*t*t)+d*(t*t*t);}
static V toLocal(const Squid&q,V p){return turn(rollv(p-q.at,-q.roll),-q.yaw)*(1/q.s);} static V toWorld(const Squid&q,V p){return rollv(turn(p*q.s,q.yaw),q.roll)+q.at;}
static void sq(const Squid&q,int who,V w,Hit&h){
 V p=toLocal(q,w); F bound=len(p-v(0,.45f,0))-1.75f; if(bound>.3f){if(bound*q.s<h.d)h.d=bound*q.s,h.who=who;return;}
 F d;{ // the mantle, with a collar at the bottom, and its fins
  F y=cl((p.y-.3f)/1.12f),r=mixf(.37f,.05f,powf(y,1.9f)); F m=caps(p,v(0,.36f,-.02f),v(0,1.42f,-.05f),.35f,.045f); F e=ell(p-v(0,.56f,-.02f),v(.385f,.56f,.35f)); m=smin(m,e,.12f); (void)r;
  F col=len(v(sqrtf(p.x*p.x+(p.z+.02f)*(p.z+.02f))-.335f,p.y-.24f,0))-.05f; m=smin(m,col,.05f);
  V f=p-v(0,1.04f,-.06f); F wave=.05f*sinf(f.x*9+f.y*4)*ss(.1f,.5f,fabsf(f.x)); F rh=(fabsf(f.x)/.66f+fabsf(f.y+fabsf(f.x)*.12f)/.42f-1)*.34f; F fin=max(rh,fabsf(f.z-wave)-mixf(.05f,.012f,cl(fabsf(f.x)/.6f))); fin=fin-.012f;
  d=smin(m,fin,.07f);
  F head=ell(p-v(0,.05f,.02f),v(.31f,.25f,.29f)); 
  d=smin(d,head,.05f);
  // The bulges that its eyes sit in, and a fold over each.
  for(int i=0;i<2;i++)d=smin(d,len(p-q.eye[i]*.86f)-q.er*.95f,.09f);
 }
 int m=SKIN;
 F bump=(fbm(p*9)-.5f)*.03f+(noise(p*34)-.5f)*.006f;
 for(auto&a:q.arms){int n=a.p.size();F b=9;for(int i=0;i+1<n;i++){F t0=i/(F)(n-1),t1=(i+1)/(F)(n-1);b=min(b,caps(p,a.p[i],a.p[i+1],mixf(a.ra,a.rb,t0),mixf(a.ra,a.rb,t1)));}
  if(b<d+.12f){d=smin(d,b,.045f);if(a.suck)for(int i=1;i<n;i++){F t=i/(F)(n-1),r=mixf(a.ra,a.rb,t);V dir=norm(a.p[i]-a.p[i-1]),out=norm(a.under-dir*dot(a.under,dir)),side=norm(v(dir.y*out.z-dir.z*out.y,dir.z*out.x-dir.x*out.z,dir.x*out.y-dir.y*out.x));for(int k=-1;k<2;k+=2){V c=a.p[i]+out*(r*.82f)+side*(k*r*.42f);V o=p-c;F ax=dot(o,out);F ring=sqrtf(powf(sqrtf(max(0.f,dot(o,o)-ax*ax))-r*.27f,2)+ax*ax)-r*.15f;if(ring<d){d=ring;m=INNER;}}}}}
 if(m==SKIN)d-=bump;
 for(int i=0;i<2;i++){V e=p-q.eye[i];F b=len(e)-q.er;if(b<d){d=b;m=WHITE;h.eye=i;}
  // A thick lid all around, and heavier on top.
  V n=norm(q.eye[i]-v(0,q.eye[i].y,-.06f)); F ax=dot(e,n),rr=sqrtf(max(0.f,dot(e,e)-ax*ax)); F up=cl(.5f+.5f*(e.y/q.er)); F ring=sqrtf(powf(rr-q.er*.93f,2)+powf(ax-q.er*.30f,2))-q.er*mixf(.11f,.21f,up*up); if(ring<d+.03f){F dd=smin(d,ring,.02f);if(dd<d-.0005f||ring<d){d=min(dd,ring);m=SKIN;}}
 }
 d*=q.s; if(d<h.d){h.d=d;h.m=m;h.who=who;}
}
static Hit mapf(V p){Hit h{9,SKIN,-1,0};for(size_t i=0;i<pack.size();i++)sq(pack[i],i,p,h);
 if(hasLantern){V q=p-lantern;F r=sqrtf(q.x*q.x+q.z*q.z);auto put=[&](F d,int m){if(d<h.d)h.d=d,h.m=m,h.who=-1;};
  put(max(r-.105f+.02f*q.y*q.y*20,fabsf(q.y)-.13f),GLASS);
  F base=max(r-mixf(.15f,.12f,cl((q.y+.2f)/.07f)),fabsf(q.y+.165f)-.035f);put(base-.008f,BRASS);
  F cap=max(r-mixf(.155f,.05f,cl((q.y-.13f)/.12f)),fabsf(q.y-.185f)-.055f);put((cap-.006f)*.8f,BRASS);put(len(q-v(0,.26f,0))-.035f,BRASS);
  for(int i=0;i<4;i++){F a=i*1.5708f+.5f;V o=q-v(cosf(a)*.125f,0,sinf(a)*.125f);put(max(sqrtf(o.x*o.x+o.z*o.z)-.011f,fabsf(q.y)-.14f),BRASS);}
  F ry=len(v(r-.13f,q.y,0))-.011f;put(ry,BRASS);
  V t=q-v(0,.345f,0);put(sqrtf(powf(sqrtf(t.x*t.x+t.y*t.y)-.07f,2)+t.z*t.z)-.012f,BRASS);}
 if(cut)h.d=max(h.d,floorY-p.y);
 return h;}
static V normalAt(V p,F e){auto f=[&](V o){return mapf(p+o).d;};return norm(v(f(v(e,0,0))-f(v(-e,0,0)),f(v(0,e,0))-f(v(0,-e,0)),f(v(0,0,e))-f(v(0,0,-e))));}
static F shadow(V p,V l,F far,F k){F t=.03f,r=1;for(int i=0;i<40&&t<far;i++){Hit h=mapf(p+l*t);if(h.m==GLASS)h.d=max(h.d,.02f);if(h.d<.001f)return 0;r=min(r,k*h.d/t);t+=cl(h.d,.012f,.12f);}return cl(r);}
typedef vector<unsigned> Ramp;
static Ramp SKINS={0x0b0616,0x1f0a24,0x3a0f2e,0x5f1534,0x8a1d38,0xb52b3b,0xdb463f,0xf56f4f,0xffa273,0xffd3a4},COOL={0x0b0616,0x1a0f33,0x2e1c50,0x4a2f73,0x6f4d99,0x9a78c0,0xc4a9e2,0xe4d6f8},INN={0x150820,0x35122f,0x5f2140,0x90394d,0xbd5c5c,0xe08a74,0xf7b893,0xffe2bd,0xfff6e0},EYE={0x0e0d1e,0x24243f,0x434562,0x6d7086,0x9da19f,0xc9ccb6,0xeceacb,0xfffbe8,0xffffff},IRIS={0x1c0d14,0x472414,0x7d471a,0xb97a26,0xe8b23f,0xffdc78,0xfff3c0},PUP={0x04030b,0x0a0819,0x15122c,0x2b2750},BRS={0x100a14,0x2e1a12,0x5c3818,0x946226,0xcb963a,0xf5cb63,0xffedae,0xfffdf0},FLM={0xf08a24,0xffb43c,0xffd86e,0xfff1b0,0xffffff};
static const int B4[4][4]={{0,8,2,10},{12,4,14,6},{3,11,1,9},{15,7,13,5}};
static unsigned pickc(const Ramp&r,F t,int x,int y){F k=cl(t)*(r.size()-1)+((B4[y&3][x&3]+.5f)/16-.5f)*.85f;return r[(int)cl(roundf(k),0,r.size()-1)];}
struct Cam{F x,y,zoom;F dist;};
static int W=520,H=340; static F glowRed=0; static F spotsOpen=.5f; static bool night=false;
static void render(Cam c,const char*file){vector<unsigned char> out(W*H*4,0);auto row=[&](int y){for(int x=0;x<W;x++){
  V tgt=v(c.x+(x+.5f-W/2.f)/c.zoom,c.y-(y+.5f-H/2.f)/c.zoom,0),o=v(c.x,c.y,c.dist),d=norm(tgt-o);F t=max(0.f,c.dist-2.2f);Hit h;bool on=false;for(int i=0;i<200&&t<c.dist+3;i++){h=mapf(o+d*t);if(h.d<.0012f){on=true;break;}t+=h.d*.8f;}
  if(!on)continue;V p=o+d*t,n=normalAt(p,h.m==WHITE?.001f:.0025f);
  F ao=0;for(int i=1;i<6;i++){F e=.035f*i;ao+=(e-mapf(p+n*e).d)/(i*1.6f)*8;}ao=cl(1-ao*.55f,.15f,1);
  V key=norm(v(-.62f,.62f,.62f)),moon=norm(v(.8f,.45f,-.42f)),half;F k=max(0.f,dot(n,key))*(shadow(p+n*.01f,key,1.6f,9)),rim=max(0.f,dot(n,moon))*shadow(p+n*.01f,moon,1.6f,9);
  half=norm(key-d);F spec=powf(max(0.f,dot(n,half)),h.m==WHITE?90:h.m==BRASS?40:26);
  F warm=0,ws=0;if(hasLantern){V l=lantern-p;F far=len(l);l=norm(l);warm=(max(0.f,dot(n,l))*.9f+.1f)*shadow(p+n*.012f,l,max(.0f,far-.17f),7)/(.35f+far*far*1.15f);ws=powf(max(0.f,dot(n,norm(l-d))),30)*warm;}
  F lit=hasLantern?.12f*ao+k*.40f+warm*.64f+.03f:.10f*ao+k*(glowRed>0?.50f:.74f); F sp=hasLantern?spec*k*.3f+ws*.9f:spec*k*.55f; if(night){lit*=.30f;sp*=.45f;} lit+=glowRed*(.10f+.22f*cl(n.z)*ao); unsigned col;
  if(h.m==WHITE){const Squid&q=pack[h.who];V e=toLocal(q,p)-q.eye[h.eye];V dir=norm(toLocal(q,q.look)-q.eye[h.eye]),fw=norm(q.eye[h.eye]-v(0,q.eye[h.eye].y,-.06f));dir=norm(fw*q.out+dir);
    F a=acosf(cl(dot(norm(e),dir),-1,1));V up=v(0,1,0);V ux=norm(v(up.y*dir.z-up.z*dir.y,up.z*dir.x-up.x*dir.z,up.x*dir.y-up.y*dir.x));V uy=v(dir.y*ux.z-dir.z*ux.y,dir.z*ux.x-dir.x*ux.z,dir.x*ux.y-dir.y*ux.x);F px=dot(e,ux)/q.er,py=dot(e,uy)/q.er,an=atan2f(py,px);F big=glowRed>0?.62f:.56f;
    F st=fabsf(sinf(an*17+sinf(an*5)*1.4f+noise(v(an*6,0,0))*3));lit=lit*ao*1.15f+.05f;
    if(a<big)col=pickc(PUP,lit*.35f+sp*.3f,x,y);else if(a<big+.05f)col=pickc(IRIS,lit*.35f,x,y);else if(a<big+.36f)col=pickc(IRIS,(lit*.95f+.08f)*(.62f+.38f*st)*(1-ss(big+.27f,big+.36f,a)*.55f)+sp*.4f,x,y);
    else{F vein=fabsf(noise(v(px*9,py*9,3))-.5f);col=pickc(EYE,lit*(vein<.018f?.72f:.95f)+sp*.5f,x,y);}
  }else if(h.m==BRASS)col=pickc(BRS,lit*.8f+sp*1.1f+rim*.35f+(hasLantern?.10f:0),x,y);
  else if(h.m==GLASS){V q=p-lantern;F r=len(v(q.x,q.y*1.1f+.02f,0));col=pickc(FLM,1.12f-r*7.2f+(fabsf(q.x+.06f)<.008f?.3f:0),x,y);}
  else{const Squid&q=pack[max(0,h.who)];V l=toLocal(q,p);auto s1=cells(l*21),s2=cells(l*47+v(3,7,1));F mot=fbm(l*3.2f+v(5,1,2));F spot=max(ss(.62f,.40f,s1.first/(.55f+.7f*s1.second*spotsOpen*1.5f)),.7f*ss(.55f,.35f,s2.first/(.6f+.5f*s2.second*spotsOpen*1.4f)));
    F tone=lit*(h.m==INNER?1.15f:1.0f)*(.80f+.42f*mot);if(h.m==SKIN)tone*=1-.36f*spot;tone+=sp*.55f;F cool=rim*(hasLantern?.62f:.5f)*(night?.6f:1);
    bool blue=cool>tone*.9f+((B4[y&3][x&3]+.5f)/16-.5f)*.25f&&cool>.09f;col=blue?pickc(COOL,cool*(1-.25f*spot)*.95f+.06f,x,y):pickc(h.m==INNER?INN:SKINS,tone,x,y);}
  unsigned char*o4=&out[(y*W+x)*4];o4[0]=col>>16;o4[1]=col>>8;o4[2]=col;o4[3]=255;}};
 vector<thread> ts;for(int k=0;k<4;k++)ts.emplace_back([&,k]{for(int y=k;y<H;y+=4)row(y);});for(auto&a:ts)a.join();
 FILE*f=fopen(file,"wb");fwrite(out.data(),1,out.size(),f);fclose(f);}
static Arm arm(V a,V b,V c,V d,F ra,F rb,bool suck,V under,int n=13){Arm r;r.ra=ra;r.rb=rb;r.suck=suck;r.under=under;for(int i=0;i<n;i++)r.p.push_back(bez(a,b,c,d,i/(F)(n-1)));return r;}
static Squid make(V at,F s,F yaw,F roll,V look){Squid q;q.at=at;q.s=s;q.yaw=yaw;q.roll=roll;q.look=look;q.er=.165f;q.eye[0]=v(-.225f,.06f,.215f);q.eye[1]=v(.225f,.06f,.215f);return q;}
static void legs(Squid&q,bool front=true){for(int i=0;i<8;i++){F a=(i+.5f)*.7854f+.02f,c=cosf(a),s=sinf(a);if(!front&&s>.8f)continue;F out=.42f+.12f*hashf(i,3,(int)(q.at.x*50));V b=v(c*.17f,-.12f,s*.17f);q.arms.push_back(arm(b,b+v(c*.08f,-.18f,s*.10f),b+v(c*out,-.14f,s*out),b+v(c*(out+.16f),-.62f,s*(out+.10f)),.082f,.04f,true,v(c*.4f,-.2f,1)));}}
int main(int n,char**a){string what=a[1];
 if(what=="card"){cut=true;hasLantern=true;lantern=v(-.46f,-.20f,.62f);
  Squid big=make(v(.30f,-.52f,0),1.0f,-.30f,-.06f,lantern);legs(big);
  {V hold=toLocal(big,lantern+v(0,.345f,0));V b=v(-.12f,-.10f,.20f);big.arms.push_back(arm(b,b+v(-.05f,-.42f,.40f),hold+v(.30f,-.55f,.05f),hold+v(.02f,.03f,0),.075f,.032f,true,v(.2f,.3f,1),18));big.arms.push_back(arm(hold+v(.02f,.03f,0),hold+v(-.06f,.10f,.05f),hold+v(-.12f,.0f,.05f),hold+v(-.05f,-.06f,.06f),.032f,.016f,false,v(0,0,1),7));}
  pack.push_back(big);
  Squid l=make(v(-1.20f,-.66f,.05f),.74f,.55f,.08f,lantern);legs(l);pack.push_back(l);
  Squid r=make(v(1.24f,-.72f,-.15f),.64f,-.70f,.05f,lantern);legs(r);pack.push_back(r);
  for(auto o:{v(-.80f,.44f,.04f),v(.84f,.42f,-.05f),v(-1.86f,.40f,.06f)}){Squid f=make(v(o.x,-.98f+.46f*o.y,-1.1f),o.y,o.x<0?.35f:-.5f,o.z,lantern);legs(f);pack.push_back(f);}
  render({0,0,100,7},"card.rgba");
 }else{Squid q=make(v(0,0,0),1,0,0,v(0,.12f,1.6f));q.out=.40f;legs(q);pack.push_back(q);glowRed=what=="red"?.85f:0;spotsOpen=what=="red"?1:.25f;night=what=="dark";render({0,.045f,500,5},(what+".rgba").c_str());}
}
