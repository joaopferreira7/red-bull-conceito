precision highp float;
uniform vec2 uRes; uniform vec2 uOff; uniform int uCena; uniform float uSaida;
#define PI 3.14159265
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
const mat2 R=mat2(.8,-.6,.6,.8);
float f2(vec2 p,int o){float a=.5,s=0.;for(int i=0;i<12;i++){if(i>=o)break;s+=a*n2(p);p=R*p*2.03;a*=.5;}return s;}
float f3(vec3 p,int o){float a=.5,s=0.;for(int i=0;i<8;i++){if(i>=o)break;s+=a*n3(p);p.xz=R*p.xz;p=p*2.04+vec3(3.1,1.7,.3);a*=.5;}return s;}
float ridg(vec2 p,int o){float a=.5,s=0.,w=1.;for(int i=0;i<12;i++){if(i>=o)break;float n=1.-abs(2.*n2(p)-1.);n*=n;s+=a*n*w;w=clamp(n*1.6,0.,1.);p=R*p*2.05+7.3;a*=.5;}return s;}

#if CENA==0
/* ---------- 0 CÉU: mar de nuvens no pôr do sol ---------- */
const vec3 solCeu=normalize(vec3(-.42,.115,1.));
vec3 ceu0(vec3 d){float y=max(d.y,0.);
 vec3 c=mix(vec3(1.10,.46,.20),vec3(.86,.24,.30),smoothstep(0.,.13,y));
 c=mix(c,vec3(.24,.13,.42),smoothstep(.09,.30,y));c=mix(c,vec3(.02,.04,.20),smoothstep(.22,.62,y));
 float s=max(dot(d,solCeu),0.);c+=vec3(1.,.62,.28)*(pow(s,9.)*.35+pow(s,90.)*.7+smoothstep(.9994,.9997,s)*4.);
 float ci=f2(vec2(d.x/(d.y+.12)*1.1,1./(d.y+.12)*2.6),6);c+=vec3(1.,.5,.42)*smoothstep(.5,.85,ci)*.22*smoothstep(.03,.2,y)*(1.-smoothstep(.4,.8,y));
 return c;}
float densN(vec3 p,int o){float b=f2(p.xz*.16+3.,4);float topo=mix(-1.9,1.7,smoothstep(.28,.72,b));
 float d=f3(p*vec3(.62,.8,.62),o);return clamp((topo-p.y)*.55+ (d-.52)*3.2,0.,1.)*smoothstep(-3.4,-2.,p.y);}
vec4 cena0(vec3 ro,vec3 rd,vec2 fc,out float prof){vec3 fundo=ceu0(rd);float T=1.;vec3 L=vec3(0);prof=1.;float tm=0.,tw=0.;
 float t0=0.,t1=70.;if(rd.y<0.){}float topoY=2.1;if(ro.y>topoY){if(rd.y>=0.){return vec4(fundo,1.);}t0=(topoY-ro.y)/rd.y;}
 float t=t0+h21(fc)*.12;
 for(int i=0;i<260;i++){if(T<.01||t>t1)break;vec3 p=ro+rd*t;float dt=max(.07,t*.014);float d=densN(p,6);
  if(d>.01){float sh=0.;for(int j=1;j<7;j++){float fj=float(j);sh+=densN(p+solCeu*fj*fj*.075+vec3(0,fj*.05,0),4)*fj*.15;}
   float luz=exp(-sh*2.6);float po=1.-exp(-d*5.);float alt=smoothstep(-2.4,1.6,p.y);
   vec3 amb=mix(vec3(.16,.10,.27),vec3(.55,.36,.56),alt);float g=pow(max(dot(rd,solCeu),0.),6.);
   vec3 c=amb*.85+vec3(1.35,.66,.34)*luz*(.85+1.6*g)*mix(.7,1.,po);
   float fog=1.-exp(-t*.026);c=mix(c,ceu0(normalize(vec3(rd.x,.03,rd.z)))*.95,fog);
   float a=1.-exp(-d*dt*3.6);L+=T*a*c;tm+=T*a*t;tw+=T*a;T*=1.-a;}
  t+=dt;}
 if(tw>.02)prof=clamp(tm/tw/45.,0.,1.);prof=mix(prof,1.,T);return vec4(L+T*fundo,1.);}


