const $=s=>document.querySelector(s),canvas=$('canvas'),message=$('#message');
async function start(){
  const read=async f=>{const r=await fetch(f);if(!r.ok)throw Error(f+' unavailable');return r.arrayBuffer()};
  const [module,scene,mesh]=await Promise.all(['ridge.wasm?v=66','Ridge.json','Ridge.glb'].map(read));
  const {instance}=await WebAssembly.instantiate(module),d=instance.exports;
  d.__wasm_call_ctors();
  const alloc=n=>d.blood_alloc(n,16);
  function load(b){const ptr=alloc(b.byteLength);new Uint8Array(d.memory.buffer,ptr,b.byteLength).set(new Uint8Array(b));return [ptr,b.byteLength]}
  const args=[...load(scene),...load(mesh)],v=alloc(73728*4),state=alloc(24),cue=alloc(32);
  let game,auto=false,time=0,previous=0,ctx,muted=true;
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true});
  if(!gl)throw Error('WebGL 2 is required');
  const program=gl.createProgram();
  function shader(kind,src){
    const s=gl.createShader(kind);gl.shaderSource(s,'#version 300 es\n'+src);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(program,s)
  }
  shader(gl.VERTEX_SHADER,'layout(location=0) in vec3 pos;layout(location=1) in vec3 tint;uniform vec2 scale;out vec3 color;void main(){color=tint;gl_Position=vec4(pos.xy*scale,-pos.z/40.,1.);}');
  shader(gl.FRAGMENT_SHADER,'precision highp float;in vec3 color;out vec4 frag;void main(){frag=vec4(color,1.);}');
  gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Shader link failed');
  gl.useProgram(program);gl.enable(gl.DEPTH_TEST);
  const scale=gl.getUniformLocation(program,'scale');
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,73728*4,gl.DYNAMIC_DRAW);
  for(let i=0;i<2;i++){gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,12*i);gl.enableVertexAttribArray(i)}
  async function toggleSound(){
    ctx??=new AudioContext();await ctx.resume();muted=!muted;
    $('#sound').textContent=muted?'Sound off':'Sound on'
  };
  function drain(){
    while(d.alder_index_runner_cue(game,cue,4)){
      if(muted)continue;
      const [kind,x,y,z]=new Float64Array(d.memory.buffer,cue,4);
      const buf=ctx.createBuffer(1,4800,48000),samples=buf.getChannelData(0);
      let smooth=0;
      for(let i=0;i<samples.length;i++){
        const t=i/samples.length;
        smooth+=((Math.random()*2-1)-smooth)*(kind===1?.6:.055);
        samples[i]=smooth*(kind===1?.15*Math.sin(Math.PI*t):.8*(1-t)**4)
      }
      const src=ctx.createBufferSource(),pan=ctx.createStereoPanner(),gain=ctx.createGain();
      const distance=Math.max(1,Math.hypot(x,y,z));pan.pan.value=x/distance;gain.gain.value=1/distance;
      src.buffer=buf;src.connect(pan).connect(gain).connect(ctx.destination);src.start()
    }
  }
  const held=new Map();
  let taps=0;
  function reset(run=false){
    held.clear();taps=0;auto=run;time=0;previous=0;
    if(game)d.alder_index_runner_close(game);
    game=d.alder_index_runner_import(...args);if(!game)throw Error('Course failed to load');
    $('#watch').textContent=auto?'Play yourself':'Watch run';message.textContent=''
  }
  const nav=$('nav'),buttons=[...nav.querySelectorAll('button')];
  const ui=d.alder_index_ridge_ui_open(),boxes=alloc(48);
  if(!ui||!boxes)throw Error('Controls failed to initialize');
  let rev=0n;
  const route=(kind,id=0,x=0,y=0)=>d.alder_index_ridge_ui_event(ui,rev,kind,id,x,y);
  const perform=id=>{
    if(id===1)toggleSound();
    if(id===2)reset();
    if(id===3)reset(!auto);
  };
  function layout(){
    route(4);
    const width=Math.floor(nav.getBoundingClientRect().width);
    rev=d.alder_index_ridge_ui_flow(ui,width,boxes,12);
    nav.style.visibility=rev?'visible':'hidden';
    if(!rev)return;
    const rect=new Uint32Array(d.memory.buffer,boxes,12);
    buttons.forEach((b,i)=>{
      const [x,y,r,bottom]=rect.subarray(4*i,4*i+4);
      Object.assign(b.style,{left:x+'px',top:y+'px',width:(r-x)+'px',height:(bottom-y)+'px'});
    });
    nav.style.height=rect[11]+'px';
    nav.dataset.revision=String(rev);
  }
  let width=0;
  new ResizeObserver(()=>{
    const next=nav.clientWidth;
    if(next!==width){width=next;layout()}
  }).observe(nav);
  layout();
  function point(e,kind){
    const r=nav.getBoundingClientRect();
    return route(kind,e.pointerId,Math.floor(e.clientX-r.left),Math.floor(e.clientY-r.top));
  }
  buttons.forEach((b,i)=>{
    const id=i+1;
    b.onpointerdown=e=>{
      if(e.button!==0)return;
      e.preventDefault();
      if(point(e,1)===id)b.setPointerCapture(e.pointerId);
      else route(3,e.pointerId)
    };
    b.onpointerup=e=>perform(point(e,2));
    b.onpointercancel=b.onlostpointercapture=e=>route(3,e.pointerId);
    b.onkeydown=e=>{
      if(e.code!=='Space'&&e.code!=='Enter')return;
      e.preventDefault();e.stopPropagation();
      if(!e.repeat)route(5,id)
    };
    b.onkeyup=e=>{
      if(e.code!=='Space'&&e.code!=='Enter')return;
      e.preventDefault();perform(route(6,id))
    };
    b.onblur=()=>route(4);
    b.onclick=e=>{if(e.detail===0){route(5,id);perform(route(6,id))}};
  });
  addEventListener('blur',()=>route(4));
  function press(id,bit){if(auto)reset();held.set(id,bit);taps|=bit}
  const codes={KeyW:4,KeyS:8,KeyD:1,KeyA:2,ArrowUp:4,ArrowDown:8,ArrowRight:1,ArrowLeft:2,Space:16};
  addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.code==='KeyR'){reset();return}
    if(codes[e.code]){e.preventDefault();if(!e.repeat)press(e.code,codes[e.code])}
  });
  addEventListener('keyup',e=>held.delete(e.code));
  addEventListener('blur',()=>{held.clear();taps=0;previous=0});
  for(const b of document.querySelectorAll('[data-bit]')){
    b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);press(e.pointerId,+b.dataset.bit)};
    b.onlostpointercapture=e=>held.delete(e.pointerId)
  }
  function frame(ms,mask){
    const count=Number(d.alder_index_runner_frame(game,BigInt(Math.round(ms*1e6)),mask,v,73728,state,3));
    if(!count)throw Error('Frame rejected');
    drain();return count
  }
  function draw(now){
    const end=time+(previous?Math.min(90,now-previous):0);previous=now;
    let keys=taps;for(const k of held.values())keys|=k;taps=0;
    function script(t){const j=Math.floor(t/800);return 1|(t%800<400?(j===1?4:j===2?8:0):0)|(t%800<100?16:0)}
    if(auto)for(let t=100*(Math.floor(time/100)+1);t<end;t+=100)frame(t,script(t));
    time=end;
    const count=frame(time,auto?script(time):keys);
    const [,falls,won]=new BigUint64Array(d.memory.buffer,state,3);
    const ratio=Math.min(2,devicePixelRatio||1),w=Math.round(canvas.clientWidth*ratio),h=Math.round(canvas.clientHeight*ratio);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h)}
    const half=Math.max(5.4,8*h/w);
    gl.uniform2f(scale,h/w/half,1/half);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.bufferSubData(gl.ARRAY_BUFFER,0,new Float32Array(d.memory.buffer,v,count*6));gl.drawArrays(gl.TRIANGLES,0,count);
    $('#status').textContent=(auto?'Replay · ':'')+'Falls '+falls;
    message.textContent=won?'Summit reached!':'';
    requestAnimationFrame(draw)
  }
  reset();requestAnimationFrame(draw)
}
start().catch(e=>message.textContent=e.message)
