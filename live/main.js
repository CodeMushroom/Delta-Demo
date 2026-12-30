(()=>{var n=e=>document.getElementById(e),d=n("world"),N=n("label");function Q(e){N.textContent="Stopped \xB7 "+e.message,console.error(e)}async function fe(){let e=d.getContext("webgl2",{alpha:!1,antialias:!0});if(!e)throw Error("Enable WebGL 2 in Chrome");let Y=await fetch("pool.wasm");if(!Y.ok)throw Error("Runtime unavailable");let b=(await WebAssembly.instantiate(await Y.arrayBuffer())).instance.exports,x=e.createProgram();for(let[t,r]of[[e.VERTEX_SHADER,`
 layout(location=0) in vec2 coord;
 layout(location=1) in vec3 field;
 out vec3 world,norm;
 uniform vec2 offset;
 uniform vec3 eye;
 uniform float yaw,aspect;
 uniform int layer;
 void main(){
  if(layer==0){vec2 t=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;gl_Position=vec4(t,1.,1.);world=vec3(t,1.);norm=vec3(0);return;}
  vec2 xz=offset+coord*48.;
  if(layer==2)xz=coord*vec2(192.,115.)-vec2(96.,18.);
  world=vec3(xz.x,layer==2?0.:field.x,xz.y);
  norm=vec3(field.y,1,field.z);
  vec3 a=world-eye;
  float x=a.x*cos(yaw)-a.z*sin(yaw),z=a.x*sin(yaw)+a.z*cos(yaw);
  float d=z*.9737-a.y*.228;
  gl_Position=vec4(1.64*x/aspect,1.64*(a.y*.9737+z*.228),1.002*d-.4,d);
 }`],[e.FRAGMENT_SHADER,`
 in vec3 world,norm;
 uniform vec3 eye;
 uniform int layer;
 uniform float clock,yaw,aspect;
 out vec4 color;
 float hash(vec2 p){vec3 p3=fract(p.xyx*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
 float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
 }
 void main(){
  vec3 mist=vec3(.98,.775,.581);
  if(layer==0){
    vec2 q=world.xy; q.x=q.x*aspect+yaw*1.64;
    float h=max(0.,q.y-.37);
    vec3 sky=mix(mist,vec3(.195,.44,.61),smoothstep(.0,.68,h));
    float glow=length(q-vec2(.55,.64));
    vec2 u=q*vec2(3.,13.)+vec2(clock*.015,0.);
    float wisps=smoothstep(.51,.84,.67*noise(u)+.33*noise(u*2.7));
    sky=mix(sky,vec3(1.,.9,.8),wisps*.6);
    color=vec4(sky+vec3(1.,.77,.46)*(.075/(.08+glow)+1.-smoothstep(.055,.059,glow)),1.);
    return;
  }
  vec3 v=world-eye;
  vec3 c;
  if(layer==2){
    float wave=noise(world.xz*vec2(.7,6.)+clock*.48);
    float shine=pow(max(0.,1.-abs(v.x/max(1.,v.z)-.335)*3.),6.);
    c=mix(vec3(.03,.195,.235),vec3(.48,.72,.74),.56*wave+smoothstep(7.,120.,v.z)*.5);
    c+=vec3(1.,.78,.42)*shine*smoothstep(.44,.84,wave);
  } else {
    vec3 n=normalize(norm);
    float sun=max(0.,dot(n,normalize(vec3(.86,.54,.34))));
    float grit=noise(world.xz*2.+world.y*.4)*.65+noise(world.xz*9.)*.35;
    float ridge=smoothstep(.37,.8,n.y+grit*.13);
    vec3 cliff=mix(vec3(.14,.105,.13),vec3(.48,.351,.27),grit);
    vec3 grass=mix(vec3(.085,.17,.14),vec3(.49,.515,.25),grit);
    c=mix(cliff,grass,ridge*(1.-smoothstep(9.,17.,world.y)));
    c=mix(c,vec3(.9,.91,.94),smoothstep(15.,19.,world.y+grit*5.-(1.-n.y)*8.));
    c*=vec3(.48,.62,.77)+vec3(1.23,.99,.68)*sun;
    c+=vec3(.04,.055,.08);
    if(layer==3)c=mix(c,vec3(1.,.42,.03),.58);
  }
  float fog=1.-exp(-.00031*dot(v,v));
  color=vec4(mix(c,mist,fog),1.);
 }`]]){let o=e.createShader(t);if(e.shaderSource(o,`#version 300 es
precision highp float;precision highp int;
`+r),e.compileShader(o),!e.getShaderParameter(o,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(o));e.attachShader(x,o)}if(e.linkProgram(x),!e.getProgramParameter(x,e.LINK_STATUS))throw Error(e.getProgramInfoLog(x));e.useProgram(x),e.enable(e.DEPTH_TEST);let y=t=>e.getUniformLocation(x,t),z=y("layer"),Z=y("offset"),ee=y("eye"),te=y("yaw"),oe=y("aspect"),re=y("clock");function R(t,r=e.ARRAY_BUFFER){let o=e.createBuffer();return e.bindBuffer(r,o),e.bufferData(r,t,e.STATIC_DRAW),o}function P(t){let r=[],o=[];for(let a=0;a<=t;a++)for(let l=0;l<=t;l++)r.push(l/t,a/t);for(let a=0;a<t;a++)for(let l=0;l<t;l++){let c=a*(t+1)+l,h=c+t+1;o.push(c,h,c+1,c+1,h,h+1)}return{xy:R(new Float32Array(r)),index:R(new Uint16Array(o),e.ELEMENT_ARRAY_BUFFER),count:o.length}}let ae=P(12),ie=P(144),ne=P(1),S=Array(17),B=new Worker("terrain.js"),V=[];for(let t=0;t<8;t++)V.push(n("tiles").appendChild(document.createElement("i")));function H(t,r){e.bindBuffer(e.ARRAY_BUFFER,t.xy),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),r?(e.bindBuffer(e.ARRAY_BUFFER,r),e.enableVertexAttribArray(1),e.vertexAttribPointer(1,3,e.FLOAT,!1,0,0)):e.disableVertexAttribArray(1),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.index),e.drawElements(e.TRIANGLES,t.count,e.UNSIGNED_SHORT,0)}let i,s,p="early",g=!1,f=0,L=0,w=0,I=0,A=0,U=0,D=0,G=0,F=0,u=[],j=0,T=0,M=!1,_=!1,O=4200;function X(t){s={seed:t,lo:[],hi:[],ready:0,uploaded:0},B.postMessage(t)}B.onmessage=({data:{seed:t,i:r,n:o,data:a}})=>{t===s.seed&&(o===12?s.lo[r]=R(a):(s.hi[r]=a,s.ready++))},B.onerror=()=>Q(Error("Terrain worker stopped")),X(1);function q(t,r){let o=0;for(let a=0;a<r&&t.uploaded<t.ready;a++){let l=t.uploaded,c=b.reserve(t.seed*8+l);if(!c)break;let h=t.hi[l];if(S[c]?(e.bindBuffer(e.ARRAY_BUFFER,S[c]),e.bufferData(e.ARRAY_BUFFER,h,e.DYNAMIC_DRAW)):S[c]=R(h),!b.finish(!0))throw Error("Page ticket expired");o+=h.byteLength,t.hi[l]=null,t.uploaded++}return o}function le(){u=[],F=0,T=0,M=!1,n("fallback").textContent="\u2014",n("peak").textContent="\u2014",n("time").textContent="\u2014"}let ce={early:"Upload one page per frame starting 250 ms before the cut.",one:"Wait for the cut, then upload one page per frame. Watch the amber tiles turn green.",all:"Upload all eight pages on the cut. Watch peak upload size and the frame graph."};function K(t){p=t,le();for(let r of document.querySelectorAll("[data-mode]"))r.setAttribute("aria-pressed",r.dataset.mode===p);n("explain").textContent=ce[p],i&&(_=!0,g&&n("pause").click())}for(let t of document.querySelectorAll("[data-mode]"))t.onclick=()=>K(t.dataset.mode);K(p),n("pause").onclick=()=>{g=!g,n("pause").textContent=g?"Resume":"Pause",w=0},n("next").onclick=()=>{_=!0,g&&n("pause").click()},d.onpointerdown=t=>{d.setPointerCapture(t.pointerId),U=t.clientX},d.onpointermove=t=>{d.hasPointerCapture(t.pointerId)&&(D=Math.max(-.6,Math.min(.6,D+(U-t.clientX)*.003)),U=t.clientX)},document.addEventListener("visibilitychange",()=>w=0);let E=n("plot"),k=E.getContext("2d");function se(){E.width=E.clientWidth,E.height=64;let t=60/Math.max(35,...u),r=E.width/180;k.fillStyle="#546776",k.fillRect(0,63-16.667*t,E.width,1),u.forEach((o,a)=>{k.fillStyle=o>16.667?"#ffa969":"#76e1c2",k.fillRect((180-u.length+a)*r,64-o*t,Math.max(1,r-1),o*t)}),u.length&&(n("time").textContent=u.slice().sort((o,a)=>o-a)[Math.ceil(u.length*.95)-1].toFixed(1)+" ms"),n("peak").textContent=(F/1048576).toFixed(2)+" MiB",n("status").textContent="Cut "+I+" \xB7 "+b.evictions()+" evictions \xB7 "+Math.max(0,(A-f)/1e3).toFixed(1)+" s"}function C(t){if(g||document.hidden){requestAnimationFrame(C);return}let r=w?t-w:0;if(w=t,f+=r,i&&r>0&&(u.push(r),u.length>180&&u.shift(),M&&(T+=r)),e.isContextLost()){N.textContent="Graphics connection lost \uFFFD Reload to restart";return}if(!i&&s.ready<8){requestAnimationFrame(C);return}_&&i.uploaded===8&&s.ready===8&&s.uploaded===0&&(A=f+(p==="early"?250:0),_=!1);let o=0;if(i&&i.uploaded<8&&(o+=q(i,p==="all"?8:1)),i&&p==="early"&&s.ready===8&&f>=A-250&&f<A&&(o+=q(s,1)),!i||f>=A&&i.uploaded===8&&s.ready===8){let m=!i;i&&i.lo.forEach(v=>e.deleteBuffer(v)),i=s,I++,j=f,A=f+O,T=0,M=!1,o+=q(i,m||p==="all"?8:1),X(i.seed+1),m&&(o=0,w=0)}F=Math.max(F,o);let a=Math.min(1.6,devicePixelRatio),l=Math.floor(d.clientWidth*a),c=Math.floor(d.clientHeight*a);(d.width!==l||d.height!==c)&&(d.width=l,d.height=c),e.viewport(0,0,l,c),e.clear(e.DEPTH_BUFFER_BIT),G=(f-j)/O;let h=.6+Math.min(1,G)*13,$=h+(i.seed%32+1)*139,J=8*Math.sin($*.052)+3*Math.sin($*.094);e.uniform3f(ee,J,10+Math.sin(f*.001),h),e.uniform1f(te,D-J*.018+.055*Math.cos(f*42e-5)),e.uniform1f(oe,l/c),e.uniform1f(re,f/1e3),e.disableVertexAttribArray(0),e.disableVertexAttribArray(1),e.disable(e.DEPTH_TEST),e.uniform1i(z,0),e.drawArrays(e.TRIANGLES,0,3),e.enable(e.DEPTH_TEST);let W=0;for(let m=0;m<8;m++){let v=b.resolve(i.seed*8+m);e.uniform1i(z,v||!n("debug").checked?1:3),e.uniform2f(Z,(m%4-2)*48,Math.floor(m/4)*48),H(v?ie:ae,v?S[v]:i.lo[m]),V[m].className=v?"ready":"",v&&W++}if(e.uniform1i(z,2),H(ne),!b.advance(++L))throw Error("Invalid frame");if((L===1||o>0)&&e.getError())throw Error("WebGL draw failed");M=W<8,n("detail").textContent=W+" / 8",n("fallback").textContent=Math.round(T)+" ms",N.textContent="RELAY  /  VALLEY "+String(I).padStart(2,"0"),(L%5===1||o)&&se(),requestAnimationFrame(C)}requestAnimationFrame(C)}fe().catch(Q);})();