#endif
#if CENA==1
/* ---------- 1 NEVE ---------- */
const vec3 solN=normalize(vec3(.75,.42,.35));
float altN(vec2 p,int o){float z=p.y;
 float m=ridg(p*.075+vec2(2.3,.4),o)*13.;float vale=smoothstep(4.,17.,abs(p.x+1.5*sin(z*.09))+ (z-14.)*.22);
 float pista=-z*.03+f2(p*.22,4)*1.1+f2(p*1.3,5)*.10;
 float carv=0.;{float cx=sin(z*.55)*1.35+.3;float d=abs(p.x-cx);carv=-.09*exp(-d*d*28.)+.05*exp(-pow(d-.28,2.)*60.);}
 return pista+carv*(1.-vale)+m*vale*smoothstep(3.,16.,z);}
vec3 ceuN(vec3 d){float y=max(d.y,0.);vec3 c=mix(vec3(.60,.86,1.02),vec3(.10,.42,.86),smoothstep(0.,.42,y));c=mix(c,vec3(.03,.2,.62),smoothstep(.4,1.,y));
 float s=max(dot(d,solN),0.);c+=vec3(1.,.95,.85)*(pow(s,24.)*.35+pow(s,300.));
 float ci=f2(vec2(d.x/(y+.15)*1.5+4.,1./(y+.15)*3.),6);c=mix(c,vec3(1.),smoothstep(.52,.9,ci)*.45);return c;}
vec4 cena1(vec3 ro,vec3 rd,vec2 fc,out float prof){float t=.3;bool ac=false;float lh=0.;
 for(int i=0;i<1600;i++){vec3 p=ro+rd*t;float h=p.y-altN(p.xz,9);if(h<.0008*t){ac=true;break;}if(t>75.||p.y>17.)break;t+=max(h*.16,.0014*t);}
 vec3 ceu=ceuN(rd);prof=1.;if(!ac)return vec4(ceu,1.);
 vec3 p=ro+rd*t;float e=.0015*t+.002;vec2 E=vec2(e,0);float h0=altN(p.xz,12);
 vec3 n=normalize(vec3(h0-altN(p.xz+E.xy,12),e,h0-altN(p.xz+E.yx,12)));
 float so=1.;float s=.06;for(int i=0;i<90;i++){vec3 q=p+n*.02+solN*s;float h=q.y-altN(q.xz,7);so=min(so,10.*h/s);if(so<0.||q.y>16.)break;s+=clamp(h*.5,.03,1.2);}so=clamp(so,0.,1.);
 float df=max(dot(n,solN),0.);float ingr=n.y;float r=smoothstep(.62,.50,ingr+(f2(p.xz*2.,5)-.5)*.35)*smoothstep(5.,13.,t);
 vec3 neve=vec3(.93,.96,1.);vec3 rocha=mix(vec3(.20,.22,.29),vec3(.42,.42,.46),f2(p.xz*3.+p.y*2.,5));vec3 alb=mix(neve,rocha,r);
 vec3 c=alb*(vec3(1.22,1.10,.95)*df*so+vec3(.20,.42,.78)*(.42+.4*n.y)+vec3(.12)*max(dot(n,normalize(vec3(-solN.x,.2,-solN.z))),0.));
 vec3 hv=normalize(solN-rd);float br=step(.9925,h21(floor(p.xz*mix(90.,20.,clamp(t/12.,0.,1.)))))*(1.-r)*so;c+=br*pow(max(dot(n,hv),0.),20.)*.9*exp(-t*.10);
 c=mix(c,ceuN(normalize(vec3(rd.x,.05,rd.z))),1.-exp(-t*t*.00026));prof=clamp(t/60.,0.,1.);return vec4(c,1.);}


