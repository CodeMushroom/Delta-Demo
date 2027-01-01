var ve=`
float hash(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float fb(vec2 p){return .51*noise(p)+.27*noise(p*2.11)+.14*noise(p*4.23)+.08*noise(p*9.3);}
`,ge=`
layout(location=0)in vec3 P;
layout(location=1)in vec3 N;
layout(location=2)in vec2 U;
layout(location=3)in vec4 I;
layout(location=4)in vec2 A;
layout(location=5)in vec4 J;
layout(location=6)in vec4 W;
uniform mat4 VP,L,bones[94];
uniform int kind;
uniform float t;
out vec3 p,n,light;
out vec2 uv;
out float hue;
void main(){
 vec3 pos=P; n=N;uv=U; hue=A.y;
 if(kind==5){
  mat4 b=bones[int(J.x)]*W.x+bones[int(J.y)]*W.y+bones[int(J.z)]*W.z+bones[int(J.w)]*W.w;
  pos=(b*vec4(P,1.)).xyz;n=mat3(b)*N;
 }
 float c=cos(A.x),s=sin(A.x);mat2 R=mat2(c,-s,s,c);
 pos.xz=R*pos.xz;n.xz=R*n.xz;p=pos*I.w+I.xyz;
 if(kind==3||kind==4||kind==9){
  float gust=sin(t*1.6+p.x*.54+p.z*.17)+.36*sin(p.z*2.4+t*2.7+p.x);
  p.xz+=vec2(1.,.32)*gust*max(0.,pos.y)*(kind==4?.014:.15);
 }
 if(kind==7){p.z+=.17*sin(uv.x*12.+uv.y*4.+t*3.)+.08*cos(uv.x*38.+t*2.);}
 if(kind==8){
  float f=fract(t*.52+U.x);p+=vec3(N.x*f,N.y*f*(1.-f),N.z*f);
  gl_PointSize=(12.+U.y*36.)*(1.-f*.4);uv=vec2(f,U.y);
 }
 light=(L*vec4(p,1.)).xyz*.5+.5;
 gl_Position=VP*vec4(p,1.);
}`,xe=`
in vec3 p,n,light;
in vec2 uv;
in float hue;
out vec4 frag;
uniform sampler2D tex,stone;
uniform highp sampler2DShadow shadows;
uniform int kind;
uniform bool depth,hasMap;
uniform vec3 base,eye,sun;
uniform float t;
`+ve+`
float shade(){
 if(any(greaterThan(abs(light-.5),vec3(.499))))return 1.;
 float a=0.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)
 a+=texture(shadows,light+vec3(float(i)/2048.,float(j)/2048.,-.0011));
 return a/9.;
}
vec3 rock(vec3 normal,float scale){
 vec3 w=pow(abs(normal),vec3(4.));w/=max(.0001,dot(w,vec3(1.)));
 vec3 q=p*scale;
 return texture(stone,q.yz).rgb*w.x+texture(stone,q.xz).rgb*w.y+texture(stone,q.xy).rgb*w.z;
}
void main(){
 vec4 map=hasMap?texture(tex,uv):vec4(1.);
 if(map.a<.43)discard;
 if(depth){frag=vec4(1);return;}
 vec3 v=normalize(eye-p), normal=normalize(n);
 float dist=distance(eye,p),alpha=1.;
 if(kind==8){
  float a=1.-smoothstep(.01,.5,length(gl_PointCoord-.5));
  frag=vec4(.88,.98,1.,a*.115*sin(3.14*uv.x));return;
 }
 vec3 col=base*map.rgb;
 if(kind==1){
  vec3 grain=rock(normal,.43);float f=fb(p.xz*.61);
  float path=1.-smoothstep(.4,1.45,abs(p.x+sin(p.z*.4)*1.35)+.62*f);
  float soil=max(uv.x,max(path,.94-smoothstep(.05,.61,p.y)));
  col=mix(mix(vec3(.16,.26,.095),vec3(.56,.59,.24),f),mix(vec3(.32,.22,.145),vec3(.61,.49,.32),f),soil);
  col*=.56+1.35*grain;
  col=mix(col,grain*vec3(.78,.84,.8),1.-smoothstep(.52,.85,normal.y));
  col*=mix(.46,1.,smoothstep(-.1,.48,p.y));
 }else if(kind==2){
  vec3 grain=rock(normal,.072);
  float ice=smoothstep(.44,.73,normal.y+.15*(fb(p.xz*.5)-.5)+.016*(p.y-36.));
  col=mix(grain*vec3(.76,.78,.82),vec3(.96,.97,1.),ice);
 }else if(kind==3){
  col=mix(vec3(.085,.16,.041),mix(vec3(.29,.56,.12),vec3(.82,.75,.32),hue),uv.y);
 }else if(kind==4||kind==9){
  col*=mix(vec3(.66,.84,.64),vec3(1.18,1.15,.8),hue);
  if(kind==9)col*=1.01;
 }else if(kind==5){
  col*=vec3(.80,.69,.54)*(.83+.34*noise(p.xy*170.));
 }else if(kind==0&&hasMap){
  col*=vec3(.75,.76,.72);
  col=mix(col,col*vec3(.54,.77,.34),smoothstep(.57,.92,normal.y)*.89);
 }
 float shadow=shade();
 float diff=max(dot(normal,sun),0.);
 if(kind==3||kind==9||kind==4)diff=.36+.64*abs(dot(normal,sun));
 float spec=pow(max(0.,dot(normal,normalize(sun+v))),24.);
 vec3 rgb=col*(vec3(.48,.55,.65)*(.68+.32*normal.y)+vec3(.96,.83,.6)*diff*shadow)+.053*spec*shadow;
 if(kind==6){
  vec2 q=p.xz;
  float r=fb(q*vec2(2.3,9.)+vec2(t*.4,-t*2.))+.35*noise(q*vec2(7.,27.)-t*2.);
  float f=pow(1.-abs(v.y),3.);
  float foam=1.-smoothstep(1.,4.,distance(p.xz,vec2(-1.,-13.))+r*1.7);
  rgb=mix(vec3(.02,.20,.21),vec3(.25,.59,.63),f+.35*r)*(.61+.52*shadow);
  rgb+=.65*smoothstep(1.,1.25,r)+foam*(.37+r*.44);alpha=.84+.15*f;
 }else if(kind==7){
  vec2 q=uv*vec2(47.,6.)+vec2(0.,t*6.);
  float w=fb(q)+.5*noise(q*vec2(3.,1.1));
  rgb=mix(vec3(.24,.5,.52),vec3(.99,1.,1.),.25+w*.6);
  alpha=smoothstep(.12,.85,w)*smoothstep(0.,.12,min(uv.x,1.-uv.x));
 }
 float haze=1.-exp(-.005*dist-.000021*dist*dist);
 rgb=mix(rgb,vec3(.74,.83,.89),haze);
 rgb+=vec3(1.,.71,.34)*pow(max(0.,dot(-v,sun)),6.)*.11;
 frag=vec4(clamp(rgb,0.,1.),alpha);
}`,be=`
out vec2 coord;
void main(){coord=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;gl_Position=vec4(coord,1.,1.);}
`,Te=`
in vec2 coord;out vec4 frag;
uniform vec3 right,up,forward,sun;uniform float t;
`+ve+`
void main(){
 vec3 d=normalize(forward+coord.x*right+coord.y*up);
 vec3 c=mix(vec3(.92,.91,.83),vec3(.17,.47,.78),smoothstep(-.07,.65,d.y));
 vec2 q=d.xz/(.12+max(d.y,0.))*2.+t*.006;
 c=mix(c,vec3(1.,.97,.91),.86*smoothstep(.42,.74,fb(q)+.12*fb(q*5.)));
 float a=max(0.,dot(d,sun));c+=vec3(1.,.77,.42)*(.3*pow(a,12.)+.55*pow(a,130.)+pow(a,1500.));
 frag=vec4(c,1.);
}`;var H=(o,e)=>o.map((r,i)=>r-e[i]),Z=(o,e)=>o.reduce((r,i,f)=>r+i*e[f],0),L=o=>o.map(e=>e/(Math.hypot(...o)||1)),O=([o,e,r],[i,f,c])=>[e*c-r*f,r*i-o*c,o*f-e*i];function ee(o,e){let r=new Float32Array(16);for(let i=0;i<16;i+=4)for(let f=0;f<4;f++)r[f+i]=o[f]*e[i]+o[4+f]*e[i+1]+o[8+f]*e[i+2]+o[12+f]*e[i+3];return r}function se(o,e){let r=L(H(o,e)),i=L(O([0,1,0],r)),f=O(r,i);return[i[0],f[0],r[0],0,i[1],f[1],r[1],0,i[2],f[2],r[2],0,-Z(i,o),-Z(f,o),-Z(r,o),1]}function Ee({rotation:[o,e,r,i]=[0,0,0,1],translation:[f,c,b]=[0,0,0],scale:[T,s,k]=[1,1,1]}){return[T*(1-2*e*e-2*r*r),T*(2*o*e+2*r*i),T*(2*o*r-2*e*i),0,s*(2*o*e-2*r*i),s*(1-2*o*o-2*r*r),s*(2*e*r+2*o*i),0,k*(2*o*r+2*e*i),k*(2*e*r-2*o*i),k*(1-2*o*o-2*e*e),0,f,c,b,1]}async function ye(o){let e=await fetch(o+".glb");if(!e.ok)throw Error(o+" unavailable");let r=await e.arrayBuffer(),i=new DataView(r).getUint32(12,!0),f=JSON.parse(new TextDecoder().decode(new Uint8Array(r,20,i)));function c(T){let s=f.accessors[T],k=f.bufferViews[s.bufferView],w={5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[s.componentType],m={VEC2:2,VEC3:3,VEC4:4,SCALAR:1,MAT4:16}[s.type];if(k.byteStride&&k.byteStride!==m*w.BYTES_PER_ELEMENT)throw Error("Interleaved "+o);let g=new w(r,28+i+(k.byteOffset||0)+(s.byteOffset||0),m*s.count);return s.normalized?Float32Array.from(g,R=>R/(w===Uint8Array?255:65535)):g}let b=await Promise.all((f.images||[]).map(async T=>{if(T.uri)return createImageBitmap(await(await fetch(T.uri)).blob());let s=f.bufferViews[T.bufferView],k=28+i+(s.byteOffset||0);return createImageBitmap(new Blob([new Uint8Array(r,k,s.byteLength)],{type:T.mimeType}))}));return{d:f,read:c,images:b}}function we(o,e){let r=o.d.skins[0],i=o.read(r.inverseBindMatrices),f=o.d.nodes,c={},b=f.map(s=>({...s})),T=new Float32Array(r.joints.length*16);for(let s of e.d.animations){let k=s.channels.map(w=>{let m=s.samplers[w.sampler],g=e.d.nodes[w.target.node].name;return{id:f.findIndex(R=>R.name===g),key:w.target.path,time:e.read(m.input),data:e.read(m.output)}}).filter(w=>w.id>=0);c[s.name]={tracks:k,length:Math.max(...k.map(w=>w.time.at(-1)))}}return(s,k,w)=>{let m=c[s],g=k%m.length;for(let{id:A,key:p,time:_,data:d}of m.tracks){let x=0;for(;x+1<_.length&&_[x+1]<=g;)x++;let v=Math.min(x+1,_.length-1),U=(g-_[x])/(_[v]-_[x]||1),E=p==="rotation"?4:3,I=d.subarray(x*E,x*E+E),B=d.subarray(v*E,v*E+E),l=E===4&&Z(I,B)<0?-1:1,a=I.map((t,u)=>t*(1-U)+l*B[u]*U),n=b[A][p];if(n){let t=E===4&&Z(a,n)<0?-1:1;a=a.map((u,y)=>u*w+n[y]*t*(1-w))}b[A][p]=E===4?L(a):a}let R=(A,p)=>{let _=ee(p,Ee(b[A])),d=r.joints.indexOf(A);d>=0&&T.set(ee(_,i.subarray(d*16,d*16+16)),d*16);for(let x of f[A].children||[])R(x,_)};for(let A of o.d.scenes[0].nodes)R(A,Ee({}));return T}}function Re(o){let e=o.getContext("webgl2",{alpha:!1,antialias:!0});if(!e)throw Error("WebGL 2 required");function r(p,_){let d=e.createProgram();for(let[v,U]of[[e.VERTEX_SHADER,p],[e.FRAGMENT_SHADER,_]]){let E=e.createShader(v);if(e.shaderSource(E,`#version 300 es
precision highp float;precision highp int;
`+U),e.compileShader(E),!e.getShaderParameter(E,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(E));e.attachShader(d,E)}if(e.linkProgram(d),!e.getProgramParameter(d,e.LINK_STATUS))throw Error(e.getProgramInfoLog(d));e.useProgram(d);let x={};for(let v=0;v<e.getProgramParameter(d,e.ACTIVE_UNIFORMS);v++){let U=e.getActiveUniform(d,v).name.replace("[0]","");x[U]=e.getUniformLocation(d,U)}return{p:d,u:x}}let i=r(be,Te),f=r(ge,xe),{u:c}=f,b=L([-.52,.94,.45]),T=ee([1/32,0,0,0,0,1/32,0,0,0,0,-1/100,0,0,0,0,1],se(b.map(p=>p*50),[0,0,0]));e.uniform1i(c.shadows,1),e.uniform1i(c.stone,2);function s(p){let _=e.createTexture();return e.bindTexture(e.TEXTURE_2D,_),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,p),e.generateMipmap(e.TEXTURE_2D),_}let k=e.createFramebuffer(),w=e.createTexture();e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,w),e.texImage2D(e.TEXTURE_2D,0,e.DEPTH_COMPONENT24,2048,2048,0,e.DEPTH_COMPONENT,e.UNSIGNED_INT,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.bindFramebuffer(e.FRAMEBUFFER,k),e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,w,0),e.drawBuffers([e.NONE]),e.readBuffer(e.NONE),e.bindFramebuffer(e.FRAMEBUFFER,null),e.activeTexture(e.TEXTURE0);let m=[];function g(p,_,d,x,v,U=[0,0,0,1,0,1],E=null,I=[1,1,1],B,l){let a=e.createVertexArray();e.bindVertexArray(a);function n(M){let N=e.createBuffer();return e.bindBuffer(e.ARRAY_BUFFER,N),e.bufferData(e.ARRAY_BUFFER,new Float32Array(M),e.STATIC_DRAW),N}function t(M,N,Q=0,ie=0,$=0){e.enableVertexAttribArray(M),e.vertexAttribPointer(M,N,e.FLOAT,!1,Q,ie),e.vertexAttribDivisor(M,$)}let u=n(_);t(0,3);let y=n(d);t(1,3);let F=n(x);t(2,2);let D=n(U);t(3,4,24,0,1),t(4,2,24,16,1),B&&(n(B),t(5,4),n(l),t(6,4)),v&&(e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ELEMENT_ARRAY_BUFFER,new Uint32Array(v),e.STATIC_DRAW));function S(M,N){e.bindBuffer(e.ARRAY_BUFFER,M),e.bufferSubData(e.ARRAY_BUFFER,0,new Float32Array(N))}let z={kind:p,instances:U,draw(){e.uniform1i(c.kind,p),e.uniform3fv(c.base,I),e.uniform1i(c.hasMap,+!!E),e.bindTexture(e.TEXTURE_2D,E),e.bindVertexArray(a),v?e.drawElementsInstanced(e.TRIANGLES,v.length,e.UNSIGNED_INT,0,U.length/6):e.drawArraysInstanced(p===8?e.POINTS:e.TRIANGLES,0,_.length/3,U.length/6)},move(){S(D,U)},reshape(){S(u,_),S(y,d),S(F,x)}};return m.push(z),z}function R({d:p,images:_,read:d},x,v,U=0){let E=_.map(s);x===0&&(e.activeTexture(e.TEXTURE2),e.bindTexture(e.TEXTURE_2D,E[1]),e.activeTexture(e.TEXTURE0));let I=[];for(let B of x===5?p.meshes:[p.meshes[U]])for(let l of B.primitives){let a=l.attributes,n=p.materials[l.material].pbrMetallicRoughness||{},t=n.baseColorTexture?E[p.textures[n.baseColorTexture.index].source]:null,u=(n.baseColorFactor||[1,1,1]).slice(0,3).map(y=>Math.sqrt(y));I.push(g(x,d(a.POSITION),d(a.NORMAL),a.TEXCOORD_0==null?new Float32Array(d(a.POSITION).length/3*2):d(a.TEXCOORD_0),d(l.indices),v,t,u,a.JOINTS_0!=null?d(a.JOINTS_0):null,a.WEIGHTS_0!=null?d(a.WEIGHTS_0):null))}return I}function A(p,_,d,x){let v=o.width,U=o.height,E=v/U,I=1.68,B=L(H(_,p)),l=L(O(B,[0,1,0])),a=O(l,B),n=ee([I/E,0,0,0,0,I,0,0,0,0,-1.00035,-1,0,0,-.16003,0],se(p,_));e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,null),e.activeTexture(e.TEXTURE0),e.useProgram(f.p),e.uniformMatrix4fv(c.bones,!1,x),e.uniformMatrix4fv(c.L,!1,T),e.uniform3fv(c.sun,b),e.uniform3fv(c.eye,p),e.uniform1f(c.t,d),e.enable(e.DEPTH_TEST),e.depthFunc(e.LEQUAL),e.bindFramebuffer(e.FRAMEBUFFER,k),e.viewport(0,0,2048,2048),e.clear(e.DEPTH_BUFFER_BIT),e.uniformMatrix4fv(c.VP,!1,T),e.uniform1i(c.depth,1);for(let t of m)[0,1,4,5].includes(t.kind)&&t.draw();e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,v,U),e.clear(e.DEPTH_BUFFER_BIT),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,w),e.activeTexture(e.TEXTURE0),e.useProgram(i.p),e.bindVertexArray(null),e.uniform3fv(i.u.sun,b),e.uniform1f(i.u.t,d),e.uniform3fv(i.u.forward,B),e.uniform3fv(i.u.up,a.map(t=>t/I)),e.uniform3fv(i.u.right,l.map(t=>t*E/I)),e.drawArrays(e.TRIANGLES,0,3),e.useProgram(f.p),e.uniform1i(c.depth,0),e.uniformMatrix4fv(c.VP,!1,n);for(let t of m)(t.kind<6||t.kind===9)&&t.draw();e.enable(e.BLEND),e.blendFunc(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA),e.depthMask(!1);for(let t of m)t.kind>=6&&t.kind<=8&&t.draw();e.depthMask(!0),e.disable(e.BLEND)}return{mesh:g,model:R,draw:A}}var{sin:q,cos:J,abs:j,PI:Ce,sqrt:Xe,min:W,max:ne,floor:Y}=Math,Ae=123456,h=()=>(Ae=Math.imul(Ae,1664525)+1013904223>>>0)/4294967296,V=(o,e,r)=>W(r,ne(e,o));function Se(o,e){let r=Y(o),i=Y(e),f=o-r,c=e-i;function b(k,w){let m=q(k*127.1+w*311.7)*43758.5453;return m-Y(m)}let T=f*f*(3-2*f),s=c*c*(3-2*c);return(b(r,i)*(1-T)+b(r+1,i)*T)*(1-s)+(b(r,i+1)*(1-T)+b(r+1,i+1)*T)*s}function oe(o,e,r,i,f){let c=[],b=[],T=[],s=[];for(let m=0;m<i;m++)for(let g=0;g<r;g++){let R=f(g/(r-1),m/(i-1),m*r+g);c.push(...R.slice(0,3)),T.push(R[3]||0,R[4]||0);let A=m*r+g;g&&m&&s.push(A-r-1,A-1,A,A-r-1,A,A-r)}function k(){b.length=0;for(let m=0;m<i;m++)for(let g=0;g<r;g++){let R=m*r+g,A=p=>c.slice(3*p,3*p+3);b.push(...L(O(H(A(m<i-1?R+r:R),A(m?R-r:R)),H(A(g<r-1?R+1:R),A(g?R-1:R)))))}}k();let w=o.mesh(e,c,b,T,s);return{p:c,n:b,uv:T,refresh(){k(),w.reshape()}}}function _e(o,e,r){let f=e.blood_alloc(412164,16);if(!e.cascade_map(f,103041))throw Error("Terrain generation failed");let c=new Float32Array(e.memory.buffer,f,103041),b=c.slice(),T=oe(o,1,321,321,(l,a,n)=>[80*l-40,c[n],80*a-40]);function s(l,a){let n=V(160+l*4,0,319.99),t=V(160+a*4,0,319.99),u=Y(n),y=Y(t),F=y*321+u,D=n-u,S=t-y;return c[F]+(D>S?(c[F+1]-c[F])*D+(c[F+322]-c[F+1])*S:(c[F+321]-c[F])*S+(c[F+322]-c[F+321])*D)}oe(o,2,321,321,(l,a)=>{let n=l*360-180,t=a*360-180,u=Math.hypot(n,t),y=0;for(let D=0;D<7;D++){let S=2**D/48;y+=j(Se(n*S+31,t*S)-.5)*2*31/2**(.88*D)}let F=V((u-38)/67,0,1)*(y*.86+14+11*J(Math.atan2(n,t)*9)+8*q(n*.1))-4;return[n,F,t]});let k=[],w=[],m=[[],[]],g=[[],[]],R=[[],[],[],[]],A=[];function p(l,a,n,t,u){l.push(a,n,t,u,h()*6.28,h())}for(let l=0;l<4;l++)for(let a=-6;a<=6;a++){let n=a*3.8+h()*1.4;p(k,n,-1+l*2.8+h()*1.5,-21-l*.45-h()*1.3+W(j(n)*.57,10),1.8+h()*.8)}for(let l=0;l<160;l++){let a=h()*46-23,n=h()*46-23;if(j(a)<6&&n>0)continue;let t=s(a,n);t<-.8||p(k,a,t-.22,n,.11+h()**3*(j(a)>10?.92:.34))}for(let l=0;l<270;l++){let a=h()*72-36,n=h()*67-34,t=s(a,n);if(t<.45||j(a)<(n>0?9.6:9.3)||n<-13&&n>-29)continue;let u=Math.hypot(a,n-8)<21;p((u?m:g)[h()<.6?0:1],a,t-.1,n,.5+h()*.54)}for(let l=0;l<370;l++){let a=h()*26-13,n=h()*30-6;if(s(a,n)<.3||j(a+q(n*.4)*1.35)<1.05)continue;let u=Y(h()*4);for(let y=0;y<3;y++){let F=a+h()*.84,D=n+h()*.8;p(R[u],F,s(F,D)-.04,D,.58+h()*.86)}}for(let l=0;l<36e3;l++){let a=h()*34-17,n=h()*36-10,t=s(a,n);t<.26||j(a+q(n*.4)*1.35)<.45+h()*.86||p(A,a,t-.035,n,.4+h()*.9)}let _=[],d=[],x=[];for(let l=0;l<6;l++){let a=h()*.22-.11,n=h()*.22-.11,t=.15+.28*h();_.push(a-.018,0,n,a+.018,0,n,a+.08,t,n-.07),d.push(0,1,0,0,1,0,0,1,0),x.push(0,0,1,0,.5,1)}w.push([A,[o.mesh(3,_,d,x,null,A)]]),o.model(r.highlands_crag,0,k);for(let[l,a]of["yew","birch"].entries())o.model(r[a],4,m[l]),o.model(r[a],4,g[l],1);for(let[l,a]of["woodflower","bugloss","fern","cotton_grass"].entries())w.push([R[l],o.model(r[a],9,R[l])]);oe(o,6,2,2,(l,a)=>[80*l-40,0,80*a-40]);let v=[[-1,-13.3,4.6,10.8],[2.6,-13.1,1.5,9.8],[-4.6,-12.8,1.2,8.8]],U=[],E=[],I=[];for(let[l,a,n,t]of v){oe(o,7,50,48,(u,y)=>[l+n*(u-.5)*(1+.38*(1-y)),y*t-.05,a-4.6*y**7+.22*q(u*34),u,y]);for(let u=0;u<175;u++)U.push(l+(h()-.5)*n,.07,a+h()*1.8),E.push((h()-.5)*3,h()*11,h()*3),I.push(h(),h())}o.mesh(8,U,E,I,null);function B(l,a){if(e.cascade_dig(f,103041,l,a)){for(let n=0;n<103041;n++)T.p[n*3+1]=c[n],T.uv[n*2]=W(1,(b[n]-c[n])*16);T.refresh();for(let[n,t]of w){for(let u=0;u<n.length;u+=6)(n[u]-l)**2+(n[u+2]-a)**2<1.6&&(n[u+3]=0);for(let u of t)u.move()}}}return{height:s,dig:B}}var G=o=>document.querySelector(o),C=G("canvas"),X=new Set,P,K,re,fe,ke={},ae=!1;async function Ue(){if(!P){P=new AudioContext,K=P.createGain(),K.gain.value=.62,K.connect(P.destination);let o=P.createBufferSource(),e=P.createBuffer(1,P.sampleRate*4,P.sampleRate),r=e.getChannelData(0);for(let f=0;f<r.length;f++)r[f]=Math.random()*2-1;o.buffer=e,o.loop=!0;let i=P.createBiquadFilter();i.type="lowpass",i.frequency.value=2300,re=P.createGain(),re.gain.value=.1,fe=P.createStereoPanner(),o.connect(i).connect(re).connect(fe).connect(K),o.start();for(let f of["step_grass_walk","step_water_walk","songbird","dig_soil"])for(let c=1;c<=2;c++)fetch(f+"_0"+c+".wav").then(b=>b.arrayBuffer()).then(b=>P.decodeAudioData(b)).then(b=>ke[f+c]=b)}await P.resume(),K.gain.setTargetAtTime(ae?0:.62,P.currentTime,.05),G("#sound").textContent=ae?"Sound off \xB7 M":"Sound on \xB7 M"}function ce(o,e){if(!P)return;let r=ke[o+(h()<.5?1:2)];if(!r)return;let i=P.createBufferSource(),f=P.createGain();i.buffer=r,i.playbackRate.value=.92+.14*h(),f.gain.value=e,i.connect(f).connect(K),i.start()}function Fe(){ae=P?!ae:!1,Ue()}G("#sound").onclick=Fe;async function De(){let o=Re(C),e=["ranger","moves","highlands_crag","birch","yew","bugloss","fern","woodflower","cotton_grass"],[r,...i]=await Promise.all([fetch("world.wasm").then(t=>t.arrayBuffer()).then(t=>WebAssembly.instantiate(t)),...e.map(ye)]),f=r.instance.exports;f.__wasm_call_ctors();let{height:c,dig:b}=_e(o,f,Object.fromEntries(e.map((t,u)=>[t,i[u]]))),T=we(i[0],i[1]),s=[1.1,0,14,1,Math.PI,1],k=o.model(i[0],5,s),w=0,m=-.028,g=4.65,R=0,A=0,p=0,_=4,d=0,x=0,v,U,E=!1;function I(){let t=W(devicePixelRatio,1550/innerWidth);C.width=innerWidth*t,C.height=innerHeight*t}I(),window.onresize=I;let B=()=>{Ue();let t=()=>{G("#tip").textContent="Right-drag to look \uFFFD Click soil to dig"};C.requestPointerLock?C.requestPointerLock()?.catch(t):t()};G("#play").onclick=B,document.onpointerlockchange=()=>{document.body.classList.toggle("playing",!!document.pointerLockElement),X.clear()},document.onkeydown=t=>{X.add(t.code),t.code==="KeyM"&&!t.repeat&&Fe()},document.onkeyup=t=>X.delete(t.code),window.onblur=()=>X.clear(),document.onmousemove=t=>{(document.pointerLockElement||t.buttons===2)&&(w+=t.movementX*.0026,m=V(m+t.movementY*.0023,-.38,1.17))},C.onwheel=t=>g=V(g+t.deltaY*.004,2.35,7),C.oncontextmenu=t=>t.preventDefault();function l(t,u){let y=L(H(U,v)),F=L(O(y,[0,1,0])),D=O(F,y),S=L(y.map((z,M)=>z+(t*F[M]*C.width/C.height+u*D[M])/1.68));for(let z=.1;z<16;z+=.045){let M=v[0]+S[0]*z,N=v[2]+S[2]*z;if(v[1]+S[1]*z<=c(M,N)){if(Math.hypot(M-s[0],N-s[2])<8&&c(M,N)>-.7)return[M,N];break}}}C.onmousedown=t=>{if(t.button!==0||!v||x>0)return;let u=document.pointerLockElement,y=u?l(0,0):l(t.clientX/innerWidth*2-1,1-t.clientY/innerHeight*2);u||B(),y?(x=.71,A=0,b(...y),ce("dig_soil",1.5),s[4]=Math.atan2(y[0]-s[0],y[1]-s[2])):u&&(G("#tip").textContent="Aim at nearby soil",setTimeout(()=>G("#tip").textContent="",1100))},s[1]=c(s[0],s[2]);function a(t){R||(R=t-16.67);let u=W(.1,(t-R)*.001);d+=u;let y=BigInt(Math.round(u*1e9))*60n+n,F=Number(f.cascade_steps(0n,(y+59n)/60n));n=y%1000000000n,R=t;let D=X.has("ShiftLeft")||X.has("ShiftRight"),S=+X.has("KeyD")-X.has("KeyA"),z=+X.has("KeyW")-X.has("KeyS");E=(S||z)&&x<=0;let M=q(w),N=J(w);if(E){let te=S*N+z*M,le=S*M-z*N,ue=Math.atan2(te,le),me=(D?5.6:2.55)/Math.hypot(S,z)/60;s[4]+=Math.atan2(q(ue-s[4]),J(ue-s[4]))*W(1,u*15);for(let pe=0;pe<F;pe++){let de=V(s[0]+te*me,-18,18),he=V(s[2]+le*me,-12.5,25);c(de,he)-c(s[0],s[2])<.26&&(s[0]=de,s[2]=he)}p-=u,p<0&&(p=D?.26:.42,ce(s[1]<0?"step_water_walk":"step_grass_walk",.82))}s[1]+=(ne(-.55,c(s[0],s[2]))-s[1])*W(1,u*18);let[Q,ie,$]=s;U=[Q+.38*N,ie+1.32,$+.38*M],v=[U[0]-M*g*J(m),U[1]+g*q(m),U[2]+N*g*J(m)],v[1]=ne(v[1],c(v[0],v[2])+.38),P&&(re.gain.setTargetAtTime(.065+.72/(1+Math.hypot(Q+1,$+14)*.19),P.currentTime,.16),fe.pan.setTargetAtTime(V(((-Q-1)*N+(-$-14)*M)/18,-.85,.85),P.currentTime,.15),_-=u,_<0&&(_=6+h()*10,ce("songbird",.27)));for(let te of k)te.move();A+=u,x-=u;let Me=x>0?"Dig":E?D?"Run":"Walk":"Idle",Pe=T(Me,A*(x>0?1.55:1),W(1,u*12));o.draw(v,U,d,Pe),requestAnimationFrame(a)}let n=0n;G("#load").remove(),requestAnimationFrame(a)}De().catch(o=>{G("#load").textContent=o.message,console.error(o)});
