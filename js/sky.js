// Himlarna: dag, vinterkväll med norrsken och solnedgång över havet
const skyGLSL=`uniform vec3 sun;uniform float time;varying vec3 vD;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
vec3 sky(vec3 d,float disc){float y=max(d.y,0.);float mu=max(dot(d,sun),0.);
 vec3 c=mix(vec3(.60,.79,.97),vec3(.085,.29,.76),pow(y,.50));c=mix(c,vec3(1.0,.80,.58),pow(1.-y,7.)*(.18+.62*pow(mu,3.)));
 c+=vec3(1.,.72,.42)*(.22*pow(mu,10.)+.55*pow(mu,90.));
 if(d.y>.015){vec2 p=d.xz/(d.y+.10)*1.15+time*.006;float n=fb(p),m=fb(p+sun.xz*.12);float k=smoothstep(.50,.72,n);float lit=clamp(.62+(n-m)*4.2,0.,1.);vec3 cc=mix(vec3(.55,.62,.74),vec3(1.28,1.18,1.05),lit);cc+=vec3(1.,.8,.55)*pow(mu,8.)*.7*(1.-k*.6);c=mix(c,cc,k*.94*smoothstep(.015,.16,d.y));}
 c+=vec3(1.,.86,.66)*disc*smoothstep(.9993,.9997,dot(d,sun))*26.;return c;}`;
