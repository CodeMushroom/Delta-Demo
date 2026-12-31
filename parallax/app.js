(()=>{var c=g=>document.querySelector(g),a=c("#game"),x=c("#cad"),D=c("#state");async function Y(){let{instance:g}=await WebAssembly.instantiate(await(await fetch("parallax.wasm")).arrayBuffer()),f=g.exports,o=a.getContext("webgl2",{antialias:!0,alpha:!0});if(!o)throw Error("Enable WebGL 2 to view Parallax");let v=o.createProgram();function C(t,e){let n=o.createShader(t);if(o.shaderSource(n,`#version 300 es
`+e),o.compileShader(n),!o.getShaderParameter(n,o.COMPILE_STATUS))throw Error(o.getShaderInfoLog(n));o.attachShader(v,n)}if(C(o.VERTEX_SHADER,`
layout(location=0) in vec4 vertex;
uniform mat4 clip;
out vec3 p;
flat out int face;
void main(){
 p=vertex.xyz*1000.;
 face=int(vertex.w);
 gl_Position=clip*vec4(vertex.xyz,1.);
 gl_Position.z=2.*gl_Position.z-gl_Position.w;
}`),C(o.FRAGMENT_SHADER,`
precision highp float;
in vec3 p;
flat in int face;
uniform vec3 eye;
uniform float radius;
out vec4 result;
float band(float x,float width){return exp(-x*x/(width*width));}
void main(){
 vec2 edge=vec2(50.,30.)-abs(p.xy);
 float bore=length(p.xy)-radius;
 float rim=min(min(edge.x,edge.y),bore);
 vec3 n=normalize(cross(dFdx(p),dFdy(p)));
 if(face==3)n=vec3(-normalize(p.xy),0.);
 if(face==0||face==2){
 vec2 dir=bore<min(edge.x,edge.y)?-normalize(p.xy):(edge.x<edge.y?vec2(sign(p.x),0.):vec2(0.,sign(p.y)));
 n=normalize(n+vec3(dir,0.)*.64*(1.-smoothstep(0.,.48,rim)));
 }
 vec3 v=normalize(eye-p),r=reflect(-v,n);
 float stripe=r.x+.65*r.y+.28*r.z;
 float light=.58+.32*n.z+.15*n.x-.14*n.y;
 light+=.39*band(stripe+.06,.23)+.32*band(stripe-.64,.09)-.24*band(stripe-.39,.21);
 float grain=fract(sin(dot(floor((face==1?vec2(p.x+p.y,p.z):p.xy)*vec2(.24,28.)),vec2(12.9898,78.233)))*43758.54);
 vec3 metal=vec3(.94,.565,.32)*light+vec3(.10,.115,.14);
 metal+=.05*(grain-.5);
 metal+=vec3(.13,.18,.22)*band(stripe+.06,.195);
 if(face==3)metal*=.41+.36*smoothstep(-5.,5.,p.z);
 float bevel=face==1||face==3?5.-abs(p.z):rim;
 float outline=1.-smoothstep(.02,max(.12,fwidth(bevel)*1.35),bevel);
 metal=mix(metal,vec3(1.,.85,.63),.72*outline);
 result=vec4(metal,1.);
}`),o.linkProgram(v),!o.getProgramParameter(v,o.LINK_STATUS))throw Error(o.getProgramInfoLog(v));o.useProgram(v),o.enable(o.DEPTH_TEST),o.enable(o.CULL_FACE),o.bindBuffer(o.ARRAY_BUFFER,o.createBuffer()),o.enableVertexAttribArray(0),o.vertexAttribPointer(0,4,o.FLOAT,!1,0,0);let M=t=>o.getUniformLocation(v,t),R=f.info(3)*3,y=.56,u=.69,w=1,S,m=1,s,P=(t,e)=>new Float32Array(f.memory.buffer,t,e).slice();function _(t,e){let n=t.width=Math.max(1,Math.round(t.clientWidth*m)),i=t.height=Math.max(1,Math.round(t.clientHeight*m));return P(f.lens(e,n,i,y,u,e?1:w),16)}function F(){document.querySelectorAll(".marker").forEach(t=>t.hidden=!0),c("#read").textContent="Click either view to inspect XYZ"}function A(){F();let t=_(a,0);o.viewport(0,0,a.width,a.height),o.clear(o.COLOR_BUFFER_BIT|o.DEPTH_BUFFER_BIT),o.uniformMatrix4fv(M("clip"),!1,t);let e=148/w/Math.min(1.42,a.width/a.height)/.54;o.uniform3f(M("eye"),Math.sin(y)*Math.cos(u)*e,-Math.cos(y)*Math.cos(u)*e,Math.sin(u)*e),o.uniform1f(M("radius"),S/2),o.drawArrays(o.TRIANGLES,0,R)}function U(){let t=_(x,1),e=x.getContext("2d"),n=t[0]*x.width/2e3/m,i=n*50,r=n*30,h=n*S/2;e.translate(x.width/2,x.height/2),e.scale(m,m),e.lineWidth=1.4,e.strokeStyle="#c1eaff",e.fillStyle="#448ed54a",e.beginPath(),e.rect(-i,-r,2*i,2*r),e.moveTo(h,0),e.arc(0,0,h,0,Math.PI*2),e.fill("evenodd"),e.stroke();function l(k,d,z,b){e.beginPath(),e.moveTo(k,d),e.lineTo(z,b),e.stroke()}e.setLineDash([10,4,2,4]),e.lineWidth=1,e.strokeStyle="#74bfdf",l(-i-10,0,i+10,0),l(0,-r-10,0,r+10),e.setLineDash([]),e.font="bold 13px Consolas,monospace",e.textAlign="center",e.textBaseline="middle",e.strokeStyle=e.fillStyle="#a2dfff";function I(k,d,z){for(let b of[-1,1]){let p=k*b;l(p,d+5,p,d+30),l(p,d+23,b*23,d+23),l(p,d+23,p-6*b,d+20),l(p,d+23,p-6*b,d+26)}e.fillText(z,0,d+23)}I(i,r,"100"),e.save(),e.rotate(-Math.PI/2),I(r,i,"60"),e.restore(),e.fillStyle=e.strokeStyle="#ffbc83",e.lineWidth=1.6,e.beginPath(),e.arc(0,0,h,0,2*Math.PI),e.stroke();let B=h*Math.SQRT1_2;l(B,-B,i*.64,-r-22),l(i*.64,-r-22,i*.64+12,-r-22),e.textAlign="left",e.fillText("\xD8 "+S,i*.64+16,-r-22)}function T(){m=Math.min(2,devicePixelRatio||1),S=f.info(0),o.bufferData(o.ARRAY_BUFFER,P(f.mesh(),R*4),o.STATIC_DRAW),A(),U(),c("#rev").textContent=f.info(2),c("#volume").textContent=(f.info(1)/1e3).toFixed(3),c("#undo").disabled=!f.info(4),c("#redo").disabled=!f.info(5),document.querySelectorAll("#sizes button").forEach((t,e)=>t.setAttribute("aria-pressed",S===[10,24,40][e]))}function E(t){f.change(t)&&T()}document.querySelectorAll("#sizes button").forEach((t,e)=>t.onclick=()=>E(e)),c("#undo").onclick=()=>E(3),c("#redo").onclick=()=>E(4),c("#reset").onclick=()=>{y=.56,u=.69,w=1,A()},onkeydown=t=>{(t.ctrlKey||t.metaKey)&&["z","y"].includes(t.key.toLowerCase())&&(t.preventDefault(),E(t.shiftKey||t.key==="y"?4:3))};function L(t,e){let n=t.getBoundingClientRect();F();let i=f.probe(t===a?0:1,(e.clientX-n.left)*t.width/n.width,(e.clientY-n.top)*t.height/n.height);if(!i){c("#read").textContent="No surface here \xB7 Try a solid area";return}let r=P(i,7);document.querySelectorAll(".marker").forEach((h,l)=>{h.hidden=!1,h.style.left=r[2*l]/m+"px",h.style.top=r[2*l+1]/m+"px"}),c("#read").textContent=["X","Y","Z"].map((h,l)=>h+" "+r[l+4].toFixed(2)).join("   ")+" mm"}a.onpointerdown=t=>{a.setPointerCapture(t.pointerId),s={x:t.clientX,y:t.clientY,a:y,p:u,moved:!1}},a.onpointermove=t=>{if(!s)return;let e=t.clientX-s.x,n=t.clientY-s.y;Math.hypot(e,n)>3&&(s.moved=!0),s.moved&&(y=s.a-e*.008,u=Math.max(-1.52,Math.min(1.52,s.p+n*.008)),A())},a.onpointerup=t=>{s&&!s.moved&&L(a,t),s=null},a.onpointercancel=()=>s=null,a.onwheel=t=>{t.preventDefault(),w=Math.min(2.1,Math.max(.6,w*Math.exp(-t.deltaY*.001))),A()},x.onclick=t=>L(x,t),T(),D.textContent="\u25CF Live \xB7 Linked views",new ResizeObserver(T).observe(a.parentElement)}Y().catch(g=>{D.textContent=g.message,console.error(g)});})();
