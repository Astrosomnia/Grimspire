/* Grimspire: the big statues, sculpted as signed distance fields and seen flat on. World px, x right, y up from the water, z toward you.
   gcc -O3 -march=native -ffast-math -fopenmp sculpt.c -lm -o /tmp/col/sculpt
   /tmp/col/sculpt <which> <x0> <y0> <x1> <y1> <texels per px> out.raw
   Each texel out: depth, nx, ny, nz, occlusion, material, u, v (float32). bake.py turns that into flat tones. */
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
typedef struct{float x,y,z;}V;
#define VV(a,b,c) ((V){a,b,c})
static inline V sub(V a,V b){return VV(a.x-b.x,a.y-b.y,a.z-b.z);} static inline V add(V a,V b){return VV(a.x+b.x,a.y+b.y,a.z+b.z);}
static inline V mul(V a,float k){return VV(a.x*k,a.y*k,a.z*k);} static inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} static inline float len(V a){return sqrtf(dot(a,a));}
static inline float cl(float x,float a,float b){return x<a?a:x>b?b:x;} static inline float mix(float a,float b,float t){return a+(b-a)*t;}
static inline float ss(float a,float b,float x){float t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t);}
static inline float smin(float a,float b,float k){float h=cl(.5f+.5f*(b-a)/k,0,1);return mix(b,a,h)-k*h*(1-h);} static inline float smax(float a,float b,float k){return -smin(-a,-b,k);}
static float h3(int x,int y,int z){unsigned n=x*374761393u+y*668265263u+z*2147483647u*3u+z*1274126177u;n=(n^(n>>13))*1274126177u;n^=n>>16;return (n&0xffffff)/16777215.f;}
static float vn(V p){int i=floorf(p.x),j=floorf(p.y),k=floorf(p.z);float x=p.x-i,y=p.y-j,z=p.z-k;x=x*x*(3-2*x);y=y*y*(3-2*y);z=z*z*(3-2*z);
  return mix(mix(mix(h3(i,j,k),h3(i+1,j,k),x),mix(h3(i,j+1,k),h3(i+1,j+1,k),x),y),mix(mix(h3(i,j,k+1),h3(i+1,j,k+1),x),mix(h3(i,j+1,k+1),h3(i+1,j+1,k+1),x),y),z)*2-1;}
static float fbm(V p){return vn(p)*.55f+vn(mul(p,2.1f))*.28f+vn(mul(p,4.3f))*.15f;}
static float ell(V p,V c,V r){V q=sub(p,c);V a=VV(q.x/r.x,q.y/r.y,q.z/r.z);float k0=len(a);V b=VV(a.x/r.x,a.y/r.y,a.z/r.z);float k1=len(b);return k1<1e-6f?-fminf(r.x,fminf(r.y,r.z)):k0*(k0-1)/k1;}
static float cap(V p,V a,V b,float r0,float r1){V pa=sub(p,a),ba=sub(b,a);float h=cl(dot(pa,ba)/dot(ba,ba),0,1);return len(sub(pa,mul(ba,h)))-mix(r0,r1,h);}
static float box(V p,V c,V h,float r){V q=sub(p,c);float x=fabsf(q.x)-h.x+r,y=fabsf(q.y)-h.y+r,z=fabsf(q.z)-h.z+r;return sqrtf(fmaxf(x,0)*fmaxf(x,0)+fmaxf(y,0)*fmaxf(y,0)+fmaxf(z,0)*fmaxf(z,0))+fminf(fmaxf(x,fmaxf(y,z)),0)-r;}
static inline V rx(V p,float a){float c=cosf(a),s=sinf(a);return VV(p.x,c*p.y-s*p.z,s*p.y+c*p.z);} static inline V ry(V p,float a){float c=cosf(a),s=sinf(a);return VV(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);} static inline V rz(V p,float a){float c=cosf(a),s=sinf(a);return VV(c*p.x-s*p.y,s*p.x+c*p.y,p.z);}
static float ring(V p,V c,float R,float r,float flat){V q=sub(p,c);float d=sqrtf(q.x*q.x+q.y*q.y)-R;return (sqrtf(d*d+q.z*q.z*flat)-r);}
/* a column of cloth: half width a, half depth b at this height; folds that open toward the hem */
static float fold(float t,float sharp){float s=sinf(t);return sharp>0?1-powf(fabsf(s),sharp)*2:s;}
static float drape(V p,float a,float b,float n,float amp,float seed){float th=atan2f(p.x/a,p.z/b);float w=.35f*sinf(p.y*.013f+seed)+.22f*vn(VV(th*2.2f+seed,p.y*.012f,seed));
  float f=fold(th*n*.5f+w*2.f+seed,.62f)*.75f+.35f*sinf(th*n*.83f+w*3+seed*2);float k=sqrtf((p.x/a)*(p.x/a)+(p.z/b)*(p.z/b));return (k-1)*fminf(a,b)+f*amp;}