#endif
#if CENA==2
/* ---------- 2 DESERTO ---------- */
const vec3 solD=normalize(vec3(-.40,.40,.46));
float mesa(vec2 p,int o){float b=f2(p*.085+vec2(9.2,1.4),5)+ (f2(p*.6,o)-.5)*.10;float corr=smoothstep(3.2,10.,abs(p.x-1.6*sin(p.y*.11)));b=b*mix(.55,1.13,corr);
 float h=0.;h+=smoothstep(.470,.490,b)*2.4;h+=smoothstep(.535,.550,b)*2.8;h+=smoothstep(.60,.612,b)*2.5;h+=smoothstep(.40,.60,b)*1.6;return h;}
float altD(vec2 p,int o){float ch=f2(p*.35,5)*.65+f2(p*2.2,5)*.10+f2(p*9.,3)*.018;float cx=.9*sin(p.y*.32)+.1;float d=abs(p.x-cx);
 float tr=smoothstep(1.05,.55,d);ch=mix(ch,f2(vec2(p.y*.3,1.),3)*.5+.06-.05*exp(-pow((d-.17)*9.,2.))+f2(p*7.,3)*.03,tr*.85);
 vec2 cp=floor(p*1.1);vec2 fp=fract(p*1.1)-.5-(vec2(h21(cp),h21(cp+9.))-.5)*.5;float rp=.10+.26*h21(cp+4.);float ped=h21(cp+2.)>.62?sqrt(max(rp*rp-dot(fp,fp)*(1.+.6*h21(cp+5.)),0.))*(.9+.5*n2(p*9.))*(1.-smoothstep(1.7,.9,d)):0.;return ch+ped+mesa(p,o)*smoothstep(4.,11.,p.y);}
vec3 ceuD(vec3 d){float y=max(d.y,0.);vec3 c=mix(vec3(1.12,.66,.32),vec3(.98,.40,.17),smoothstep(0.,.16,y));c=mix(c,vec3(.62,.20,.14),smoothstep(.13,.5,y));c=mix(c,vec3(.26,.08,.12),smoothstep(.45,1.,y));
 float s=max(dot(d,solD),0.);c+=vec3(1.,.72,.38)*(pow(s,7.)*.35+pow(s,60.)*.5+smoothstep(.9985,.9991,s)*2.2);
 float ci=f2(vec2(d.x/(y+.14)*1.1+1.,1./(y+.14)*3.4),6);c+=vec3(.5,.25,.08)*smoothstep(.5,.85,ci)*.5;return c;}
vec4 cena2(vec3 ro,vec3 rd,vec2 fc,out float prof){float t=.3;bool ac=false;
 for(int i=0;i<1800;i++){vec3 p=ro+rd*t;float h=p.y-altD(p.xz,7);if(h<.0008*t){ac=true;break;}if(t>80.||p.y>13.)break;t+=max(h*.11,.0012*t);}
 vec3 ceu=ceuD(rd);prof=1.;if(!ac)return vec4(ceu,1.);
 vec3 p=ro+rd*t;float e=.0014*t+.0015;vec2 E=vec2(e,0);float h0=altD(p.xz,9);
 vec3 n=normalize(vec3(h0-altD(p.xz+E.xy,9),e,h0-altD(p.xz+E.yx,9)));
 float so=1.;float s=.05;for(int i=0;i<90;i++){vec3 q=p+n*.03+solD*s;float h=q.y-altD(q.xz,6);so=min(so,9.*h/s);if(so<0.||q.y>12.)break;s+=clamp(h*.45,.03,1.);}so=clamp(so,0.,1.);
 float cam=f2(vec2(p.y*3.2+f2(p.xz*.4,3)*1.2,p.x*.05),5);float paredao=smoothstep(.82,.45,n.y);
 vec3 areia=mix(vec3(.72,.34,.15),vec3(.86,.48,.23),f2(p.xz*1.1,5));vec3 pedra=mix(vec3(.40,.12,.06),vec3(.86,.38,.17),smoothstep(.3,.7,cam));
 pedra*=.75+.5*f2(vec2(p.x*2.+p.z*2.,p.y*.5),5);vec3 alb=mix(areia,pedra,paredao);
 float df=max(dot(n,solD),0.);vec3 c=alb*(vec3(2.5,1.62,.95)*df*so+vec3(.62,.40,.44)*(.5+.5*n.y)+vec3(.35,.13,.05)*(1.-n.y)*.6);
 float g=pow(max(dot(rd,solD),0.),5.);vec3 nev=mix(vec3(.96,.47,.22),vec3(1.25,.80,.44),g);c=mix(c,nev,1.-exp(-t*.013-t*t*.00022));
 prof=clamp(t/60.,0.,1.);return vec4(c,1.);}


