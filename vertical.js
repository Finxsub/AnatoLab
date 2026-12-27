// Use native clicks for taps and keyboard activation. Repeat only on a hold.
function buttons(icon,label,step,model){
 const group=document.createElement('span')
 group.className=model?'panButtons':'scrollButtons'
 for(const direction of [-1,1]){
  const up=direction<0
  const button=document.createElement('button')
  button.type='button'
  button.className='icon '+(model?'pan':'scroll')+(up?'Up':'Down')
  button.title=label+(up?' up':' down')
  button.setAttribute('aria-label',button.title)
  button.innerHTML=icon((model?'arrow':'chevron')+(up?'-up':'-down'))
  let timer,held=false
  function stop(){clearTimeout(timer)}
  button.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return
   button.setPointerCapture(e.pointerId)
   held=false
   stop()
   function repeat(){
    if(!button.isConnected||!button.hasPointerCapture(e.pointerId)||button.disabled||!button.getClientRects().length)return
    held=true
    step(direction)
    timer=setTimeout(repeat,125)
   }
   timer=setTimeout(repeat,350)
  }
  button.onlostpointercapture=button.onpointercancel=button.onpointerup=button.onblur=stop
  button.onclick=e=>{if(!held||!e.detail)step(direction)}
  group.append(button)
 }
 return group
}

export function modelButtons(icon,step){
 // Move the viewpoint in the indicated direction, so the specimen
 // moves the opposite way on screen. List controls still scroll normally.
 return buttons(icon,'Pan view',direction=>step(-direction),true)
}

// Headers are re-created when a topic or dialog changes. Reuse the same
// controls and observers for each scrolling surface.
export function scrollButtons(icon,target,label){
 const isPage=()=>target.id==='info'&&matchMedia('(max-width:720px)').matches
 const scroller=()=>isPage()?document.scrollingElement:target
 const group=buttons(icon,'Scroll '+label,direction=>{
  const el=scroller()
  el.scrollTop+=direction*Math.max(36,Math.round(el.clientHeight*.65))
 },false)
 const [up,down]=group.children
 function update(){
  const el=scroller(),end=el.scrollHeight-el.clientHeight
  group.hidden=!target.clientHeight||end<=1
  up.disabled=el.scrollTop<=1
  down.disabled=el.scrollTop>=end-1
 }
 target.addEventListener('scroll',update,{passive:true})
 if(target.id==='info')window.addEventListener('scroll',update,{passive:true})
 target.addEventListener('toggle',update,true)
 target.addEventListener('transitionend',update)
 new ResizeObserver(update).observe(target)
 new MutationObserver(update).observe(target,{childList:true,subtree:true})
 update()
 return group
}
