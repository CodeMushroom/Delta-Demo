const $=t=>document.querySelector(t),canvas=$("canvas"),stats=$("output");async function start(){const t=canvas.getContext("webgl2",{antialias:!1,alpha:!1});if(!t)throw Error("WebGL 2 required");const[yt,Y]=await Promise.all([fetch("grove.bin"),fetch("fir.bin").then(e=>e.arrayBuffer())]);if(Y.byteLength!==913440)throw Error("Missing foliage meshes");const B=await yt.arrayBuffer();if(B.byteLength!==10004002)throw Error("Incomplete forest. Reload to retry.");const d=new Int16Array(B,0,1002001),E=t.createProgram();function J(e,o){const r=t.createShader(e);if(t.shaderSource(r,`#version 300 es
precision highp float;precision highp int;
`+o),t.compileShader(r),!t.getShaderParameter(r,t.COMPILE_STATUS))throw Error(t.getShaderInfoLog(r));t.attachShader(E,r)}if(J(t.VERTEX_SHADER,`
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
   if(!nearTree && distance(root,eye)<83.){gl_Position=vec4(2,2,2,1);return;}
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
}`),J(t.FRAGMENT_SHADER,`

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
}`),t.linkProgram(E),!t.getProgramParameter(E,t.LINK_STATUS))throw Error(t.getProgramInfoLog(E));t.useProgram(E);const p=e=>t.getUniformLocation(E,e),C=p("mode"),At=p("t"),gt=p("wind");t.enable(t.DEPTH_TEST),t.clearColor(.763,.806,.824,1);function _(e,o){t.bindBuffer(e,t.createBuffer()),t.bufferData(e,o,t.STATIC_DRAW)}const Z=t.createVertexArray();t.bindVertexArray(Z);const H=new Int16Array(d.length*2);for(let e=0;e<d.length;e++)H[e*2]=d[e],H[e*2+1]=e%1001===1e3?0:Math.max(-100,Math.min(180,d[e]-d[e+1]+36));_(t.ARRAY_BUFFER,H),t.enableVertexAttribArray(0),t.vertexAttribPointer(0,2,t.SHORT,!1,4,0);const x=new Uint32Array(6e6);for(let e=0,o=0;e<1e3;e++)for(let r=0;r<1e3;r++){const i=e*1001+r;x[o++]=i,x[o++]=i+1,x[o++]=i+1002,x[o++]=i,x[o++]=i+1002,x[o++]=i+1001}_(t.ELEMENT_ARRAY_BUFFER,x);const tt=t.createVertexArray();t.bindVertexArray(tt);const G=new Uint16Array(B,d.byteLength),et=new Uint16Array(G.length),P=[];for(let e=0;e<20;e++)for(let o=0;o<20;o++){let r=1/0,i=-1/0;const a=((e>>1)*10+(o>>1))*1e4+e%2*5e3+o%2*50;for(let c=0;c<50;c++){const f=(a+c*100)*4;et.set(G.subarray(f,f+200),P.length*1e4+c*200);for(let s=f+2;s<f+200;s+=4){const l=(G[s]-32768)/16;r=Math.min(r,l),i=Math.max(i,l+38)}}P.push([250*o-2375,250*e-325,(r+i)/2,Math.hypot(190,(i-r)/2)])}_(t.ARRAY_BUFFER,et),t.enableVertexAttribArray(0),t.vertexAttribDivisor(0,1);const bt=t.getParameter(t.ARRAY_BUFFER_BINDING),N=[],k=[];function O(e,o){const r=k.length;for(let i=0;i<e;i++){const n=N.length/4,a=i/e,c=.168*(1-a)**.68,f=Math.min(1,a+1.65/e);N.push(0,0,f*28e3,13300,0,0,Math.max(.004,a-.05)*28e3,5050);for(let s=0;s<o;s++){const l=s*6.283185/o+i*2.4,m=c*(.92+.15*Math.sin(s*13.9+i));N.push(28e3*m*Math.cos(l),28e3*m*Math.sin(l),28e3*(a+(.16+.073*Math.cos(s*9+i))*(1-a)),8e3+2200*Math.cos(s*17.6+i));const g=n+2+s,M=n+2+(s+1)%o;k.push(n,g,M,n+1,M,g)}}return[k.length-r,r*2]}const xt=O(1,4),vt=O(3,5),Rt=O(8,7);_(t.ARRAY_BUFFER,new Int16Array(N)),t.enableVertexAttribArray(1),t.vertexAttribPointer(1,4,t.SHORT,!1,8,0),_(t.ELEMENT_ARRAY_BUFFER,new Uint16Array(k));const rt=t.createVertexArray();t.bindVertexArray(rt),_(t.ARRAY_BUFFER,new Int16Array(Y)),t.enableVertexAttribArray(1),t.vertexAttribPointer(1,4,t.SHORT,!1,8,0);const ot=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,ot),t.enableVertexAttribArray(0),t.vertexAttribDivisor(0,1);const S=new Uint16Array(B,d.byteLength),nt=Array.from({length:11},()=>new Uint16Array(2304*4)),w=new Int32Array(11),it=new Uint16Array(2304*4);function pt(){w.fill(0);const e=Math.floor((v+2500)/5),o=Math.floor((R+450)/5);for(let n=h(0,o-21);n<=y(999,o+21);n++)for(let a=h(0,e-21);a<=y(999,e+21);a++){const c=4*((Math.floor(n/100)*10+Math.floor(a/100))*1e4+n%100*100+a%100),f=S[c]/13-2500-v,s=S[c+1]/13-450-R,l=(S[c+2]-32768)/16-.23-u;if(f*f+s*s+l*l>=6890)continue;const m=S[c+3]>>8&15;for(let g=0;g<4;g++)nt[m][w[m]++]=S[c+g]}let r=0;for(let n=0;n<11;n++)it.set(nt[n].subarray(0,w[n]),r),r+=w[n];if(!r)return;t.bindVertexArray(rt),t.uniform1i(C,-1),t.bindBuffer(t.ARRAY_BUFFER,ot),t.bufferData(t.ARRAY_BUFFER,it.subarray(0,r),t.STREAM_DRAW),r=0;const i=Y.byteLength/88;for(let n=0;n<11;n++)w[n]&&(t.vertexAttribPointer(0,4,t.UNSIGNED_SHORT,!1,8,r*2),t.drawArraysInstanced(t.TRIANGLES,n*i,i,w[n]/4),r+=w[n])}const{sin:D,cos:I,max:h,min:y}=Math,at=[[-185,535,390,.1,-.19],[-185,535,0,.1,-.07],[40,1850,670,-.68,-.44],[-500,2900,0,2.7,-.13]];let ct=0,v,R,u,L,A,V=!1,F;function st(e){V=e,$("#fly").textContent=e?"Pause flight":"Fly"}function lt(){const e=(v+2500)/5,o=(R+450)/5,r=Math.floor(o)*1001+Math.floor(e),i=e%1,n=o%1;return((1-h(i,n))*d[r]+y(i,n)*d[r+1002]+h(i-n,0)*d[r+1]+h(n-i,0)*d[r+1001])/16}function q(e){st(!1),ct=e,[v,R,u,L,A]=at[e],u||(u=lt()+36)}q(0),$("#view").onclick=()=>q((ct+1)%at.length),$("#fly").onclick=()=>st(!V),$("#wind").oninput=e=>$("#amount").textContent=e.target.value+"%";const z=new Set;onkeydown=e=>{z.add(e.code),e.code==="KeyR"&&q(0)},onkeyup=e=>z.delete(e.code),onblur=()=>z.clear(),canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId),F=[e.clientX,e.clientY]},canvas.onlostpointercapture=()=>F=null,canvas.onpointermove=e=>{F&&(L-=(e.clientX-F[0])*.004,A=h(-1.33,y(.38,A+(e.clientY-F[1])*.004)),F=[e.clientX,e.clientY])};let W=0;canvas.onwheel=e=>W-=e.deltaY*.2;let j=performance.now(),X=j,K=0;function ft(e){const o=y(.08,(e-j)*.001);j=e;const r=b=>Number(z.has("Key"+b)),i=W+o*((V?36:0)+94*(r("W")-r("S"))),n=o*94*(r("D")-r("A"));W=0;const a=D(L),c=I(L);v=h(-2440,y(2440,v+i*a+n*c)),R=h(-390,y(4490,R+i*c-n*a));const f=lt();u=h(f+5,y(1650,u+o*56*(r("E")-r("Q")))),V&&(u=h(f+27,u+o*h(-15,y(46,(f+47-u)*.6))));const s=y(devicePixelRatio,1600/innerWidth,1050/innerHeight),l=Math.round(innerWidth*s),m=Math.round(innerHeight*s);(canvas.width!==l||canvas.height!==m)&&(canvas.width=l,canvas.height=m,t.viewport(0,0,l,m)),t.clear(t.COLOR_BUFFER_BIT|t.DEPTH_BUFFER_BIT),t.uniform3f(p("eye"),v,R,u),t.uniform3f(p("forward"),a*I(A),c*I(A),D(A)),t.uniform3f(p("side"),c,-a,0),t.uniform1f(p("aspect"),l/m),t.uniform1f(At,e*.001),t.uniform1f(gt,$("#wind").valueAsNumber*.01),t.bindVertexArray(Z),t.uniform1i(C,0),t.drawElements(t.TRIANGLES,x.length,t.UNSIGNED_INT,0),pt(),t.bindVertexArray(tt),t.bindBuffer(t.ARRAY_BUFFER,bt);let g=0;t.uniform1i(C,1);const M=l/m/2.97,Q=1/2.97;for(let b=0;b<P.length;b++){const[wt,Et,_t,T]=P[b],dt=wt-v,ht=Et-R,ut=_t-u,mt=dt*a+ht*c,U=mt*I(A)+ut*D(A);if(U<-T||Math.abs(dt*c-ht*a)>U*M+T*Math.sqrt(1+M*M)||Math.abs(ut*I(A)-mt*D(A))>U*Q+T*Math.sqrt(1+Q*Q))continue;const[Ft,Mt]=U-T<150?Rt:U-T<810?vt:xt;t.vertexAttribPointer(0,4,t.UNSIGNED_SHORT,!1,8,b*2e4),t.drawElementsInstanced(t.TRIANGLES,Ft,t.UNSIGNED_SHORT,Mt,2500),g+=2500}if(K++,e-X>650){const b=(e-X)/K;stats.textContent=Math.round(1e3/b)+" fps  \xB7  "+b.toFixed(1)+` ms
`+g.toLocaleString()+" in view tiles",K=0,X=e}requestAnimationFrame(ft)}requestAnimationFrame(ft)}start().catch(t=>{stats.textContent=t.message,console.error(t)});
