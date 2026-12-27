import {dissection} from './dissection.js'
import {modelButtons,scrollButtons} from './vertical.js?v=9'
import {glide,attachCamera,bounds,loadPart,meshTypes,modelFor,panView} from './viewer.js?v=9'
import {graphics} from './gpu.js'
import {clamp,raster,rotation} from './render.js'

// The atlas adds context bones to muscles and nerves. Use only their own
// meshes here. Composite topics retain the anatomy that defines the region.
function catalog(records){
 const topics=[]
 const covered=new Set()
 for(const record of records){
  const {name,type,region}=record
  const preset=modelFor(record)
  if(!preset||preset.ref)continue
  const keys=(record.keys||[...preset.base,...preset.mobile,...preset.ligs,...preset.soft]).filter(k=>meshTypes.has(k))
  if(!keys.length)continue
  if(record.keys)keys.forEach(k=>covered.add(k))
  topics.push({name,type,region,keys,preset,record})
 }
 const collections=topics.filter(t=>t.record.movements||t.record.boundaries)
 const types=['Bones','Cartilage','Ligaments','Muscles','Muscles',null,'Nerves',null,null,null,'Arteries','Veins']
 for(const [name,mat] of meshTypes){
  if(name.startsWith('~')||covered.has(name)||!types[mat])continue
  topics.push({name,type:types[mat],keys:[name],groups:collections.filter(t=>t.keys.includes(name))})
 }
 return topics.sort((a,b)=>a.name.localeCompare(b.name))
}

// A joint or a space can include bones, vessels and muscles with separate
// study records. Resolve the visible mesh before falling back to its group.
function indexParts(topics){
 const parts=new Map()
 for(const topic of topics){
  if(topic.record&&!topic.record.keys)continue
  for(const key of topic.keys){
   if(!parts.has(key))parts.set(key,topic)
   else if(topic.record?.origin){
    // A shared tendon cannot be attributed to just one of its muscles.
    const other=parts.get(key)
    parts.set(key,{name:key,type:'Tendon',keys:[key],shared:[other.name,topic.name]})
   }
  }
 }
 return parts
}

function studyRows(topic){
 const a=topic.record
 if(a?.origin)return [['Origin',a.origin],['Insertion',a.insertion],['Action',a.action],['Nerve',a.nerve]]
 if(a?.landmarks)return [['Overview',a.overview],['Articulations',a.articulations],['Landmarks',a.landmarks.map(l=>l.name).join(' · ')]]
 if(a?.isNerve)return [['Roots',a.roots],['Course',a.route],['Motor',a.motor],['Sensory',a.area],['Test',a.clinical]]
 if(a?.movements)return [['Type',a.group],['Surfaces',a.surfaces],['Movement',a.movements.map(m=>m.name).join(' · ')],['Support',a.support]]
 if(a?.boundaries)return [['Location',a.overview],['Contents',a.contents],['Clinical',a.clinical]]
 if(topic.shared)return [['Shared by',topic.shared.join(' and ')]]
 const groups=topic.groups||[]
 const lig=groups.flatMap(t=>t.record?.ligaments||[]).find(([name])=>
  topic.name.toLowerCase().includes(name.split(' (')[0].toLowerCase()))
 const extent=bounds(topic.keys).span.map(n=>Math.round(n)).join(' × ')
 return [['Structure',topic.type],['Atlas models',groups.map(t=>t.name).join(' · ')],['Support',lig?.[1]],['Model dimensions',extent+' mm (width × height × depth)']]
}

// Look at the actual frontmost pixel first. Only expand the hit area if
// the tap landed on background, so narrow nerves are easier to select.
function pickPart(frame,canvas,event){
 const ids=frame.read?.()??frame.which
 const {width:w,height:h}=canvas,rect=canvas.getBoundingClientRect()
 const x=Math.floor((event.clientX-rect.left)*w/rect.width)
 const y=Math.floor((event.clientY-rect.top)*h/rect.height)
 const radius=Math.ceil((event.pointerType==='touch'?8:3)*w/rect.width)
 let best=radius*radius,index=0
 for(let j=Math.max(0,y-radius);j<=Math.min(h-1,y+radius);j++){
  for(let i=Math.max(0,x-radius);i<=Math.min(w-1,x+radius);i++){
   const id=ids[j*w+i],d=(x-i)**2+(y-j)**2
   if(id&&d<=best){index=id;best=d}
  }
 }
 return index-1
}

