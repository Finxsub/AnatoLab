// Visibility belongs to the current view, never to the shared mesh cache.
export function dissection(host,icon,hidden,redraw){
 const bar=document.createElement('div')
 bar.className='dissection'
 host.append(bar)
 function button(name,title,action){
  const el=document.createElement('button')
  el.type='button'
  el.title=title
  el.setAttribute('aria-label',title)
  el.className='icon'
  el.innerHTML=icon(name)
  el.onclick=action
  bar.append(el)
  return el
 }
 const toggle=button('eye-off','Peel · click structures to hide one at a time',()=>{
  setActive(!active())
 })
 const undo=button('undo-2','Restore last hidden structure',()=>{
  hidden().delete([...hidden()].pop())
  refresh()
  redraw()
 })
 const restore=button('eye','Show all hidden structures',()=>{
  hidden().clear()
  refresh()
  redraw()
 })
 function active(){return toggle.getAttribute('aria-pressed')==='true'}
 function setActive(on){
  toggle.setAttribute('aria-pressed',on)
  host.classList.toggle('peeling',on)
 }
 function refresh(){
  undo.hidden=!hidden().size
  restore.hidden=hidden().size<2
 }
 function hide(name){
  if(!name)return
  hidden().add(name)
  refresh()
  redraw()
 }
 setActive(false)
 refresh()
 return {active,setActive,refresh,hide,button}
}
