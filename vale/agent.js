self.onmessage=({data:{role,world,custom,clash}})=>{
 const {sun,snow,trees}=world
 const light=sun>=14?8:18
 const count=trees>=1500?240:trees+900
 const cold=snow>=50?5:95
 const plan=role===0
   ? 'sun '+light+(clash?' snow '+cold:'')
   : 'trees '+count+(clash?' snow '+(100-cold):'')
 self.postMessage(clash?plan:custom||plan)
}