function createPane(root,icon,parts,rotate,scaleFor,syncZoom,onSelect){
 const canvas=root.querySelector('canvas'),status=root.querySelector('.modelStatus')
 const card=root.querySelector('.partCard'),facts=card.querySelector('dl')
 const markers=root.querySelectorAll('.attachment')
 const camera={yaw:0,pitch:0,zoom:1,x:0,y:0}
 const buffer={}
 const area=root.querySelector('.modelArea'),hidden=new Set()
 let visible=[],showLabels=false
 const peel=dissection(area,icon,()=>hidden,()=>inspect(null))
 const labels=document.createElement('div')
 labels.className='partLabels'
 area.append(labels)
 const labelToggle=peel.button('tags','Structure labels',()=>{
  showLabels=!showLabels
  labelToggle.setAttribute('aria-pressed',showLabels)
  render()
 })
 labelToggle.setAttribute('aria-pressed','false')
 // Use visible pixels rather than mesh centers, which can be under other tissue.
 function annotate(W,H,fast){
  labels.replaceChildren()
  if(fast||!showLabels)return
  const ids=frame.read?.()??frame.which,placed=[],named=new Set()
  for(let y=Math.floor(H*.2);y<H*.82;y+=Math.max(2,Math.floor(H/100))){
   for(let x=0;x<W;x+=4){
    const hit=visible[ids[y*W+x]-1]
    if(!hit)continue
    const topic=parts.get(hit.name)||pane.selection.find(t=>t.keys.includes(hit.name))
    if(!topic||named.has(topic))continue
    const px=x*canvas.clientWidth/W,py=y*canvas.clientHeight/H
    const left=px>canvas.clientWidth/2
    if(placed.some(p=>p.left===left&&Math.abs(p.py-py)<34))continue
    const tag=document.createElement('button')
    tag.className='meshTag'
    tag.style.top=py+'px'
    tag.style[left?'right':'left']=(left?canvas.clientWidth-px:px)+'px'
    tag.textContent=topic.name
    tag.title=topic.name
    tag.onclick=()=>pick(hit)
    labels.append(tag)
    named.add(topic);placed.push({left,py})
    if(named.size>=4)return
   }
  }
 }
 let gpu,ctx,items=[],frame,fit,focus,version=0,raf,timer
 try{gpu=graphics(canvas)}catch(err){console.warn(err)}
 if(!gpu)ctx=canvas.getContext('2d')
 canvas.addEventListener('webglcontextlost',e=>e.preventDefault())
 canvas.addEventListener('webglcontextrestored',()=>{gpu=graphics(canvas);render()})

 function render(fast=false,inFrame=false){
  cancelAnimationFrame(raf)
  clearTimeout(timer)
  if(inFrame)draw(fast)
  else raf=requestAnimationFrame(()=>draw(fast))
  if(fast)timer=setTimeout(()=>render(),150)
 }
 function scale(){
  if(!pane.selection.length)return Infinity
  return Math.min(canvas.clientWidth/fit.width,canvas.clientHeight/fit.height)
 }
 function draw(fast){
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!items.length||!w||!h)return
  const ratio=Math.min(2,(fast?(gpu?960:500):1500)/Math.max(w,h))
  const W=Math.round(w*ratio),H=Math.round(h*ratio)
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
  const {yaw,pitch,zoom,x,y}=camera
  const view={target:[camera.cx,camera.cy,camera.cz],yaw,pitch,scale:zoom*ratio*scaleFor(pane),ox:x*ratio,oy:y*ratio}
  visible=items.filter(ob=>!hidden.has(ob.name))
  if(gpu)frame=gpu(W,H,visible,view,fast)
  else{
   frame=raster(W,H,visible,view,!fast,buffer)
   ctx.putImageData(new ImageData(frame.pixels,W,H),0,0)
  }
  annotate(W,H,fast)
  markers.forEach((marker,i)=>{
   const pin=focus?.preset?.pins?.[i]
   if(!pin){marker.hidden=true;return}
   const [x,y]=frame.project(pin[0])
   marker.hidden=x<0||x>W||y<0||y>H
   marker.style.left=x/W*100+'%'
   marker.style.top=y/H*100+'%'
  })
 }
 function aim(topic){
  const {target:[cx,cy,cz],span}=bounds(topic.keys)
  const {yaw=0,pitch=0}=topic.preset||{}
  // Project just this structure's bounding box at its default orientation.
  // Measuring after opening the card accounts for the remaining canvas height.
  const matrix=rotation(yaw,pitch)
  const extent=row=>span.reduce((sum,length,i)=>sum+length*Math.abs(matrix[row*3+i]),0)
  const scale=Math.min(canvas.clientWidth/extent(0),canvas.clientHeight/extent(1))/1.24
  const zoom=scale/scaleFor(pane)
  camera.maxZoom=Math.max(8,zoom*3)
  glide(camera,{cx,cy,cz,yaw,pitch,x:0,y:0,zoom},fast=>{
   rotate(pane);syncZoom(pane,fast);render(fast,true)
  },360)
 }
 function inspect(topic,key){
  cancelAnimationFrame(camera.ease)
  if(topic){
   topic.keys.forEach(k=>hidden.delete(k))
   peel.refresh()
  }
  focus=topic
  markers.forEach(marker=>marker.hidden=true)
  card.hidden=!topic
  card.classList.remove('expanded')
  card.querySelector('.expandPart').setAttribute('aria-expanded','false')
  for(const ob of items)ob.active=!!topic?.keys.includes(ob.name)
  root.querySelectorAll('.structure').forEach((el,i)=>el.setAttribute('aria-pressed',pane.selection[i]===topic))
  if(topic){
   card.querySelector('h3').textContent=topic.name
   const part=key&&topic.keys.length>1?key:null
   card.querySelector('small').textContent=[part,topic.region||topic.type].filter(Boolean).join(' · ')
   facts.replaceChildren()
   for(const [label,text] of studyRows(topic)){
    if(!text)continue
    const dt=document.createElement('dt'),dd=document.createElement('dd')
    dt.textContent=label
    dd.textContent=text
    facts.append(dt,dd)
   }
   if(topic.preset?.pins){
    facts.classList.add('hasPins')
    const note=document.createElement('small')
    note.textContent='Dots show representative attachments. Some are estimated or on the far side.'
    facts.append(note)
   }else facts.classList.remove('hasPins')
   facts.scrollTop=0
   if(!key||topic.type==='Muscles')aim(topic)
  }
  render()
 }
 card.querySelector('.dismissPart').onclick=()=>inspect(null)
 card.querySelector('.expandPart').onclick=()=>{
  const expanded=card.classList.toggle('expanded')
  card.querySelector('.expandPart').setAttribute('aria-expanded',expanded)
 }
 attachCamera(canvas,camera,(fast,inFrame)=>{
  syncZoom(pane,fast)
  render(fast,inFrame)
 },()=>rotate(pane),e=>{
  if(!frame)return
  pick(visible[pickPart(frame,canvas,e)])
 })
 function pick(hit){
  if(hit&&peel.active()){peel.hide(hit.name);return}
  if(!hit){inspect(null);return}
  const name=hit.name
  const topic=parts.get(name)||pane.selection.find(t=>t.keys.includes(name))
  inspect(topic,name)
  root.querySelector('.structure[aria-pressed=true]')?.scrollIntoView({block:'nearest'})
 }
 function reset(animate=false){
  if(!fit)return
  const [cx,cy,cz]=fit.target
  const end={cx,cy,cz,yaw:fit.yaw??0,pitch:fit.pitch??0,zoom:1,x:0,y:0}
  if(animate)return glide(camera,end,fast=>{rotate(pane);syncZoom(pane,fast);render(fast,true)})
  cancelAnimationFrame(camera.ease)
  Object.assign(camera,end)
  rotate(pane)
  syncZoom(pane)
  render()
 }
 async function load(keys){
  const id=++version
  status.replaceChildren()
  if(!keys.length){
   frame=null
   items=[]
   canvas.style.visibility='hidden'
   return
  }
  if(!items.length){
   canvas.style.visibility='hidden'
   status.textContent='Preparing model…'
  }
  try{
   const data=await Promise.all(keys.map(async name=>({name,mesh:await loadPart(name),show:()=>true,paint:m=>m})))
   if(id!==version)return
   items=data
   status.replaceChildren()
   canvas.style.visibility='visible'
   for(const ob of items)ob.active=!!focus?.keys.includes(ob.name)
   render()
  }catch(err){
   if(id!==version)return
   console.warn(err)
   const retry=document.createElement('button')
   retry.className='secondary'
   retry.textContent='Retry loading model'
   retry.onclick=()=>load(keys)
   status.replaceChildren(retry)
  }
 }
 function select(selection){
  const previous=pane.selection
  if(previous.length===selection.length&&selection.every((t,i)=>previous[i]===t))return
  const continuing=selection.some(t=>previous.includes(t))
  pane.selection=selection
  const keys=[...new Set(selection.flatMap(t=>t.keys))]
  for(const name of hidden)if(!keys.includes(name))hidden.delete(name)
  if(!continuing){peel.setActive(false);hidden.clear();labels.replaceChildren()}
  peel.refresh()
  if(focus){
   const retained=previous.includes(focus)?selection.includes(focus):focus.keys.some(k=>keys.includes(k))
   if(!retained)inspect(null)
  }
  root.classList.toggle('empty',!selection.length)
  root.querySelector('.count').textContent=selection.length
  root.querySelector('.chips').replaceChildren(...selection.map(topic=>{
   const chip=document.createElement('span')
   const label=document.createElement('button'),remove=document.createElement('button')
   label.className='structure'
   label.setAttribute('aria-pressed',focus===topic)
   label.textContent=topic.name
   label.title='Inspect '+topic.name
   label.onclick=()=>inspect(topic)
   remove.textContent='×'
   remove.setAttribute('aria-label','Remove '+topic.name)
   remove.onclick=()=>select(selection.filter(t=>t!==topic))
   chip.append(label,remove)
   return chip
  }))
  if(keys.length){
   const {preset,record}=selection[0]
   const {target,span:[x,y,z]}=bounds(keys)
   const width=Math.hypot(x,z),height=Math.max(y,width*.45)
   fit={target,width:width*1.18,height:height*1.18,yaw:preset?.yaw,pitch:preset?.pitch}
   if(selection.length===1&&(record?.movements||record?.boundaries)){
    fit={...preset,width:preset.size*.85,height:preset.size}
   }else if(Math.abs(fit.pitch)>45){
    fit.height=Math.max(height,z)*1.18
   }
   if(continuing){
    if(!focus)[camera.cx,camera.cy,camera.cz]=fit.target
    syncZoom(pane)
   }
   else reset()
  }else syncZoom(pane)
  load(keys)
  onSelect()
 }
 const pane={root,camera,selection:[],select,render,scale}
 root.querySelector('.resetModel').onclick=()=>reset(true)
 card.querySelector('.hidePart').onclick=()=>{
  if(!focus)return
  focus.keys.forEach(k=>hidden.add(k))
  peel.refresh()
  inspect(null)
 }
 root.querySelector('.modelTools').prepend(modelButtons(icon,(d,axis)=>panView(canvas,camera,d,render,axis),true))
 card.querySelector('.expandPart').before(scrollButtons(icon,facts,'details'))
 root.querySelector('.clearModel').onclick=()=>select([])
 root.querySelectorAll('[data-zoom]').forEach(b=>b.onclick=()=>{
  glide(camera,{zoom:clamp(camera.zoom*Number(b.dataset.zoom),.28,camera.maxZoom||8)},fast=>{
   syncZoom(pane,fast);render(fast,true)
  },145)
 })
 return pane
}

