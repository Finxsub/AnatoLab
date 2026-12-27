import {dissection} from './dissection.js'
import {modelButtons,scrollButtons} from './vertical.js?v=9'
import {comparison} from './compare.js?v=9'
import {nerves} from './nerves.js'
import {install,motionScene,viva} from './movers.js'
import {whole,templates,regions,systemNames,full} from './regions.js'
import {joints,spaces} from './study.js'
import {V,glide,cameraState,regionView,nativeKey,revealPin,focusPoint,resetView,build,render,modelFor,updateView,still,bounds,panView} from './viewer.js?v=9'
import {clamp} from './render.js'
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)]
const [bones,muscles,bm,mm,practice]=await Promise.all(['bones','muscles','bone-mesh','muscle-mesh','practice'].map(s=>fetch(s+'.json').then(r=>r.json())))
bones.forEach(b=>Object.assign(b,bm[b.name]));muscles.forEach(m=>m.keys=mm[m.name])
install(joints,mm)
const library={Bones:bones,Muscles:muscles,Joints:joints,Spaces:spaces,Nerves:nerves},all=[],map={}
for(const [type,records] of Object.entries(library))for(let a of records){a.type=type;a.id=all.length;all.push(a);map[a.name]=a}
const glyphs={},icon=(n)=>glyphs[n]??=lucide.createElement(lucide.icons[n.replace(/(^|-)(\w)/g,(m,d,l)=>l.toUpperCase())]||lucide.icons.Circle).outerHTML.replace('<svg ','<svg class="lucide" ')
lucide.createIcons()
const btn=(act,txt,cl='',val='',title='')=>'<button type="button" class="'+cl+'" data-act="'+act+'" data-val="'+val+'" '+(title?'title="'+title+'"':'')+'>'+txt+'</button>'
const ib=(act,i,t,val='')=>btn(act,icon(i),'icon',val,t)
const tip=t=>'<div class="tip"><h4>'+icon('lightbulb')+'Memory trick</h4><p>'+t+'</p></div>'
const pill=(t,i='shapes')=>'<div class="pill">'+icon(i)+t+'</div>'
const block=(title,txt)=>'<div class="block"><h4>'+title+'</h4><p>'+txt+'</p></div>'
const details=(title,txt,i='',extra='',index='')=>'<details data-mark="'+index+'"><summary>'+(i?icon(i):'')+title+icon('chevron-down')+'</summary><p>'+txt+'</p>'+extra+'</details>'
const list=(topics)=>topics.map(x=>btn('goto','<span>'+x.name+'</span>'+icon('chevron-right'),'listbtn',x.id)).join('')
const set=(k)=>{try{return new Set(JSON.parse(localStorage.getItem('anato.'+k)||'[]'))}catch{return new Set()}}
const saved=set('bookmarks'),done=set('learned'),missed=set('missed')
const store=()=>{try{for(let [k,s] of Object.entries({bookmarks:saved,learned:done,missed}))localStorage.setItem('anato.'+k,JSON.stringify([...s]))}catch{toast('Storage unavailable. Progress kept for this session.')}}
const toggle=(s,v)=>s.has(v)?s.delete(v):s.add(v)
const groups=a=>[...new Set(a)]
let rec=whole,category='',tab=0,opened=new Set(),toastTimer,playingFrame,mode,prior=[]
const info=$('#info'),modal=$('#modal'),popup=$('#float'),body=document.body,rail=$('#rail'),player=$('#player')
rail.querySelector('.panSlot').append(modelButtons(icon,(d,axis)=>panView($('#viewport canvas'),V,d,render,axis),true))
const peel=dissection($('#stage'),icon,()=>V.hidden,()=>V.pick(''))
V.hit=name=>{
 if(name&&peel.active())peel.hide(name)
 else V.pick(name)
}
const listScroll=scrollButtons(icon,$('#list'),'library')
const infoScroll=scrollButtons(icon,info,'study panel')
const modalScroll=scrollButtons(icon,modal,'dialog')
function setInfo(html){
 info.innerHTML=html
 const heading=info.firstElementChild
 heading.classList.add('studyHeading')
 if(heading.classList.contains('layerTitle'))heading.append(infoScroll)
 else heading.lastElementChild.before(infoScroll)
}
const mobile=()=>matchMedia('(max-width:720px)').matches
function toast(text){clearTimeout(toastTimer);$('#toast').textContent=text;toastTimer=setTimeout(()=>$('#toast').textContent='',2100)}
function progress(){
 const el=$('#progress'),value=Math.round(100*done.size/all.length)+'%'
 if(!el.childElementCount){
  el.innerHTML=btn('progress','Progress<b></b>','spread','','Study progress')+'<div class="meter"><div></div></div>'
  el.append(listScroll)
 }
 el.querySelector('b').textContent=value
 el.querySelector('.meter div').style.width=value
}
const symbols={Bones:'bone',Muscles:'biceps-flexed',Joints:'waypoints',Spaces:'scan',Nerves:'network'}
function updateSelection(selection){
 const n=selection.length,count=$('#selectionCount'),view=$('#viewSelection')
 count.textContent=n+' selected'
 count.disabled=!n
 view.hidden=!n
 view.textContent='View '+n
 for(const box of $$('#list input[data-select]'))box.checked=compare.checked(all[box.dataset.select])
}
const compare=comparison(all,icon,updateSelection,switchPanel)
$('#list').addEventListener('change',e=>{
 const box=e.target
 if(!box.matches('input[data-select]'))return
 stop()
 closePop()
 compare.check(all[box.dataset.select],box.checked)
})
// Both modes share a panel. Keep their DOM mounted so switching modes
// retains the library position, open facts and any unfinished notes.
function closeDrawer(){
 body.classList.remove('drawer')
 if(mobile()&&!body.classList.contains('showSelection'))switchPanel(false)
}
function switchPanel(browsing){
 info.hidden=browsing
 $('#catalog').hidden=!browsing
 $('.panelSwitch [data-act=browse]').setAttribute('aria-pressed',browsing)
 $('.panelSwitch [data-act=study]').setAttribute('aria-pressed',!browsing)
}
function side(scroll=false){
 const tabs=$('#categories'),ls=$('#list')
 if(!tabs.childElementCount){
  tabs.innerHTML=['Body',...Object.keys(library)].map(k=>{
   const label=icon(symbols[k]||'person-standing')+k+icon('chevron-right')
   return k==='Body'?btn('whole',label,'allbody','','Whole body'):btn('category',label,'',k)
  }).join('')
  ls.addEventListener('toggle',({target})=>{
   if(!target.matches('details')||!ls.contains(target))return
   const key=target.dataset.group
   if(target.open)opened.add(key)
   else opened.delete(key)
  },true)
 }
 tabs.classList.toggle('categoryHome',!category)
 for(const button of tabs.children)button.classList.toggle('chosen',button.dataset.val===category)

 // Retain the library while studying individual topics, including focus,
 // open sections and scroll position. Only rebuild when changing categories.
 const changed=ls.dataset.category!==category
 if(changed){
  if(!category){
   ls.dataset.category=''
   ls.replaceChildren()
   progress()
   return
  }
  const entry=a=>{
   const available=compare.available(a)
   const check='<label class="selectBox" title="'+(available?'Select '+a.name:'No individual 3D model')+'"><input type="checkbox" data-select="'+a.id+'" aria-label="Select '+a.name+'" '+(available?'':'disabled ')+(compare.checked(a)?'checked':'')+'></label>'
   const thumb=category==='Joints'?'<img src="img/'+a.name.split(' ')[0]+'.png" alt="">':''
   return '<div class="libraryEntry">'+check+btn('goto',thumb+'<span>'+a.name+'</span>','entry',a.id)+'</div>'
  }
  const section=(key,label,content,region=false)=>{
   const open=opened.has(key)||(region&&key===initial)
   return '<details class="'+(region?'libRegion':'libGroup')+'" data-group="'+key+'" '+(open?'open':'')+'><summary data-val="'+key+'">'+label+icon('chevron-down')+'</summary><div>'+content+'</div></details>'
  }
  const regions=['Upper limb','Lower limb','Head & neck','Trunk']
  const initial=category+' · '+(rec.type===category&&rec.region?rec.region:regions[0])
  let out=''
  for(const region of regions){
   const items=library[category].filter(x=>x.region===region)
   if(!items.length)continue
   let content=''
   if(category==='Joints'){
    const girdle=items.filter(a=>a.name.includes('clavicular'))
    content=items.filter(a=>!girdle.includes(a)).map(entry).join('')
    if(girdle.length)content+=section('girdle','Shoulder girdle',girdle.map(entry).join(''))
   }else if(category==='Spaces')content=items.map(entry).join('')
   else for(const g of groups(items.map(x=>x.group))){
    content+=section(g,g,items.filter(a=>a.group===g).map(entry).join(''))
   }
   out+=section(category+' · '+region,region,content,true)
  }
  ls.dataset.category=category
  ls.innerHTML=out
  ls.scrollTop=0
 }
 const active=ls.querySelector('.entry[data-val="'+rec.id+'"]')
 for(const button of ls.querySelectorAll('.entry')){
  button.classList.toggle('active',button===active)
  if(button===active)button.setAttribute('aria-current','true')
  else button.removeAttribute('aria-current')
  button.classList.toggle('reviewed',done.has(+button.dataset.val))
 }
 if(scroll&&active){
  for(let node=active.closest('details');node;node=node.parentElement.closest('details'))node.open=true
  const a=active.getBoundingClientRect(),p=ls.getBoundingClientRect()
  if(a.bottom>p.bottom||a.top<p.top)ls.scrollTop+=a.top-p.top-ls.clientHeight*.32
 }
 progress()
}
// The study panel is part of the current atlas session. Keep a small
// navigation history of camera and controls, never copies of the meshes.
function currentTopic(){
 const {c,mode,t,solo,layer,hidden,guide,labels}=V
 return {rec,category,tab,expanded,isolated,scroll:info.scrollTop,
  openSections:[...info.querySelectorAll('details')].map(d=>d.open),
  view:{...cameraState(),c:c.whole?full(c.system,c.zone):c,mode,t,solo,labels,guide,layer:{...layer},hidden:new Set(hidden)}}
}
function revealModel(){
 if(window.innerWidth<=720&&$('#stage').getBoundingClientRect().bottom<window.innerHeight*.42){
  window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 }
}
function choose(r,remember=true,fromStudy=false,previous=null,keepLibrary=false){
 if(!r)return
 compare.showAtlas()
 closePop()
 if(modal.open)modal.close()
 body.classList.remove('drawer','collapsed')
 switchPanel(keepLibrary)
 if(remember&&r===rec){
  if(r.whole&&category){category='';side()}
  revealModel()
  return
 }
 const camera=fromStudy?cameraState():null
 if(remember&&V.c){prior.push(currentTopic());if(prior.length>30)prior.shift()}
 stop()
 $('#part').replaceChildren()
 V.marker='';V.focus='';V.pin=''
 rec=r
 expanded=previous?.expanded??false
 isolated=previous?.isolated??null
 tab=previous?.tab??0
 category=previous?.category??(r.whole?'':fromStudy?category:r.type)
 side(!fromStudy)
 if(r.boundaries&&!templates[r.name]){
  V.record=r;V.loading=true;stageControls(false);$('#busy').style.display='none';diagram(r)
 }else{
  stageControls(true)
  if(previous){
   Object.assign(V,previous.view)
   build(V.c,r,true)
   V.guide=previous.view.guide
   V.update()
  }else build(modelFor(r),r,false,camera)
  controls()
 }
 peel.setActive(false);peel.refresh()
 panel()
 if(previous)info.querySelectorAll('details').forEach((d,i)=>d.open=previous.openSections[i]??false)
 info.scrollTop=previous?.scroll??0
 revealModel()
}
function bodyPanel(){
 const {system,zone}=V.c
 const showNerves=system===3||system===5
 if(!info.querySelector('.systemGrid')){
  const layers=['columns-2','biceps-flexed','bone','network','activity','unplug']
  const captions=['Right muscles · Left skeleton','Muscles on both sides','Bones on both sides','Nerves with skeleton','Red arteries · Blue veins','Peripheral nerves without skeleton']
  const zones=['person-standing','scan-face','hand','heart-pulse','torus','footprints']
  const controls=(action,names,icons)=>'<div class="optionsGrid '+action+'Grid">'+names.map((name,i)=>
   '<button data-act="'+action+'" data-val="'+(action==='system'?i:name)+'" title="'+(action==='system'?captions[i]:name)+'">'+icon(icons[i])+'<span>'+name+'</span></button>'
  ).join('')+'</div>'
  setInfo('<div class="titleline layerTitle"><h1>Layers</h1></div>'+
   controls('system',systemNames,layers)+
   '<details class="regionPicker" name="atlasOptions"><summary>Region<span></span>'+icon('chevron-down')+'</summary>'+
   controls('zone',Object.keys(regions),zones)+'</details>'+
   '<details class="studyLinks" name="atlasOptions"><summary><span></span>'+icon('chevron-down')+'</summary><div class="quickStudy"></div></details>')
 }
 // Keep the controls in place as the camera or visible layers change.
 for(const el of info.querySelectorAll('[data-act=system],[data-act=zone]')){
  const active=el.dataset.act==='system'?+el.dataset.val===system:el.dataset.val===zone
  el.setAttribute('aria-pressed',active)
 }
 const picker=info.querySelector('.regionPicker')
 picker.querySelector('summary span').textContent=zone
 if(picker.open){
  picker.open=false
  picker.querySelector('summary').focus({preventScroll:true})
 }
 const links=info.querySelector('.studyLinks'),heading=showNerves?'Nerves':'Quick study'
 if(links.querySelector('summary span').textContent!==heading){
  links.querySelector('summary span').textContent=heading
  links.querySelector('.quickStudy').innerHTML=list(showNerves?nerves:['Shoulder joint','Hip joint','Knee joint','Cubital fossa'].map(n=>map[n]))
 }
}
const drafts=new Map()
let expanded=false,isolated=null
const splitFacts=t=>String(t||'').split(/(?<=[.?!])\s+(?=[A-Z])|;\s+/).filter(Boolean)
const factList=items=>'<ul class="facts">'+items.filter(Boolean).map(t=>'<li>'+t+'</li>').join('')+'</ul>'
function must(a){
 let rows=[],more=[]
 const first=t=>splitFacts(t)[0]
 if(a.movements){
 const [surfaces,support,motion,clinical]=viva[a.name.split(' ')[0]]
 rows=[['Type',a.group+' joint'],['Surfaces',surfaces],['Stability',support],['Movement',motion],['Applied',clinical]]
 more=[['Articulation',a.surfaces],['Support',a.support],['Supply',a.supply],...a.movements.map(m=>[m.name,m.muscles]),['Clinical',a.clinical]]
 }else if(a.landmarks){
 rows=[['Identify',first(a.overview)],['Articulates with',first(a.articulations)],['Point out',a.landmarks.slice(0,5).map(l=>l.name).join(' · ')],['Applied',first(a.clinical)]]
 more=[['Features',a.overview],['Articulations',a.articulations],...a.landmarks.map(l=>[l.name,l.description]),['Clinical',a.clinical]]
 }else if(a.origin){
 rows=[['Origin',a.origin],['Insertion',a.insertion],['Nerve',a.nerve],['Action',first(a.action)]]
 more=[['Group',a.group],['Actions',a.action],['Also in this group',muscles.filter(x=>x.group===a.group&&x!==a).map(x=>x.name).join(' · ')]]
 }else if(a.isNerve){
 rows=[['Roots',a.roots],['Motor',first(a.motor)],['Sensory',a.area],['Test',first(a.clinical)]]
 more=[['Course',a.route],['Motor',a.motor],['Lesion',a.clinical]]
 }else{
 rows=[['Location',first(a.overview)],...a.boundaries.map(([n,t])=>[n,first(t)]),['Contents',first(a.contents)],['Applied',first(a.clinical)]]
 more=[['Relations',a.overview],...a.boundaries,['Contents',a.contents],['Clinical',a.clinical]]
 }
 if(!a.isNerve)more.push(['Recall',a.tip])
 const seen=new Set()
 let rowsShown=0
 const renderRows=items=>items.map(([title,t])=>{
  const parts=splitFacts(t).filter(v=>!seen.has(v)&&seen.add(v))
  if(!parts.length)return ''
  const text=parts.join('<br>')
  if(!rowsShown++)return '<div class="leadFact"><strong>'+title+'</strong><p>'+text+'</p></div>'
  return '<details class="factRow" name="keyFact"><summary>'+title+icon('chevron-down')+'</summary><p>'+text+'</p></details>'
 }).join('')
 const short=renderRows(rows),detail=renderRows(more)
 return '<div class="keyFacts">'+short+'</div>'+
  (detail?'<button class="detailToggle" data-act="detail">More</button><div class="extraFacts">'+detail+(a.origin?relatedMotion(a):'')+'</div>':'')+
  '<details class="notes"><summary>'+icon('pencil')+'Write from memory'+icon('chevron-down')+'</summary><textarea id="written" aria-label="My answer" placeholder="Write the points you remember…"></textarea><small id="noteState">Saved on this browser only</small></details>'
}
function driverList(){
 const m=rec.movements[V.mode]
 if(!m)return ''
 let html='<section class="drivers"><div class="revhead"><strong>'+m.name+'</strong>'+btn('jointOnly','Joint close-up','textlink')+'</div>'
 if(m.drivers.length)html+='<div class="choices" aria-label="Isolate a muscle">'+btn('isolate','All',isolated===null?'on':'','all')+m.drivers.map((d,i)=>btn('isolate',d.label,i===isolated?'on':'',i)).join('')+'</div>'
 if(isolated!==null){
 let a=map[m.drivers[isolated].name]
 html+=btn('goto',a.nerve+icon('chevron-right'),'listbtn',a.id)
 }
 return html+factList(splitFacts(m.muscles))+'</section>'
}
function panel(){
 if(rec.whole)return bodyPanel()
 let a=rec,j=a.movements,b=a.landmarks,m=a.origin,s=a.boundaries,tabs=['Must know',...(j?['Movements','Ligaments']:b?['Landmarks','Clinical']:m?['Function','Group']:s?['Boundaries','Contents']:['Course','Supply'])]
 const changed=info.dataset.record!==String(a.id)||!info.querySelector('.studyBody')
 if(changed){
  const back=prior.length?ib('back','arrow-left','Back to previous topic'):''
  const save=ib('save','bookmark',saved.has(a.id)?'Remove bookmark':'Save structure')
  const header='<div class="spread topicBar"><div class="crumb">'+back+'<span>'+a.type+'</span></div>'+save+'</div>'+
   '<div class="titleline"><h1>'+a.name+'</h1></div><div class="latin">'+(a.latin?'<em>'+a.latin+'</em>':a.group)+' · '+a.region+'</div>'
  setInfo(header+'<div class="tabs">'+tabs.map((t,i)=>btn('tab',t,'',i)).join('')+'</div><div class="studyBody"></div>'+
   '<div class="footact">'+btn('test',icon('circle-help')+'Quiz me','secondary')+btn('learn','','secondary checkrow')+'</div>')
  info.dataset.record=a.id
  info.querySelector('[data-act=save]').classList.toggle('marked',saved.has(a.id))
 }
 for(const el of info.querySelectorAll('.tabs button')){
  const active=+el.dataset.val===tab
  el.classList.toggle('active',active)
  el.setAttribute('aria-pressed',active)
 }
 const reviewed=done.has(a.id),learn=info.querySelector('.checkrow')
 learn.classList.toggle('done',reviewed)
 learn.setAttribute('aria-pressed',reviewed)
 learn.innerHTML=icon(reviewed?'circle-check-big':'circle')+(reviewed?'Reviewed':'Mark reviewed')
 const content=info.querySelector('.studyBody')
 const refresh=changed||content.dataset.tab!==String(tab)
 // Reuse open facts, typed notes and focus while toggling controls.
 if(!refresh&&!tab)return toggleFacts(content)
 let html=''
 if(!tab){
 if(m&&!a.keys.length)html+='<small>Regional reference only</small>'
 html+=must(a)
 if(s&&templates[a.name])html+='<div class="legend"><span>Nerve</span><span>Artery</span><span>Vein</span></div><small>'+(templates[a.name].notes||'Selected structures shown.')+'</small>'
 }else if(j){
 if(tab===1)html+=(V.c.drivers?driverList():'')+'<div class="stack">'+j.map((o,i)=>btn('motion',icon('circle-play')+o.name+icon('chevron-right'),'listbtn '+(i===V.mode&&V.c.drivers?'on':''),i)).join('')+'</div><details '+(V.mode<0?'open':'')+'><summary>Clinical cases'+icon('chevron-down')+'</summary>'+a.cases.map((c,i)=>btn('motion',icon('circle-play')+c.name,'listbtn '+(V.mode===-1-i?'on':''),-i-1)+(V.mode===-1-i?factList(splitFacts(c.text)):'')).join('')+'</details>'
 else html+=a.ligaments.map(([n,t],i)=>details(n,t,'link-2',ligMap[a.name]?.[i]?.length?btn('highlight',icon('focus')+'Show on model','textlink',i):'')).join('')+factList(splitFacts(a.support))
 }else if(b){
 html+=tab===1?b.map(({name,description},i)=>details(name,description,a.points[name]?'map-pin':'book-open','',''+i)).join(''):factList(splitFacts(a.clinical))
 }else if(m){
 if(tab===1)html+=factList([...splitFacts(a.action),a.nerve])+list(nerves.filter(n=>a.nerve.toLowerCase().includes(n.name.toLowerCase())))+relatedMotion(a)
 else html+=list(muscles.filter(x=>x.group===a.group))
 }else if(a.isNerve){
 html+=tab===1?factList(a.route.split(' → '))+'<small>Selected nerve segment shown. Fine branches and some continuations are omitted.</small>':factList([a.motor,a.area,a.clinical])+list(muscles.filter(x=>x.nerve.toLowerCase().includes(a.name.toLowerCase())))
 }else{
 if(tab===1)html+=a.boundaries.map(([n,t])=>details(n,t)).join('')
 else html+=factList(splitFacts(a.contents))+(templates[a.name]?'<div class="region">Explore structures</div>'+V.c.order.map((n,i)=>btn('inspect',icon('focus')+(a.name==='Cubital fossa'&&n==='Long head of biceps brachii'?'Biceps brachii and tendon':n),'listbtn',i)).join(''):'')
 }
 if(s&&!templates[a.name])html+=btn('recallmap',icon('layers-2')+'Recall diagram','secondary full')
 content.innerHTML=html
 content.dataset.tab=tab
 if(refresh&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
  content.animate([{opacity:.45,transform:'translateY(3px)'},{opacity:1,transform:'none'}],{duration:160,easing:'ease-out'})
 if(!tab)toggleFacts(content)
 const written=$('#written')
 if(written){
 const key='anatolab.answer.'+a.name
 written.value=drafts.get(key)||''
 try{if(!drafts.has(key))written.value=localStorage.getItem(key)||''}catch{$('#noteState').textContent='Kept until this page closes'}
 written.oninput=()=>{drafts.set(key,written.value);try{localStorage.setItem(key,written.value);$('#noteState').textContent='Saved in this browser'}catch{$('#noteState').textContent='Kept until this page closes'}}
 }
 if(b&&tab===1)$$('#info details').forEach((el,i)=>el.ontoggle=()=>{if(el.open&&a.points[b[i].name]){V.marker=b[i].name;V.labels=true;labelButton();focusPoint(a.points[b[i].name]);render()}})
}
function toggleFacts(content){
 const toggleDetail=content.querySelector('.detailToggle')
 if(!toggleDetail)return
 toggleDetail.setAttribute('aria-expanded',expanded)
 toggleDetail.innerHTML=(expanded?'Less':'More')+icon(expanded?'chevron-up':'chevron-down')
 content.querySelector('.extraFacts').hidden=!expanded
}
function relatedMotion(a){
 let js=joints.filter(j=>j.movements.some(m=>m.drivers.some(d=>d.name===a.name)))
 return js.length?'<div class="region">Related joint motions</div>'+list(js):''
}
function stageControls(show){
 for(let s of ['#viewport','#topleft','#topright','#rail','#player'])$(s).hidden=!show
}
function labelButton(){$('#labelToggle').setAttribute('aria-pressed',V.labels)}
V.update=()=>{
 const view=$('#view')
 if(view.dataset.angle!==V.view){
  view.dataset.angle=V.view
  view.innerHTML=V.view+icon('chevron-down')
 }
 labelButton()
}
V.pick=(n)=>{
 if(V.guide){V.guide=null;V.hidden.clear()}
 V.pin='';const box=$('#part')
 if(!n){V.focus='';box.innerHTML='';render();return}
 if(rec.landmarks&&rec.points[n]){
  switchPanel(false)
  tab=1;panel();V.marker=n
  let el=$$('#info details')[rec.landmarks.findIndex(x=>x.name===n)]
  if(el){el.open=true;info.scrollTo({top:el.offsetTop-45,behavior:'smooth'})}render();return
 }
 let target=all.find(x=>x.keys?.includes(n)),related=rec.ligaments?.find(([name])=>name.toLowerCase().includes(n.split(' ')[0].toLowerCase()))
 if(rec.whole){
 let raw=nativeKey(n);target=all.find(x=>x.keys?.includes(raw))
 }
 let desc=rec.name==='Cubital fossa'&&n==='Long head of biceps brachii'?'Biceps brachii · distal tendon':(rec.whole?(n.startsWith('!')?'Left · ':V.c.base.includes('!'+nativeKey(n))?'Right · ':''):'')+(target?.name||nativeKey(n))
 const fact=target?.action||target?.overview||target?.roots||related?.[1]
 const summary=fact?'<small>'+splitFacts(fact)[0]+'</small>':''
 V.focus=n
 box.innerHTML='<div class="pickSummary"><span title="'+desc+'">'+desc+'</span>'+summary+'</div>'+((target?.origin||target?.isNerve)&&target!==rec?btn('soloTarget','Solo','',target.id):'')+(target&&target!==rec?btn('goto','Study','',target.id):related?btn('lig','Details','',rec.ligaments.indexOf(related)):'')+btn('hidepart','Hide')+ib('deselect','x','Clear selection')
 render()
}
function closePop(){popup.innerHTML=''}
function pop(html,where='left:21px;top:67px'){popup.innerHTML='<div class="popup fade" style="'+where+'">'+html+'</div>'}
const opt=(a,s,v,on=false)=>btn(a,s+(on?icon('check'):''),'option '+(on?'on':''),v)
function layers(){
 if(rec.whole)return pop(systemNames.map((k,i)=>opt('system',k,i,V.c.system===i)).join('')+(V.hidden.size?opt('unhide','Restore hidden'):'')+opt('reset','Reset body'),'right:64px;bottom:115px')

 let keys=V.c.region?['Bones','Muscles','Nerves','Arteries','Veins','Ligaments',...(V.c.extra.length?['Superficial']:[])]:V.c.context?['Context bones']:rec.landmarks?['Bones','Cartilage']:['Bones','Cartilage','Ligaments',...(V.c.soft.length?['Muscles']:[]),...(V.c.extra.length?['More muscles']:[])]
 pop('<div class="region">Visible layers</div>'+keys.map(k=>opt('layer',k,k,V.layer[k])).join('')+(V.hidden.size?opt('unhide','Restore hidden ('+V.hidden.size+')'):'')+opt('restore','Reset layers'),'right:68px;bottom:120px')
}
function controls(){
 peel.refresh()
 $('#stage').classList.toggle('overview',!!rec.whole)
 labelButton()
 if(rec.whole&&player.querySelector('[data-act=bodymenu]')){
  player.querySelector('[data-act=bodymenu] span').textContent=systemNames[V.c.system]
  player.querySelector('[data-act=zones] span').textContent=V.c.zone
  return
 }
 player.className=''
 if(rec.whole||V.c.context||V.c.region){
  let center=rec.whole?btn('bodymenu',icon('layers')+'<span>'+systemNames[V.c.system]+'</span>'+icon('chevron-down'),'action'):V.c.context?btn('solo',icon(V.solo?'layers':'focus')+(V.solo?'Show bones':V.c.nerve?'Solo nerve':'Solo muscle'),'action '+(V.solo?'marked':'')):btn('layers',icon('layers')+'Layers','action')
  let right=rec.whole?btn('zones','<span>'+V.c.zone+'</span>'+icon('chevron-down'),'action'):V.c.nerve?btn('test','Quiz me','action'):V.c.context?btn('pin','<i></i>Origin','origin',0)+btn('pin','<i></i>Insertion','insertion',1):btn('recallmap',icon('brain')+'Recall','action')
  player.className='compactPlayer'
  player.innerHTML=btn('spin',icon(V.playing?'pause':'rotate-3d'),'play spin','','Rotate model')+center+'<div class="divider"></div>'+right
  return
 }
 if(rec.movements){
  let a=V.mode<0?rec.cases[-V.mode-1].name:rec.movements[V.mode].name
  player.innerHTML=btn('play',icon(V.playing?'pause':'play'),'play','',V.playing?'Pause movement':'Play movement')+btn('actions',a+icon('chevron-down'),'action')+'<input id="scrub" type="range" aria-label="Movement position" min="0" max="1000" value="0"><span class="angle"></span>'+btn('speed',V.speed+'×','speed','','Change speed')
  $('#scrub').oninput=e=>{stop()
  if(V.mode>=0&&!V.c.drivers){
   isolated=null;tab=1;V.pick('');build(motionScene(modelFor(rec),rec.movements[V.mode]),rec,true);panel()
  }
  V.t=e.target.value/1000;sync();render(true)};sync()
 }else {player.className='compactPlayer rotateOnly';player.innerHTML=btn('spin',icon(V.playing?'pause':'rotate-3d'),'play spin','','Rotate model')}
}
function sync(){
 if(!$('#scrub'))return
 let m=rec.movements?.[V.mode],d=V.t*(m?.max||100)
 if((m?.name==='Extension'&&['Knee','Elbow'].includes(V.c.id))||m?.name==='Adduction'&&V.c.id==='Shoulder'||m?.name==='Elevation'&&V.c.id==='Temporomandibular')d=m.max-d
 $('#scrub').value=V.t*1000;$('#scrub').style.setProperty('--v',V.t*100+'%');$('.angle').textContent=Math.round(d)+(m?'°':'%')
}
function stop(){
 if(!V.playing)return
 V.playing=false
 cancelAnimationFrame(playingFrame)
 const button=player.querySelector('.play')
 if(button){
  button.innerHTML=icon(rec.movements?'play':'rotate-3d')
  button.title=rec.movements?'Play movement':'Rotate model'
 }
 render()
}
function play(){
 if(!V.playing&&rec.movements&&V.mode>=0&&!V.c.drivers)return move(V.mode,true)
 if(V.playing){stop();render();return}
 let start=performance.now(),phase=Math.acos(1-2*V.t)
 V.playing=true
 const button=player.querySelector('.play')
 if(button){button.innerHTML=icon('pause');button.title='Pause'}
 function animate(now){
  if(!V.playing)return
  const elapsed=Math.min(150,now-start);start=now
  if(rec.movements){phase+=elapsed*V.speed*.00115;V.t=(1-Math.cos(phase))/2;sync()}
  else{V.yaw+=elapsed*.035;if(V.view!=='Free view'){V.view='Free view';V.update()}}
  render(true);playingFrame=requestAnimationFrame(animate)
 }
 playingFrame=requestAnimationFrame(animate)
}
function move(i,keep=false){
 if(i>=0){
  let pos=keep?V.t:0
  stop();closePop();V.pick('');isolated=null;tab=1
  build(motionScene(modelFor(rec),rec.movements[i]),rec,false,V.view==='Free view'||V.zoom!==1||V.x||V.y?cameraState():null)
  V.mode=i;V.t=pos;panel();controls();info.scrollTop=0
  revealModel()
  play();return
 }
 build(modelFor(rec),rec)

 stop();closePop();V.pick('');V.mode=i;V.t=0
 let k=V.c.id
 let yaw=i===-3?0:i===-2&&k==='Hip'?165:i===-2&&k==='Shoulder'?34:({Knee:86,Hip:120,Shoulder:49,Elbow:30,Wrist:75,Ankle:25,Sternoclavicular:60}[k]??V.c.yaw)
 V.yaw=yaw;V.pitch=6;V.roll=0;V.zoom=.83;V.x=V.y=0;V.view='Motion view';V.update()
 if(i<0){tab=1;$('#part').innerHTML='<span>'+rec.cases[-i-1].name+' · Illustrative motion</span>'+ib('deselect','x','Close')}
 panel();controls();render();play();if(i<0){let sel=$('#info .listbtn.on');if(sel&&info.clientHeight<info.scrollHeight)info.scrollTop=sel.offsetTop-155}
}
function diagram(a){
 stop();closePop()
 let el=document.createElement('section');el.className='diagram fade'
 let seq=({
 'Cubital fossa':'Radial nerve|Biceps tendon|Brachial artery|Median nerve',
 'Femoral sheath':'Femoral artery|Femoral vein|Femoral canal',
 'Femoral triangle':'Femoral nerve|Femoral artery|Femoral vein|Femoral canal',
 'Popliteal fossa':'Tibial nerve|Popliteal vein|Popliteal artery',
 'Tarsal tunnel':'Tibialis posterior|Flexor digitorum longus|Posterior tibial artery|Tibial veins|Tibial nerve|Flexor hallucis longus',
 'Carpal tunnel':'Median nerve|4 FDS tendons|4 FDP tendons|FPL tendon',
 'Quadrangular space':'Axillary nerve|Posterior circumflex humeral vessels',
 'Triangular interval':'Radial nerve|Profunda brachii vessels',
 'Anterior triangle of neck':'Submental|Submandibular|Carotid|Muscular',
 'Adductor canal':'Femoral artery|Femoral vein|Saphenous nerve'
 })[a.name]
 let b=a.boundaries
 el.innerHTML='<div class="spread">'+btn('reveal','Hide names','control')+'</div><div class="diagramBody"><div class="eyebrow">Spatial recall · schematic</div><h2>'+a.name+'</h2><div class="edges">'+b.map(([n,t],i)=>btn('edge',n,'edge',i)).join('')+'</div><div id="outlineText"></div><div class="region">'+(a.name==='Tarsal tunnel'?'Anterior to posterior':a.name==='Popliteal fossa'?'Superficial to deep':/Femoral sheath|Femoral triangle|Cubital/.test(a.name)?'Lateral to medial':'Contents')+'</div><div class="chain">'+(seq?seq.split('|').map((s,i)=>'<button data-act="chip" style="--chip:'+(/nerve/i.test(s)?'#f6bf40':/artery/i.test(s)?'#ee655a':/vein/i.test(s)?'#6099de':'#69b8ad')+';--delay:'+i*.11+'s"><b>'+(i+1)+'</b><span>'+s+'</span></button>').join(''):'<p>'+a.contents+'</p>')+'</div></div>'+btn('test',icon('brain')+'Test my recall','primary')
 show('Recall diagram',el.innerHTML,'Spatial recall');edge(0)
}
function edge(i){
 $$('.edge').forEach((x,j)=>x.classList.toggle('active',j===i))
 if($('#outlineText'))$('#outlineText').innerHTML='<p class="fade">'+rec.boundaries[i][1]+'</p>'
}
const actions={
 detail:()=>{expanded=!expanded;panel()},
 jointOnly:()=>{
  stop();V.pick('');isolated=null
  build(modelFor(rec),rec,true)
  panel();controls()
  revealModel()
 },
 isolate:i=>{
  isolated=i==='all'?null:+i;V.pick('');V.hidden.clear();V.layer.Muscles=true
  const c=motionScene(modelFor(rec),rec.movements[V.mode],isolated)
  c.highlight=isolated!==null
  build(c,rec,true);peel.refresh();panel();render()
  const pose=c.highlight?modelFor(map[c.drivers[0].name]):c
  glide(V,{yaw:pose.yaw,pitch:pose.pitch,roll:0,x:0,y:0,zoom:1},render)
  V.view='Motion view';V.update()
  revealModel()
 },
 atlas:()=>choose(whole),whole:()=>choose(whole),
 soloTarget:id=>{choose(all[id]);actions.solo()},
 solo:()=>{V.solo=!V.solo;V.layer['Context bones']=!V.solo;V.hidden.clear();V.pick('');controls();render()},
 pin:i=>{
  if(!V.c.pins)return
  stop();V.labels=true;labelButton();V.c.soft.forEach(n=>V.hidden.delete(n))
  let name=+i?'Insertion':'Origin',pt=V.c.pins[i]
  V.pin=name;V.focus='';revealPin(pt[0]);revealModel()
  $('#part').innerHTML='<div class="pinInfo"><strong class="'+name.toLowerCase()+'">'+name+' · '+(pt[1]?'Atlas site':'Approximate site')+'</strong><div>'+(+i?rec.insertion:rec.origin)+'</div></div>'+ib('deselect','x','Close')
  render()
 },
 system:i=>{
  if(V.c.system===+i)return
  V.c.system=+i;V.pick('');bodyPanel();controls();revealModel()
 },
 zone:z=>{stop();V.pick('');regionView(z);bodyPanel();controls();revealModel()},
 zones:()=>pop(Object.keys(regions).map(n=>opt('zone',n,n,V.c.zone===n)).join(''),'right:12%;bottom:100px'),
 bodymenu:()=>pop(systemNames.map((n,i)=>opt('system',n,i,V.c.system===i)).join(''),'left:12%;bottom:100px'),
 recallmap:()=>diagram(rec),
 inspect:i=>{V.hidden.delete(V.c.order[i]);V.pick(V.c.order[i]);revealModel()},

 study:()=>{compare.showAtlas();body.classList.remove('drawer');switchPanel(false)},
 browse:()=>{switchPanel(true);side()},
 category:k=>{category=k;side(true)},
 goto:(id,el)=>choose(all[id],true,info.contains(el),null,!mobile()&&$('#list').contains(el)),
 back:()=>{const previous=prior.pop();if(previous)choose(previous.rec,false,false,previous)},
 collapse:()=>{
  if(!mobile()){body.classList.toggle('collapsed');return}
  if(body.classList.contains('drawer'))closeDrawer()
  else{actions.browse();body.classList.add('drawer')}
 },
 tab:n=>{if(tab===+n)return;tab=+n;panel();info.scrollTop=0},
 save:()=>{toggle(saved,rec.id);store();$('#info [data-act=save]').classList.toggle('marked',saved.has(rec.id));$('#info [data-act=save]').title=saved.has(rec.id)?'Remove bookmark':'Save structure';toast(saved.has(rec.id)?'Saved for later':'Removed from saved')},
 learn:()=>{toggle(done,rec.id);store();side();panel();if(done.has(rec.id))toast('Reviewed · '+rec.name)},
 lig:i=>{switchPanel(false);tab=2;panel();$$('#info details')[i].open=true},
 hidepart:()=>peel.hide(V.focus),
 deselect:()=>{V.pin='';V.marker='';V.pick('')},unhide:()=>{V.hidden.clear();peel.refresh();render()},
 restore:()=>{V.hidden.clear();V.solo=false;Object.keys(V.layer).forEach(k=>V.layer[k]=!['More muscles','Superficial'].includes(k));build(V.c,rec,true);controls()},
 layer:k=>{V.layer[k]=!V.layer[k];if(k==='Context bones'){V.solo=!V.layer[k];controls()}if(k==='More muscles'){V.layer.Muscles=true;build(V.c,rec,true)}else render();layers()},
 view:()=>pop(Object.keys(views).map(n=>opt('angle',n,n,n===V.view)).join('')),
 angle:k=>updateView(...views[k],k),
 wide:()=>{let on=body.classList.toggle('wide');$('#expand').innerHTML=icon(on?'minimize':'maximize');$('#expand').title=on?'Exit expanded view':'Expand viewer'},
 plus:()=>glide(V,{zoom:clamp(V.zoom*1.25,.28,5)},render,145),minus:()=>glide(V,{zoom:clamp(V.zoom/1.25,.28,5)},render,145),
 labels:()=>{V.labels=!V.labels;labelButton();render()},
 reset:()=>{if(rec.whole||rec.movements||rec.isNerve){choose(rec,false);return}stop();V.pick('');V.marker='';build(V.c,rec);controls();if(tab===1&&rec.movements)panel()},
 layers,play,spin:play,motion:i=>move(+i),
 actions:()=>pop(rec.movements.map((m,i)=>opt('motion',m.name,i,i===V.mode)).join('')+'<div class="region">Clinical</div>'+rec.cases.map((c,i)=>opt('motion',c.name,-i-1,V.mode===-i-1)).join(''),'bottom:106px;left:12%'),
 speed:()=>pop([.25,.5,1,1.5,2].map(n=>opt('setspeed',n+'×',n,n===V.speed)).join(''),'bottom:106px;right:28px;min-width:112px'),
 setspeed:n=>{V.speed=+n;$('.speed').textContent=n+'×'},
 retry:()=>build(V.c,rec,true),edge:i=>edge(+i),reveal:(_,el)=>{el.textContent=$('.chain').classList.toggle('masked')?'Show names':'Hide names';$$('.chain button').forEach(btn=>btn.classList.remove('show'))},
 chip:(_,e)=>e.classList.toggle('show')
}
actions.selection=()=>{
 stop();closePop();body.classList.remove('drawer')
 compare.showSelection()
 revealModel()
}
actions.compare=()=>{
 stop();closePop();closeDrawer()
 compare.open(rec)
}
const views={Anterior:[0,0],Posterior:[180,0],Lateral:[90,0],Medial:[-90,0],Superior:[0,88],Inferior:[0,-88],Oblique:[38,10]}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]'),act=el?.dataset.act
 if(el?.matches('button'))e.preventDefault()
 if(e.target===modal){let b=modal.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)modal.close()}
 if(popup.innerHTML){let same=mode===act&&!popup.contains(el);closePop();if(same)return}
 mode=act
 if(el&&actions[act])actions[act](el.dataset.val,el)
})
document.addEventListener('keydown',e=>{
 if($('#compare[open],#structurePicker[open]'))return
 if(e.key==='Escape'&&!modal.open){if(peel.active())peel.setActive(false);else if(popup.innerHTML)closePop();else if(body.classList.contains('wide'))actions.wide();else closeDrawer()}
 if(modal.open||e.target.matches('input,button,select'))return
 if(e.key==='/'){e.preventDefault();actions.search()}
 if(e.key===' '&&!rec.boundaries&&!body.classList.contains('showSelection')){e.preventDefault();play()}
})
const ligMap={
 'Knee joint':[['Anterior cruciate ligament'],['Posterior cruciate ligament'],['Superficial part of tibial collateral ligament'],['Fibular collateral ligament']],
 'Shoulder joint':[['Superior glenohumeral ligament','Middle glenohumeral ligament','Inferior glenohumeral ligament'],['Coracohumeral ligament'],['Coraco-acromial ligament'],['Transverse humeral ligament']],
 'Hip joint':[['Descending part of iliofemoral ligament','Transverse part of iliofemoral ligament'],['Pubofemoral ligament'],['Ischiofemoral ligament'],['Ligament of head of femur']],
 'Ankle joint':[['Anterior talofibular ligament'],['Calcaneofibular ligament'],['Posterior talofibular ligament']],
 'Elbow joint':[['Ulnar collateral ligament'],['Radial collateral ligament'],['Annular ligament of radius']]
}
actions.highlight=i=>{
 stop();V.pick('');build(modelFor(rec),rec);resetView();V.guide=ligMap[rec.name][+i];V.mode=0;V.t=0
 V.layer.Ligaments=true;V.layer.Bones=true;V.hidden=new Set([...V.c.soft,...V.c.extra,...V.c.ligs.filter(n=>!V.guide.includes(n))])
 let k=V.c.id
 if(k==='Knee'&&i<2){V.hidden.add('Patella');V.t=.39}
 if(k==='Hip'&&i==3)V.hidden.add('Femur')
 V.yaw=({Knee:[-15,176,-85,89],Shoulder:[20,26,57,4],Hip:[8,10,165,72],Ankle:[80,90,130],Elbow:[-70,85,87]}[k])[i];V.pitch=k==='Knee'?8:20
 V.zoom=1.36;V.view='Detail';V.update();controls();render()
 $('#part').innerHTML='<span>'+rec.ligaments[i][0]+'</span>'+btn('reset','Restore')
}
choose(rec,false)

