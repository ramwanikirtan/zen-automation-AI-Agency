/* Raked-sand garden, drawn live in WebGL2. One full-screen quad, no libraries. */
const GARDEN = {
  eye: [0, 1.75, 0], pitch: -0.045, fov: 1.55,
  stones: [ // x, z, radius, height
    [-2.55, 8.9, .42, .30], [-0.42, 7.5, .36, .24], [2.75, 9.3, .64, .50], [0.95, 13.2, .70, .52]
  ]
};
const FRAG = `#version 300 es
precision highp float;
out vec4 o; uniform vec2 R; uniform float T,L,F,H; uniform vec2 M; uniform vec4 S[4]; uniform float P[4];
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){p+=.00371;vec2 i=floor(p),f=clamp(p-i,0.,1.);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return noise(p)*.55+noise(p*2.1+7.)*.28+noise(p*4.3+3.)*.17;}
// distance field of the rake: rings round each stone, long rows elsewhere
vec2 field(vec2 p){
  float rows=p.x*.96+.55*sin(p.y*.23+.6)+.16*sin(p.y*.61);
  float best=rows, id=-1.;
  float e=0.;
  for(int i=0;i<4;i++){float d=length(p-S[i].xy); float w=S[i].z*2.75; 
    if(d<w){best=d;id=float(i);} }
  return vec2(best,id);
}
float groove(float v,float px){
  float f=7.2; float s=.5+.5*cos(v*f*6.2832); s=pow(s,.72);
  float a=1.-smoothstep(.12,.55,px*f); return s*a+.5*(1.-a);
}
float height(vec2 p,float px){
  vec2 a=field(p); float eg=1.; for(int i=0;i<4;i++) eg*=smoothstep(.0,.05+px*2.5,abs(length(p-S[i].xy)-S[i].z*2.75)); float h=mix(.5,groove(a.x,px),eg)*.034;
  h+=(fbm(p*.7)-.5)*.10;
  for(int i=0;i<4;i++){float d=length(p-S[i].xy),w=S[i].z*2.75;  h+=.03*exp(-pow(max(d-S[i].z,0.)/.07,2.));}
  return h;
}
vec3 pal(vec3 n,vec3 d,vec3 m){return L<.5?mix(n,d,smoothstep(0.,1.,L*2.)):mix(d,m,smoothstep(0.,1.,L*2.-1.));}
vec3 sky(vec3 rd){
  float y=max(rd.y,0.);
  vec3 top=pal(vec3(.030,.035,.085),vec3(.085,.075,.19),vec3(.36,.50,.72));
  vec3 mid=pal(vec3(.055,.075,.17),vec3(.36,.20,.34),vec3(.72,.74,.80));
  vec3 hor=pal(vec3(.13,.17,.32),vec3(1.06,.50,.30),vec3(1.0,.86,.72));
  vec3 c=mix(hor,mid,smoothstep(0.,.20,y)); c=mix(c,top,smoothstep(.10,.55,y));
  vec3 sd=normalize(vec3(.42,.035,1.)); float s=max(dot(rd,sd),0.);
  c+=pal(vec3(.05,.07,.13),vec3(.95,.42,.16),vec3(.5,.36,.2))*(pow(s,9.)*.32+pow(s,60.)*.35);
  vec2 sg=rd.xy/rd.z*70.,si=floor(sg); float hs=hash(si); vec2 so=vec2(hash(si+3.1),hash(si+8.7))*.7+.15;
  float st=step(.968,hs)*(1.-smoothstep(.0,.075,length(fract(sg)-so)))*smoothstep(.05,.3,y)*(1.-smoothstep(0.,.42,L)); c+=st*(.25+.75*hash(si+1.7))*vec3(.8,.88,1.);
  return c;
}
void main(){
  vec2 uv=(gl_FragCoord.xy-vec2(.5*R.x,H*R.y))/R.y;
  float cp=cos(F),sp=sin(F);
  vec3 ro=vec3(M.x*.10,1.75+M.y*.05,0.); vec3 rd=normalize(vec3(uv,1.55)); 
  vec3 ld=normalize(vec3(.42,.20+.16*L,1.));
  vec3 lc=pal(vec3(.36,.48,.86),vec3(1.65,.78,.42),vec3(1.5,1.22,.98));
  vec3 am=pal(vec3(.055,.075,.155),vec3(.22,.15,.25),vec3(.44,.47,.55));
  vec3 c=sky(rd);
  // far hills
  float az=rd.x/rd.z; float h1=.030+.055*noise(vec2(az*2.2+4.,1.))+.012*noise(vec2(az*9.,3.));
  float h2=.012+.034*noise(vec2(az*3.6+11.,5.))+.008*noise(vec2(az*14.,8.));
  float el=rd.y/rd.z;
  vec3 hz=sky(normalize(vec3(rd.x,.012,rd.z)));
  vec3 hill=pal(vec3(.045,.06,.14),vec3(.30,.16,.27),vec3(.50,.54,.64));
  if(el>0.){ c=mix(c,mix(hill,hz,.52+.40*smoothstep(.05,.0,el)),smoothstep(h1+.0015,h1-.0015,el)); c=mix(c,mix(hill,hz,.24+.72*smoothstep(.026,.0,el)),smoothstep(h2+.0012,h2-.0012,el)); }
  float tP=rd.y<0.?-ro.y/rd.y:1e5; 
  // stones
  float tS=1e5; vec3 nS=vec3(0); int hi=-1;
  for(int i=0;i<4;i++){ vec3 r=vec3(S[i].z,S[i].w,S[i].z*.86); vec3 ce=vec3(S[i].x,S[i].w*.42,S[i].y);
    vec3 a=(ro-ce)/r,b=rd/r; float A=dot(b,b),B=dot(a,b),C=dot(a,a)-1.; float D=B*B-A*C;
    if(D>0.){float t=(-B-sqrt(D))/A; if(t>0.&&t<tS&&(ro+rd*t).y>0.){tS=t;nS=normalize((ro+rd*t-ce)/(r*r));hi=i;}} }
  if(rd.y<-.0005||tS<1e4){
    if(tS<tP){
      vec3 p=ro+rd*tS; vec3 q=p*9.+float(hi)*5.; 
      vec3 n=normalize(nS+.16*(vec3(noise(q.xy),noise(q.yz),noise(q.zx))-.5));
      float df=max(dot(n,ld),0.); float wr=max(dot(n,ld)*.6+.4,0.);
      float sp1=hash(floor(p.xy*150.+p.z*60.)); vec3 base=pal(vec3(.13,.15,.23),vec3(.20,.165,.195),vec3(.34,.345,.37))*(.62+.62*fbm(p.xz*5.+p.y*4.))*(.86+.30*sp1);
      float rim=pow(1.-max(dot(n,-rd),0.),2.2);
      vec3 g=am*base*3.2*(.55+.45*n.y)+lc*base*(df*1.5+.18*wr)+lc*rim*.62*smoothstep(-.25,.55,dot(n,ld));
      g*=mix(.35,1.,smoothstep(0.,.16,p.y)); c=g;
      g=mix(g,hz,1.-exp(-tS*.012)); c=g;
    } else {
      vec3 p=ro+rd*tP; vec2 q=p.xz; float px=tP*tP/(ro.y*R.y*1.55); px=min(px,tP/R.y*3.); px=max(px, tP/(R.y*1.55));
      float e=max(.006,px*.6); float h0=height(q,px),hx=height(q+vec2(e,0),px),hy=height(q+vec2(0,e),px);
      vec3 n=normalize(vec3(-(hx-h0)/e,1.,-(hy-h0)/e));
      float sh=1.,ao=1.;
      for(int i=0;i<4;i++){ vec3 r=vec3(S[i].z,S[i].w,S[i].z*.86),ce=vec3(S[i].x,S[i].w*.42,S[i].y);
        vec3 a=(p-ce)/r,b=ld/r; float t=max(-dot(a,b)/dot(b,b),0.); float d=length(a+b*t); 
        sh*=t>0.?smoothstep(.86,1.10+t*.13,d):1.; ao*=1.-.55*exp(-pow(max(length((q-S[i].xy)/S[i].z)-.9,0.)*2.4,2.)); }
      float gr=(hash(floor(q*420.))-.5)*exp(-tP*.22);
      vec3 sand=pal(vec3(.52,.58,.78),vec3(.80,.66,.66),vec3(.93,.87,.80))*(1.+gr*.16);
      float df=max(dot(n,ld),0.)/max(ld.y,.01)*.42; df=min(df,1.7);
      vec3 hv=normalize(ld-rd); float sp2=pow(max(dot(n,hv),0.),26.);
      vec3 g=sand*(am*1.55*ao*(.7+.3*(h0/.05))+lc*df*sh*.50)+lc*sp2*sh*.20;
      // finished-job pulse: light runs outward along the rings
      for(int i=0;i<4;i++){ float d=length(q-S[i].xy),w=S[i].z*2.75,rr=S[i].z+(w-S[i].z)*P[i]*1.15; float k=exp(-pow((d-rr)/.10,2.))*step(d,w)*(1.-P[i])*step(.001,P[i]);
        g+=vec3(1.5,.62,.34)*k*(.35+groove(d,px))*1.1; }
      float fog=1.-exp(-pow(tP*.030,1.5)); c=mix(g,hz,clamp(fog,0.,1.));
    }
  }
  c=c/(1.+max(max(c.r,c.g),c.b)*.16); c=pow(max(c,0.),vec3(.88));
  c+=(hash(gl_FragCoord.xy+fract(T))-.5)*.012;
  o=vec4(c,1.);
}`;
function garden(cv, opt){
  const g = cv.getContext('webgl2', {antialias:false, alpha:false, powerPreference:'high-performance', preserveDrawingBuffer:!!opt.keep}); if(!g) return null;
  const sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS)){console.error(g.getShaderInfoLog(x));return null}return x};
  const v=sh(g.VERTEX_SHADER,'#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}'), f=sh(g.FRAGMENT_SHADER,FRAG); if(!v||!f) return null;
  const pr=g.createProgram();g.attachShader(pr,v);g.attachShader(pr,f);g.linkProgram(pr);if(!g.getProgramParameter(pr,g.LINK_STATUS))return null;g.useProgram(pr);g.bindVertexArray(g.createVertexArray());
  const u=n=>g.getUniformLocation(pr,n), U={R:u('R'),T:u('T'),L:u('L'),H:u('H'),M:u('M'),S:u('S'),P:u('P')};
  return { draw(s){ g.viewport(0,0,cv.width,cv.height); g.uniform2f(U.R,cv.width,cv.height); g.uniform1f(U.T,s.t||0); g.uniform1f(U.L,s.light); g.uniform1f(U.H,s.horizon); g.uniform2f(U.M,s.mx||0,s.my||0); g.uniform4fv(U.S,s.stones.flat()); g.uniform1fv(U.P,s.pulse||[0,0,0,0]); g.drawArrays(g.TRIANGLES,0,3); } };
}

export { GARDEN, FRAG, garden };
