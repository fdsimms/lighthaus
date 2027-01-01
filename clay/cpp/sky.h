#pragma once
// The sky at sunset, at night and at dawn, with clouds, stars, and the moon.
#include "base.h"
// time: 0 sunset, 1 night, 2 dawn
struct Sky{int time;V sun;F clouds=1;F stars=1;bool hills=true;bool moon=false,bright=false;V moonAt{0,0,0};F az0=0;};
static V grad(const vector<pair<F,V>>&g,F e){if(e<=g[0].first)return g[0].second;for(size_t i=1;i<g.size();i++)if(e<g[i].first)return mixv(g[i-1].second,g[i].second,ss(0,1,(e-g[i-1].first)/(g[i].first-g[i-1].first)));return g.back().second;}
static V skyOf(const Sky&s,V d){F e=d.y,az=atan2f(d.x*cosf(s.az0)+d.z*sinf(s.az0),-d.z*cosf(s.az0)+d.x*sinf(s.az0))+s.az0;static const vector<pair<F,V>> G[3]={
 {{0,hx(0xffc860)},{.05f,hx(0xffa550)},{.12f,hx(0xf47e5c)},{.22f,hx(0xc85f86)},{.36f,hx(0x82509a)},{.60f,hx(0x4a4490)},{1,hx(0x2c2f70)}},
 {{0,hx(0x22316e)},{.05f,hx(0x1a2659)},{.14f,hx(0x111944)},{.32f,hx(0x0a1031)},{.60f,hx(0x060a22)},{1,hx(0x040616)}},
 {{0,hx(0xffe2a8)},{.05f,hx(0xffc79a)},{.12f,hx(0xf3a3a0)},{.24f,hx(0xb99bc4)},{.42f,hx(0x7f9bd8)},{1,hx(0x4f79c4)}}};
 V c=grad(G[s.time],max(e,0.f));F sd=dot(d,s.sun);
 if(s.time!=1){V w=s.time?hx(0xfff0c0):hx(0xffe08a);c=c+w*(.55f*powf(cl(sd),60)+.22f*powf(cl(sd),9));if(sd>.99915f)c=hx(0xfff4c8)*2.2f;}
 if(s.moon){F md=dot(d,s.moonAt);c=c+hx(0x8fb0ff)*((s.bright?.75f*powf(cl(md),70):.30f*powf(cl(md),40))+.10f*powf(cl(md),6));if(md>(s.bright?.9980f:.9988f)){V u=norm(cross(s.moonAt,v(0,1,0))),w=cross(u,s.moonAt);F X=dot(d,u)*22,Y=dot(d,w)*22;F cr=noise(v(X*2.4f+4,Y*2.4f,2));c=mixv(hx(0xfdf2cf),hx(0xd9c99a),ss(.55f,.68f,cr))*1.25f;}}
 if(s.time==1&&s.stars>0){F u=az*150,w=e*190;int X=floorf(u),Y=floorf(w);F h=h3(X,Y,5);if(h>.982f){F big=h>.9965f?1.2f:.38f*(h3(X,Y,9)+.3f);F q=hyp(u-X-.5f,w-Y-.5f);c=c+v(.8f,.9f,1)*(big*s.stars*ss(.5f,.1f,q)*ss(.02f,.2f,e));}}
 if(s.clouds>0){F q=max(e,.0f)+.02f;V p=v(az*5.5f,q*26,3.1f);F n=fbm(p)+.18f*fbm(p*3.1f);F m=ss(.60f,.80f,n+.10f*s.clouds-.10f)*ss(0,.05f,e)*ss(.75f,.4f,e);
  F lit=cl(.5f+(fbm(p+v(-.18f,.35f,0))-n)*-3.2f+.35f*powf(cl(sd),3));V a=s.time==0?hx(0xffc08a):s.time==1?hx(0x232f68):hx(0xfff1dc),b=s.time==0?hx(0x9a4f86):s.time==1?hx(0x0c1236):hx(0xb58fc0);c=mixv(c,mixv(b,a,lit),m*.85f*s.clouds);}
 if(s.hills){F h=.012f+.030f*noise(v(az*3.1f+2,1,0))+.010f*noise(v(az*11,4,0));if(e<h*.75f){V a=s.time==0?hx(0xb3608a):s.time==1?hx(0x0e1642):hx(0xc3a4cc);c=mixv(a,c,ss(h*.55f,h*.75f,e)*.5f);}}
 return c;}
