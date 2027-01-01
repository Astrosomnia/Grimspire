static float calm(V p){float d=ell(p,VV(0,2,-2),VV(41,56,42));d=smin(d,ell(p,VV(0,24,20),VV(31,25,20)),14);d=smin(d,ell(p,VV(0,-30,16),VV(25,27,21)),15);d=smin(d,ell(p,VV(0,-44,25),VV(12,9,10)),11);
  d=smin(d,cap(p,VV(0,14,37),VV(0,-9,48),3.6f,5.6f),8);d=smin(d,ell(p,VV(0,-11,46),VV(8,4.5f,6)),4);
  for(int s=-1;s<=1;s+=2){d=smin(d,cap(p,VV(s*7,14.5f,37),VV(s*27,13,29),3.2f,2.6f),7);d=smax(d,-ell(p,VV(s*16.5f,5,44),VV(11,6,7)),7);d=smin(d,ell(p,VV(s*16.5f,2,31),VV(11,6.5f,8)),2);d=smax(d,-cap(p,VV(s*7.5f,-1.5f,41),VV(s*27,-1,34),1.1f,1),1);d=smin(d,ell(p,VV(s*23,-13,25),VV(12,11,10)),12);}
  d=smin(d,ell(p,VV(0,-23.5f,37),VV(10.5f,3.4f,5.5f)),3.5f);d=smin(d,ell(p,VV(0,-30.5f,36),VV(8.5f,3.8f,5.5f)),3.5f);d=smax(d,-cap(p,VV(-10.5f,-27.5f,40),VV(0,-26.6f,43.5f),.9f,1),1);d=smax(d,-cap(p,VV(10.5f,-27.5f,40),VV(0,-26.6f,43.5f),.9f,1),1);return d;}
/* ==== 2. THE SLEEPER: a tomb figure lying on its chest, hands in prayer, a hound at the feet, broken across the middle ==== */
static float weeper(V p,float s){// a little hooded mourner, 70 tall
  float r=15-4.5f*ss(8,60,p.y);float k=sqrtf(p.x*p.x+p.z*p.z*1.3f)-r;k+=1.3f*fold(atan2f(p.x,p.z)*6+s,.7f)*ss(56,20,p.y);float d=smax(k,p.y-52,8);d=smax(d,-p.y,1);d=smin(d,ell(p,VV(0,55,2),VV(10.5f,13,11)),4);d=smax(d,-ell(p,VV(0,53,13),VV(6,8.5f,7)),1);d=smin(d,cap(p,VV(-9,32,8),VV(1,36,15),5,4),2);d=smin(d,cap(p,VV(9,32,8),VV(-1,36,15),5,4),2);return d;}
