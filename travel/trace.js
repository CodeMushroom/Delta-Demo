const $=id=>document.getElementById(id)
const ms=t=>(t/1000).toFixed(2)+' ms'
const phases=['Queue poll','Preparation','Draw & submit','Completion setup','Pacing','Frame interval']
const colors=['#ffb878','#93ead3']
function inspect(data){
 let pair
 const charts=colors.map((color,i)=>{
   const article=document.createElement('article')
   const row=document.createElement('div'),title=document.createElement('strong')
   title.textContent=i?'Frame + UI priority':'Normal scheduling'
   title.style.color=color
   const stats=document.createElement('small')
   const canvas=document.createElement('canvas')
   canvas.setAttribute('aria-label',title.textContent+' frame times')
   row.append(title,stats)
   article.append(row,canvas)
   $('tracks').append(article)
   function seek(e){
     const box=canvas.getBoundingClientRect()
     $('at').value=Math.floor(192*(e.clientX-box.left)/box.width)
     draw()
   }
   canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);seek(e)}
   canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))seek(e)}
   return {canvas,stats}
 })
 const rows=[...phases,'Peak input delay','Coarse terrain'].map(label=>{
   const row=$('values').insertRow()
   row.insertCell().textContent=label
   return [row.insertCell(),row.insertCell()]
 })
 function draw(){
   const index=Number($('at').value)
   $('number').value=index+1
   const max=Math.max(20000,...pair.flatMap(p=>p.interval))*1.08
   charts.forEach(({canvas,stats},i)=>{
     const {interval,phases}=pair[i]
     const sorted=[...interval].sort((a,b)=>a-b)
     stats.textContent='p95 '+ms(sorted[Math.ceil(.95*interval.length)-1])+' · '+interval.filter(t=>t>16666).length+' over budget'
     rows.slice(0,6).forEach((cells,k)=>cells[i].textContent=ms((phases[k]||interval)[index]))
     rows[6][i].textContent=ms(Math.max(...pair[i].input))
     rows[7][i].textContent=(100*pair[i].fallback/(pair[i].fallback+pair[i].fine)).toFixed(1)+'%'
     const w=canvas.width=Math.round(canvas.clientWidth*devicePixelRatio)
     const h=canvas.height=Math.round(canvas.clientHeight*devicePixelRatio)
     const c=canvas.getContext('2d'),step=w/interval.length
     c.fillStyle=colors[i]
     interval.forEach((t,j)=>c.fillRect(j*step,h-h*t/max,Math.max(1,step*.8),h*t/max))
     c.strokeStyle='#bfcccf'
     c.setLineDash([5,5])
     const line=h*(1-16667/max)
     c.beginPath();c.moveTo(0,line);c.lineTo(w,line);c.stroke()
     c.fillStyle='#fff';c.fillRect((index+.5)*step-1,0,2,h)
   })
 }
 function jump(){
   const peak=Math.max(...pair.flatMap(p=>p.interval))
   $('at').value=Math.max(...pair.map(p=>p.interval.indexOf(peak)))
   draw()
 }
 function select(second){
   pair=second?[data[3],data[2]]:[data[0],data[1]]
   $('a').setAttribute('aria-pressed',!second)
   $('b').setAttribute('aria-pressed',second)
   jump()
 }
 $('a').onclick=()=>select(false)
 $('b').onclick=()=>select(true)
 $('at').oninput=draw
 $('worst').onclick=jump
 window.onresize=draw
 select(false)
}
fetch('frames.json').then(r=>r.json()).then(inspect).catch(()=>{$('tracks').textContent='Trace unavailable. Reload to retry.'})
