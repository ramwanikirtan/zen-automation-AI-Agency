import{a as e,i as t,o as n,t as r}from"./zen-line.vUjXVaPn.js";var i=1100,a=10,o=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],s=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],c=e=>{let t=Math.hypot(...e)||1;return[e[0]/t,e[1]/t,e[2]/t]},l=(e,t)=>{let n=s(e,t);return c([e[0]-t[0]*n,e[1]-t[1]*n,e[2]-t[2]*n])},u=e=>e.map((t,n)=>c(o(e[Math.min(n+1,e.length-1)],e[Math.max(n-1,0)]))),d=`
  precision highp float;
  attribute vec3 pA, pB, pC, tA, tB, tC, nA, nB, nC;
  attribute float angle;
  uniform float uProgress, uTime, uRadius, uPull, uHalf, uBias;
  uniform vec2 uSize, uCentre, uPointer;
  varying vec3 vNormal;
  varying float vDepth;

  mat3 turn(float x, float y) {
    float cx = cos(x), sx = sin(x), cy = cos(y), sy = sin(y);
    return mat3(cy, sx * sy, -cx * sy, 0.0, cx, sx, sy, -sx * cy, cx * cy);
  }

  void main() {
    float ab = smoothstep(0.0, 0.6, uProgress);
    float bc = smoothstep(0.45, 1.0, uProgress);
    vec3 p = mix(mix(pA, pB, ab), pC, bc);
    vec3 t = normalize(mix(mix(tA, tB, ab), tC, bc) + vec3(0.0, 1e-4, 0.0));
    vec3 n = mix(mix(nA, nB, ab), nC, bc) + vec3(1e-4, 0.0, 0.0);

    // Only the wound part drifts. The ends keep still, so the exit never moves.
    float body = (1.0 - smoothstep(0.75, 1.15, p.y)) * smoothstep(-1.7, -1.1, p.x) * (1.0 - ab);
    mat3 r = turn(0.09 * sin(uTime * 0.31) * body, 0.2 * sin(uTime * 0.23) * body);
    p = r * p;
    t = r * t;
    n = r * n;

    // Near the pointer the strands give way a little.
    vec2 away = p.xy - uPointer;
    float near = exp(-dot(away, away) / 0.16) * uPull * body;
    p.xy += away * near * 0.45;
    p.z *= 1.0 + near * 0.35;

    n = normalize(n - t * dot(n, t));
    vec3 b = cross(t, n);
    vNormal = cos(angle) * n + sin(angle) * b;
    vDepth = p.z;
    p += vNormal * uRadius;

    vec2 px = uCentre + p.xy * uHalf * ${5 .toFixed(1)} / (${5 .toFixed(1)} - p.z);
    gl_Position = vec4(px.x / uSize.x * 2.0 - 1.0, 1.0 - px.y / uSize.y * 2.0, -p.z * 0.4 + uBias, 1.0);
  }
`,f=`
  precision highp float;
  uniform vec3 uPine, uMarigold;
  uniform float uCasing;
  varying vec3 vNormal;
  varying float vDepth;

  void main() {
    if (uCasing > 0.5) { gl_FragColor = vec4(uPine, 1.0); return; }
    // Matte: one soft key light from the upper left, no highlight.
    float key = dot(normalize(vNormal), normalize(vec3(-0.35, -0.6, 0.75))) * 0.5 + 0.5;
    float shade = mix(0.62, 1.04, smoothstep(0.15, 0.95, key));
    float depth = 0.24 + 0.76 * smoothstep(-0.95, 0.55, vDepth);
    gl_FragColor = vec4(mix(uPine, min(uMarigold * shade, vec3(1.0)), depth), 1.0);
  }
`;function p(o){let s=o.querySelector(`.art`),c=o.querySelector(`[data-hero-box]`),p=document.createElement(`canvas`),m=p.getContext(`webgl`,{antialias:!0,alpha:!0});if(!m)throw Error(`WebGL is not available`);let h=m,g=function(e){let t=e.createProgram();for(let[n,r]of[[e.VERTEX_SHADER,d],[e.FRAGMENT_SHADER,f]]){let i=e.createShader(n);e.shaderSource(i,r),e.compileShader(i),e.attachShader(t,i)}if(e.linkProgram(t),!e.getProgramParameter(t,e.LINK_STATUS))throw Error(e.getProgramInfoLog(t)??`WebGL program failed`);return t}(h);h.useProgram(g);let{attributes:_,index:v}=function(){let r=[e(`wide`,i),n(`wide`,i),t(`wide`,i)],o=r.map(u),s=[[],[],[]],c=[0,0,1];for(let e=0;e<i;e++)c=l(c,o[0][e]),s[0].push(c),s[1].push(l(c,o[1][e])),s[2].push(l(s[1][e],o[2][e]));let d=i*a,f=e=>{let t=new Float32Array(d*3);for(let n=0;n<d;n++)t.set(e[Math.floor(n/a)],n*3);return t},p={};[`A`,`B`,`C`].forEach((e,t)=>{p[`p${e}`]=f(r[t]),p[`t${e}`]=f(o[t]),p[`n${e}`]=f(s[t])});let m=new Float32Array(d),h=[];for(let e=0;e<i;e++)for(let t=0;t<a;t++){let n=e*a+t;if(m[n]=t/a*Math.PI*2,e<1099){let r=e*a+(t+1)%a;h.push(n,r,n+a,r,r+a,n+a)}}return p.angle=m,{attributes:p,index:new Uint16Array(h)}}();for(let[e,t]of Object.entries(_)){let n=h.getAttribLocation(g,e);h.bindBuffer(h.ARRAY_BUFFER,h.createBuffer()),h.bufferData(h.ARRAY_BUFFER,t,h.STATIC_DRAW),h.enableVertexAttribArray(n),h.vertexAttribPointer(n,e===`angle`?1:3,h.FLOAT,!1,0,0)}h.bindBuffer(h.ELEMENT_ARRAY_BUFFER,h.createBuffer()),h.bufferData(h.ELEMENT_ARRAY_BUFFER,v,h.STATIC_DRAW),h.enable(h.DEPTH_TEST),h.depthFunc(h.LEQUAL);let y=e=>h.getUniformLocation(g,e),b={progress:y(`uProgress`),time:y(`uTime`),pull:y(`uPull`),pointer:y(`uPointer`),half:y(`uHalf`),size:y(`uSize`),centre:y(`uCentre`),radius:y(`uRadius`),bias:y(`uBias`),casing:y(`uCasing`)};h.uniform3f(y(`uPine`),11/255,43/255,36/255),h.uniform3f(y(`uMarigold`),1,181/255,46/255);let x={progress:0,time:0,pull:0,x:0,y:0};function S(){h.clear(h.COLOR_BUFFER_BIT|h.DEPTH_BUFFER_BIT),h.uniform1f(b.progress,x.progress),h.uniform1f(b.time,x.time),h.uniform1f(b.pull,x.pull),h.uniform2f(b.pointer,x.x,x.y);for(let[e,t,n]of[[r.wide,0,0],[r.wide*1.7,.03,1]])h.uniform1f(b.radius,e),h.uniform1f(b.bias,t),h.uniform1f(b.casing,n),h.drawElements(h.TRIANGLES,v.length,h.UNSIGNED_SHORT,0)}function C(){let e=s.getBoundingClientRect(),t=c.getBoundingClientRect(),n=Math.min(Math.max(devicePixelRatio,1.5),1.75);p.width=Math.round(e.width*n),p.height=Math.round(e.height*n),h.viewport(0,0,p.width,p.height),h.uniform2f(b.size,e.width,e.height),h.uniform1f(b.half,t.width/2),h.uniform2f(b.centre,t.left-e.left+t.width/2,t.top-e.top+t.height/2)}let w=!0,T=0,E=0,D=0,O={x:0,y:0};function k(e){let t=Math.min(.05,E?(e-E)/1e3:0);E=e,x.time+=t;let n=1-Math.exp(-t*5);x.pull+=(D-x.pull)*n,x.x+=(O.x-x.x)*n,x.y+=(O.y-x.y)*n,S(),T=requestAnimationFrame(k)}function A(){cancelAnimationFrame(T),E=0,w&&!document.hidden&&`live`in s.dataset&&(T=requestAnimationFrame(k))}return o.addEventListener(`pointermove`,e=>{if(e.pointerType!==`mouse`)return;let t=c.getBoundingClientRect();O.x=(e.clientX-t.left)/t.width*2-1,O.y=(e.clientY-t.top)/t.height*2-1,D=1}),o.addEventListener(`pointerleave`,()=>D=0),document.addEventListener(`visibilitychange`,A),new IntersectionObserver(([e])=>{w=e.isIntersecting,A()}).observe(o),new ResizeObserver(()=>{C(),matchMedia(`(min-width: 900px)`).matches?s.dataset.live=``:delete s.dataset.live,`live`in s.dataset&&S(),A()}).observe(s),p.addEventListener(`webglcontextlost`,()=>{delete s.dataset.live,A()}),C(),s.append(p),S(),s.dataset.live=``,A(),{setProgress(e){x.progress=e}}}export{p as mountHeroLine};