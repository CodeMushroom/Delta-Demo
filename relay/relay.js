const $=id=>document.getElementById(id)
const ms=n=>(n/1000).toFixed(2)+' ms'
function p95(a){return ms([...a].sort((x,y)=>x-y)[Math.ceil(.95*a.length)-1])}
const metrics=[
 ['Frame interval · p95',r=>p95(r.interval)],
 ['Longest frame',r=>ms(Math.max(...r.interval))],
 ['Image acquisition · p95',r=>p95(r.acquire)],
 ['Input delay · p95',r=>p95(r.delay)],
 ['Newest input · p95',r=>p95(r.latest)],
 ['Input samples',r=>r.delay.length],
 ['Coalesced samples',r=>r.coalesced],
 ['Dropped samples',r=>r.dropped],
 ['Simulation tick',r=>r.tick],
 ['Terrain uploads',r=>r.uploads],
 ['Full detail',r=>r.detail.toFixed(1)+'%']
]
function inspect(runs){
 let stress=false
 function draw(){
   const pair=stress?[runs.stress,runs['stress-focus']]:[runs.base,runs.focus]
   const max=Math.max(20000,...pair.flatMap(r=>r.interval))*1.04
   $('a').setAttribute('aria-pressed',String(!stress))
   $('b').setAttribute('aria-pressed',String(stress))
   $('explain').textContent=stress?'Two extra workers build terrain continuously. The terrain shader runs 32 detail iterations.':'Two terrain workers load pages on demand. The terrain shader runs four detail iterations.'
   $('tracks').replaceChildren()
   pair.forEach(({interval},i)=>{
     const card=document.createElement('article'), row=document.createElement('div')
     const title=document.createElement('strong'), stats=document.createElement('small')
     const color=i?'#93ead3':'#ffb878'
     title.textContent=i?'Frame + input priority':'Normal scheduling'
     title.style.color=color
     stats.textContent=interval.filter(n=>n>16666).length+' of '+interval.length+' intervals over budget'
     const canvas=document.createElement('canvas')
     canvas.setAttribute('aria-label',title.textContent+' frame intervals')
     row.append(title,stats)
     card.append(row,canvas)
     $('tracks').append(card)
     const w=canvas.width=Math.round(canvas.clientWidth*devicePixelRatio)
     const h=canvas.height=Math.round(canvas.clientHeight*devicePixelRatio)
     const c=canvas.getContext('2d')
     c.fillStyle=color
     const total=interval.reduce((a,b)=>a+b,0)
     let x=0
     for(const n of interval){
       const step=n/total*w
       c.fillRect(x,h-h*n/max,Math.max(step,1),h*n/max)
       x+=step
     }
     c.strokeStyle='#fff';c.setLineDash([5,5])
     const y=h*(1-16667/max)
     c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()
   })
   $('values').replaceChildren()
   for(const [label,value] of metrics){
     const row=$('values').insertRow()
     row.insertCell().textContent=label
     pair.forEach(run=>row.insertCell().textContent=value(run))
   }
 }
 $('a').onclick=()=>{stress=false;draw()}
 $('b').onclick=()=>{stress=true;draw()}
 window.onresize=draw
 draw()
}
fetch('runs.json').then(r=>r.json()).then(inspect).catch(()=>{$('tracks').textContent='Unable to load traces. Reload to try again.'})