import {bank,questions} from './quiz.js'
const deck=all.flatMap(questions),drills=practice.map((q,i)=>({...q,id:'p'+i})),visuals=['Scapula','Femur','Hip bone','Clavicle','Calcaneus','Patella','Humerus','Talus','Ulna','Radius','Tibia','Fibula','Atlas (C1)','Axis (C2)','Sacrum','Sphenoid bone','Mandible'].map((name,i)=>({id:'spot'+i,type:'3D spotter',topic:name,prompt:'Identify this bone. Name one landmark and one clinical association.',answer:name+' · '+map[name].landmarks[0].name+'. '+map[name].landmarks[0].description,cue:map[name].clinical}))
const pool=[...deck,...drills,...bank,...visuals]
const shuffle=a=>{let b=[...a];for(let i=b.length-1;i>0;i--){let n=Math.floor(Math.random()*(i+1));[b[n],b[i]]=[b[i],b[n]]}return b}
const lastMissed=()=>pool.filter(q=>missed.has(q.id))
let round=[],question=0,score=0,errors=[],answers=[],chosen=null,sessionTitle='',revealed=false
const optionBox=(act,val,i,title,desc,badge='')=>btn(act,'<b>'+icon(i)+'</b><span><strong>'+title+'</strong><small>'+desc+'</small></span>'+(badge!==''?'<em>'+badge+'</em>':icon('chevron-right')),'boxbtn',val)
function show(title,html,sub='',c=''){
 stop();closePop()
 modal.className=c;modal.innerHTML='<div class="modalHead"><div>'+(sub?'<div class="eyebrow">'+sub+'</div>':'')+'<h2>'+title+'</h2></div>'+ib('close','x','Close')+'</div><div class="content">'+html+'</div>'
 $('.modalHead .icon').before(modalScroll)
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function showSearch(){
 show('Search anatomy','<label class="query">'+icon('search')+'<input type="search" autofocus placeholder="Try hamstrings, ACL or cubital fossa" autocomplete="off"></label><div id="results"></div>','Library · '+all.length+' topics')
 let field=$('.query input'),out=$('#results')
 const canonical=s=>s.toLowerCase().replace(/cubi(?:odal|oidal|odal|dal) fossa/,'cubital fossa').replace(/[^a-z0-9 ]/g,' ').trim()
 field.oninput=()=>{
 let t=canonical(field.value),terms=t.split(/ +/)
 let results=t?all.map(a=>{
 let text=canonical([a.name,a.group,a.roots,a.motor,a.area,a.route,a.region,a.latin,a.nerve,a.action,a.origin,a.insertion,a.ligaments?.flat().join(' '),a.landmarks?.map(l=>l.name).join(' '),a.boundaries?.flat().join(' '),a.contents,a.overview,a.clinical,a.movements?.map(m=>m.muscles).join(' ')].join(' '))
 return {a,s:canonical(a.name).startsWith(t)?0:canonical(a.name).includes(t)?1:terms.every(k=>canonical(a.group).includes(k))?2:terms.every(k=>text.includes(k))?3:4}
 }).filter(x=>x.s<4).sort((a,b)=>a.s-b.s).map(x=>x.a):[joints[4],joints[3],joints[0],map['Biceps femoris'],map['Cubital fossa'],map['Femoral sheath']]
 out.innerHTML='<div class="region">'+(t?results.length+' matches':'Quick access')+'</div>'+results.map(a=>optionBox('goto',a.id,symbols[a.type],a.name,a.type+' · '+a.group)).join('')
 }
 field.onkeydown=e=>{if(e.key==='Enter')$('#results button')?.click()};field.oninput();field.focus()
}
const curriculum='https://mmciom.edu.np/wp-content/uploads/2025/01/MBBS-Curriculum-MMC.pdf#page=67',lesson='https://mmciom.edu.np/wp-content/uploads/2023/01/Annex-36-MBBS-field-manuals-PBL-Correlation-seminar-Page-1580to1756.pdf#page=159'
const link=(url,n)=>'<a href="'+url+'" target="_blank" rel="noopener">'+n+'</a>'
function sources(){
 return '<h3 class="sectiontitle">Course alignment</h3><p>The '+link(curriculum,'TU IOM MBBS curriculum')+' hosted by Maharajgunj Medical Campus is the 2008 revision, reprinted in 2011. See musculoskeletal objectives on pp. 59–62 and practical anatomy on p. 113. The '+link(lesson,'campus anatomy lesson plan')+' includes identification, grouping, boundaries, diagrams and MCQs. '+link('https://doi.org/10.3126/jmcjms.v6i02.22092','IOM assessment training')+' also covers short answers and structured practical exams.</p><p class="note">These are original practice questions. Topic selection follows course objectives and examples of teaching assessments. Past-paper frequency and your current exam pattern are unverified.</p>'
}
function guide(){
 show('Using AnatoLab','<p>Created by '+link('https://github.com/Finxsub','Subash')+' for MBBS anatomy revision.</p><p>Choose a topic in the library or press <b>/</b> to search. Drag the model to rotate, pinch or scroll to zoom, and use Shift + drag to pan. Click or hold the teal arrows to pan the view. Up looks higher and moves the specimen down. Smaller chevrons scroll lists and study panels. Tap a label to inspect or hide a structure. Use Layers to restore it.</p>'+block('Movement and injury','Choose a movement, then select a muscle to isolate it. Pause to see labels. With several contributors, the whole muscle may represent a specific fibre group. The return stroke resets the model. Open the movement menu for a clinical demonstration. Angles illustrate the movement shown and do not define normal range. Soft tissue movement and injury displacement are simplified. The models do not simulate full joint biomechanics.')+block('Coverage','The standard adult skeleton is grouped into 120 entries covering 206 bones. Paired structures use a right-sided example. Map pins indicate linked landmarks. The library includes 220 muscle and group entries, with individual models for 194. For others the viewer shows a regional reference. The whole-body model uses mirrored paired anatomy. The 3D spaces show selected structures, with separate recall diagrams. Origin and insertion pins are representative points on the muscle surface, not full attachment areas. Atlas sites use source markers projected onto the muscle, and approximate sites are manually estimated. Multi-head and grouped structures may show only one example. Nerve root descriptions can vary by text.')+block('Progress','Bookmarks, reviewed topics and missed questions stay in this browser. Mark reviewed after recalling a structure without hints. This is a study aid. Confirm details against your course text and dissection manual.')+sources()+'<h3 class="sectiontitle">Movement references</h3>'+['upper-limb/joints/shoulder','upper-limb/joints/elbow-joint','upper-limb/joints/wrist-joint','lower-limb/joints/hip-joint','lower-limb/joints/knee-joint','lower-limb/joints/ankle-joint','upper-limb/joints/sternoclavicular','upper-limb/joints/acromioclavicular','head/joints/temporomandibular'].map((s,i)=>link('https://teachmeanatomy.info/'+s+'/',joints[i].name)).join(' · ')+' · '+link('https://www.kenhub.com/en/library/anatomy/sacroiliac-joint','Sacroiliac joint')+' · '+link('https://www.kenhub.com/en/library/anatomy/scapulothoracic-joint','Scapular motion')+'<h3 class="sectiontitle">Atlas sources & credits</h3><p>'+link('https://openstax.org/books/anatomy-and-physiology-2e/pages/7-1-divisions-of-the-skeletal-system','OpenStax Anatomy and Physiology 2e, chapters 7–11')+' · '+link('https://teachmeanatomy.info/upper-limb/','TeachMeAnatomy upper limb')+' · '+link('https://teachmeanatomy.info/lower-limb/','lower limb')+'.</p><p>3D meshes adapted from '+link('https://github.com/Z-Anatomy/Models-of-human-anatomy','Z-Anatomy — The libre 3D atlas of anatomy')+' by Gauthier Kervyn and collaborators. BodyParts3D — The Database Center for Life Science, Kousaku Okubo, CC BY-SA 2.1 Japan. Cranial Nerves and Foramina by University of Dundee, CAHID, CC BY 4.0. Meshes selected, subdivided, reduced, recolored and animated for this site. Adapted model data and views under '+link('https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 4.0')+'.</p><p>'+link('lucide-license.txt','Lucide icons')+' · '+link('font-license.txt','DM Sans')+'</p>','3D atlas · Study guide')
}
function start(arr,title,limit=10){
 if(!arr.length){show(title,'<p>This deck is empty. Bookmark topics in the atlas or mark questions for review during a round.</p>'+btn('close','Return to atlas','secondary full'));return}
 round=shuffle(arr).slice(0,limit);question=0;score=0;errors=[];sessionTitle=title;ask()
}
function ask(){
 const q=round[question]
 chosen=null;revealed=false
 answers=q.choices?shuffle(q.choices):[]
 show(sessionTitle,'<div class="meter"><div style="width:'+((question+1)/round.length*100)+'%"></div></div><div class="question fade">'+pill(q.type,q.choices?'list-checks':'brain')+'<h3>'+q.prompt+'</h3>'+(q.type==='3D spotter'?'<div class="spotView"><canvas id="spot" width="680" height="418" aria-label="Unlabelled anatomy specimen"></canvas></div>':'')+'</div><div id="answer">'+(answers.length?answers.map((s,i)=>btn('answer','<b>'+String.fromCharCode(65+i)+'</b>'+s,'answer',i)).join(''):btn('flip',icon('eye')+'Show answer','primary full'))+'</div>','Question '+(question+1)+' of '+round.length+' · '+score+' correct','study')
 if(q.type==='3D spotter'){
  const a=map[q.topic],cam=modelFor(a),cn=$('#spot'),view=cn.parentElement
  cam.scale=400/cam.size
  let offset=0
  view.append(modelButtons(icon,d=>{
   offset=clamp(offset+d*12,-72,72)
   cn.style.transform='translateY('+offset+'%)'
  }))
  still(a.keys,cn,cam).catch(()=>view.replaceWith('Diagram unavailable. Check your connection.'))
 }
}
function flip(i){
 if(revealed)return
 revealed=true
 let q=round[question],right=answers[i]===q.answer,mode=q.choices
 if(mode)chosen=right
 const out=$('#answer')
 if(!mode)out.innerHTML=''
 else $$('.answer').forEach((b,j)=>{b.classList.add(answers[j]===q.answer?'correct':i===j?'incorrect':'other')})
 out.insertAdjacentHTML('beforeend','<div class="revealed fade"><h4>'+(mode?right?'Correct':'Review this one':'Model answer')+'</h4><p>'+(mode?q.cue:q.answer)+'</p>'+(!mode&&q.cue?tip(q.cue):'')+(q.page?'<small>Related '+link(q.page===1735?lesson:curriculum,q.page===1735?'lesson plan':'curriculum')+' · p. '+q.page+'</small>':'')+'</div>'+(mode?btn('grade',question===round.length-1?'Finish round':'Next question','primary full',right?'yes':'no'):'<div class="split">'+btn('grade',icon('repeat-2')+'Review again','secondary','no')+btn('grade',icon('check')+'Got it','primary','yes')+'</div>'))
 modal.scrollTop=modal.scrollHeight
}
function grade(v){
 let q=round[question]
 if(v==='yes'){score++;missed.delete(q.id)}
 else{errors.push(q);missed.add(q.id)}
 store();question++
 if(question<round.length){ask();return}
 let topics=groups(round.map(x=>map[x.topic]).filter(Boolean))
 show('Round complete','<div class="score">'+icon('trophy')+'<strong>'+score+' / '+round.length+'</strong><p>'+(errors.length?errors.length+' saved for another try.':'Every answer recalled. Try another topic.')+'</p></div>'+(errors.length?btn('mistakes','Retry missed questions','primary full'):btn('close','Return to atlas','primary full'))+btn('repeat','Repeat round','secondary full')+(topics.length?'<div class="region">Explore this round</div>'+list(topics):''),'Active recall')
}
Object.assign(actions,{
 close:()=>modal.close(),search:showSearch,help:guide,
 saved:()=>show('Saved topics',saved.size?btn('saveddeck',icon('layers-2')+'Study saved topics','primary full')+list([...saved].map(i=>all[i]).filter(Boolean)):'<div class="score">'+icon('bookmark')+'<h3>Keep your essentials here</h3><p>Use the bookmark beside any structure to save it for revision.</p>'+(rec.whole?btn('close','Explore the atlas','primary'):btn('savehere','Save '+rec.name,'primary'))+'</div>','Bookmarks'),
 savehere:()=>{actions.save();actions.saved()},
 progress:()=>show('Study progress','<p>'+done.size+' of '+all.length+' topics reviewed on this browser. Use “Mark as reviewed” at the end of a topic to track it.</p>'+Object.entries(library).map(([k,a])=>block(k,a.filter(x=>done.has(x.id)).length+' of '+a.length+' topics')).join('')+optionBox('retrydeck','','repeat-2','Missed questions','Another chance to recall them.',lastMissed().length)+list([...done].map(i=>all[i]).filter(Boolean)),'My revision'),
 test:()=>rec.whole?start(pool,'Mixed anatomy'):start([...questions(rec),...bank.filter(q=>q.topic===rec.name),...drills.filter(q=>q.topic===rec.name)],rec.name),
 groupcards:()=>start(muscles.filter(x=>x.group===rec.group).flatMap(questions),rec.group),
 deck:k=>start(library[k].flatMap(questions),k),drill:k=>start(pool.filter(q=>q.type===k),k,50),
 retrydeck:()=>start(lastMissed(),'Missed questions'),saveddeck:()=>start([...saved].map(i=>all[i]).filter(Boolean).flatMap(questions),'Saved topics'),
 quick:()=>start(['Shoulder joint','Hip joint','Knee joint'].flatMap(topic=>['Clinical case','MCQ','Short answer'].map(type=>shuffle(pool.filter(q=>q.topic===topic&&q.type===type))[0])),'Major joints'),
 answer:i=>flip(+i),flip:()=>flip(-1),grade,repeat:()=>start(round,sessionTitle,round.length),mistakes:()=>start(errors,sessionTitle,errors.length)
})
