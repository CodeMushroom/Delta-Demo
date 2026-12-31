const $=t=>document.querySelector(t),canvas=$("canvas"),stats=$("output");async function start(){const t=canvas.getContext("webgl2",{antialias:!1,alpha:!1});if(!t)throw Error("WebGL 2 required");const[St,dt]=await Promise.all([fetch("grove.bin"),fetch("fir.bin").then(e=>e.arrayBuffer())]);if(dt.byteLength!==913440)throw Error("Missing foliage meshes");const Z=await St.arrayBuffer();if(Z.byteLength!==10004002)throw Error("Incomplete forest. Reload to retry.");const g=new Int16Array(Z,0,1002001),B=t.createProgram();function ht(e,r){const n=t.createShader(e);if(t.shaderSource(n,`#version 300 es
precision highp float;precision highp int;
`+r),t.compileShader(n),!t.getShaderParameter(n,t.COMPILE_STATUS))throw Error(t.getShaderInfoLog(n));t.attachShader(B,n)}if(ht(t.VERTEX_SHADER,`
layout(location=0) in vec4 record;
layout(location=1) in vec4 limb;
uniform vec3 eye,forward,side;
uniform float aspect,t,wind;
uniform int mode;
out vec3 col;
out float fog,flutter;
void main(){
 vec3 pos;
 flutter=0.;
 if(mode==0){
   int x=gl_VertexID%1001,y=gl_VertexID/1001;
   pos=vec3(float(x)*5.-2500.,float(y)*5.-450.,record.x/16.);
   col=vec3(.155,.172,.118)+record.y*.00038*vec3(1.,.78,.34);
 }else{
   vec3 root=vec3(record.xy/13.-vec2(2500,450),(record.z-32768.)/16.-.23);
   float height=mod(record.w,256.)/6.;
   float kind=mod(floor(record.w/256.),16.);
   float light=floor(record.w/4096.)/15.;
   float noise=fract(dot(root.xy,vec2(.3241,.1738)));
   bool nearTree=mode<0;
   float z=limb.z/28000.;
   float phase=dot(root.xy,vec2(.069,.026))-t*1.1;
   float gust=.54+.28*sin(phase)+.18*sin(.42*phase+.042*root.y-t*.43);
   float sway=sin(t*(2.9-.033*height)+noise*6.28);
   float bend=wind*z*z*(.102*gust+.021*sway+.012*sin(phase*2.7));
   float flex=wind*z*z*.016*sin(phase+t*2.3+noise*13.);
   flutter=wind*z*(gust+.28)*sin(phase*3.+t*6.+noise*17.);
   float a=noise*6.283185;
   vec2 branch=mat2(cos(a),sin(a),-sin(a),cos(a))*limb.xy/28000.;
   pos=root+height*vec3(branch+vec2(bend,.32*bend+flex),z-.5*bend*bend+length(branch)*flutter*.07);
   vec3 tint=kind<8.?mix(vec3(.19,.305,.237),vec3(.38,.431,.19),kind*.122):mix(vec3(.92,.416,.093),vec3(1.,.75,.23),(kind-8.)*.5);
   col=mix(vec3(.044,.089,.092),tint*(.68+.39*noise),.29+.71*light)*(.67+.44*z);
   if(nearTree)col*=clamp(limb.w/(kind<8.?2350.:5700.),.32,1.52)*(.9+branch.x*1.7);
   else col*=limb.w/10000.*(.92+branch.x*2.2);
 }
 vec3 d=pos-eye;
 float depth=dot(d,forward);
 gl_Position=vec4(dot(d,side)*2.97/aspect,dot(d,cross(side,forward))*2.97,depth*1.00014-1.,depth);
 fog=1.-exp(-max(depth,0.)*.00054);
}`),ht(t.FRAGMENT_SHADER,`

uniform int mode;
in vec3 col;
in float fog,flutter;
out vec4 pixel;
void main(){
 vec3 c=col;
 if(mode==0){
   c*=.88+.12*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));
 }
 pixel=vec4(mix(c,vec3(.763,.806,.824),fog),1);
}`),t.linkProgram(B),!t.getProgramParameter(B,t.LINK_STATUS))throw Error(t.getProgramInfoLog(B));t.useProgram(B);const I=e=>t.getUniformLocation(B,e),H=I("mode"),_t=I("t"),Ft=I("wind");t.enable(t.DEPTH_TEST),t.clearColor(.763,.806,.824,1);function P(e,r){t.bindBuffer(e,t.createBuffer()),t.bufferData(e,r,t.STATIC_DRAW)}const ut=t.createVertexArray();t.bindVertexArray(ut);const tt=new Int16Array(g.length*2);for(let e=0;e<g.length;e++)tt[e*2]=g[e],tt[e*2+1]=e%1001===1e3?0:Math.max(-100,Math.min(180,g[e]-g[e+1]+36));P(t.ARRAY_BUFFER,tt),t.enableVertexAttribArray(0),t.vertexAttribPointer(0,2,t.SHORT,!1,4,0);const p=new Uint32Array(6e6);for(let e=0,r=0;e<1e3;e++)for(let n=0;n<1e3;n++){const o=e*1001+n;p[r++]=o,p[r++]=o+1,p[r++]=o+1002,p[r++]=o,p[r++]=o+1002,p[r++]=o+1001}P(t.ELEMENT_ARRAY_BUFFER,p);const et=t.createVertexArray();t.bindVertexArray(et);const rt=new Uint16Array(Z,g.byteLength),b=new Uint16Array(rt.length),G=[];for(let e=0;e<20;e++)for(let r=0;r<20;r++){let n=1/0,o=-1/0;const a=((e>>1)*10+(r>>1))*1e4+e%2*5e3+r%2*50;for(let s=0;s<50;s++){const d=(a+s*100)*4;b.set(rt.subarray(d,d+200),G.length*1e4+s*200);for(let c=d+2;c<d+200;c+=4){const h=(rt[c]-32768)/16;n=Math.min(n,h),o=Math.max(o,h+38)}}G.push([250*r-2375,250*e-325,(n+o)/2,Math.hypot(190,(o-n)/2)])}P(t.ARRAY_BUFFER,b),t.enableVertexAttribArray(0),t.vertexAttribDivisor(0,1);const Tt=t.getParameter(t.ARRAY_BUFFER_BINDING),O=[],q=[];function At(e,r){const n=q.length;for(let o=0;o<e;o++){const i=O.length/4,a=o/e,s=.168*(1-a)**.68,d=Math.min(1,a+1.65/e);O.push(0,0,d*28e3,13300,0,0,Math.max(.004,a-.05)*28e3,5050);for(let c=0;c<r;c++){const h=c*6.283185/r+o*2.4,f=s*(.92+.15*Math.sin(c*13.9+o));O.push(28e3*f*Math.cos(h),28e3*f*Math.sin(h),28e3*(a+(.16+.073*Math.cos(c*9+o))*(1-a)),8e3+2200*Math.cos(c*17.6+o));const A=i+2+c,w=i+2+(c+1)%r;q.push(i,A,w,i+1,w,A)}}return[q.length-n,n*2]}const Bt=At(1,4),nt=At(3,5);P(t.ARRAY_BUFFER,new Int16Array(O)),t.enableVertexAttribArray(1),t.vertexAttribPointer(1,4,t.SHORT,!1,8,0),P(t.ELEMENT_ARRAY_BUFFER,new Uint16Array(q));const mt=t.createVertexArray();t.bindVertexArray(mt);const gt=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,gt),t.enableVertexAttribArray(1),t.vertexAttribPointer(1,4,t.SHORT,!1,8,0);const bt=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,bt),t.enableVertexAttribArray(0),t.vertexAttribDivisor(0,1);const S=new Int16Array(dt),yt=S.length/11,k=[];for(let e=0;e<11;e++){const r=e*yt;k.push(...S.subarray(r,r+864));for(let n=0;n<121;n++){const o=r+864+n*7*48;for(const i of[0,28,76,0,76,40]){const a=o+i*4;k.push(...S.subarray(a,a+4))}}}const ot=new Int16Array(S.length+k.length);ot.set(S),ot.set(k,S.length),t.bindBuffer(t.ARRAY_BUFFER,gt),t.bufferData(t.ARRAY_BUFFER,ot,t.STATIC_DRAW);const at=$("#reach");at.oninput=()=>$("#meters").textContent=at.value+" m";const W=new Int32Array(23),xt=new Int32Array(1e6),Rt=new Uint16Array(b.length);function Mt(e,r,n,o,i,a){const s=U(u),d=V(u),c=Math.sqrt(1+o*o),h=Math.sqrt(1+i*i);for(let f=e*2500;f<(e+1)*2500;f++){const A=f*4,w=b[A+3],E=(w&255)/6,x=b[A]/13-2500-_,l=b[A+1]/13-450-F,D=(b[A+2]-32768)/16-.23-m+.5*E,Q=x*r+l*n,L=Q*s+D*d,R=.8*E+1;if(L<-R||Math.abs(x*n-l*r)>L*o+R*c||Math.abs(D*s-Q*d)>L*i+R*h)continue;const J=(b[A]*31+b[A+1]*137&255)/255,T=a*(.84+.008*E+.15*J),Y=x*x+l*l+D*D,z=Y>T*T*6.25?22:(w>>8&15)+(Y>T*T?11:0);xt[f]=W[z],W[z]=f}}const M=new Int32Array(24);function Ut(){let e=0;for(let r=0;r<23;r++){M[r]=e;for(let n=W[r];n!==-1;n=xt[n])for(let o=0;o<4;o++)Rt[e++]=b[n*4+o]}if(e){M[23]=e,t.bindVertexArray(mt),t.uniform1i(H,-1),t.bindBuffer(t.ARRAY_BUFFER,bt),t.bufferData(t.ARRAY_BUFFER,Rt.subarray(0,e),t.STREAM_DRAW);for(let r=0;r<23;r++){const n=(M[r+1]-M[r])/4;if(n)if(r===22)t.bindVertexArray(et),t.uniform1i(H,1),t.vertexAttribPointer(0,4,t.UNSIGNED_SHORT,!1,8,M[r]*2),t.drawElementsInstanced(t.TRIANGLES,nt[0],t.UNSIGNED_SHORT,nt[1],n);else{const o=r<11?yt/4:k.length/44;t.vertexAttribPointer(0,4,t.UNSIGNED_SHORT,!1,8,M[r]*2),t.drawArraysInstanced(t.TRIANGLES,(r<11?0:S.length/4)+r%11*o,o,n)}}}}const{sin:V,cos:U,max:y,min:v}=Math,pt=[[-185,535,390,.1,-.19],[-185,535,0,.1,-.07],[40,1850,670,-.68,-.44],[-500,2900,0,2.7,-.13]];let vt=0,_,F,m,j,u,X=!1,N;function wt(e){X=e,$("#fly").textContent=e?"Pause flight":"Fly"}function Et(){const e=(_+2500)/5,r=(F+450)/5,n=Math.floor(r)*1001+Math.floor(e),o=e%1,i=r%1;return((1-y(o,i))*g[n]+v(o,i)*g[n+1002]+y(o-i,0)*g[n+1]+y(i-o,0)*g[n+1001])/16}function it(e){wt(!1),vt=e,[_,F,m,j,u]=pt[e],m||(m=Et()+36)}it(0),$("#view").onclick=()=>it((vt+1)%pt.length),$("#fly").onclick=()=>wt(!X),$("#wind").oninput=e=>$("#amount").textContent=e.target.value+"%";const K=new Set;onkeydown=e=>{K.add(e.code),e.code==="KeyR"&&it(0)},onkeyup=e=>K.delete(e.code),onblur=()=>K.clear(),canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId),N=[e.clientX,e.clientY]},canvas.onlostpointercapture=()=>N=null,canvas.onpointermove=e=>{N&&(j-=(e.clientX-N[0])*.004,u=y(-1.33,v(.38,u+(e.clientY-N[1])*.004)),N=[e.clientX,e.clientY])};let st=0;canvas.onwheel=e=>st-=e.deltaY*.2;let ct=performance.now(),lt=ct,ft=0;function It(e){const r=v(.08,(e-ct)*.001);ct=e;const n=l=>Number(K.has("Key"+l)),o=st+r*((X?36:0)+94*(n("W")-n("S"))),i=r*94*(n("D")-n("A"));st=0;const a=V(j),s=U(j);_=y(-2440,v(2440,_+o*a+i*s)),F=y(-390,v(4490,F+o*s-i*a));const d=Et();m=y(d+5,v(1650,m+r*56*(n("E")-n("Q")))),X&&(m=y(d+27,m+r*y(-15,v(46,(d+47-m)*.6))));const c=v(devicePixelRatio,1600/innerWidth,1050/innerHeight),h=Math.round(innerWidth*c),f=Math.round(innerHeight*c);(canvas.width!==h||canvas.height!==f)&&(canvas.width=h,canvas.height=f,t.viewport(0,0,h,f)),t.clear(t.COLOR_BUFFER_BIT|t.DEPTH_BUFFER_BIT),t.uniform3f(I("eye"),_,F,m),t.uniform3f(I("forward"),a*U(u),s*U(u),V(u)),t.uniform3f(I("side"),s,-a,0),t.uniform1f(I("aspect"),h/f),t.uniform1f(_t,e*.001),t.uniform1f(Ft,$("#wind").valueAsNumber*.01),t.bindVertexArray(ut),t.uniform1i(H,0),t.drawElements(t.TRIANGLES,p.length,t.UNSIGNED_INT,0),W.fill(-1);const A=at.valueAsNumber;t.bindVertexArray(et),t.bindBuffer(t.ARRAY_BUFFER,Tt);let w=0;t.uniform1i(H,1);const E=h/f/2.97,x=1/2.97;for(let l=0;l<G.length;l++){const[D,Q,L,R]=G[l],J=D-_,T=Q-F,Y=L-m,z=J*a+T*s,C=z*U(u)+Y*V(u);if(C<-R||Math.abs(J*s-T*a)>C*E+R*Math.sqrt(1+E*E)||Math.abs(Y*U(u)-z*V(u))>C*x+R*Math.sqrt(1+x*x))continue;if(w+=2500,C-R<A*3.25){Mt(l,a,s,E,x,A);continue}const[Nt,Dt]=C-R<1200?nt:Bt;t.vertexAttribPointer(0,4,t.UNSIGNED_SHORT,!1,8,l*2e4),t.drawElementsInstanced(t.TRIANGLES,Nt,t.UNSIGNED_SHORT,Dt,2500)}if(Ut(),ft++,e-lt>650){const l=(e-lt)/ft;stats.textContent=Math.round(1e3/l)+" fps  \xB7  "+l.toFixed(1)+` ms
`+w.toLocaleString()+" in view tiles",ft=0,lt=e}requestAnimationFrame(It)}requestAnimationFrame(It)}start().catch(t=>{stats.textContent=t.message,console.error(t)});
