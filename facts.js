import {muscleRows} from './muscleFacts.js'
import {viva} from './movers.js'

export const splitFacts=text=>String(text||'').split(/(?<=[.?!])\s+(?=[A-Z])|;\s+| → /).filter(Boolean)
const first=text=>splitFacts(text)[0]

// Keep each cue intact. In particular, an attachment can have several heads,
// so use action and nerve supply for a short muscle review.
function revision(a){
 if(a.origin)return [['Action',first(a.action)],['Nerve',a.nerve]]
 if(a.movements){
  const [,support,movement]=viva[a.name.split(' ')[0]]
  return [['Type',a.group],['Movement',movement],['Stability',first(support)]]
 }
 if(a.landmarks)return [['Identify',first(a.overview)],['Landmarks',a.landmarks.slice(0,3).map(l=>[l.name,l.description])],['Clinical',first(a.clinical)]]
 if(a.isNerve)return [['Roots',a.roots],['Motor',first(a.motor)],['Test',first(a.clinical)]]
 return [['Location',first(a.overview)],['Contents',first(a.contents)]]
}

function detailed(a,records){
 if(a.origin)return muscleRows(a,records)
 if(a.movements)return [
  ['Type',a.group],['Overview',a.overview],['Surfaces',a.surfaces],['Movement',a.movements.map(m=>[m.name,m.muscles])],
  ['Support',a.support],['Ligaments',a.ligaments],['Nerves and vessels',a.supply],
  ['Clinical',a.clinical],['Recall',a.tip]]
 if(a.landmarks)return [['Overview',a.overview],['Articulations',a.articulations],
  ['Landmarks',a.landmarks.map(l=>[l.name,l.description])],['Clinical',a.clinical],['Recall',a.tip]]
 if(a.isNerve)return [['Roots',a.roots],['Course',a.route],['Motor',a.motor],
  ['Sensory',a.area],['Clinical test',a.clinical],['Group',a.group]]
 return [['Location',a.overview],['Boundaries',a.boundaries],['Contents',a.contents],
  ['Clinical',a.clinical],['Recall',a.tip]]
}

export const ligMap={
 'Knee joint':[['Anterior cruciate ligament'],['Posterior cruciate ligament'],['Superficial part of tibial collateral ligament'],['Fibular collateral ligament']],
 'Shoulder joint':[['Superior glenohumeral ligament','Middle glenohumeral ligament','Inferior glenohumeral ligament'],['Coracohumeral ligament'],['Coraco-acromial ligament'],['Transverse humeral ligament']],
 'Hip joint':[['Descending part of iliofemoral ligament','Transverse part of iliofemoral ligament'],['Pubofemoral ligament'],['Ischiofemoral ligament'],['Ligament of head of femur']],
 'Ankle joint':[['Anterior talofibular ligament'],['Calcaneofibular ligament'],['Posterior talofibular ligament']],
 'Elbow joint':[['Ulnar collateral ligament'],['Radial collateral ligament'],['Annular ligament of radius']]
}

export function studyRows(record,records,quick){
 return quick?revision(record):detailed(record,records)
}

export function modeSwitch(icon){
 return `<div class="factMode" role="group" aria-label="Study depth">
  <button aria-pressed="true">Detailed</button>
  <button aria-pressed="false">${icon('zap')}Quick revision</button>
 </div>`
}

function pointList(text,ordered){
 const list=document.createElement(ordered?'ol':'ul')
 for(const point of splitFacts(text)){
  const item=document.createElement('li')
  item.textContent=point
  list.append(item)
 }
 return list
}

function disclosure(label,body,open,icon,glyph){
 const button=document.createElement('button')
 button.className='factButton'
 button.innerHTML=(glyph?icon(glyph):'')+'<span></span>'+icon('chevron-down')
 button.querySelector('span').textContent=label
 function set(on){
  button.setAttribute('aria-expanded',on)
  body.hidden=!on
 }
 set(open)
 button.onclick=()=>set(body.hidden)
 return button
}

export function renderFacts(container,rows,quick,icon,record,onPoint,modelSite){
 let selected
 function select(button,site){
  if(selected&&selected!==button)selected.click()
  selected=site?button:null
  onPoint(site)
 }
 container.querySelectorAll('.factMode button').forEach((button,i)=>button.setAttribute('aria-pressed',i===Number(quick)))
 const facts=container.querySelector('.studyPoints')
 facts.replaceChildren()
 for(const [label,value] of rows){
  if(!value?.length)continue
  const heading=document.createElement('dt'),body=document.createElement('dd')
  const landmarks=label==='Landmarks'
  if(quick)heading.textContent=label
  else{
   const open=!facts.childElementCount||landmarks||label==='Insertion'
   const button=disclosure(label,body,open,icon)
   if(Array.isArray(value)){
    const count=document.createElement('small')
    count.textContent=value.length
    button.lastElementChild.before(count)
   }
   heading.append(button)
  }
  if(Array.isArray(value)){
   let active
   body.className='factItems'
   for(const [i,[name,text]] of value.entries()){
    const list=pointList(text),point=landmarks&&record.points?.[name]
    const site=point?{name,point}:modelSite?.(label,name,i)
    const button=disclosure(name,list,false,icon,site?'map-pin':'book-open')
    const toggle=button.onclick
    button.onclick=()=>{
     if(active&&active!==button)active.click()
     toggle()
     active=list.hidden?null:button
     if(site)select(button,active?site:null)
     if(active){
      const target=list.offsetHeight+button.offsetHeight<facts.clientHeight?list:button
      target.scrollIntoView({block:'nearest'})
     }
    }
    body.append(button,list)
   }
   if(landmarks&&!quick){
    const note=document.createElement('small')
    note.textContent='Pin icons mark sites mapped in 3D. Book icons open descriptions only.'
    body.append(note)
   }
   if(!quick)heading.firstChild.addEventListener('click',()=>{if(body.hidden&&active)active.click()})
  }else{
   body.append(pointList(value,label==='Course'))
   const site=modelSite?.(label)
   if(site){
    const button=document.createElement('button')
    button.className='showSite'
    button.innerHTML=icon('map-pin')+'Show '+label.toLowerCase()+(site.estimated?' (approx.)':'')
    button.setAttribute('aria-pressed','false')
    button.onclick=()=>{
     const on=selected!==button
     button.setAttribute('aria-pressed',on)
     select(button,on?site:null)
    }
    body.append(button)
    heading.firstChild.addEventListener('click',()=>{if(body.hidden&&selected===button)button.click()})
   }
  }
  facts.append(heading,body)
 }
 facts.scrollTop=0
}
