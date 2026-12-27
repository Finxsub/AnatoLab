import {graphics} from './gpu.js'
import {templates,full} from './regions.js'
import {geometry,raster,clamp,center,rad,colors} from './render.js'
import {motion,configs} from './models.js'
const $=s=>document.querySelector(s),canvas=$('canvas'),labels=$('#labels'),lines=$('#lines'),busy=$('#busy')
let gpu,ctx
try{gpu=graphics(canvas)}catch(e){console.warn(e)}
if(!gpu)ctx=canvas.getContext('2d')
canvas.dataset.renderer=gpu?'WebGL 2':'CPU'
canvas.addEventListener('webglcontextlost',e=>e.preventDefault())
canvas.addEventListener('webglcontextrestored',()=>{gpu=graphics(canvas);render()})
const pins=await fetch('pins.json').then(r=>r.json())
export const nativeKey=n=>n.replace(/^([!~])/,'')
const lookup=n=>n.startsWith('!')?'~'+n.slice(1):n
const meta=await fetch('mesh.json').then(r=>r.json()),files={},cache={}
async function decode(file){
 const r=await fetch(file+'.bin')
 if(!r.ok)throw Error(file)
 return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}
export const meshTypes=new Map(Object.entries(meta).map(([name,data])=>[name,data[3][0][0]]))
export async function loadPart(name){
 if(cache[name])return cache[name]
 if(name.startsWith('!')){
   let list=await loadPart(lookup(name))
   return cache[name]=list.map(o=>{
    let v=o.v.slice(),norm=o.norm.slice()
    for(let i=0;i<v.length;i+=3){v[i]=-v[i];norm[i]=-norm[i]}
    return {...o,v,norm,buf:new Float32Array(o.buf.length)}
   })
  }
 const [f,,,parts]=meta[name]
 files[f]??=decode(f).catch(e=>{delete files[f];throw e})
 const data=await files[f]
 return cache[name]??=geometry(data,parts)
}
export async function still(names,cn,cam,color){
 let items=await Promise.all(names.map(async n=>({mesh:await loadPart(n),name:n,paint:color})))
 let v=raster(cn.width,cn.height,items,cam)
 cn.getContext('2d').putImageData(new ImageData(v.pixels,cn.width,cn.height),0,0)
}
export function bounds(keys){
 let a=[1e4,1e4,1e4],b=[-1e4,-1e4,-1e4]
 for(let k of keys)if(meta[k])for(let i=0;i<3;i++){a[i]=Math.min(a[i],meta[k][1][i]);b[i]=Math.max(b[i],meta[k][2][i])}
 let size=b.map((x,i)=>x-a[i]);return {target:center(a,b),size:Math.max(...size)*1.34,span:size}
}
export const V={labels:false,zoom:1,focus:'',mode:0,t:0,loading:true,playing:false,speed:1,layer:{},view:'Oblique',hidden:new Set()}
let items=[],frame,generation=0,buffer={},raf,timer,scaleFactor=1,prev=[],useNames=[],moving=false
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
export function cameraState(){
 const {yaw,pitch,roll,view,zoom,x,y}=V
 return {yaw,pitch,roll,view,zoom,x,y}
}
export function resetView(){
 cancelAnimationFrame(V.ease);const c=V.c;Object.assign(V,{yaw:c.yaw,pitch:c.pitch,roll:c.roll||0,view:c.yaw===0?'Anterior':c.yaw===180?'Posterior':'Oblique',zoom:1,x:0,y:0,focus:''})
 V.update()
}
// Interpolate only the requested axes. Direct manipulation cancels the flight.
export function glide(camera,end,draw,duration=300){
 cancelAnimationFrame(camera.ease)
 const start=performance.now()
 const axes=Object.keys(end).map(key=>{
  const delta=end[key]-camera[key]
  return [key,camera[key],key==='yaw'?delta-360*Math.round(delta/360):delta]
 })
 function tick(now){
  const t=reducedMotion.matches?1:clamp((now-start)/duration,0,1)
  const u=t*t*(3-2*t)
  for(const [key,from,delta] of axes)camera[key]=from+delta*u
  draw(t<1)
  camera.ease=t<1?requestAnimationFrame(tick):0
  if(axes.length===2&&'x' in end&&'y' in end)camera.panFrame=camera.ease
 }
 camera.ease=requestAnimationFrame(tick)
 if(axes.length===2&&'x' in end&&'y' in end)camera.panFrame=camera.ease
}
export function updateView(yaw,pitch,name){
 V.view=name;V.update()
 glide(V,{yaw,pitch,roll:0},render)
}
export async function build(c,record,redraw=false,camera=null){
 cancelAnimationFrame(V.ease)
 const gen=++generation
 V.c=c;V.record=record;V.guide=null
 if(!redraw){
  V.t=0;V.solo=false;V.marker='';V.pin='';V.mode=0;V.playing=false;V.hidden.clear();V.layer={Bones:true,Cartilage:true,Ligaments:true,Muscles:true,'More muscles':false,'Context bones':true,Nerves:true,Arteries:true,Veins:true,Superficial:false}
  if(camera){cancelAnimationFrame(V.ease);Object.assign(V,camera);V.update()}
  else resetView()
 }
 // Keep the last painted frame while the next meshes are fetched. Most
 // changes hit the cache and should never flash a loading overlay.
 V.loading=true
 const viewport=$('#viewport')
 viewport.setAttribute('aria-busy','true')
 const loading=()=>{
  if(gen!==generation||V.record!==record)return
  busy.innerHTML='<div></div>Preparing model'
  busy.style.display='flex'
 }
 busy.style.display='none'
 const delay=frame?setTimeout(loading,300):null
 if(!frame)loading()
 let keys=[...new Set([...c.base,...c.mobile,...c.ligs,...c.soft,...(c.region||V.layer['More muscles']?c.extra:[])])].filter(n=>meta[lookup(n)])
 if(c.whole)keys.sort((a,b)=>a.startsWith('!')-b.startsWith('!'))
 try{
 const data=await Promise.all(keys.map(async name=>({name,mesh:await loadPart(name)})))
 if(gen!==generation||V.record!==record)return
 items=data
 V.loading=false
 busy.style.display='none'
 viewport.style.opacity=1
 render()
 }catch(err){
  if(gen!==generation||V.record!==record)return
  busy.innerHTML='<button class="secondary" data-act="retry">Retry model</button>'
  busy.style.display='flex'
  console.warn(err)
 }finally{
  clearTimeout(delay)
  if(gen===generation)viewport.removeAttribute('aria-busy')
 }
}
export function modelFor(rec){
 if(rec.whole)return full()
 if(rec.boundaries)return templates[rec.name]
 const k=rec.name.split(' ')[0]
 if(rec.movements)return {...configs[k],roll:k==='Knee'?6:0}
 let base=rec.keys||[],c={base,mobile:[],ligs:[],extra:[],soft:[],yaw:12,pitch:4,roll:0,...bounds(base)}
 if(rec.isNerve){
  const bones=rec.region==='Upper limb'?['Scapula','Humerus','Clavicle','Radius','Ulna',...configs.Wrist.mobile]:rec.region==='Lower limb'?['Hip bone','Sacrum','Femur','Tibia','Fibula','Patella',...configs.Ankle.mobile]:['Hyoid bone','Mandible','Temporal bone','Atlas (C1)','Clavicle','First rib']
  c.base=bones.filter(n=>meta[n]&&meta[n][1].every((p,i)=>p<c.target[i]+c.size*.55&&meta[n][2][i]>c.target[i]-c.size*.55))
  c.soft=base;c.context=true;c.nerve=true
  c.yaw=/Radial|Ulnar|Axillary|Sciatic|Tibial|gluteal|Pudendal|Common fibular/.test(rec.name)?148:rec.region==='Head & neck'?71:18
  if(rec.name.includes('plantar'))c.pitch=-79
  return c
 }
 if(rec.landmarks){if(/Scapula|Hip bone/.test(rec.name))c.yaw=rec.name==='Scapula'?173:54;return c}
 if(!base.length){
 const fallback=rec.name.includes('Palmaris')?'Wrist':rec.name==='Articularis genus'?'Knee':rec.region==='Head & neck'?'Temporomandibular':'Hip'
 return {...configs[fallback],soft:[],extra:[],ref:true}
 }
 let context=[]
 if(rec.region==='Upper limb')context=rec.group.includes('Hand')?configs.Wrist.mobile.concat(Object.keys(meta).filter(x=>x.includes('finger of hand'))):['Scapula','Humerus','Clavicle','Radius','Ulna',...configs.Wrist.mobile]
 else if(rec.region==='Lower limb')context=rec.group.match(/Foot|Sole/)?[...configs.Ankle.mobile,...Object.keys(meta).filter(x=>x.includes('finger of foot'))]:['Hip bone','Femur','Tibia','Fibula','Patella','Talus','Calcaneus']
 else if(rec.region==='Head & neck')context=['Mandible','Maxilla','Temporal bone','Hyoid bone','Zygomatic bone','Occipital bone','Clavicle','Atlas (C1)','Axis (C2)']
 else context=['Hip bone','Sacrum','Body of sternum','Clavicle','Scapula','Vertebra L2','Vertebra L4','First rib','Fifth rib','Tenth rib']
 context=context.filter(x=>meta[x]&&meta[x][1].every((p,i)=>p<c.target[i]+c.size*.55&&meta[x][2][i]>c.target[i]-c.size*.55))
 c.soft=base;c.base=context;c.context=true;c.pins=pins[rec.name]
 if(rec.name==='Gastrocnemius'||rec.name==='Soleus')c.size*=1.05
 c.yaw=/Posterior|back|glute|rotator|Glute|hamstring|suboccipital|spinae/i.test(rec.group)&&rec.name!=='Subscapularis'?158:rec.region==='Head & neck'?65:18
 if(rec.group.includes('Sole'))c.pitch=-75
 return c
}
export function render(fast=false,inFrame=false){
 if(V.loading||!V.c)return
 moving=fast
 if(inFrame){
  cancelAnimationFrame(raf)
  raf=0
  paint(fast)
 }else if(!raf)raf=requestAnimationFrame(()=>{raf=0;paint(moving)})
 clearTimeout(timer);if(fast&&!V.playing)timer=setTimeout(()=>render(false),145)
}
function paint(fast){
 if(V.loading)return
 const cw=canvas.clientWidth,ch=canvas.clientHeight
 if(!cw||!ch)return
 const r=scaleFactor=gpu?Math.min(fast?1.25:1.75,(fast?930:1390)/Math.max(cw,ch)):fast?Math.min(1,500/Math.max(cw,ch)):Math.min(2,1536/Math.max(cw,ch)),W=Math.round(cw*r),H=Math.round(ch*r)
 if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
 let {c,record,mode,t,yaw,pitch,roll,zoom,x,y,layer}=V
 const act=mode<0?{name:'Clinical',max:100,caseName:record.cases[-mode-1].name}:record.movements?.[mode]
 const scale=zoom*Math.min((c.whole?(H-r*153)*1.21:c.context||record.landmarks?(H-r*122)*1.18:H)/c.size,W/(c.size*(c.span?Math.min(1,Math.max(.5,Math.max(c.span[0],c.span[2])/c.size*1.46)):.77)))
 canvas.classList.toggle('solid',!!(c.whole||c.context||record.landmarks))
 const selectedSystem=c.system
 const display=(ob,mat)=>{
  if(c.whole){
   if(mat===3||mat===4)return selectedSystem===1||selectedSystem===0&&ob.name[0]!=='!'
   if(selectedSystem===5)return mat===6
   if(mat===6)return selectedSystem===3; if(mat===10||mat===11)return selectedSystem===4
   if(ob.name.includes('Sclera')||ob.name.includes('Iris'))return selectedSystem===1||selectedSystem===0&&ob.name[0]!=='!'
   return true
  }
  if(c.region&&c.extra.includes(ob.name)&&!layer.Superficial)return false
  if(c.context&&V.solo&&c.base.includes(ob.name))return false
  if(c.context&&c.base.includes(ob.name))return layer['Context bones']
  if(c.context&&c.soft.includes(ob.name))return true
  return layer[['Bones','Cartilage','Ligaments','Muscles','Muscles',null,'Nerves',null,null,null,'Arteries','Veins'][mat]]!==false
 }
 useNames=[]
 let visible=items.filter(({name:n})=>!V.hidden.has(n)&&!(c.context&&c.base.includes(n)&&!layer['Context bones'])&&!(mode===-2&&c.id==='Knee'&&n==='Posterior cruciate ligament')&&!(mode===-1&&({Knee:/Anterior cruciate/,Hip:/femoral ligament/,Shoulder:/glenohumeral ligament/,Acromioclavicular:/clavicular ligament|Conoid|Trapezoid/,Ankle:/Anterior talofibular/}[c.id]?.test(n))))
 for(let ob of visible){
  let n=ob.name
  ob.active=n===V.focus||V.guide?.includes(n)||(c.highlight&&c.soft.includes(n))
  ob.move=act?motion(c,act,t,n):undefined
  ob.show=mat=>display(ob,mat)
  ob.paint=mat=>((c.whole&&c.system>=3||c.nerve)&&mat<=2)?12:(c.context&&c.base.includes(n)||(c.whole&&c.system>=3||c.drivers)&&mat===0)?9:mat
  useNames.push(n)
 }
 const view={target:c.target,yaw,pitch,roll,scale,ox:x*r,oy:y*r-(c.whole||c.context||record.landmarks?16*r:Math.min(30*r,H*.04))}
 if(gpu){
  frame=gpu(W,H,visible,view,fast)
  if(!fast&&V.labels&&(!c.context||c.nerve)&&!record.landmarks)frame.read()
 }else{
  frame=raster(W,H,visible,view,!fast,buffer)
  ctx.putImageData(new ImageData(frame.pixels,W,H),0,0)
 }
 let skip=fast&&(!c.context||c.nerve)&&!record.landmarks
 labels.hidden=skip;lines.style.visibility=skip?'hidden':''
 if(!skip)annotate(cw,ch,W,H,visible,fast)
}
export function regionView(zone){
 const c=V.c
 if(!c.whole||zone===c.zone)return
 const from={target:c.target,size:c.size,span:c.span}
 const to=full(c.system,zone)
 c.zone=zone
 c.yaw=to.yaw
 c.pitch=to.pitch
 const start=performance.now()
 cancelAnimationFrame(V.travel)
 // Move the framing through anatomical space without replacing the user’s
 // rotation, zoom, pan, visibility settings or renderer.
 function tick(now){
  if(V.c!==c)return
  const t=reducedMotion.matches?1:clamp((now-start)/290,0,1)
  const k=t*t*(3-2*t)
  c.target=to.target.map((x,i)=>from.target[i]+(x-from.target[i])*k)
  c.span=to.span.map((x,i)=>from.span[i]+(x-from.span[i])*k)
  c.size=from.size+(to.size-from.size)*k
  render(t<1)
  if(t<1)V.travel=requestAnimationFrame(tick)
 }
 tick(start)
}
export function revealPin(pt){
 if(!frame||V.loading)return
 const [x,y]=frame.project(pt).map(a=>a/scaleFactor)
 if(x<32||x>canvas.clientWidth-50||y<72||y>canvas.clientHeight-88){
  V.x+=canvas.clientWidth/2-x
  V.y+=canvas.clientHeight*.41-y
 }
}
export function focusPoint(pt){
 const [x,y,z]=pt.map((v,i)=>v-V.c.target[i])
 V.x=0;V.y=0
 updateView(Math.atan2(-x,z)/rad,clamp(Math.atan2(y,Math.hypot(x,z))/rad,-60,60),'Detail')
}
const simple=s=>s==='Hip bone'?s:s.replace(/ muscle(s)?$/,'').replace('Superficial part of tibial collateral ligament','MCL').replace('Fibular collateral ligament','LCL').replace('Anterior cruciate ligament','ACL').replace('Posterior cruciate ligament','PCL').replace(/ bone$/,'')
function annotate(w,h,W,H,visible,fast){
 let arr=[],{record,c}=V,compact=w<470
 if(c.context&&c.pins){
  let svg='',out=''
  if(V.labels&&c.soft.some(n=>!V.hidden.has(n)))c.pins.forEach(([pt,mapped],i)=>{
   let [x,y]=frame.project(pt).map(a=>a/scaleFactor),name=i?'Insertion':'Origin',col=i?'#ff8b71':'#45e3cb'
   if(x<0||x>w||y<0||y>h)return
   let active=V.pin===name
   if(active)$('#part').classList.toggle('pinAbove',y>h*.5)
   svg+='<circle cx="'+x+'" cy="'+y+'" r="'+(active?10:7)+'" fill="'+col+'" opacity=".26"/><circle cx="'+x+'" cy="'+y+'" r="4" stroke="#0c1020" stroke-width="1.4" fill="'+col+'"/>'
   out+='<button data-act="pin" data-val="'+i+'" class="pinHot" style="left:'+x+'px;top:'+y+'px" title="'+name+(mapped?'':' (approx.)')+'" aria-label="'+name+'"></button>'
   if(!fast&&(w>430||active)){
    let sy=y<h*.5?-1:1,l=x>w/2?-1:1
    let dx=clamp(x+l*Math.min(w*.16,104),49,w-55),dy=clamp(y+sy*24,74,h-103)
    if(Math.abs(dx-x)<48)dx=clamp(x-l*95,55,w-55)
    svg+='<path d="M'+x+' '+y+' L'+dx+' '+dy+'" stroke="'+col+'" opacity=".72"/>'
    out+='<button data-act="pin" data-val="'+i+'" class="pinText" style="color:'+col+';left:'+dx+'px;top:'+dy+'px">'+name+'</button>'
   }
  })
  prev=null;labels.innerHTML=out;lines.innerHTML=svg;labels.onclick=null;return
 }
 if(V.labels&&!V.guide){
 if(record.landmarks){
  let pts=Object.entries(record.points),step=Math.ceil(pts.length/(compact?4:7))
  pts.filter((x,i)=>x[0]===V.marker||i%step===0).forEach(([name,pt],i)=>{
   const [x,y,z]=frame.project(pt).map(a=>a/scaleFactor)
   if(x>=0&&x<w&&y>40&&y<h-72)arr.push({name,key:name,x,y,side:x<w*.42?-1:x>w*.58?1:i%2?1:-1,hot:name===V.marker})
  })
 }else{
 let r=scaleFactor, defs
 if(c.whole){
  let left=c.system>=2?['~Frontal bone','~Humerus','~Hip bone','~Tibia']:['~Clavicular head of pectoralis major muscle','~Long head of biceps brachii','~Rectus femoris muscle','~Tibialis anterior muscle']
  let right=c.system===1?['!Acromial part of deltoid muscle','!Rectus abdominis muscle','!Vastus lateralis muscle','!Tibialis anterior muscle']:['!Clavicle','!Radius','!Femur','!Fibula']
  const preferred=c.system===3||c.system===5?['~Median nerve','!Ulnar nerve','~Femoral nerve','!Sciatic nerve','~Tibial nerve','!Common fibular nerve']:c.system===4?['~Brachial artery','!Median nerve','~Femoral artery','!Femoral vein','~Tibial nerve','!Great saphenous vein']:left.flatMap((n,i)=>[n,right[i]])
  const sizes=new Map(useNames.map(n=>[n,bounds([lookup(n)]).size]))
  let candidates=useNames.filter(n=>!/(tooth|phalanx|disc|intercostal|costal cartilage|cuneiform)/i.test(n)).sort((a,b)=>sizes.get(b)-sizes.get(a))
  defs=[...new Set([...preferred,...candidates])].map((n,i)=>[n,n.startsWith('!')?1:-1,.22+.16*Math.floor(i%8/2),simple(nativeKey(n)).replace(/Clavicular head of pectoralis major/i,'Pectoralis major').replace(/Long head of biceps brachii/i,'Biceps brachii').replace(/Acromial part of deltoid/i,'Deltoid')])
 }else if(c.id==='Cubital fossa'){
  defs=[['Median cubital vein',1,.27],['Long head of biceps brachii',-1,.32,'Biceps tendon',3],['Brachial artery',1,.46],['Median nerve',1,.34],['Radial nerve',-1,.26],['Brachioradialis muscle',-1,.59],['Superficial head of pronator teres',1,.61,'Pronator teres'],['Ulnar artery',1,.64],['Radial artery',-1,.65]]
 }else if(c.region)defs=[...c.extra,...c.order].map((n,i)=>[n,0,.26+(i%5)*.092])
 else if(c.drivers?.length)defs=c.drivers.flatMap((d,i)=>d.keys.map(key=>[key,i%2?1:-1,.28+.09*(i%5),d.label,4]))
 else if(c.nerve)defs=c.soft.map(n=>[n,-1,.35,record.name])
 else if(c.id==='Knee')defs=[['Femur',-1,.265],['Rectus femoris muscle',1,.21,'Rectus femoris',4],['Patella',1,.408],['Lateral meniscus',-1,.49],['Fibula',-1,.676],['Tibia',1,.675],['Anterior cruciate ligament',1,.39,'ACL'],['Posterior cruciate ligament',-1,.38,'PCL'],['Superficial part of tibial collateral ligament',1,.54,'MCL'],['Vastus lateralis muscle',-1,.195],['Vastus medialis muscle',1,.22]]
 else if(c.context)defs=[...c.soft,...c.base].slice(0,9).map((n,i)=>[n,0,[.38,.61,.28,.63,.51][i%5],c.soft.includes(n)&&c.soft.length===1?record.name:simple(n)])
 else defs=[...c.base,...c.mobile,...c.soft,...c.ligs].slice(0,16).map((n,i)=>[n,0,[.26,.38,.64,.47,.58,.35,.54,.37][i%8]])
 if(V.focus){
  const current=defs.find(([key])=>key===V.focus)
  defs=[current||[V.focus,0,.5],...defs.filter(([key])=>key!==V.focus)]
 }
 const counts=new Uint32Array(useNames.length+1),xs=new Float64Array(counts.length),ys=new Float64Array(counts.length),d=Math.max(2,Math.floor(r*2.1)),pixels=frame.which
 for(let y=Math.floor(H*.115);y<H*.835;y+=d)for(let x=0,p=y*W;x<W;x+=d,p+=d){
  let id=pixels[p];if(!id)continue
  counts[id]++;xs[id]+=x;ys[id]+=y
 }
 for(let [key,side,ry,text,mat] of defs){
  let id=useNames.indexOf(key)+1
  if(!id||arr.some(a=>a.name===(text||simple(key))))continue
  let n=counts[id],sx=xs[id]/n,sy=ys[id]/n*.52+H*ry*.48,best=1e8,bx,by
  if(n<(c.region?2:Math.max(4,W*H*.00001)))continue
  for(let y=Math.floor(H*.13);y<H*.81;y+=d)for(let x=0,p=y*W;x<W;x+=d,p+=d)if(pixels[p]===id&&(!mat||frame.types[p]===mat||key===V.focus)){
   let score=(x-sx)**2+1.8*(y-sy)**2
   if(score<best){best=score;bx=x;by=y}
  }
  if(bx===undefined)continue
  if(compact&&!c.whole&&!c.nerve&&!c.drivers&&by/r>h*.5&&bx/r>w*.54){if(c.region)side=-1;else continue}
  let dir=side|| (bx<W*.5?-1:1)
  if(c.whole||c.drivers)dir=bx<W*.5?-1:1
  if(arr.filter(a=>a.side===dir).length>=(compact?2:3)){if(c.whole)continue;dir*=-1}
  arr.push({name:text||simple(key),key,x:bx/r,y:by/r,side:dir,hot:key===V.focus})
  if(arr.length>=(compact?4:6))break
 }
 }
 }
 const key=JSON.stringify(arr.map(a=>[a.name,a.hot]))
 if(key!==prev){labels.innerHTML=arr.map((a,i)=>'<button class="tag '+(a.hot?'hot':'')+'" data-i="'+i+'">'+a.name+'</button>').join('');prev=key}
 labels.onclick=e=>{if(e.target.dataset.i!=null)V.hit(arr[+e.target.dataset.i].key)}
 let svg=''
 const rail=$('#rail')
 for(let side of [-1,1]){
  let last=56,rows=arr.map((a,i)=>({...a,i})).filter(a=>a.side===side).sort((a,b)=>a.y-b.y)
  rows.forEach(({x,y,i,hot},j)=>{
   let el=labels.children[i],ew=el.offsetWidth,eh=el.offsetHeight,margin=w*(compact?.035:.055)

   let ty=Math.max(last+eh/2+9,Math.min(h-(compact?82:102)-(rows.length-j-1)*46,y+(j===0?-1:j===1?-.35:1)*Math.min(42,h*.051)))
   last=ty+eh/2
   const nearTools=ty+eh/2>rail.offsetTop&&ty-eh/2<rail.offsetTop+rail.offsetHeight
   const right=nearTools?Math.min(w-margin,rail.offsetLeft-8):w-margin
   const tx=side<0?margin:right-ew,ex=side<0?tx+ew:tx
   el.style.left=tx+'px';el.style.top=ty+'px'
   let elbow=ex+(x-ex)*.55
   svg+='<path d="M'+ex+' '+ty+' H'+elbow+' L'+x+' '+y+'" fill="none" stroke="'+(hot?'#f5544b':'#768393')+'" stroke-width="1.15"/><circle cx="'+x+'" cy="'+y+'" r="4.5" fill="#f5544b" stroke="white" stroke-width="1.7"/>'
  })
 }
 lines.innerHTML=svg
}
let activeCanvas
const shortcuts=new WeakMap()
attachCamera(canvas,V,render,()=>{
 if(V.view!=='Free view'){V.view='Free view';V.update()}
},e=>{
 if(!frame||V.loading)return
 const b=canvas.getBoundingClientRect(),index=(frame.read?.()??frame.which)[Math.floor((e.clientY-b.y)*scaleFactor)*canvas.width+Math.floor((e.clientX-b.x)*scaleFactor)]
 V.hit(useNames[index-1]||'')
})

