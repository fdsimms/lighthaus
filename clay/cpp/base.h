// What the models are drawn with: distances to shapes, and how they melt into each other (smin), light, shadows, and the sea. A ray goes out for every pixel, and `render` writes
// light and not colors, so colors.py can choose those.
// F is a number, V is a place or a color, and hx makes a color out of 0xrrggbb. On a Scene, `map` says how far away the closest thing is and what it's made of, and `mat` what that looks like.
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <vector>
#include <thread>
#include <atomic>
#include <algorithm>
#include <string>
#include <functional>
using namespace std; typedef float F;
struct V{F x,y,z;}; static inline V v(F x,F y,F z){return{x,y,z};} static inline V v(F a){return{a,a,a};}
static inline V operator+(V a,V b){return{a.x+b.x,a.y+b.y,a.z+b.z};} static inline V operator-(V a,V b){return{a.x-b.x,a.y-b.y,a.z-b.z};} static inline V operator*(V a,F k){return{a.x*k,a.y*k,a.z*k};} static inline V operator*(V a,V b){return{a.x*b.x,a.y*b.y,a.z*b.z};} static inline V operator-(V a){return{-a.x,-a.y,-a.z};}
static inline F dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} static inline V cross(V a,V b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};} static inline F len(V a){return sqrtf(dot(a,a));} static inline V norm(V a){F l=len(a);return a*(1/(l?l:1));}
static inline F cl(F a,F l=0,F h=1){return max(l,min(h,a));} static inline F mixf(F a,F b,F t){return a+(b-a)*t;} static inline V mixv(V a,V b,F t){return a+(b-a)*t;} static inline F ss(F a,F b,F x){F t=cl((x-a)/(b-a));return t*t*(3-2*t);}
static inline F smin(F a,F b,F k){F h=cl(.5f+.5f*(b-a)/k);return mixf(b,a,h)-k*h*(1-h);} static inline F smax(F a,F b,F k){return -smin(-a,-b,k);}
static inline F hyp(F a,F b){return sqrtf(a*a+b*b);} static inline F fr(F x){return x-floorf(x);}
static inline F h3(int x,int y,int z){unsigned h=x*374761393u+y*668265263u+z*2147483647u;h=(h^(h>>13))*1274126177u;h^=h>>16;return (h&0xffffff)/16777215.f;}
static F noise(V p){int X=floorf(p.x),Y=floorf(p.y),Z=floorf(p.z);F x=p.x-X,y=p.y-Y,z=p.z-Z;x=x*x*(3-2*x);y=y*y*(3-2*y);z=z*z*(3-2*z);auto g=[&](int a,int b,int c){return h3(X+a,Y+b,Z+c);};
 return mixf(mixf(mixf(g(0,0,0),g(1,0,0),x),mixf(g(0,1,0),g(1,1,0),x),y),mixf(mixf(g(0,0,1),g(1,0,1),x),mixf(g(0,1,1),g(1,1,1),x),y),z);}