#define MAT(D,M) do{float _d=(D);if(_d<d){d=_d;m=M;}}while(0)
enum{STONE=1,CLOTH=2,FACE=3,GOLD=4,IRON=5,BAND=6,SKIN=7};

/* ---- the head, in its own space: origin at the middle of the face ---- */
static float face(V p){float d=ell(p,VV(0,0,0),VV(41,57,44));d=smin(d,cap(p,VV(-26,13,34),VV(0,17,39),6,6.5f),7);d=smin(d,cap(p,VV(26,13,34),VV(0,17,39),6,6.5f),7);d=smin(d,cap(p,VV(0,15,42),VV(0,-14,57),4.5f,8.5f),5);
  for(int s=-1;s<=1;s+=2){d=smin(d,ell(p,VV(s*23,-12,31),VV(14,13,13)),9);d=smin(d,ell(p,VV(s*17,1,36),VV(12.5f,7.5f,9)),2.5f);d=smax(d,-cap(p,VV(s*8,-4.5f,48),VV(s*28,-4.f,41),1.6f,1.4f),1.5f);d=smin(d,cap(p,VV(s*5,-14,50),VV(s*7,-15,50),4,4),3);}
  d=smin(d,ell(p,VV(0,-28.5f,41),VV(12,3.6f,7)),3);d=smin(d,ell(p,VV(0,-35,40),VV(9,3.8f,7)),3);d=smax(d,-cap(p,VV(0,-31.4f,49),VV(-13,-34,43),1.1f,1),1);d=smax(d,-cap(p,VV(0,-31.4f,49),VV(13,-34,43),1.1f,1),1);d=smin(d,ell(p,VV(0,-49,33),VV(15,12,14)),8);return d;}