static float sleeper(V p,int*mo){float d=1e9;int m=STONE;float side=p.x>0;
  if(side){V q=VV(p.x-34,p.y+17,p.z);p=rz(q,.075f);p.x+=34;}// the right half has settled
  // tomb chest: plinth, arcade, moulded lid
  if(p.y<130){float b=box(p,VV(0,48,0),VV(596,54,146),3);b=smin(b,box(p,VV(0,2,0),VV(612,18,162),4),3);
    float px=p.x+585,c=floorf(px/90),u=px-(c+.5f)*90;if(c>=0&&c<13){float ar;{float yy=p.y-24,hw=33;float sp=44;float R=46,cc=R-hw;if(yy<sp)ar=fmaxf(fabsf(u)-hw,-yy);else ar=sqrtf((fabsf(u)+cc)*(fabsf(u)+cc)+(yy-sp)*(yy-sp))-R;}
      b=smax(b,-fmaxf(ar,112-p.z),1.5f);float rim=fmaxf(fmaxf(fabsf(ar-3)-2.6f,fabsf(p.z-147)-3.5f),20-p.y);b=fminf(b,rim);float col=fmaxf(sqrtf((fabsf(u)-45)*(fabsf(u)-45)+(p.z-148)*(p.z-148))-5,fmaxf(20-p.y,p.y-84));b=fminf(b,col);b=fminf(b,box(p,VV((c+.5f)*90-585+(u>0?45:-45),84,148),VV(9,4,8),2));
      MAT(weeper(VV(u,p.y-24,p.z-128),c*1.7f)*.6f,CLOTH);}
    MAT(b*.9f,STONE);float lid=box(p,VV(0,106,0),VV(622,9,172),4);lid=smin(lid,box(p,VV(0,95,0),VV(608,6,158),4),3);MAT(lid,STONE);}
  // pillows
  {V q=rz(sub(p,VV(-468,138,0)),.05f);float e=box(q,VV(0,0,0),VV(108,27,122),24);e+=2.2f*sinf(q.x*.09f)*sinf(q.z*.06f+1);MAT(e*.8f,CLOTH);q=rz(sub(p,VV(-474,176,4)),-.08f);e=box(q,VV(0,0,0),VV(86,22,98),20);e+=1.8f*sinf(q.x*.11f+2)*sinf(q.z*.07f);MAT(e*.8f,CLOTH);
    for(int i=0;i<2;i++)MAT(cap(p,VV(-575+i*22,136+i*40,112-i*14),VV(-592+i*22,120+i*40,118-i*14),6,9),BAND);}
  // head: face to the sky
  {V q=mul(sub(p,VV(-440,240,6)),1/1.5f);q=VV(q.z,-q.x,q.y);// face space: z up out of the face, y toward the crown
    q=ry(q,-.12f);float f=calm(q);MAT(f*.95f,FACE);
    // wimple round it and hair veil down over the pillow
    float w=ell(q,VV(0,-4,-14),VV(56,72,50));w+=1.8f*fold(atan2f(q.x,q.y)*7+q.z*.05f,.7f);float open=ell(q,VV(0,0,52),VV(41,58,58));w=smax(w,-open,4);MAT(w*.9f,CLOTH);
    // crown: a band and its points
    {float R=sqrtf(q.x*q.x+(q.z+10)*(q.z+10)*1.25f);float b=fmaxf(fabsf(R-56)-4,fabsf(q.y-47)-9);float a=atan2f(q.x,q.z+10)/6.28318f*9;float fa=(a-floorf(a)-.5f)*6.28318f/9*56;float h=(q.y-56)/34;float pt=fmaxf(fmaxf((fabsf(fa)-mix(14,0,h))*.9f,fabsf(R-56-3*h)-3.2f),44-q.y);MAT(b,GOLD);MAT(pt*.9f,GOLD);MAT((len(VV(fa,q.y-47,R-61))-5)*1.f,GOLD);}}
  // body under a heavy cloak: folds run along it
  {float x=p.x;float ry_=x<-330?mix(20,74,ss(-400,-330,x)):x<-90?mix(82,88,ss(-330,-210,x))-10*ss(-190,-90,x):mix(78,46,ss(-90,350,x));float knee=20*exp(-(x-120)*(x-120)/(2*60*60));ry_+=knee;float rz_=x<-90?mix(112,104,ss(-330,-90,x)):mix(104,70,ss(-90,350,x));
    float yy=p.y-112;float a=atan2f(p.z/rz_,yy/ry_);float wv=.5f*sinf(x*.011f+1)+.35f*vn(VV(x*.009f,a*1.5f,3));float f=fold(a*7.5f+wv*2.2f,.62f)*.8f+.4f*sinf(a*12.5f+wv*5);float amp=mix(3.5f,7.5f,ss(-120,320,x));float k=sqrtf((p.z/rz_)*(p.z/rz_)+(yy/ry_)*(yy/ry_));float b=(k-1)*fminf(ry_,rz_)+f*amp;
    b+=1.6f*fold(x*.12f+a*2,.7f)*ss(-400,-300,x)*ss(-60,-110,x);b=smax(b,fabsf(x+5)-392,18);b=smax(b,105-p.y,3);MAT(b*.5f,CLOTH);
    // where the cloak pools over the edge of the lid, near you
    float e=box(p,VV(60,108,150),VV(250,14+6*sinf(x*.03f),26),12)+3*fold(x*.075f+vn(VV(x*.02f,0,1)),.6f);MAT(e*.55f,CLOTH);
    // belt
    {float bx=x+92;float kk=sqrtf((p.z/(rz_+2))*(p.z/(rz_+2))+(yy/(ry_+3))*(yy/(ry_+3)));float t=sqrtf((kk-1)*80*(kk-1)*80+bx*bx*.35f)-7.5f;if(yy>0){MAT(t*.6f,BAND);}}}
  // shoulders and arms, up to the hands
  {float s=ell(p,VV(-322,182,58),VV(58,50,58));for(int i=0;i<2;i++){float zz=i?-1:1;V sh=VV(-318,186,62*zz),el=VV(-176,164,104*zz),wr=VV(-226,292,20*zz);float a=cap(p,sh,el,40,36);a=smin(a,cap(p,el,wr,37,25),14);a+=2.4f*fold((p.x*.6f+p.y*.8f)*.11f+vn(mul(p,.03f)),.7f);s=smin(s,a,10);
      // sleeve falling from the wrist
      float sl=box(rz(sub(p,VV(-190,238,44*zz)),.38f),VV(0,0,0),VV(30,44,20),12)+3*fold(p.x*.13f+p.y*.05f,.6f);s=smin(s,sl,9);}
    MAT(s*.6f,CLOTH);
    V q=rz(sub(p,VV(-236,308,0)),-.16f);// hands together, fingers up
    float h=1e9;for(int i=0;i<2;i++){float zz=i?-1:1;float g=box(q,VV(0,22,10*zz),VV(24,30,9.5f),8);for(int k=0;k<4;k++){float fx=-17+k*11.4f,top=(k==0?98:k==1?112:k==2?108:92);g=smin(g,cap(q,VV(fx,44,10*zz),VV(fx*.8f,top,7*zz),6.8f,5),1.6f);}g=smin(g,cap(q,VV(-20,6,11*zz),VV(-30,52,8*zz),8,6),3);h=fminf(h,g);}
    MAT(h*.85f,SKIN);MAT((sqrtf(powf(sqrtf(q.x*q.x+q.z*q.z*1.2f)-26,2)+(q.y+10)*(q.y+10))-7)*.8f,CLOTH);}
  // feet, and the hound they rest on
  {for(int i=0;i<2;i++){float zz=i?-34:34;float f=cap(p,VV(372,150,zz),VV(398,232,zz*1.2f),30,17);f=smin(f,cap(p,VV(398,232,zz*1.2f),VV(392,262,zz*1.3f),17,11),6);MAT(f*.8f,CLOTH);}
    V q=sub(p,VV(496,112,20));float h=ell(q,VV(20,38,0),VV(76,40,46));h=smin(h,ell(q,VV(66,36,4),VV(36,40,48)),12);h=smin(h,cap(q,VV(-34,52,0),VV(-46,84,4),27,21),14);h=smin(h,ell(q,VV(-50,96,6),VV(25,22,21)),8);h=smin(h,cap(q,VV(-62,92,10),VV(-88,82,16),14,9.5f),7);
    for(int i=-1;i<=1;i+=2){h=smin(h,cap(q,VV(-38,108,6+i*15),VV(-24,92,8+i*25),7.5f,6),3);h=smin(h,cap(q,VV(-30,14,i*24),VV(-86,8,6+i*26),12,9),6);h=smin(h,cap(q,VV(74,16,i*30),VV(34,8,i*38),16,9),6);}h=smin(h,cap(q,VV(94,20,20),VV(64,8,52),8,5),5);h=smin(h,cap(q,VV(64,8,52),VV(20,7,56),5,4),4);h+=.9f*vn(mul(q,.16f));MAT(h*.8f,SKIN);
    MAT((sqrtf(powf(sqrtf((q.x+40)*(q.x+40)*.9f+q.z*q.z)-25,2)+(q.y-72-.3f*(q.x+40))*(q.y-72-.3f*(q.x+40)))-4.5f)*.8f,GOLD);}
  *mo=m;return d;}