// kvällshimmel med stjärnor, måne och norrsken / solnedgång över havet
/* norr: hur mycket starkare norrskenet är än vanligt. Bara himlen själv läser det, inte ljuset från den */export const norr={value:0};
export const skyBody={0:skyGLSL,1:skyGLSL.replace(/vec3 sky\(vec3 d,float disc\)\{[\s\S]*return c;\}/,`uniform float norr;vec3 sky(vec3 d,float disc){float y=max(d.y,0.);float mu=max(dot(d,sun),0.);
 vec3 c=mix(vec3(.17,.27,.44),vec3(.016,.042,.14),pow(y,.42));c+=vec3(.42,.24,.20)*pow(1.-y,9.)*(.25+.75*pow(max(dot(normalize(d.xz+1e-4),normalize(-sun.xz)),0.),2.));
 vec2 sp=d.xz/(abs(d.y)+.35)*42.;vec2 id=floor(sp);float r=h2(id);vec2 o=fract(sp)-.5-.6*(vec2(h2(id+7.),h2(id+13.))-.5);c+=vec3(.9,.95,1.)*step(.86,r)*smoothstep(.10,.0,length(o))*(.5+.5*sin(time*2.+r*90.))*smoothstep(.05,.3,y)*1.6;
 float a=0.;vec3 ac=vec3(0.);for(int k=0;k<3;k++){float fk=float(k);vec2 q=d.xz/(d.y+.22);float w=q.y*.55-.35+fk*.55+.55*fb(vec2(q.x*.55+time*.03+fk*3.,fk))+.12*sin(q.x*2.2+time*.25+fk);float band=exp(-pow(w*4.6,2.))*(.55+.75*fb(vec2(q.x*5.+time*.12,fk*4.)));ac+=mix(vec3(.10,1.05,.48),vec3(.50,.22,1.05),smoothstep(.18,.75,d.y)+fk*.12)*band;}
 c+=ac*smoothstep(.06,.30-.12*min(1.,norr),d.y)*(.42+norr);
 c+=vec3(.55,.65,.95)*(.18*pow(mu,60.)+.06*pow(mu,8.));c+=vec3(1.,.98,.9)*disc*smoothstep(.9982,.9986,mu)*(2.6-.9*fb(d.xy*60.));return c;}`),
 2:skyGLSL.replace('vec3(.60,.79,.97),vec3(.085,.29,.76)','vec3(1.02,.66,.44),vec3(.07,.25,.66)').replace('vec3(1.0,.80,.58),pow(1.-y,7.)*(.18+.62*pow(mu,3.))','vec3(1.25,.62,.32),pow(1.-y,5.)*(.42+.58*pow(mu,2.))').replace('vec3(.55,.62,.74),vec3(1.28,1.18,1.05)','vec3(.66,.38,.42),vec3(1.55,1.0,.66)'),
 // sen eftermiddag i öknen: turkos himmel, varmt dis och tunna moln
 3:skyGLSL.replace('vec3(.60,.79,.97),vec3(.085,.29,.76)','vec3(.72,.80,.80),vec3(.055,.30,.62)').replace('vec3(1.0,.80,.58),pow(1.-y,7.)*(.18+.62*pow(mu,3.))','vec3(1.12,.72,.46),pow(1.-y,6.)*(.46+.5*pow(mu,2.))').replace('smoothstep(.50,.72,n)','smoothstep(.55,.82,n)*.8').replace('vec3(.55,.62,.74),vec3(1.28,1.18,1.05)','vec3(.74,.55,.52),vec3(1.40,1.14,.90)'),
 // rymden: stjärnor, vintergatan och en stor jord med hav, land och moln
 4:skyGLSL.replace(/vec3 sky\(vec3 d,float disc\)\{[\s\S]*return c;\}/,`float st3(vec3 d,float k){vec3 a=abs(d);vec2 q=a.x>a.y&&a.x>a.z?d.yz/a.x+3.:a.y>a.z?d.xz/a.y+9.:d.xy/a.z+15.;q*=k;vec2 id=floor(q);float r=h2(id);vec2 o=fract(q)-.5-.6*(vec2(h2(id+7.),h2(id+13.))-.5);return step(.80,r)*smoothstep(.12,.0,length(o))*(.35+1.6*pow(h2(id+3.),4.))*(.75+.25*sin(time*1.7+r*90.));}
vec3 sky(vec3 d,float disc){float mu=max(dot(d,sun),0.);vec3 c=vec3(.006,.009,.022);
 c+=vec3(.86,.92,1.)*(st3(d,46.)*1.5+st3(d.zxy,92.)*.7);
 vec3 mw=normalize(vec3(.55,.62,-.56));float b=dot(d,mw),nb=fb(d.xz*2.6+d.y*1.7),n3=fb(d.zy*5.+d.x*3.);float band=exp(-b*b*16.);c+=band*(mix(vec3(.10,.07,.22),vec3(.42,.26,.40),nb)*smoothstep(.25,.8,nb)*.9+vec3(.03,.05,.10))*(1.-.7*smoothstep(.5,.75,n3));
 c+=vec3(.05,.16,.22)*pow(max(0.,dot(d,normalize(vec3(-.7,.5,.5)))),6.)*nb;
 vec3 e=normalize(vec3(.30,.40,.90));float R=.235,cd=dot(d,e);vec3 u=normalize(cross(vec3(.25,1.,.1),e)),v=cross(e,u);vec2 p=vec2(dot(d,u),dot(d,v))/R;float r=length(p);
 if(cd>0.){vec3 L=normalize(vec3(.72,.42,.75));if(r<1.){float z=sqrt(1.-r*r);vec3 n=vec3(p,z);float a=time*.012,ca=cos(a),sa=sin(a);vec3 q=vec3(n.x*ca+n.z*sa,n.y,n.z*ca-n.x*sa);float h=fb(q.xy*1.7+4.+q.z)*.6+fb(q.yz*1.9+q.x*.8)*.4;float land=smoothstep(.50,.53,h);float hh=fb(q.xy*7.+q.z*3.);
   vec3 g=mix(vec3(.05,.20,.05),vec3(.42,.32,.16),smoothstep(.35,.65,hh+.25*(1.-abs(q.y)*2.)*.5));g=mix(g,vec3(.85,.9,.95),smoothstep(.74,.86,abs(q.y)+.12*hh));vec3 oc=mix(vec3(.010,.055,.20),vec3(.03,.24,.38),smoothstep(.40,.50,h));vec3 s=mix(oc,g,max(land,smoothstep(.80,.88,abs(q.y)+.1*hh)));
   float cl=smoothstep(.50,.74,fb(q.xy*2.8+vec2(q.z*2.+time*.01,q.z))+.12*fb(q.yz*9.));s=mix(s,vec3(1.),cl*.9);float li=max(0.,dot(n,L));float sp=pow(max(0.,dot(reflect(-L,n),vec3(0.,0.,1.))),40.)*(1.-land)*(1.-cl);c=s*(li*1.55+.015)+vec3(1.,.9,.7)*sp*.8+vec3(.22,.50,1.1)*pow(1.-z,2.6)*(li*1.5+.06);c=mix(c,vec3(.25,.5,1.),smoothstep(.985,1.,r)*.3);}
  else{float li=clamp(dot(normalize(vec3(p,.2)),L)*.6+.5,0.,1.);c+=vec3(.16,.42,1.)*exp(-(r-1.)*15.)*.9*li;}}
 c+=vec3(1.,.95,.86)*(.28*pow(mu,260.)+.05*pow(mu,14.));c+=vec3(1.,.97,.9)*disc*smoothstep(.9990,.9994,mu)*30.;return c;}`)};