/* ==== 1. THE LANTERN SAINT: waist deep, one arm out with a light in it, the other resting on a sword ==== */
static float saint(V p,int*mo){float d=1e9;int m=STONE;
  if(p.y<460){float y=p.y; // robe
    float a=mix(176,99,powf(ss(-60,270,y),.8f)),b=a*.66f;if(y>262){a=mix(99,112,ss(262,350,y));b=a*.64f;}
    float amp=mix(14,2.6f,ss(-20,275,y));if(y>262)amp=mix(2.6f,4.2f,ss(262,330,y));
    float r=drape(p,a,b,19,amp,1.7f);r=smax(r,y-405,30);MAT(r*.5f,CLOTH);
    // the cloak behind, wider, to the water
    V q=VV(p.x,y,p.z+62);float ca=mix(232,122,ss(-60,350,y)),cb=70;float c=drape(q,ca,cb,17,mix(13,5,ss(0,330,y)),4.1f);c=smax(c,y-425,24);MAT(c*.3f,CLOTH);
    // rope belt and its tails
    {float th=sqrtf((p.x/103)*(p.x/103)+(p.z/68)*(p.z/68));float by=y-262+6*sinf(p.x*.02f);float t=sqrtf((th-1)*68*(th-1)*68+by*by)-8.5f-1.4f*sinf(atan2f(p.x,p.z)*46+by*.6f);MAT(t*.7f,BAND);
      MAT(cap(p,VV(18,258,74),VV(28,112,100),6.5f,5.5f)-1.2f*sinf(y*.5f+p.x*.3f),BAND);MAT(cap(p,VV(26,258,72),VV(50,152,92),6,5)-1.2f*sinf(y*.5f+p.x*.3f),BAND);MAT(ell(p,VV(22,256,78),VV(14,11,10)),BAND);MAT(cap(p,VV(28,114,100),VV(30,84,103),9,12),BAND);MAT(cap(p,VV(50,154,92),VV(54,126,95),8,11),BAND);}
  }
  // chest and shoulders
  float sh=cap(p,VV(-98,410,-4),VV(98,410,-4),44,44);sh=smin(sh,ell(p,VV(0,378,8),VV(108,84,68)),26);{float f=fold(atan2f(p.x,(p.y-560))*13+.5f*vn(mul(p,.02f)),.7f);sh+=f*3.2f*ss(470,380,p.y);}MAT(sh*.75f,CLOTH);
  // stole: two bands down the front
  if(p.y>60&&p.y<470)for(int s=-1;s<=1;s+=2){float y=p.y,cx=s*mix(36,25,ss(440,260,y)),hw=14;float zf=y<262?mix(104,68,ss(40,262,y)):mix(68,74,ss(262,390,y));zf-=(p.x*p.x)*.0016f;float q=box(p,VV(cx,255,zf-2),VV(hw,170,9),4);MAT(q*.8f,BAND+10);}
  // cowl
  {V c=VV(0,452,14);for(int k=0;k<4;k++){V q=sub(p,VV(0,c.y+14-k*19,c.z+k*3));q=rx(q,-.36f);float R=52+k*17.5f,e=sqrtf(q.x*q.x+q.z*q.z*1.35f)-R;float w=3*sinf(atan2f(q.x,q.z)*5+k*2);float t=sqrtf(e*e+(q.y+w)*(q.y+w)*.8f)-(14+k*.6f);if(k==0){MAT(t*.8f,CLOTH);}else{float dd=smin(d,t*.8f,5);if(dd<d){d=dd;m=CLOTH;}}}}
  // head: bowed, a deep hood
  {V q=mul(sub(p,VV(-3,526,20)),1.2f);q=rx(q,.3f);q=rz(q,-.06f);float f=face(q);float hood=ell(q,VV(0,6,-14),VV(73,90,74));hood=smin(hood,cap(q,VV(0,66,2),VV(0,96,-30),30,9),22);hood=smin(hood,cap(q,VV(-30,58,40),VV(30,58,40),12,12),16);float w=atan2f(q.x,q.y);hood+=2.6f*fold(len(VV(q.x,q.y*.86f,0))*.17f+w*1.2f,.7f)*ss(20,70,fabsf(q.x)+q.z*-.2f);
    float open=ell(q,VV(0,-14,74),VV(47,70,84));hood=smax(hood,-open,5);hood=smin(hood,smax(fabsf(open)-6,ell(q,VV(0,2,0),VV(66,84,74)),4),5);if(hood*.6f<d){d=hood*.6f;m=CLOTH;}MAT(f*.64f,FACE);}
  // halo: a broken gilt ring with rays
  {V c=VV(0,520,-70);V q=sub(p,c);float r=sqrtf(q.x*q.x+q.y*q.y),t=atan2f(q.y,q.x);float br=0;if(t>.42f&&t<1.12f)br=1;float g=fmaxf(fabsf(r-132)-15,fabsf(q.z)-9);float g2=fmaxf(fabsf(r-108)-3.5f,fabsf(q.z)-6);float n=16,a=6.28318f/n,ta=(t/a-floorf(t/a)-.5f)*a;float hw=mix(9,2.5f,cl((r-146)/34,0,1));float ray=fmaxf(fmaxf(fabsf(ta)*r-hw,fabsf(r-160)-(((int)floorf(t/a+100))%2?27:17)),fabsf(q.z)-6);float spoke=fmaxf(fmaxf(fabsf(ta)*r-3.5f,fabsf(r-112)-8),fabsf(q.z)-5);
    float hh=fminf(fminf(g,g2),fminf(ray,spoke));if(br||(t>1.12f&&t<1.2f&&vn(VV(r*.2f,0,3))>0)){hh=fmaxf(hh,6);if(hh>12)hh=12;}MAT(hh*.7f,GOLD);}
  // left arm (screen left): straight out, a great sleeve hanging from it
  {V a=VV(-112,408,0),b=VV(-262,398,22),c=VV(-388,414,30);float s=cap(p,a,b,52,44);s=smin(s,cap(p,b,c,44,33),16);float f=fold((p.x*.9f+p.y*.35f)*.085f+vn(mul(p,.02f)),.7f);s+=f*2.6f;
    float x=p.x;if(x<-120&&x>-420){float u=(-x-140)/250;float bot=mix(330,196,ss(0,.62f,u));bot+=ss(.8f,1.02f,u)*95;bot+=7*sinf(x*.07f)+5*sinf(x*.17f+1);float th=mix(30,17,ss(400,210,p.y));float zc=20+6*sinf(x*.055f);
      float fo=fold(x*.062f+(p.y-400)*.004f*sinf(x*.02f)+.8f*vn(VV(x*.02f,p.y*.006f,2)),.6f);float sl=fmaxf(fmaxf(bot-p.y,p.y-420),fabsf(p.z-zc+fo*7*ss(400,250,p.y))-th+4);sl=fmaxf(sl,fmaxf(-(x+392),x+150));s=smin(s,sl,14);}
    MAT(s*.6f,CLOTH);MAT(cap(p,VV(-376,414,30),VV(-402,418,30),24,20),SKIN);
    // palm up
    V q=sub(p,VV(-424,424,30));q=rz(q,-.1f);float h=box(q,VV(0,0,0),VV(28,11,29),9);for(int i=0;i<4;i++){float z=24-i*16,dy=-3+i*4.5f;V k0=VV(-24,2+dy*.3f,z),k1=VV(-47-(i==1)*4,5+dy,z),k2=VV(-62-(i==1)*5,17+dy,z*.9f),k3=VV(-60-(i==1)*4,30+dy,z*.8f);float g=cap(q,k0,k1,8.4f,7.6f);g=smin(g,cap(q,k1,k2,7.6f,7),2);g=smin(g,cap(q,k2,k3,7,5.4f),2);h=smin(h,g,3);}
    float tb=cap(q,VV(10,6,27),VV(-10,22,38),9,8);tb=smin(tb,cap(q,VV(-10,22,38),VV(-20,38,36),8,6),2);h=smin(h,tb,4);MAT(h*.85f,SKIN);}
  // right arm: down to the pommel
  {V a=VV(112,406,0),b=VV(236,330,34),c=VV(284,352,84);float s=cap(p,a,b,53,46);float f=fold((p.x*.7f-p.y*.7f)*.09f+vn(mul(p,.02f)),.7f);s+=f*2.6f;s=smin(s,cap(p,b,c,45,30),14);
    // sleeve mouth and its fall
    float x=p.x,u=(x-150)/130;if(x>130&&x<300){float bot=mix(300,176,ss(.1f,.62f,u))+ss(.75f,1.05f,u)*110+6*sinf(x*.08f+1);float fo=fold(x*.07f+.8f*vn(VV(x*.02f,p.y*.006f,5)),.6f);float zc=26;float sl=fmaxf(fmaxf(bot-p.y,p.y-360),fabsf(p.z-zc+fo*7*ss(350,220,p.y))-22);sl=fmaxf(sl,fmaxf(150-x,x-286));s=smin(s,sl,14);}MAT(s*.6f,CLOTH);
    // sword: pommel, grip, guard, blade
    float sx=300;MAT(ell(p,VV(sx,378,92),VV(17,17,17)),GOLD);MAT(cap(p,VV(sx,372,92),VV(sx,300,92),9.5f,9.5f)-.9f*sinf(p.y*.7f+p.x*.35f),IRON);
    float gy=292+.0012f*(p.x-sx)*(p.x-sx);MAT(box(VV(p.x,p.y-gy+292,p.z),VV(sx,292,92),VV(84,11,12),5),GOLD);for(int s2=-1;s2<=1;s2+=2)MAT(ell(p,VV(sx+s2*86,300,92),VV(13,15,12)),GOLD);MAT(ell(p,VV(sx,292,98),VV(16,15,14)),GOLD);
    {float hw=mix(23,28,ss(0,285,p.y)),zz=fabsf(p.z-92)+fabsf(p.x-sx)*.22f;float bl=fmaxf(fmaxf(fabsf(p.x-sx)-hw,zz-9),p.y-286);float gr=fmaxf(fabsf(p.x-sx)-4.5f,p.y-262);bl=smax(bl,-fmaxf(gr,88-p.z+8),2);MAT(bl*.85f,IRON);}
    // the hand over it
    {V q=sub(p,VV(sx-2,350,96));float h=box(q,VV(-4,2,-6),VV(25,17,17),9);for(int i=0;i<4;i++){float yy=14-i*10.5f;float g=cap(q,VV(-18,yy+4,8),VV(2,yy+2,20),7,6.8f);g=smin(g,cap(q,VV(2,yy+2,20),VV(17,yy,10),6.8f,6),2);h=smin(h,g,1.5f);}h=smin(h,cap(q,VV(-18,16,6),VV(4,25,16),7.5f,6),3);h=smin(h,cap(q,VV(-20,0,-10),VV(-34,-4,-20),19,24),8);MAT(h*.85f,SKIN);}}
  *mo=m;return d;}