/* ==== 3. a hand out of the water ==== */
static float hand(V p,int*mo){float d=1e9;int m=SKIN;V q=ry(sub(p,VV(0,0,0)),.35f);q=rz(q,.07f);
  float w=cap(q,VV(6,-60,0),VV(0,62,0),44,36);w=smin(w,box(q,VV(-2,112,0),VV(55,50,22),20),16);float L[4]={96,116,104,40},A[4]={-.20f,-.05f,.08f,.27f},X[4]={-43,-15,13,40};
  for(int i=0;i<4;i++){V a=VV(X[i],150-(i==3?8:0)-(i==0?6:0),0);float c=cosf(A[i]),s=sinf(A[i]),l=L[i];V b=VV(a.x+s*l*.46f,a.y+c*l*.46f,9),e=VV(a.x+s*l*.78f,a.y+c*l*.76f,24),t=VV(a.x+s*l*.98f,a.y+c*l*.9f,42);float f=cap(q,a,b,15.5f,13.8f);if(i!=3){f=smin(f,cap(q,b,e,13.8f,12.4f),3);f=smin(f,cap(q,e,t,12.4f,9),3);}else f=smax(f,q.y-(186+7*vn(mul(q,.09f))-q.x*.18f),1);w=smin(w,f,4);}
  w=smin(w,box(q,VV(-33,172,-9),VV(19,36,4),3),1.5f);w=smin(w,box(q,VV(-3,190,-9),VV(15,50,4),2),1.5f);// stone left standing behind the fingers, as a carver would: high enough that nobody's wedged between them (tools/test/hand.py)
  {V a=VV(-44,84,10),b=VV(-88,120,30),e=VV(-104,158,44);w=smin(w,cap(q,a,b,20,17),9);w=smin(w,cap(q,b,e,16.5f,11),4);}
  // palm: the pads and lines
  w=smin(w,ell(q,VV(-30,92,18),VV(26,34,13)),8);w=smin(w,ell(q,VV(32,96,17),VV(20,34,11)),8);w=smax(w,-cap(q,VV(-46,128,33),VV(18,112,31),2.2f,1.6f),2);w=smax(w,-cap(q,VV(-10,134,33),VV(44,122,29),2,1.4f),2);w=smax(w,-cap(q,VV(-20,126,34),VV(-4,72,33),2.2f,1.4f),2);
  MAT(w*.85f,SKIN);
  {float k=sqrtf(q.x*q.x*.62f+q.z*q.z)-44;float c=k+3*fold(atan2f(q.x,q.z)*8+q.y*.03f,.6f);c=smax(c,q.y-(44+6*sinf(atan2f(q.x,q.z)*4)),7);MAT(c*.6f,CLOTH);}// the cuff
  *mo=m;return d;}