#endif
#if CENA==3
/* ---------- 3 MAR: dentro do tubo ---------- */
const vec3 solM=normalize(vec3(.40,.34,1.));
vec3 ceuM(vec3 d){float y=max(d.y,0.);vec3 c=mix(vec3(1.0,.86,.62),vec3(.30,.70,.90),smoothstep(0.,.20,y));c=mix(c,vec3(.05,.36,.72),smoothstep(.12,.6,y));
 float s=max(dot(d,solM),0.);c+=vec3(1.,.9,.65)*(pow(s,14.)*.22+pow(s,160.)*1.3);return c;}
vec3 aro(float a,float k,float z){return vec3(cos(a)*k,z,sin(a)*k);}
float raioT(float a,float z){return 1.+.045*sin(a*2.+z*.7)+.03*sin(a*5.-z*1.3)+(f3(aro(a+z*.13,2.6,z*.55),4)-.5)*.10;}
vec4 cena3(vec3 ro,vec3 rd,vec2 fc,out float prof){
 /* tubo elíptico ao longo de z; a boca abre pra direita, a crista cai da esquerda por cima */
 vec2 el=vec2(2.55,1.75);float t=.02;float a=0.,rr=0.;bool ac=false;vec3 p=ro;
 for(int i=0;i<420;i++){p=ro+rd*t;vec2 q=(p.xy-vec2(.28*p.z*.35,.0))/el;a=atan(q.y,q.x);rr=length(q);float R0=raioT(a,p.z);
  float d=(R0-rr)*1.5;if(d<.0015){ac=true;break;}if(t>40.)break;t+=max(d*.55,.004);}
 float mar=-1.18;vec3 sky=ceuM(rd);
 /* horizonte e mar fora do tubo */
 vec3 fora=sky;float tf=40.;if(rd.y<-.002){tf=(mar-ro.y)/rd.y;vec3 m=ro+rd*tf;float on=f2(m.xz*vec2(.8,1.8),6);vec3 nn=normalize(vec3((f2(m.xz*1.7+.1,5)-.5)*.5,1.,(on-.5)*.6));
  float fr=pow(1.-max(dot(-rd,nn),0.),4.);fora=mix(vec3(.0,.30,.36),ceuM(reflect(rd,nn)),clamp(fr,.05,1.));fora+=vec3(1.,.9,.6)*pow(max(dot(reflect(rd,nn),solM),0.),60.)*1.5;fora=mix(fora,ceuM(vec3(rd.x,.01,rd.z)),1.-exp(-tf*.02));}
 if(!ac){prof=1.;return vec4(fora,1.);}
 float z=p.z;
 /* boca: em função do ângulo, a parede termina mais cedo à direita */
 float ladoD=cos(a-.12);float fim=mix(17.,3.9,smoothstep(-.35,.92,ladoD))+(f3(aro(a,4.,3.),5)-.5)*2.4;
 float borda=fim-z;
 if(borda<0.){prof=1.;return vec4(fora,1.);}
 /* linhas d'água correndo em espiral */
 float e1=a*1.0+z*.20;float l1=f3(aro(e1,7.,z*.40),7);float l2=f3(aro(e1+.4,24.,z*.8),6);float l3=pow(1.-abs(2.*f3(aro(e1+1.,12.,z*.5),5)-1.),5.)*.9;
 float ga=.02;float dl=f3(aro(e1+ga,7.,z*.40),7)-l1;float dl2=f3(aro(e1+.4+ga*.4,24.,z*.8),6)-l2;
 vec3 nr=normalize(vec3(-cos(a)/el.x,-sin(a)/el.y,0.));vec3 tg=vec3(-nr.y,nr.x,0.);vec3 n=normalize(nr+tg*(dl*3.2+dl2*1.6)+vec3(0,0,(l2-.5)*.25));
 float alto=smoothstep(-.9,1.,sin(a));float fino=smoothstep(.0,1.,alto)*(.55+.45*smoothstep(12.,1.,borda));
 vec3 fundo=mix(vec3(.0,.13,.22),vec3(.0,.42,.46),alto);vec3 trans=vec3(.10,.86,.72)*1.15;
 float cont=pow(max(dot(rd,solM),0.),2.);
 vec3 c=mix(fundo,trans,fino*(.35+.75*l1)*(.55+.7*cont));
 float fr=pow(1.-max(dot(-rd,n),0.),3.);c+=ceuM(reflect(rd,n))*fr*.38*(.35+.65*l1);
 c+=vec3(.85,1.,.92)*clamp(l3,0.,1.)*.14*(.35+alto);
 c+=vec3(1.,.95,.8)*pow(max(dot(reflect(rd,n),solM),0.),26.)*1.1;
 c+=vec3(.9,1.,.8)*exp(-borda*1.1)*.55;
 /* espuma: na crista, na base e em rastros */
 float es=smoothstep(.68,.88,f3(aro(e1+2.,15.,z*1.4),7)+.40*exp(-borda*1.3)+.13*smoothstep(-.80,-1.,sin(a)));
 float es2=smoothstep(.60,.72,f3(aro(e1+3.,5.,z*.35),6))*smoothstep(.45,.65,f3(aro(e1,30.,z*1.6),5));
 c=mix(c,vec3(.80,1.,.97)*(.72+.4*l2),clamp(es+es2*.4,0.,1.)*.74);
 c=mix(c,vec3(.75,.98,.92),(1.-exp(-t*.03))*.35);prof=clamp(t/18.,0.,1.);return vec4(c,1.);}