#include "more.h"
static float map(int w,V p,int*m){return w==1?saint(p,m):other(w,p,m);}
int main(int c,char**v){int w=atoi(v[1]);float x0=atof(v[2]),y0=atof(v[3]),x1=atof(v[4]),y1=atof(v[5]),k=atof(v[6]);int W=(x1-x0)*k,H=(y1-y0)*k;float*o=malloc((size_t)W*H*8*4);
  #pragma omp parallel for schedule(dynamic,8)
  for(int j=0;j<H;j++)for(int i=0;i<W;i++){float*q=o+((size_t)j*W+i)*8;V p=VV(x0+(i+.5f)/k,y1-(j+.5f)/k,330);int m=0;float t=0,d=1e9;int hit=0;
    for(int s=0;s<260;s++){int mm;d=map(w,p,&mm);if(d<.18f){hit=1;m=mm;break;}p.z-=fminf(d*.8f,40);if(p.z<-240)break;}
    if(!hit){memset(q,0,32);q[0]=-999;continue;}
    float e=.7f;int z;V n=VV(map(w,VV(p.x+e,p.y,p.z),&z)-map(w,VV(p.x-e,p.y,p.z),&z),map(w,VV(p.x,p.y+e,p.z),&z)-map(w,VV(p.x,p.y-e,p.z),&z),map(w,VV(p.x,p.y,p.z+e),&z)-map(w,VV(p.x,p.y,p.z-e),&z));n=mul(n,1/fmaxf(1e-6f,len(n)));
    float oc=0,wt=0;for(int s=1;s<=6;s++){float h=s*s*1.5f+2;float dd=map(w,add(p,mul(n,h)),&z)/.68f;oc+=cl(dd/h,0,1)/s;wt+=1.f/s;}
    q[0]=p.z;q[1]=n.x;q[2]=n.y;q[3]=n.z;q[4]=oc/wt;q[5]=m;q[6]=p.x;q[7]=p.y;}
  FILE*f=fopen(v[7],"wb");int hd[2]={W,H};fwrite(hd,4,2,f);fwrite(o,32,(size_t)W*H,f);fclose(f);return 0;}
