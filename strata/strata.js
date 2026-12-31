const $=e=>document.getElementById(e),c=$("scene"),g=c.getContext("webgl2",{alpha:!1,antialias:!0}),meter=$("grid").getContext("2d");function fail(e){throw $("msg").textContent=String(e),Error(e)}g||fail("This demo needs WebGL 2. Try Chrome with graphics acceleration enabled.");const header=`#version 300 es
precision highp float;
precision highp int;
precision highp sampler2DArray;
precision highp usampler2D;
`;function program(e,t,o){const r=g.createProgram();for(const[i,a]of[[g.VERTEX_SHADER,e],[g.FRAGMENT_SHADER,t]]){const n=g.createShader(i);g.shaderSource(n,header+a),g.compileShader(n),g.getShaderParameter(n,g.COMPILE_STATUS)||fail(g.getShaderInfoLog(n)),g.attachShader(r,n)}return o&&g.transformFeedbackVaryings(r,["footprint"],g.INTERLEAVED_ATTRIBS),g.linkProgram(r),g.getProgramParameter(r,g.LINK_STATUS)||fail(g.getProgramInfoLog(r)),r}const screen="void main(){gl_Position=vec4(vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.,0.,1.);}",demand=program(`
uniform vec4 patches[3];uniform vec3 projected;
out vec4 footprint;
void main(){
 int i=gl_VertexID;
 vec4 a=patches[i];
 footprint=vec4(a.xyz,clamp(log2(a.z/projected[i]),0.,11.99));
 gl_Position=vec4(0.,0.,0.,1.);gl_PointSize=1.;
}`,"out vec4 o; void main(){o=vec4(1.);}",!0),makeTile=program(screen,`
uniform vec4 tile;
out vec4 o;
float hash(vec2 p){
 vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);
 return fract((a.x+a.y)*a.z);
}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float fbm(vec2 p){
 float n=0.,w=.51;
 for(int i=0;i<6;i++){n+=w*noise(p);p=mat2(1.61,-1.24,1.24,1.61)*p+13.;w*=.5;}
 return n;
}
void main(){
 vec2 p=(tile.xy*128.+gl_FragCoord.xy-1.)*exp2(tile.z);
 vec2 q=p*.0053+tile.w*37.;
 float warp=fbm(q*1.2);
 float n=fbm(q*2.7+warp*3.);
 float f=q.y*1.73+q.x*.71+n*.76+warp*2.;
 float layers=.5+.5*cos(f*24.);
 float vein=1.-smoothstep(.012,.052,abs(fract(f*.84)-.5));
 float dust=(noise(p*.47)-.5)*.15;
 float v=clamp(.05+.67*n+.21*layers+.18*warp+dust,0.,1.);
 o=vec4(v,vein,warp,1.);
}`),background=program(screen,`
uniform vec2 size;out vec4 o;
void main(){
 vec2 p=(gl_FragCoord.xy-size*.5)/size.y;
 float halo=exp(-dot(p-vec2(0,.09),p-vec2(0,.09))*3.);
 vec3 tone=mix(vec3(.025,.038,.057),vec3(.143,.208,.254),halo);
 tone+=vec3(.053,.046,.035)*(1.-smoothstep(-.49,-.13,p.y));
 tone*=1.-.85*exp(-dot(p*vec2(3.4,24.)+vec2(0,8.1),p*vec2(3.4,24.)+vec2(0,8.1)));
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5;
 o=vec4(tone+grain*.019,1.);
}`),shape=program(`
layout(location=0) in vec3 vertex;layout(location=1) in vec3 normal;
uniform vec4 model;uniform vec2 angles;uniform float aspect;
out vec3 point,N,objN,P;
mat2 rot(float t){return mat2(cos(t),sin(t),-sin(t),cos(t));}
vec3 turn(vec3 q){q.xz=rot(angles.x)*q.xz;q.yz=rot(angles.y)*q.yz;return q;}
void main(){
 point=vertex;objN=normal;N=turn(normal);P=turn(vertex)*model.z+vec3(model.xy,model.w);
 float w=1.-P.z*.22;
 gl_Position=vec4(P.x/aspect,P.y,-P.z*.27,w);
}`,`
uniform sampler2DArray pages;uniform usampler2D lookup;
uniform vec4 field;uniform int matID;uniform bool grid;
in vec3 point,N,objN,P;out vec4 o;
int base(int l){return l<6?(1024-(1024>>(2*l)))*4/3:1365+l-6;}
vec3 sampleLevel(vec2 tex,int l){
 vec2 p=tex/float(1<<l);
 ivec2 t=ivec2(floor(p))>>7;
 int k=base(l)+t.x+t.y*max(1,32>>l);
 uint slot=texelFetch(lookup,ivec2(k,matID),0).r;
 if(slot==0u)return vec3(1.,1.,0.);
 vec2 q=(mod(p,128.)+1.)/130.;
 return texture(pages,vec3(q,float(slot-1u))).rgb;
}
vec3 stone(vec2 p){
 vec2 uv=field.xy+p*field.z;
 int l=int(field.w);
 return mix(sampleLevel(uv,l),sampleLevel(uv,l+1),fract(field.w));
}
float gridLine(vec2 point2){
 vec2 q=(point2*field.z+field.xy)/exp2(floor(field.w))/128.;
 vec2 d=abs(fract(q+.5)-.5)/max(fwidth(q),vec2(.0001));
 return 1.-smoothstep(.55,1.55,min(d.x,d.y));
}
void main(){
 vec3 a=normalize(N),v=normalize(vec3(0.,0.,4.55)-P);
 if(dot(a,v)<0.)a=-a;
 vec3 weight=pow(abs(normalize(objN)),vec3(5.));weight/=dot(weight,vec3(1.));
 vec3 tex=stone(point.zy)*weight.x+stone(point.xz)*weight.y+stone(point.xy)*weight.z;
 float mineral=smoothstep(.25,.94,tex.r);
 float gold=smoothstep(.22,.82,tex.g);
 vec3 dark=matID==0?vec3(.008,.028,.045):vec3(.067,.012,.006);
 vec3 bright=matID==0?vec3(.11,.68,.63):vec3(1.,.43,.127);
 vec3 baseColor=mix(dark,bright,min(1.,mineral*mineral*1.25));
 baseColor=mix(baseColor,vec3(.99,.64,.22),gold);
 vec3 light=normalize(vec3(-.46,.81,.62));
 float diffuse=max(0.,dot(light,a)),edge=pow(1.-max(0.,dot(a,v)),3.);
 vec3 refl=reflect(-v,a);
 vec3 spec=vec3(.81,.93,1.)*(.055+.65*pow(max(0.,dot(light,refl)),17.));
 spec+=vec3(.86,.93,1.)*.38*smoothstep(.88,.99,dot(normalize(vec3(-.38,.79,-.4)),refl));
 spec+=vec3(1.,.60,.38)*.82*pow(max(0.,dot(normalize(vec3(.96,.31,-.29)),refl)),8.);
 vec3 col=baseColor*(.19+1.12*diffuse+.09*a.y)+spec*(.32+mineral*.48+gold*.4);
 col+=edge*vec3(.16,.29,.34)*(a.y+.99);
 col*=.82+.18*clamp(length(point)*2.,0.,1.);
 col=pow(max(col,vec3(0.)),vec3(.49));
 if(grid){
  float line=dot(weight,vec3(gridLine(point.zy),gridLine(point.xz),gridLine(point.xy)));
  col=mix(col*.7,vec3(.69,1.,.30),line);
 }
 o=vec4(col,1.);
}`),loc=(e,t)=>g.getUniformLocation(e,t),TAU=Math.PI*2,{cos,sin}=Math,sub=(e,t)=>e.map((o,r)=>o-t[r]),cross=([e,t,o],[r,i,a])=>[t*a-o*i,o*r-e*a,e*i-t*r],norm=e=>e.map(t=>t/Math.hypot(...e));function knot(e){const t=.51+.17*cos(3*e);return[t*cos(2*e),t*sin(2*e),.25*sin(3*e)]}function surface(e,t,o){const[r,i]=[cos(t),sin(t)];if(e===0){const m=knot(t),f=norm(sub(knot(t+.001),knot(t-.001))),v=norm(cross(f,[0,0,1])),u=cross(f,v);return m.map((p,d)=>p+.181*(v[d]*cos(o)+u[d]*sin(o)))}if(e===1){const m=o*.5-Math.PI*.5,f=.73+.065*sin(16*t+5*m)*cos(m)**2;return[f*cos(m)*r,.82*sin(m),f*cos(m)*i]}const a=.57+.094*cos(5*t),n=.27*cos(o),s=.16*sin(o),l=3*t;return[(a+n*cos(l)-s*sin(l))*r,n*sin(l)+s*cos(l),(a+n*cos(l)-s*sin(l))*i]}function mesh(e){const t=[],o=[];for(let n=0;n<=180;n++)for(let s=0;s<=48;s++){const l=n*TAU/180,m=s*TAU/48,f=(u,p)=>surface(e,l+u,m+p),v=norm(cross(sub(f(.001,0),f(-.001,0)),sub(f(0,.001),f(0,-.001))));if(t.push(...f(0,0),...v),n<180&&s<48){let u=n*49+s;o.push(u,u+1,u+48+1,u+1,u+48+2,u+48+1)}}const a=g.createVertexArray();g.bindVertexArray(a),g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer()),g.bufferData(g.ARRAY_BUFFER,new Float32Array(t),g.STATIC_DRAW);for(let n=0;n<2;n++)g.enableVertexAttribArray(n),g.vertexAttribPointer(n,3,g.FLOAT,!1,24,n*12);return g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer()),g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(o),g.STATIC_DRAW),g.bindVertexArray(null),{vao:a,count:o.length}}const meshes=[0,1,2].map(mesh),cap=184,slots=Array(cap).fill(-1),table=new Uint8Array(2744),age=new Uint32Array(cap),fb=g.createFramebuffer();function texture(e,t){const o=g.createTexture();g.activeTexture(g.TEXTURE0+e),g.bindTexture(t,o);for(const r of[g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(t,r,e?g.NEAREST:g.LINEAR);for(const r of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(t,r,g.CLAMP_TO_EDGE);return o}const pages=texture(0,g.TEXTURE_2D_ARRAY);g.texStorage3D(g.TEXTURE_2D_ARRAY,1,g.RGBA8,130,130,cap),texture(1,g.TEXTURE_2D),g.texStorage2D(g.TEXTURE_2D,1,g.R8UI,1372,2);const feedback=g.createBuffer(),foot=new Float32Array(12);g.bindBuffer(g.TRANSFORM_FEEDBACK_BUFFER,feedback),g.bufferData(g.TRANSFORM_FEEDBACK_BUFFER,foot.byteLength,g.DYNAMIC_READ);const patches=new Float32Array(12),diameter=new Float32Array(3);let epoch=0,evicted=0;function updateTiles(e){g.bindVertexArray(null),g.useProgram(demand),e.forEach((o,r)=>{patches.set([o.x,o.y,o.scale,0],4*r),diameter[r]=o.size*c.height*.5}),g.uniform4fv(loc(demand,"patches[0]"),patches),g.uniform3fv(loc(demand,"projected"),diameter),g.bindBufferBase(g.TRANSFORM_FEEDBACK_BUFFER,0,feedback),g.enable(g.RASTERIZER_DISCARD),g.beginTransformFeedback(g.POINTS),g.drawArrays(g.POINTS,0,3),g.endTransformFeedback(),g.disable(g.RASTERIZER_DISCARD),g.getBufferSubData(g.TRANSFORM_FEEDBACK_BUFFER,0,foot);const t=new Map;e.forEach((o,r)=>{const[i,a,n,s]=foot.subarray(r*4,r*4+4);for(let l=Math.floor(s);l<=Math.floor(s)+1;l++){const m=Math.max(1,32>>l),f=128<<l,v=l<6?(1024-(1024>>l*2))*4/3:1365+l-6;for(let u=Math.floor((i-n)/f);u<=Math.floor((i+n)/f);u++)for(let p=Math.floor((a-n)/f);p<=Math.floor((a+n)/f);p++)t.set(1372*o.mat+v+p*m+u,[u,p,l,o.mat])}}),t.size>cap&&fail("This view exceeds the tile budget."),epoch++,g.disable(g.DEPTH_TEST),g.bindFramebuffer(g.FRAMEBUFFER,fb),g.viewport(0,0,130,130),g.useProgram(makeTile);for(const[o,r]of t){if(table[o]){age[table[o]-1]=epoch;continue}let i=slots.indexOf(-1);if(i<0){for(let a=0;a<cap;a++)!t.has(slots[a])&&(i<0||age[a]<age[i])&&(i=a);table[slots[i]]=0,evicted++}slots[i]=o,table[o]=i+1,age[i]=epoch,g.framebufferTextureLayer(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,pages,0,i),g.uniform4fv(loc(makeTile,"tile"),r),g.drawArrays(g.TRIANGLES,0,3)}g.bindFramebuffer(g.FRAMEBUFFER,null),g.activeTexture(g.TEXTURE1),g.texSubImage2D(g.TEXTURE_2D,0,0,0,1372,2,g.RED_INTEGER,g.UNSIGNED_BYTE,table),$("count").textContent=slots.filter(o=>o>=0).length+" / "+cap,$("evict").textContent=t.size+" active \xB7 "+evicted+" evicted",slots.forEach((o,r)=>{meter.fillStyle=o<0?"#263340":t.has(o)?o<1372?"#83efcc":"#ffb569":"#465b65",meter.fillRect(r%23*8,Math.floor(r/23)*5,6,3)})}let view=0,angle=.24,tilt=.2,zoom=1,paused=!1,auto=!1,grid=!1,changed=!0,draw=!0,cutAt=0;const names=["Jade knot","Copper bloom","Tidal ring","Ember knot","Glacier bloom","Solar ring"];function layout(){const e=c.width/c.height,t=Math.min(.78,e*.95)*zoom;return[0,-1,1].map((o,r)=>{const i=(view+o+3)%3,a=(view+(o?1:0))%2,n=o?t*.65:t;return{type:i,mat:a,size:n,side:o,x:690+(view*613+r*941)%2716,y:710+(view*977+r*619)%2656,scale:o?186:496}})}function render(){const e=c.width/c.height,t=layout();changed&&(updateTiles(t),changed=!1),g.viewport(0,0,c.width,c.height),g.clear(g.DEPTH_BUFFER_BIT),g.disable(g.DEPTH_TEST),g.useProgram(background),g.uniform2f(loc(background,"size"),c.width,c.height),g.drawArrays(g.TRIANGLES,0,3),g.enable(g.DEPTH_TEST),g.useProgram(shape),g.uniform1i(loc(shape,"grid"),grid),g.uniform1i(loc(shape,"pages"),0),g.uniform1i(loc(shape,"lookup"),1),g.uniform1f(loc(shape,"aspect"),e),t.forEach(({type:o,mat:r,size:i,side:a},n)=>{const s=meshes[o];g.bindVertexArray(s.vao),g.uniform1i(loc(shape,"matID"),r),g.uniform4fv(loc(shape,"field"),foot.subarray(n*4,n*4+4)),g.uniform2f(loc(shape,"angles"),angle*(a?-1:1)+a*.44,tilt+(o===2?.83:0));const l=Math.max(1.48,e*.74);g.uniform4f(loc(shape,"model"),a*l*zoom,a?-.038:0,i,a?-.74:0),g.drawElements(g.TRIANGLES,s.count,g.UNSIGNED_SHORT,0)}),g.bindVertexArray(null),$("msg").textContent=""}function resize(){const e=Math.min(devicePixelRatio,1920/innerWidth,1080/innerHeight);c.width=Math.round(innerWidth*e),c.height=Math.round(innerHeight*e),$("res").textContent=c.width+"  \xD7  "+c.height,changed=draw=!0}function label(){$("view").textContent="0"+(view+1)+" / 06  \xB7  "+names[view]}function cut(){view=(view+1)%6,angle=.15+view*.18,tilt=.16,zoom=1,cutAt=performance.now(),changed=draw=!0,label()}function toggle(e,t){return $(e).setAttribute("aria-pressed",t),draw=!0,t}$("pause").onclick=()=>{$("pause").textContent=paused?"Pause":"Play",paused=toggle("pause",!paused)},$("auto").onclick=()=>{auto=toggle("auto",!auto),cutAt=performance.now()},$("tiles").onclick=()=>{grid=toggle("tiles",!grid)},$("cut").onclick=cut,addEventListener("keydown",e=>{e.target.tagName!=="BUTTON"&&(e.key==="ArrowRight"&&cut(),e.key===" "&&(e.preventDefault(),$("pause").click()),e.key==="t"&&$("tiles").click())});function scale(e){zoom=Math.max(.58,Math.min(2.25,zoom*e)),changed=draw=!0}c.onwheel=e=>{e.preventDefault(),scale(Math.exp(-e.deltaY*.0012))};const pointers=new Map;function distance(){const[e,t]=pointers.values();return Math.hypot(e.clientX-t.clientX,e.clientY-t.clientY)}c.onpointerdown=e=>{c.setPointerCapture(e.pointerId),pointers.set(e.pointerId,e)},c.onpointermove=e=>{const t=pointers.get(e.pointerId);if(t){if(pointers.size===2){const o=distance();pointers.set(e.pointerId,e),o>0&&scale(distance()/o)}else angle+=(e.clientX-t.clientX)*.008,tilt+=(e.clientY-t.clientY)*.008,pointers.set(e.pointerId,e);draw=!0}},c.onpointerup=c.onpointercancel=c.onlostpointercapture=e=>pointers.delete(e.pointerId),addEventListener("resize",resize),resize(),label();let then=0,stamp=0,frames=0;function animate(e){auto&&e-cutAt>2900&&cut(),!paused&&!pointers.size&&(angle+=Math.min(e-then,50)*27e-5,draw=!0),then=e,draw&&(render(),draw=!1,frames++),stamp||(stamp=e,frames=0),e-stamp>700&&($("fps").textContent=frames?Math.round(frames*1e3/(e-stamp)):"\xE2\u20AC\u201C",frames=0,stamp=e),requestAnimationFrame(animate)}requestAnimationFrame(animate);