/* ==== 4. the fallen head ==== tipped back out of the water with its eyes shut, after the key art (S01). Head space: x across, y to the crown, z out of the face */
static float visage(V q){V p=q;p.x=fabsf(q.x);
  float d=ell(p,VV(0,21,-9),VV(42,43,55));                                    // skull
  d=smin(d,ell(p,VV(0,-10,9),VV(34,45,35)),12);                               // front of the face
  d=smin(d,ell(p,VV(18,-14,27),VV(14,13,13)),9);                              // cheekbone
  d=smin(d,cap(p,VV(31,-22,-6),VV(8,-49,28),11,8),11);                        // jaw
  d=smin(d,ell(p,VV(0,-50,36),VV(11,9,10)),7);                                // chin
  d=smin(d,cap(p,VV(27,10,29),VV(5,15,43),4.5f,5.5f),6);                      // brow
  d=smax(d,-ell(p,VV(17,1.5f,48),VV(13.5f,8.5f,14)),4.5f);                    // the socket under it
  d=smin(d,ell(p,VV(16.5f,-.2f,33.6f),VV(11.6f,8,8.7f)),1.2f);                   // the lid
  d=smax(d,-cap(p,VV(6,-4.2f,42),VV(17,-6.6f,41),1.7f,2.1f),.5f);d=smax(d,-cap(p,VV(17,-6.6f,41),VV(29,-2.2f,32),2.1f,1.5f),.5f);
  d=smin(d,cap(p,VV(0,14,42),VV(0,-10,57.5f),3.6f,4.4f),5);d=smin(d,ell(p,VV(0,-13,58),VV(5.2f,4.8f,6.6f)),3);d=smin(d,ell(p,VV(6.2f,-14.6f,50),VV(4.2f,4.5f,6.2f)),2.2f);
  d=smax(d,-cap(p,VV(3.6f,-20.4f,53),VV(5.6f,-19,48),1.9f,2.1f),.8f);         // nostril
  d=smin(d,ell(p,VV(0,-31,38),VV(15,12,10.5f)),7);                            // the mouth's mound
  d=smin(d,ell(p,VV(0,-26.8f,47.4f),VV(11.5f,4.1f,6.4f)),1.6f);d=smin(d,ell(p,VV(0,-35.6f,46.2f),VV(10,4.7f,6.6f)),1.6f);
  d=smax(d,-cap(p,VV(0,-31.2f,53.5f),VV(12.5f,-32,41),1.5f,1.1f),.5f);d=smax(d,-ell(p,VV(0,-41.5f,49),VV(9,3.2f,5)),2);
  {V e=rx(sub(p,VV(38.5f,-3,-12)),.25f);float r=sqrtf(e.y*e.y*.36f+e.z*e.z*1.25f);d=smin(d,fmaxf(fabsf(r-5.6f)-1.9f,fabsf(e.x-1)-3.6f),2);d=smin(d,ell(e,VV(0,-9,1.5f),VV(3.4f,4,3.4f)),2);}
  return d;}