export function panView(canvas,camera,direction,redraw,axis){
 const pending=camera.ease&&camera.panFrame===camera.ease
 const {x,y}=pending?camera.panEnd:camera
 const end={x,y}
 end[axis]+=direction*Math.max(18,Math.min(canvas.clientWidth,canvas.clientHeight)*.12)
 camera.panEnd=end
 glide(camera,end,redraw,115)
}

// Keep shortcuts available after pressing a chip or toolbar button. Route
// them to one visible pane and leave text editing and native controls alone.
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||!e.key.startsWith('Arrow'))return
 if(e.target.closest('input,select,textarea,summary,[contenteditable],dl,[role=slider]'))return
 const modal=document.querySelector('dialog[open]:not(#compare)')
 if(modal)return
 const host=document.querySelector('#compare[open]')||document.querySelector('#stage')
 const canvases=[...host.querySelectorAll('canvas')].filter(c=>c.clientWidth&&shortcuts.has(c))
 const nearest=e.target.closest('.comparePane')?.querySelector('canvas')
 const canvas=[nearest,activeCanvas,...canvases].find(c=>canvases.includes(c))
 if(!canvas)return
 e.preventDefault()
 shortcuts.get(canvas)(e)
})

export function attachCamera(canvas,camera,render,rotate,pick){
 const pointers=new Map()
 let dragging=false,pan=false,gap=0
 // Accumulate input between frames. Smooth the remaining deltas, not the
 // camera itself, so a playing model can keep rotating during a pan.
 let dx=0,dy=0,yaw=0,pitch=0,zoom=0,animation=0,last=0,settling=null
 const snapshot=()=>[camera.x,camera.y,camera.yaw,camera.pitch,camera.zoom]
 function interrupt(){
  cancelAnimationFrame(animation)
  dx=dy=yaw=pitch=zoom=animation=0
  settling=null
 }
 function advance(now){
  animation=0
  // Let a flick settle without snapping on release. A reset, another gesture
  // or linked camera changing position takes precedence over any remainder.
  if(settling&&snapshot().some((v,i)=>v!==settling[i]))return interrupt()
  const remaining=Math.max(Math.abs(dx),Math.abs(dy),Math.abs(yaw)*3,Math.abs(pitch)*3,Math.abs(zoom)*500)
  if(!remaining)return
  const k=reducedMotion.matches||remaining<.25?1:1-Math.exp(-clamp(now-last,4,25)/18)
  last=now
  camera.x+=dx*k;camera.y+=dy*k;camera.zoom+=zoom*k
  if(yaw||pitch){
   camera.yaw+=yaw*k;camera.pitch+=pitch*k
   rotate()
  }
  dx*=1-k;dy*=1-k;zoom*=1-k;yaw*=1-k;pitch*=1-k
  settling=k<1&&!pointers.size?snapshot():null
  // The gesture is already frame-aligned. Paint now to avoid an extra
  // frame of latency between pointer movement and the visible response.
  render(k<1||pointers.size>0,true)
  if(k<1)animation=requestAnimationFrame(advance)
 }
 function distance(){
  const [a,b]=pointers.values()
  return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)
 }
 canvas.onpointerdown=e=>{
  if(pointers.size===2)return
  if(!pointers.size)interrupt()
  canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e);cancelAnimationFrame(camera.ease)
  dragging=pointers.size===2
  if(dragging)gap=distance()
  pan=e.shiftKey||e.button===2
 }
 canvas.onpointermove=e=>{
  const prev=pointers.get(e.pointerId)
  if(!prev)return
  // Measure each finger against its own position, never the other finger.
  const x=e.clientX-prev.clientX,y=e.clientY-prev.clientY
  if(!x&&!y)return
  if(!dragging&&Math.hypot(x,y)<(e.pointerType==='touch'?10:2))return
  dragging=true
  pointers.set(e.pointerId,e)
  if(pointers.size===2){
   const d=distance()
   if(gap>1)zoom=clamp((camera.zoom+zoom)*d/gap,.28,camera.maxZoom||8)-camera.zoom
   gap=d;dx+=x*.5;dy+=y*.5
  }else if(pan){dx+=x;dy+=y}
  else {
   yaw+=x*.33
   pitch=clamp(camera.pitch+pitch+y*.29,-89,89)-camera.pitch
  }
  if(!animation){
   last=performance.now()-8
   animation=requestAnimationFrame(advance)
  }
 }
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
  if(!pointers.delete(e.pointerId))return
  if(!dragging&&!pan&&e.type==='pointerup')pick(e)
  if(!pointers.size&&animation)settling=snapshot()
 }
 canvas.onwheel=e=>{cancelAnimationFrame(camera.ease);e.preventDefault();let z=camera.zoom;camera.zoom=clamp(z*Math.exp(-e.deltaY*.0012),.28,camera.maxZoom||8);camera.x+=(e.offsetX-canvas.clientWidth*.5-camera.x)*(1-camera.zoom/z);camera.y+=(e.offsetY-canvas.clientHeight*.5-camera.y)*(1-camera.zoom/z);render(true)}
 canvas.oncontextmenu=e=>e.preventDefault()
 const owner=canvas.closest('.comparePane')||canvas
 const activate=()=>{activeCanvas=canvas}
 owner.addEventListener('focusin',activate)
 owner.addEventListener('pointerdown',activate)
 shortcuts.set(canvas,e=>{
  const horizontal=e.key==='ArrowLeft'||e.key==='ArrowRight'
  const direction=e.key==='ArrowLeft'||e.key==='ArrowUp'?1:-1
  if(!e.shiftKey)return panView(canvas,camera,direction,render,horizontal?'x':'y')
  cancelAnimationFrame(camera.ease)
  if(horizontal)camera.yaw-=direction*12
  else camera.pitch=clamp(camera.pitch-direction*12,-89,89)
  rotate();render()
 })
 new ResizeObserver(()=>render()).observe(canvas)
}