static F fbm(V p){return noise(p)*.5f+noise(p*2.03f)*.27f+noise(p*4.1f)*.15f+noise(p*8.3f)*.08f;}
static inline F box(V p,V b){V q=v(fabsf(p.x)-b.x,fabsf(p.y)-b.y,fabsf(p.z)-b.z);return len(v(max(q.x,0.f),max(q.y,0.f),max(q.z,0.f)))+min(max(q.x,max(q.y,q.z)),0.f);}
static inline F caps(V p,V a,V b,F ra,F rb){V pa=p-a,ba=b-a;F h=cl(dot(pa,ba)/dot(ba,ba));return len(pa-ba*h)-mixf(ra,rb,h);} static inline F caps(V p,V a,V b,F r){return caps(p,a,b,r,r);}
static inline F ell(V p,V r){F k0=len(v(p.x/r.x,p.y/r.y,p.z/r.z)),k1=len(v(p.x/(r.x*r.x),p.y/(r.y*r.y),p.z/(r.z*r.z)));return k0*(k0-1)/max(k1,1e-5f);}
static inline F tor(V p,F R,F r){return hyp(hyp(p.x,p.z)-R,p.y)-r;}
static inline V ry(V p,F a){F c=cosf(a),s=sinf(a);return{p.x*c+p.z*s,p.y,-p.x*s+p.z*c};} static inline V rz(V p,F a){F c=cosf(a),s=sinf(a);return{p.x*c-p.y*s,p.x*s+p.y*c,p.z};} static inline V rx(V p,F a){F c=cosf(a),s=sinf(a);return{p.x,p.y*c-p.z*s,p.y*s+p.z*c};}
static V hx(unsigned c){auto g=[](F a){return powf(a/255.f,2.2f);};return{g(c>>16&255),g(c>>8&255),g(c&255)};}
struct R{F d;int m;}; static inline void U(R&r,F d,int m){if(d<r.d){r.d=d;r.m=m;}}
struct Mat{V c{.5f,.5f,.5f};F spec=.1f,shiny=20;V glow{0,0,0};F wrap=0;};
struct Lamp{V at,c;F far;bool shadow;};
struct Scene{function<R(V)> map;function<Mat(int,V,V&)> mat;function<V(V)> sky,mirror;V sun{0,1,0},sunC{0,0,0},ambUp{0,0,0},ambDown{0,0,0};vector<Lamp> lamps;V fog{0,0,0};F fogK=0;bool sea=false;V deep{0,0,0};F waves=1;F eps=.002f,far=400,step=.85f;int steps=260;F soft=10;V rim{0,0,0},rimC{0,0,0};F foam=0;};
static V nrm(const Scene&s,V p,F e){auto f=[&](V o){return s.map(p+o).d;};V a=v(e,-e,-e),b=v(-e,-e,e),c=v(-e,e,-e),d=v(e,e,e);return norm(a*f(a)+b*f(b)+c*f(c)+d*f(d));}
static F shadow(const Scene&s,V p,V l,F far){F t=s.eps*12,r=1;for(int i=0;i<70&&t<far;i++){F d=s.map(p+l*t).d;if(d<s.eps*.4f)return 0;r=min(r,s.soft*d/t);t+=max(d*.9f,s.eps*4);}return cl(r);}
static V shade(const Scene&s,V p,V d,F t,int m){F e=max(s.eps,t*.0012f);V n=nrm(s,p,e);Mat k=s.mat(m,p,n);F ao=0,u=s.eps*40;for(int i=1;i<6;i++)ao+=(u*i-s.map(p+n*(u*i)).d)/(i*1.5f)/u;ao=cl(1-ao*.42f,.12f,1);
 V q=p+n*(e*3),h;F up=n.y*.5f+.5f;V c=k.c*mixv(s.ambDown,s.ambUp,up)*ao;F nl=cl((dot(n,s.sun)+k.wrap)/(1+k.wrap));if(nl>0){F sh=shadow(s,q,s.sun,s.far*.25f);h=norm(s.sun-d);c=c+k.c*s.sunC*(nl*sh)+s.sunC*(k.spec*powf(cl(dot(n,h)),k.shiny)*sh);}
 F rm=cl(dot(n,s.rim));if(rm>0&&s.rimC.x+s.rimC.y+s.rimC.z>0)c=c+(k.c*.7f+v(.12f))*s.rimC*(rm*shadow(s,q,s.rim,s.far*.1f));
 for(auto&l:s.lamps){V a=l.at-p;F r=len(a);a=a*(1/r);F b=cl((dot(n,a)+k.wrap)/(1+k.wrap));if(b<=0)continue;F sh=l.shadow?shadow(s,q,a,r-l.far*.02f):1;F f=1/(1+r*r/(l.far*l.far)*8);h=norm(a-d);c=c+(k.c*b+v(k.spec*powf(cl(dot(n,h)),k.shiny)))*l.c*(f*sh);}
 c=c+k.glow;F g=1-expf(-t*s.fogK);return mixv(c,s.fog,g);}