static float head(V p,int*mo){float d=1e9;int m=FACE;const float S=1.62f,T=.86f,Y=1.13f;V C=VV(18,84,0);V r=mul(rz(sub(p,C),-T),1/S);V q=ry(r,-Y);
  MAT(visage(q)*S*.72f,FACE);
  // the neck, snapped off under the water
  {float n=cap(q,VV(0,-34,-16),VV(0,-104,-34),27,33);n+=1.2f*sinf(atan2f(q.x,q.z)*7);MAT(n*S*.8f,FACE);}
  // hair: courses of cut stone fanned round the skull, some fallen away. Laid out flat on to the viewer, from the brow over the crown to the nape
  {float a=atan2f(r.y-10,r.x+9),R=sqrtf((r.x+9)*(r.x+9)+(r.y-10)*(r.y-10));if(a<-1.9f)a+=6.28318f;
    for(int k=0;k<3;k++){float w=k==0?.30f:k==1?.27f:.25f,a0=k==0?1.02f:k==1?1.16f:1.42f,a1=k==0?4.35f:k==1?4.05f:3.55f,c=floorf((a-a0)/w);for(int o=-1;o<=1;o++){float i=c+o,mid=a0+(i+.5f)*w;if(mid<a0||mid>a1)continue;float h=h3((int)i+7,k*13+5,3),g=h3((int)i+31,k*7+2,9);if(k==2&&g<.34f)continue;
        float r0=k==0?40:k==1?57:72,r1=(k==0?58:k==1?73:84)+h*(k==2?17:5),u=(a-mid),x=sinf(u)*R,y=cosf(u)*R,hw=(r0+r1)*.5f*w*.5f-.75f;V b=VV(x,y-(r0+r1)*.5f,r.z-(k==0?-3+g*5:k==1?-10+g*6:-18+g*6));
        b=rx(b,k==0?-.42f:k==1?-.3f:-.16f);b=rz(b,(h-.5f)*.10f);MAT(box(b,VV(0,0,0),VV(hw*(.985f+.03f*y/60),(r1-r0)*.5f,k==0?33:k==1?30:24),2.1f)*S*.86f,SKIN);}}}
  // the halo: a stone wheel behind, a third of it gone
  {V h=sub(p,VV(-22,92,-54));h=ry(h,.16f);float R=sqrtf(h.x*h.x+h.y*h.y),a=atan2f(h.y,h.x);if(a<-1.2f)a+=6.28318f;float gap=fmaxf(.98f-a,a-4.35f);
    float w=.262f,c=floorf(a/w),u=(a-(c+.5f)*w)*R,j=h3((int)c,21,5);float seg=fmaxf(fabsf(u)-R*w*.5f+.7f,0);float rim=fmaxf(fmaxf(fabsf(R-134-(j-.5f)*2.5f)-9.5f,fabsf(h.z-(j-.5f)*4)-9),gap*120);rim=fmaxf(rim,fabsf(u)-R*w*.5f+.7f);MAT(rim*.8f,SKIN);
    for(int k=0;k<7;k++){float t=1.18f+k*.5236f;V s=rz(h,-t);if(t>4.3f)continue;float sp=fmaxf(fmaxf(fabsf(s.y)-4.6f,fabsf(s.z)-5),fmaxf(60-s.x,s.x-(k%2?150:128)));MAT(sp*.9f,SKIN);
      if(k%2){float len_=k==3?46:28,v=(s.x-143)/len_;float tip=fmaxf(fmaxf(fabsf(s.y)-mix(9,.4f,cl(v,0,1)),fabsf(s.z)-mix(7,.6f,cl(v,0,1))),fmaxf(143-s.x,s.x-143-len_));MAT(tip*.8f,SKIN);}}}
  // broken blocks heaped against it
  for(int i=0;i<9;i++){float hx=h3(i,3,8),hy=h3(i,5,2),hz=h3(i,9,4);float bx=-150+i*23+hx*10;V b=sub(p,VV(bx,2+hy*20*(i<6?1.5f:.7f),46+hz*22));b=rz(b,(hx-.5f)*1.5f);b=ry(b,(hy-.5f)*1.2f);MAT(box(b,VV(0,0,0),VV(12+hz*9,9+hx*13,14),2.4f)*.9f,SKIN);}
  *mo=m;return d;}