#endif
vec3 tom(vec3 c){c=max(c,0.);c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./1.12));}
void main(){vec2 fc=gl_FragCoord.xy+uOff;vec3 soma=vec3(0);float ps=0.;const int AA=AMOSTRAS;
 for(int k=0;k<AA*AA;k++){vec2 j=(vec2(float(k%AA),float(k/AA))+.25)/float(AA);vec2 uv=(floor(fc)+j-.5*uRes)/uRes.y;float ret=uRes.x<uRes.y?1.:0.;uv*=mix(1.,1.15,ret);
  vec3 ro,rd;float pf;vec4 r;
  
#if CENA==0
{ro=vec3(0,3.3,0);float pt=-.10;rd=normalize(vec3(uv.x,uv.y,1.05));rd.yz=mat2(cos(pt),sin(pt),-sin(pt),cos(pt))*rd.yz;rd.y=rd.y;r=cena0(ro,rd,fc+j*17.,pf);}
  
#elif CENA==1
{ro=vec3(.2,0.,.0);ro.y=altN(ro.xz,6)+1.35;float pt=-.05;rd=normalize(vec3(uv.x,uv.y,1.05));rd.yz=mat2(cos(pt),sin(pt),-sin(pt),cos(pt))*rd.yz;r=cena1(ro,rd,fc,pf);}
  
#elif CENA==2
{ro=vec3(.1,0.,.0);ro.y=altD(ro.xz,6)+1.05;float pt=.02;rd=normalize(vec3(uv.x,uv.y,1.05));rd.yz=mat2(cos(pt),sin(pt),-sin(pt),cos(pt))*rd.yz;r=cena2(ro,rd,fc,pf);}
  
#else
{ro=vec3(-.25,-.25,0.);rd=normalize(vec3(uv.x+.06,uv.y+.02,.82));r=cena3(ro,rd,fc,pf);}
#endif

  soma+=tom(r.rgb);ps+=pf;}
 float n=float(AA*AA);gl_FragColor=vec4(uSaida>.5?vec3(sqrt(ps/n)):soma/n+(h21(fc)-.5)/255.,1.);}