static bool march(const Scene&s,V o,V d,F far,int steps,F&t,int&m){for(int i=0;i<steps&&t<far;i++){R r=s.map(o+d*t);if(r.d<s.eps*(1+t*.03f)){m=r.m;return true;}t+=r.d*s.step;}return false;}
static F wave(V p,F k){return (noise(v(p.x*.35f,p.z*.9f,1))+.55f*noise(v(p.x*.9f+7,p.z*2.3f,4))+.3f*noise(v(p.x*2.2f,p.z*5.5f+3,8)))*k;}
static V trace(const Scene&s,V o,V d,bool&hit){F t=.01f;int m=0;F far=s.far,w=1e9;if(s.sea&&d.y<-1e-4f){w=-o.y/d.y;}
 hit=march(s,o,d,min(far,w),s.steps,t,m);if(hit)return shade(s,o+d*t,d,t,m);
 if(w<6000){hit=true;V p=o+d*w;F k=s.waves*.10f/(1+w*.02f),e=.05f+w*.006f;V n=norm(v((wave(p,1)-wave(p+v(e,0,0),1))/e*k*.8f,1,(wave(p,1)-wave(p+v(0,0,e),1))/e*k*.8f));V r=d-n*(2*dot(d,n));if(r.y<.01f)r.y=.01f;r=norm(r);F tt=.05f;int mm;V q=p+v(0,.02f,0);V c;if(w<far&&march(s,q,r,far*.5f,90,tt,mm))c=shade(s,q+r*tt,r,w+tt,mm);else c=s.mirror?s.mirror(r):s.sky(r);
  F fres=.06f+.94f*powf(1-cl(-dot(d,n)),4);c=mixv(s.deep,c,cl(fres*1.05f,.10f,.92f));F ridge=wave(p,1);c=c*(.80f+.30f*cl(ridge-.35f));if(s.foam>0&&w<far){F near=s.map(p).d;F f=ss(.16f,.0f,near+(noise(p*1.7f)-.5f)*.20f)+.8f*ss(.62f,.75f,noise(v(p.x*.8f,near*7,p.z*.8f)))*ss(.42f,.2f,near);f=cl(f);c=mixv(c,v(s.foam)*(s.ambUp*1.6f+s.sunC*.35f),f*.9f);}F g=1-expf(-w*s.fogK*1.0f);return mixv(c,s.fog,g*.75f);}
 return s.sky(d);}
struct Cam{V at,to;F foc;F roll=0;F cx=0,cy=0;};
static const int X0=getenv("X0")?atoi(getenv("X0")):0,X1=getenv("X1")?atoi(getenv("X1")):99999;
static void render(const Scene&s,Cam c,int W,int H,const string&file,bool alpha,int ssn=2){vector<F> out(W*H*4,0.f);V f=norm(c.to-c.at),r=norm(cross(f,v(0,1,0))),u=cross(r,f);atomic<int> next{0};auto work=[&]{for(int y;(y=next++)<H;)for(int x=X0;x<min(W,X1);x++){V sum=v(0);F a=0;for(int j=0;j<ssn;j++)for(int i=0;i<ssn;i++){F X=(x+(i+.5f)/ssn-W/2.f-c.cx)/c.foc,Y=-(y+(j+.5f)/ssn-H/2.f-c.cy)/c.foc;V d=norm(f+r*X+u*Y);bool hit;V col=trace(s,c.at,d,hit);if(alpha&&!hit)continue;sum=sum+v(min(col.x,4.f),min(col.y,4.f),min(col.z,4.f));a+=1;}F k=a?1/a:0;F*p=&out[(y*W+x)*4];p[0]=sum.x*k;p[1]=sum.y*k;p[2]=sum.z*k;p[3]=a/(ssn*ssn);}};
 vector<thread> ts;for(int i=0;i<4;i++)ts.emplace_back(work);for(auto&t:ts)t.join();FILE*o=fopen((file+".f32").c_str(),"wb");int wh[2]={W,H};fwrite(wh,4,2,o);fwrite(out.data(),4,out.size(),o);fclose(o);}