export function comparison(records,icon,onSelection,switchPanel){
 const topics=catalog(records),parts=indexParts(topics)
 const byRecord=new Map(topics.filter(t=>t.record).map(t=>[t.record,t]))
 let dialog,panes,picker,initialA,wasIsolated,linked=false,matched=false
 const stage=document.querySelector('#stage')
 // Model A is shared by the library and Compare. Move its canvas so the
 // current camera, meshes and selection survive opening and closing Compare.
 function dock(inAtlas){
  if(!panes)return
  const a=panes[0]
  document.body.classList.toggle('showSelection',inAtlas)
  if(inAtlas){
   switchPanel(true)
   if(a.root.parentElement!==stage)stage.append(a.root)
  }else if(a.root.parentElement===stage)dialog.querySelector('.compareGrid').prepend(a.root)
  a.render()
 }
 function updateLibrary(){
  const selection=panes[0].selection
  onSelection(selection)
  dock(selection.length>0)
  if(!selection.length)switchPanel(false)
 }

 const tool=(cls,glyph,title,zoom='')=>`<button class="icon ${cls}" aria-label="${title}" title="${title}" ${zoom?'data-zoom="'+zoom+'"':''}>${icon(glyph)}</button>`
 function rotate(source){
  if(!dialog.open||!linked)return
  const {yaw,pitch}=source.camera
  for(const pane of panes)if(pane!==source){
   Object.assign(pane.camera,{yaw,pitch})
   pane.render(true)
  }
 }
 function scaleFor(pane){
  return dialog.open&&matched?Math.min(...panes.map(p=>p.scale())):pane.scale()
 }
 function syncZoom(source,fast){
  if(!dialog.open||!matched)return
  for(const pane of panes)if(pane!==source){
   if(source.selection.length)pane.camera.zoom=source.camera.zoom
   pane.render(fast)
  }
 }
 function init(){
  dialog=document.createElement('dialog')
  dialog.id='compare'
  dialog.setAttribute('aria-label','Compare anatomy')
  dialog.innerHTML=`
   <div class="compareBar">
    <h2>Compare</h2>
    <div class="layoutSwitch">
     <button aria-pressed="false">${icon('square')}Single</button>
     <button aria-pressed="true">${icon('columns-2')}Split</button>
    </div>
    <button class="linkViews" aria-label="Link rotation" aria-pressed="false" title="Match rotation in both views">${icon('link-2')}<span>Link rotation</span></button>
    <button class="matchScale" aria-label="Match scale" aria-pressed="false" title="Use the same scale and zoom for both models">${icon('ruler')}<span>Match scale</span></button>
    ${tool('exitCompare','x','Close comparison')}
   </div>
   <div class="compareGrid">${['A','B'].map((side,i)=>`
    <section class="comparePane empty" aria-label="Model ${side}">
     <div class="paneBar">
      <button class="icon browseSelection" data-act="collapse" aria-label="Browse library">${icon('panel-left-open')}</button>
      <span class="isolatedTitle">Isolated view</span><b>${side}</b><strong>Model ${side}</strong><small class="count">0</small>
      <button class="openSplit" data-act="compare">${icon('columns-2')}Compare</button>
      <button class="clearModel">Clear</button>
      <button class="addModel">${icon('plus')}Add structures</button>
     </div>
     <div class="modelArea">
      <canvas class="solid" tabindex="0" aria-label="Model ${side}. Drag to rotate. Arrow keys pan. Shift plus arrow keys rotate. Scroll or pinch to zoom."></canvas>
      <i hidden class="attachment" aria-hidden="true"></i>
      <i hidden class="attachment insertionDot" aria-hidden="true"></i>
      <div class="modelStatus" role="status"></div>
      <div class="emptyModel">
       ${icon(i?'network':'bone')}
       <h3>${i?'Compare another group':'Build your model'}</h3>
       <p>Choose one or more structures to view together.</p>
       <button class="example">${i?'Try arm nerves':'Try forearm bones'}${icon('arrow-right')}</button>
      </div>
      <div class="modelTools">
       ${tool('','plus','Zoom in',1.25)}
       ${tool('','minus','Zoom out',0.8)}
       ${tool('resetModel','rotate-ccw','Reset view')}
      </div>
     </div>
     <div class="partCard" hidden>
      <div class="partHeading">
       <div aria-live="polite"><h3></h3><small></small></div>
       ${tool('hidePart','eye-off','Hide selected structure')}
       ${tool('expandPart','chevron-up','Toggle full details')}
       ${tool('dismissPart','x','Close details')}
      </div>
      <dl tabindex="0"></dl>
     </div>
     <div class="chips"></div>
    </section>`).join('')}</div>
   <small class="compareHint">Drag to rotate · Scroll or pinch to zoom · Shift + drag to pan · Tap a structure or its name for details</small>`
  picker=document.createElement('dialog')
  picker.id='structurePicker'
  picker.setAttribute('aria-labelledby','pickTitle')
  picker.innerHTML=`
   <div class="pickBar"><h2 id="pickTitle"></h2>${tool('cancelPick','x','Cancel selection')}</div>
   <label class="query">${icon('search')}<input type="search" autofocus placeholder="Search 3D structures" aria-label="Search 3D structures"></label>
   <select aria-label="Structure type">${['All types','Selected',...new Set(topics.map(t=>t.type).sort())].map(t=>'<option>'+t+'</option>').join('')}</select>
   <div class="pickResults"></div>
   <div class="pickBar"><small aria-live="polite"></small><button class="primary">Done</button></div>`
  document.body.append(dialog,picker)
  picker.querySelector('.primary').before(scrollButtons(icon,picker.querySelector('.pickResults'),'structures'))
  picker.querySelector('.cancelPick').onclick=()=>picker.close()
  dialog.querySelector('.exitCompare').onclick=()=>dialog.close()
  dialog.onclose=()=>{
   if(dialog.open)return
   // Inspecting B or just looking around should return to the current atlas.
   if(wasIsolated||initialA!==panes[0].selection)updateLibrary()
   else onSelection(panes[0].selection)
  }
  const link=dialog.querySelector('.linkViews')
  link.onclick=()=>{
   linked=!linked
   link.setAttribute('aria-pressed',linked)
   rotate(panes[0])
  }
  const match=dialog.querySelector('.matchScale')
  match.onclick=()=>{
   matched=!matched
   match.setAttribute('aria-pressed',matched)
   for(const p of panes){
    Object.assign(p.camera,{zoom:1,x:0,y:0})
    p.render()
   }
  }
  const layouts=dialog.querySelectorAll('.layoutSwitch button')
  layouts.forEach((button,i)=>button.onclick=()=>{
   dialog.classList.toggle('single',i===0)
   layouts.forEach(b=>b.setAttribute('aria-pressed',b===button))
   if(i===0&&linked)link.click()
   if(i===0&&matched)match.click()
   link.disabled=match.disabled=i===0
  })
  panes=[...dialog.querySelectorAll('.comparePane')].map((root,i)=>{
   const pane=createPane(root,icon,parts,rotate,scaleFor,syncZoom,()=>{
    if(i===0&&!dialog.open)updateLibrary()
   })
   root.querySelector('.addModel').onclick=()=>pick(pane)
   root.querySelector('.example').onclick=()=>{
    const names=i?['Median nerve','Ulnar nerve','Radial nerve']:['Radius','Ulna']
    pane.select(topics.filter(t=>names.includes(t.name)))
   }
   return pane
  })
  // Opening details changes the space available for fitting either model.
  const resize=new ResizeObserver(()=>{
   if(matched&&dialog.open)panes.forEach(p=>p.render())
  })
  for(const pane of panes)resize.observe(pane.root.querySelector('.modelArea'))
 }
 function pick(pane){
  const selected=new Set(pane.selection)
  const query=picker.querySelector('input'),filter=picker.querySelector('select'),results=picker.querySelector('.pickResults')
  picker.querySelector('h2').textContent=pane.root.getAttribute('aria-label')+' · Structures'
  query.value=''
  filter.selectedIndex=0
  function count(){picker.querySelector('small').textContent=selected.size+' selected'}
  function list(){
   const terms=query.value.toLowerCase().trim().split(/\s+/)
   const matches=topics.filter(t=>{
    if(filter.value==='Selected'&&!selected.has(t))return false
    if(filter.selectedIndex>1&&filter.value!==t.type)return false
    const text=[t.name,t.region,t.record?.group,t.record?.latin].join(' ').toLowerCase()
    return terms.every(term=>text.includes(term))
   })
   results.replaceChildren(...matches.map(t=>{
    const row=document.createElement('label')
    row.innerHTML='<input type="checkbox"><span></span><small></small>'
    row.querySelector('span').textContent=t.name
    row.querySelector('small').textContent=t.type
    const box=row.querySelector('input')
    box.checked=selected.has(t)
    box.onchange=()=>{
     if(box.checked)selected.add(t)
     else selected.delete(t)
     count()
     if(filter.value==='Selected'){row.remove();if(!selected.size)list()}
    }
    return row
   }))
   if(!matches.length)results.textContent='No matching 3D structures. Try another name or filter.'
   results.scrollTop=0
  }
  query.oninput=filter.onchange=list
  picker.querySelector('.primary').onclick=()=>{
   picker.close()
   pane.select([...selected])
  }
  count()
  list()
  picker.showModal()
 }
 return {
  available:record=>byRecord.has(record),
  checked:record=>panes?.[0].selection.includes(byRecord.get(record)),
  check(record,checked){
   const topic=byRecord.get(record)
   if(!topic)return
   if(!dialog)init()
   const a=panes[0],next=new Set(a.selection)
   if(checked)next.add(topic)
   else next.delete(topic)
   a.select([...next])
  },
  showSelection:()=>dock(true),
  showAtlas:()=>dock(false),
  open(record){
   if(!dialog)init()
   wasIsolated=document.body.classList.contains('showSelection')
   dock(false)
   dialog.showModal()
   const topic=byRecord.get(record)
   if(topic&&!panes[0].selection.length)panes[0].select([topic])
   initialA=panes[0].selection
   panes.forEach(p=>p.render())
  }
 }
}