/* ==== 5. a great bell, cracked, where it fell ==== */
static float bell(V p,int*mo){float d=1e9;int m=IRON;V q=rz(sub(p,VV(6,70,0)),.98f);float y=q.y,r=sqrtf(q.x*q.x+q.z*q.z);float u=cl((y+72)/150,0,1);float R=mix(98,54,ss(0,.42f,u));R=mix(R,46,ss(.42f,.86f,u));R*=sqrtf(fmaxf(0,1-powf(cl((u-.86f)/.16f,0,1),2)));float o=(r-R)*.8f;o=smax(o,y-82,2);o=smax(o,-y-72,2);
  float in=(r-R+13)*.8f;in=smax(in,y-62,2);o=smax(o,-in,3);for(int k=0;k<5;k++){float yy=k==0?-62:k==1?-50:k==2?-8:k==3?42:52;o=smin(o,sqrtf((r-R)*(r-R)+(y-yy)*(y-yy))-(k==0?5.5f:2.8f),2);}
  {float a=atan2f(q.x,q.z)*8/6.28318f;float fa=(a-floorf(a)-.5f)*6.28318f/8*R;float c=fminf(fmaxf(fabsf(fa)-2.4f,fabsf(y-17)-14),fmaxf(fabsf(fa)-8,fabsf(y-22)-2.4f));o=smin(o,fmaxf(c,r-R-2.6f),1);}
  MAT(o*.85f,IRON);{float t=fabsf(sqrtf(q.x*q.x+(y-94)*(y-94))-15)-0;MAT(sqrtf(t*t+q.z*q.z)-6.5f,IRON);MAT(sqrtf(powf(sqrtf(q.z*q.z+(y-94)*(y-94))-13,2)+q.x*q.x)-5.5f,IRON);}MAT(cap(q,VV(0,52,0),VV(14,-62,18),4.5f,6),IRON);MAT(ell(q,VV(16,-72,20),VV(15,17,15)),IRON);
  *mo=m;return d;}
