#pragma once
// A knit sea monster for a hat: a dome of stockinette, a ribbed brim for its lip, teeth, horns that have gone soft, two eyes that don't agree, two arms, and flaps with cords.
namespace knit{
static F PIk=3.14159265f;
static F stitch(F c,F r){F best=0;int i=floorf(c),j=floorf(r);for(int dj=-1;dj<2;dj++)for(int sd=-1;sd<2;sd+=2){F x=c-(i+.5f+sd*.235f),y=r-(j+dj+.5f),ca=.913f,sa=sd*.408f;F u=x*ca+y*sa*.8f,w=-x*sa/.8f+y*ca;F d=(u/.265f)*(u/.265f)+(w/.78f)*(w/.78f);if(d<1){F h=sqrtf(1-d)*(.92f-.10f*w);best=max(best,h);}}return best;}
static F ribs(F c,F r){F g=.5f+.5f*cosf((c-.5f)*PIk*2);return stitch(c,r)*(.35f+.65f*ss(.05f,.75f,g))+.55f*ss(0,1,g);}
static F croch(F c,F r){F j=floorf(r),x=fr(c+(fmodf(fabsf(j),2)>.5f?.5f:0))-.5f,y=r-j-.5f;return sqrtf(max(0.f,1-powf((x+y*.25f)/.5f,2)-powf(y/.56f,2)));}
struct P{F x,y,z,r,s;V t;};
static vector<P> line(vector<array<F,5>> q,int n){vector<P> o;int m=q.size();for(int k=0;k<=n;k++){F t=(F)k/n*(m-1);int i=min((int)t,m-2);F f=t-i;P p;F*out[4]={&p.x,&p.y,&p.z,&p.r};for(int c=0;c<4;c++){F b=q[i][c],d=q[i+1][c],a=i?q[i-1][c]:2*b-d,e=i<m-2?q[i+2][c]:2*d-b;*out[c]=.5f*(2*b+(d-a)*f+(2*a-5*b+4*d-e)*f*f+(3*b-a-3*d+e)*f*f*f);}p.s=0;o.push_back(p);}
 for(size_t i=1;i<o.size();i++)o[i].s=o[i-1].s+len(v(o[i].x-o[i-1].x,o[i].y-o[i-1].y,o[i].z-o[i-1].z));for(size_t i=0;i<o.size();i++){auto&a=o[i?i-1:0],&b=o[min(i+1,o.size()-1)];o[i].t=norm(v(b.x-a.x,b.y-a.y,b.z-a.z));}return o;}
struct Tube{vector<P> p;V mid;F far;};
static Tube tube(vector<array<F,5>> q,int n){Tube t;t.p=line(q,n);t.mid=v(0);for(auto&a:t.p)t.mid=t.mid+v(a.x,a.y,a.z);t.mid=t.mid*(1.f/t.p.size());t.far=0;for(auto&a:t.p)t.far=max(t.far,len(v(a.x,a.y,a.z)-t.mid)+a.r);t.far+=.06f;return t;}
/** How far it is, and where that is on it: along, and around in turns. */
static F at(const Tube&t,V p,F&s,F&a,F&r){F b=len(p-t.mid)-t.far;if(b>.25f){s=a=r=0;return b;}F best=1e9;s=0;a=0;r=1;for(size_t i=1;i<t.p.size();i++){auto&A=t.p[i-1],&B=t.p[i];V o=v(A.x,A.y,A.z),d=v(B.x-A.x,B.y-A.y,B.z-A.z),q=p-o;F h=cl(dot(q,d)/dot(d,d)),rr=mixf(A.r,B.r,h);V e=q-d*h;F k=len(e)-rr;if(k<best){best=k;s=mixf(A.s,B.s,h);V n=norm(cross(B.t,v(0,0,1)));a=atan2f(dot(e,v(0,0,1)),dot(e,n))/(2*PIk);r=rr;}}return best;}
static Tube ARM[2]={tube({{.95f,.93f,.10f,.20f},{1.28f,.85f,.18f,.19f},{1.56f,.95f,.24f,.165f},{1.73f,1.20f,.26f,.138f},{1.70f,1.49f,.26f,.105f},{1.53f,1.61f,.26f,.078f},{1.41f,1.50f,.27f,.054f},{1.46f,1.38f,.28f,.036f}},30),
 tube({{-.95f,.93f,.10f,.20f},{-1.27f,.88f,.18f,.19f},{-1.53f,1.02f,.24f,.165f},{-1.67f,1.30f,.26f,.138f},{-1.59f,1.57f,.26f,.105f},{-1.40f,1.60f,.26f,.078f},{-1.34f,1.46f,.27f,.054f},{-1.42f,1.37f,.28f,.036f}},30)};
static Tube HORN[2]={tube({{-.50f,1.42f,.12f,.19f},{-.70f,1.70f,.14f,.155f},{-.79f,1.93f,.15f,.12f},{-.72f,2.13f,.15f,.075f},{-.62f,2.22f,.15f,.032f}},16),tube({{.52f,1.40f,.12f,.19f},{.74f,1.68f,.14f,.155f},{.97f,1.79f,.16f,.122f},{1.16f,1.71f,.17f,.08f},{1.23f,1.53f,.18f,.036f}},16)};
static Tube CORD[2]={tube({{1.12f,-.78f,.34f,.050f},{1.02f,-1.02f,.52f,.050f},{.78f,-1.32f,.72f,.048f},{.42f,-1.55f,.86f,.048f},{.06f,-1.64f,.93f,.05f},{-.14f,-1.80f,1.02f,.046f},{-.20f,-1.98f,1.07f,.04f}},20),tube({{-1.12f,-.78f,.34f,.050f},{-1.02f,-1.02f,.52f,.050f},{-.78f,-1.32f,.72f,.048f},{-.42f,-1.55f,.86f,.048f},{-.06f,-1.64f,.94f,.05f},{.16f,-1.77f,1.03f,.046f},{.24f,-1.90f,1.08f,.04f}},20)};
struct Cup{V at,to;F r;};static vector<Cup> cups(const Tube&t,F side){vector<Cup> o;F next=.10f;for(auto&p:t.p)if(p.s>=next&&p.r>.06f){V n=norm(cross(p.t,v(0,0,1)))*side;V d=norm(n*.55f+v(0,0,1));o.push_back({v(p.x,p.y,p.z)+d*(p.r*.98f),d,p.r*.40f});next=p.s+p.r*.88f+.02f;}return o;}
static vector<Cup> CUPS[2]={cups(ARM[0],1),cups(ARM[1],-1)};
struct Eye{V at;F r;V look;F lid;};static Eye EYE[2]={{v(-.40f,1.36f,.70f),.37f,norm(v(.30f,-.10f,1)),.50f},{v(.44f,1.37f,.70f),.32f,norm(v(-.08f,.16f,1)),.72f}};
static thread_local F H; // how high the yarn is where it was last looked at
static R map(V p0){const V p=p0-v(0,.15f,0);R r{1e9f,0};F hh=1;auto put=[&](F d,int m,F h){if(d<r.d){r.d=d;r.m=m;hh=h;}};
 F far=len(p-v(0,.6f,.1f))-2.9f;if(far>.4f)return R{far,13};
 V h=rx(p-v(0,.70f,-.05f),.07f);F lump=.05f*(noise(h*1.9f+v(3))-.5f);
 F back=ss(.15f,.75f,.5f-.5f*cosf(atan2f(h.x,h.z)))*.42f;
 {V hh2=h;hh2.y=max(h.y,0.f);F q=cl(h.y/1.0f,-.2f,.9999f),lat=asinf(q),lon=atan2f(h.x,h.z)/(2*PIk),R0=hyp(h.x,h.z);F row=(h.y<0?PIk/2-h.y:PIk/2-lat)/.112f,N=R0<.42f?22:44;F d=ell(hh2,v(1.12f,1.0f,1.13f))+lump;F s=0;if(d<.12f){s=stitch(lon*N,row);d-=.036f*s-.02f;}d=max(d,-.05f-back-h.y);put(d*.62f,(int)floorf(row)%6==5?14:13,s);}
 // the brim
 {F a=atan2f(h.x,h.z),R0=hyp(h.x,h.z*.985f)*.995f;F y=h.y-.12f-.05f*cosf(a)*.5f+back;V o=v(R0-1.12f,y,0);F d=hyp(max(fabsf(o.x)-.03f,0.f),max(fabsf(o.y)-.115f,0.f))-.075f+lump*.6f;F s=0;if(d<.12f){s=ribs(a/(2*PIk)*58,y/.095f);d-=.036f*s-.022f;}put(d*.62f,14,s);
  // its teeth
  static const F T[5][3]={{-.52f,.085f,.22f},{-.29f,.065f,.14f},{-.03f,.095f,.24f},{.25f,.075f,.16f},{.50f,.085f,.21f}};
  if(p.z>0)for(auto&t:T){F c=cosf(t[0]),e=sinf(t[0]);V o=v(h.x*c-h.z*e,y+.13f+t[2]*.5f,h.x*e+h.z*c-1.14f);F w=t[1]*(1-.18f*cl(.5f-o.y/t[2]));F d=box(o,v(w-.02f,t[2]*.5f,.028f))-.026f;F s=0;if(d<.08f){s=.75f+.25f*stitch(o.x/.062f+40,o.y/.052f+40);d-=.010f*s;}put(d*.7f,19,s);}}
 for(int i=0;i<2;i++){F s,a,rr;F d=at(ARM[i],p,s,a,rr);F k=1;if(d<.09f){k=stitch(a*(rr>.12f?10:rr>.07f?7:5),s/.088f);d-=.024f*k*min(1.f,rr/.12f)-.008f;}put(d*.66f,13,k);
  if(d<.2f)for(auto&c:CUPS[i]){V o=p-c.at;F y=dot(o,c.to);V f=o-c.to*y;F q=hyp(len(f)-c.r*.74f,y)-c.r*.33f;put(q*.8f,18,.8f+.2f*sinf(atan2f(f.y,f.x)*12));F z=max(len(f)-c.r*.7f,fabsf(y)-c.r*.1f);put(z*.8f,14,.35f);}
  d=at(HORN[i],p,s,a,rr);if(d<.09f){k=ribs(a*9,s/.09f);d-=.026f*k*min(1.f,rr/.1f)-.01f;}else k=1;put(d*.66f,15,k);
  d=at(CORD[i],p0,s,a,rr);if(d<.05f){F w=.5f+.5f*sinf((a*2+s/.085f)*2*PIk);d-=.016f*w;k=.35f+.65f*w;}else k=1;put(d*.6f,14,k);}
 // where they're tied, and a pompom on the end of each
 {F d=ell(p0-v(0,-1.65f,.97f),v(.10f,.075f,.085f))-.01f*sinf(p.x*70+p0.y*50);put(d*.7f,14,.8f);for(int i=0;i<2;i++){V o=p0-(i?v(.26f,-2.04f,1.12f):v(-.21f,-2.12f,1.10f));F q=len(o)-.165f;F s=1;if(q<.12f){V n=o*(1/max(len(o),.001f));s=fabsf(noise(n*15+v(i*7+2))-.5f)*2;s=.5f*s+.5f*fabsf(noise(n*31+v(5))-.5f)*2;q-=.075f*s-.03f;}put(q*.55f,i?18:19,.35f+.65f*cl(s*1.6f));}}
 for(auto&e:EYE){V o=p-e.at;F L=len(o),d=L-e.r;if(d>.3f){put(d,16,1);continue;}V n=o*(1/max(L,.001f));V X=norm(cross(v(0,1,0),e.look)),Y=cross(e.look,X);F th=acosf(cl(dot(n,e.look),-1,1)),ph=atan2f(dot(n,Y),dot(n,X))/(2*PIk);F row=th*e.r/.052f,ring=floorf(row);F s=croch(ph*max(6.f,(ring+1)*6),row);put((d-.013f*s+.006f)*.7f,16,s);
  // its pupil is a round piece of felt, sewn on
  {F t=max(d-.030f,(th-.40f)*e.r);bool sew=th>.34f&&th<.46f&&fabsf(fr(ph*16)-.5f)<.17f;put(t*.8f,17,1);if(sew||th<.55f)put((max(d-.036f,max((fabsf(th-.40f)-.05f)*e.r,(fabsf(fr(ph*16)-.5f)-.17f)/16*2*PIk*e.r*.39f)))*.6f,14,.9f);}
  {V g=norm(e.look+v(-.15f,.17f,0));F z=acosf(cl(dot(n,g),-1,1));put(max(d-.048f,(z-.125f)*e.r)*.8f,19,1);}
  // a lid, and one of them is nearly asleep
  {F side=e.at.x<0?1:-1,edge=e.lid+.10f*n.x*side+.10f*n.x*n.x,y=n.y+n.z*.0f-edge;F q=L-e.r-.045f;F s=stitch(atan2f(n.x,n.z)/(2*PIk)*26,n.y*e.r/.075f+30);F t=smax(q-.022f*s,-y*e.r,.02f);put(t*.62f,14,s);F ro=hyp(L-e.r-.050f,y*e.r)-.034f;put((ro-.008f*sinf(atan2f(n.x,n.z)*46))*.6f,13,.75f);}}
 // the flaps over his ears
 {V q=v(fabsf(p.x),p0.y,p.z);V o=ry(q-v(1.10f,-.16f,.24f),-.80f);F bend=.22f*o.x*o.x+.05f*o.y*o.y;F Y=o.y/.74f,X=o.x/(.35f-.07f*cl(-Y));F e=powf(powf(fabsf(X),2.5f)+powf(fabsf(Y),2.6f),.39f);F w=(e-1)*.30f;F d=hyp(max(w,0.f),max(fabsf(o.z+bend)-.045f,0.f))-.055f+min(max(w,-.05f),0.f)*.2f;d=max(d,p.y-.72f);F s=1;if(d<.1f){s=stitch(o.x/.105f+20.5f,o.y/.098f+20);d-=.028f*s-.012f;}put(d*.62f,13,s);
  F rim=hyp((e-.97f)*.30f,o.z+bend-.02f)-.052f;rim=max(rim,p.y-.70f);if(rim<.2f){F a=atan2f(o.y,o.x);put((rim-.012f*sinf(a*34))*.6f,14,.7f+.3f*sinf(a*34));}}
 H=hh;return r;}
static Mat mat(int m,V p,V&n){map(p);F h=H;static const unsigned C[7]={0xa463dd,0x7f42b8,0xf2e5c2,0xffc93e,0x1c1022,0xe6bdf6,0xfbf4e4};Mat k;V c=hx(C[m-13]);F g=noise(p*34),f=fbm(p*3);
 if(m==16)c=mixv(hx(0xffa82e),hx(0xffdc62),ss(0,.6f,h));
 F deep=m==17?1:.26f+.74f*ss(.0f,.72f,h);k.c=c*(deep*(.86f+.22f*g)*(.92f+.16f*f));k.spec=m==17?.10f:.05f;k.shiny=12;k.wrap=.16f;V b=v(noise(p*60)-.5f,noise(p*60+v(9))-.5f,noise(p*60+v(19))-.5f);n=norm(n+b*.22f);return k;}
}
