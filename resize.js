// A separator moves with the edge it controls. Measure the current size on
// pointer down so grabbing the handle off-center doesn't jump the panel.
export function separator(handle,container,panel,layout,apply){
 handle.tabIndex=0
 handle.setAttribute('role','separator')
 handle.title=handle.getAttribute('aria-label')+' · Drag or use arrow keys · Double-click to reset'
 let drag
 function measure(){
  const {vertical,min,max,reverse=false}=layout()
  const size=vertical?panel.offsetWidth:panel.offsetHeight
  return {vertical,min,max,size,sign:reverse?-1:1}
 }
 function update(){
  if(!handle.getClientRects().length)return
  const {vertical,min,max,size}=measure()
  handle.setAttribute('aria-orientation',vertical?'vertical':'horizontal')
  handle.setAttribute('aria-valuemin',Math.round(min))
  handle.setAttribute('aria-valuemax',Math.round(max))
  handle.setAttribute('aria-valuenow',size)
  handle.setAttribute('aria-valuetext',size+' pixels')
 }
 function move(value,{vertical,min,max}){
  apply(value===null?null:Math.max(min,Math.min(max,value)),vertical)
 }
 const coordinate=(e,vertical)=>vertical?e.clientX:e.clientY
 handle.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  handle.setPointerCapture(e.pointerId)
  drag=measure()
  drag.start=coordinate(e,drag.vertical)
 }
 handle.onpointermove=e=>{
  if(!drag||!handle.hasPointerCapture(e.pointerId))return
  move(drag.size+drag.sign*(coordinate(e,drag.vertical)-drag.start),drag)
 }
 handle.onlostpointercapture=()=>{drag=null}
 handle.ondblclick=()=>move(null,measure())
 handle.onkeydown=e=>{
  if(!e.key.startsWith('Arrow')&&!['Home','End','Enter'].includes(e.key))return
  e.preventDefault()
  const state=measure()
  const keys=state.vertical?['ArrowLeft','ArrowRight']:['ArrowUp','ArrowDown']
  if(e.key==='Enter')move(null,state)
  else if(e.key==='Home'||e.key==='End')move(e.key==='Home'?state.min:state.max,state)
  else if(keys.includes(e.key))move(state.size+(keys.indexOf(e.key)?1:-1)*state.sign*20,state)
 }
 const observer=new ResizeObserver(update)
 observer.observe(container)
 observer.observe(panel)
 observer.observe(handle)
}