/* ==== 6. the organ: pipes standing out of the flood like a stair ==== */
static float organ(V p,int*mo){float d=1e9;int m=IRON;float cb=box(p,VV(0,26,0),VV(128,58,40),4);cb=smin(cb,box(p,VV(0,82,0),VV(136,6,48),3),2);cb=smin(cb,box(p,VV(0,16,0),VV(134,5,46),2),2);
  {float u=p.x-roundf(p.x/42)*42;if(fabsf(p.x)<126){float ar=fmaxf(fabsf(u)-14,fabsf(p.y-48)-22);cb=smax(cb,-fmaxf(ar,32-p.z),2);cb=fminf(cb,fmaxf(fabsf(fabsf(u)+fabsf(p.y-48)*.7f-9)-2,fabsf(p.z-33)-3));}}MAT(cb*.8f,STONE);
  static const float hh[9]={236,206,176,146,126,156,190,122,98};for(int i=0;i<9;i++){float x=-112+i*28,h=hh[i],r=12.4f,z=i%2?4:12;float t=sqrtf((p.x-x)*(p.x-x)+(p.z-z)*(p.z-z))-r;float a=fmaxf(t,fmaxf(-p.y+84,p.y-h));float in=fmaxf(t+3,p.y-h-4);in=fmaxf(in,h-16-p.y);a=smax(a,-in,1);
      float cone=sqrtf((p.x-x)*(p.x-x)+(p.z-z)*(p.z-z))-mix(6,r,cl((p.y-86)/22,0,1));if(p.y<108)a=fmaxf(cone*.8f,-p.y+84);float my=114+(i%3)*4;a=smax(a,-fmaxf(fmaxf(fabsf(p.x-x)-7,fabsf(p.y-my)-3.4f),z+3-p.z),1);a=smin(a,cap(p,VV(x-8,my+5,z+11),VV(x+8,my+5,z+11),1.8f,1.8f),1);
      for(int k=0;k<2;k++)a=smin(a,sqrtf(t*t+powf(p.y-(k?h-3:h-26),2))-2.6f,1);if(i==4||i==8){a=smax(a,p.y-h+9+8*vn(VV(p.x*.12f,i,p.z*.1f)),1);}MAT(a*.85f,IRON);}
  for(int s=-1;s<=1;s+=2){V q=sub(p,VV(s*139,0,0));float t=box(q,VV(0,74,0),VV(13,96,18),3);t=smin(t,box(q,VV(0,168,0),VV(18,5,23),2),2);float sp=fmaxf(fabsf(q.x),fabsf(q.z)*.8f)-mix(13,1,cl((q.y-172)/(s<0?58:26),0,1));sp=fmaxf(sp*.7f,fmaxf(170-q.y,q.y-(s<0?232:192)));MAT(fminf(t,sp),STONE);MAT(len(VV(q.x,q.y-(s<0?234:194),q.z))-5,GOLD);}
  *mo=m;return d;}
static float other(int w,V p,int*m){switch(w){case 2:return sleeper(p,m);case 3:return hand(p,m);case 4:return head(p,m);case 5:return bell(p,m);case 6:return organ(p,m);}*m=1;return 1e3f;}
