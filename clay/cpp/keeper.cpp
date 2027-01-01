// The keeper up close, by day, at night or at dawn.
#include "man.h"
int main(int n,char**a){// out W H time lid smile brow lx ly yaw tilt foc camy
 string out=a[1];int W=atoi(a[2]),H=atoi(a[3]),time=atoi(a[4]);man::E.lid=atof(a[5]);man::E.smile=atof(a[6]);man::E.brow=atof(a[7]);man::E.lx=atof(a[8]);man::E.ly=atof(a[9]);man::E.yaw=atof(a[10]);man::E.tilt=atof(a[11]);F foc=atof(a[12]),cy=atof(a[13]);int ssn=n>14?atoi(a[14]):2;man::E.mint=n>15?atof(a[15]):0;man::E.wet=n>16?atof(a[16]):0;man::E.see=n>17?atof(a[17]):0;man::E.twitch=n>18?atof(a[18]):0;man::E.small=n>19?atof(a[19]):0;bool moon=n>20&&atoi(a[20]);if(n>21)man::E.pitch=atof(a[21]);
 Scene s;Sky k;k.time=time;k.sun=norm(time==1?v(.6f,.3f,-1):v(.72f,.10f,-1));if(time==1){k.moon=moon;k.moonAt=norm(v(moon?.170f:.42f,moon?.150f:.20f,-1));}s.sky=[k](V d){V c=skyOf(k,norm(d));return k.moon&&dot(norm(d),k.moonAt)<.9988f?c*.5f:c;};
 s.sun=norm(v(-.72f,.40f,.60f));{Sky k2=k;k2.stars=0;s.mirror=[k2](V d){return skyOf(k2,d)*(k2.moon?.6f:1.f);};}s.far=30;s.soft=9;s.steps=220;s.step=.85f;s.eps=.0022f;s.rim=norm(v(.86f,.16f,-.30f));
 if(time==1){s.sunC=v(1.75f,1.25f,.80f);s.ambUp=v(.07f,.10f,.25f);s.ambDown=v(.035f,.03f,.09f);s.rimC=v(.55f,.80f,1.7f);}else if(time==0){s.sunC=v(1.9f,1.30f,.85f);s.ambUp=v(.32f,.24f,.42f);s.ambDown=v(.22f,.10f,.14f);s.rimC=v(1.9f,1.0f,.5f);}else{s.sunC=v(1.95f,1.42f,.92f);s.ambUp=v(.13f,.16f,.31f);s.ambDown=v(.09f,.06f,.12f);s.rimC=v(.75f,.75f,1.25f);}
 s.sea=true;s.deep=time==1?hx(0x0a1440):time==0?hx(0x4a2f68):hx(0x3f6a9a);s.waves=1;
 // The water is far below him.
 Cam c;c.at=v(0,cy+.15f,11);c.to=v(0,cy,0);c.foc=foc;
 Scene t=s;t.map=[&](V p){return man::map(p-v(0,14.f,0));};t.mat=[&](int m,V p,V&nn){return man::mat(m,p-v(0,14.f,0),nn);};c.at.y+=14.f;c.to.y+=14.f;man::LONG=true;t.fogK=0;
 render(t,c,W,H,out,false,ssn);}
