import {center,clamp,rad,rotation,rotate} from './render.js'
export const configs={}
const wrist='Scaphoid bone|Lunate bone|Triquetrum bone|Pisiform bone|Hamate bone|Trapezium bone|Trapezoid bone|Capitate bone|First metacarpal bone|Second metacarpal bone|Third metacarpal bone|Fourth metacarpal bone|Fifth metacarpal bone'
const foot='Talus|Calcaneus|Navicular bone|Cuboid bone|Medial cuneiform bone|Intermediate cuneiform bone|Lateral cuneiform bone|First metatarsal bone|Second metatarsal bone|Third metatarsal bone|Fourth metatarsal bone|Fifth metatarsal bone'
function conf(id,pivot,target,size,yaw,pitch,base,mobile,ligs,soft='',extra=''){
 configs[id]={id,pivot,target,size,yaw,pitch,base:base.split('|'),mobile:mobile.split('|'),ligs:ligs.split('|'),soft:soft?soft.split('|'):[],extra:extra?extra.split('|'):[]}
}
conf('Knee',[-77,446,-26],[-80,446,-21],236,39,7,'Femur','Tibia|Fibula|Patella|Lateral meniscus|Medial meniscus','Fibular collateral ligament|Superficial part of tibial collateral ligament|Anterior cruciate ligament|Posterior cruciate ligament|Transverse ligament of knee|Oblique popliteal ligament','Rectus femoris muscle','Vastus lateralis muscle|Vastus medialis muscle|Vastus intermedius muscle|Popliteus muscle')
conf('Shoulder',[-167,1382,-22],[-145,1357,-26],243,28,9,'Scapula|Clavicle|Glenoid labrum','Humerus','Coraco-acromial ligament|Coracohumeral ligament|Superior glenohumeral ligament|Middle glenohumeral ligament|Inferior glenohumeral ligament|Transverse humeral ligament|Acromioclavicular ligament','Supraspinatus muscle|Infraspinatus muscle|Teres minor muscle','Subscapularis muscle|Acromial part of deltoid muscle|Clavicular part of deltoid muscle|Scapular spinal part of deltoid muscle')
conf('Hip',[-57,862,-6],[-79,864,-14],321,21,8,'Hip bone|Acetabular labrum|Sacrum','Femur','Descending part of iliofemoral ligament|Transverse part of iliofemoral ligament|Ischiofemoral ligament|Pubofemoral ligament|Ligament of head of femur|Transverse acetabular ligament','Piriformis muscle|Obturator externus','Gluteus medius muscle|Gluteus minimus muscle|Gluteus maximus muscle')
conf('Elbow',[-224,1099,-34],[-224,1099,-34],183,36,4,'Humerus','Ulna|Radius','Annular ligament of radius|Ulnar collateral ligament|Radial collateral ligament','Long head of biceps brachii|Short head of biceps brachii','Brachialis muscle|Brachioradialis muscle')
conf('Wrist',[-263,854,12],[-266,846,20],171,7,4,'Radius|Ulna|Articular disc of distal radio-ulnar joint',wrist,'Radial collateral ligament of wrist joint|Ulnar collateral ligament of wrist joint|Dorsal radiocarpal ligament|Dorsal intercarpal ligaments','','Flexor carpi radialis|Palmaris longus muscle')
conf('Ankle',[-75,72,-42],[-77,73,-14],228,51,13,'Tibia|Fibula',foot,'Anterior talofibular ligament|Posterior talofibular ligament|Calcaneofibular ligament|Anterior tibiofibular ligament|Posterior tibiofibular ligament|Plantar calcaneonavicular ligament','Calcaneal tendon','Tibialis anterior muscle|Fibularis longus muscle')
conf('Sternoclavicular',[-17,1398,46],[-56,1385,34],235,12,16,'Manubrium of sternum|Body of sternum|First rib|Second rib|Articular disc of sternoclavicular joint','Clavicle|Scapula','Anterior sternoclavicular ligament|Posterior sternoclavicular ligament|Interclavicular ligament|Costoclavicular ligament','','Subclavius muscle')
conf('Acromioclavicular',[-149,1405,-43],[-133,1381,-45],198,40,32,'Clavicle','Scapula|Humerus','Acromioclavicular ligament|Coraco-acromial ligament|Coracohumeral ligament|Conoid ligament|Trapezoid ligament','Supraspinatus muscle','Infraspinatus muscle')
conf('Temporomandibular',[-50,1573,10],[-38,1568,31],171,73,0,'Temporal bone|Zygomatic bone|Maxilla|Articular disc of temporomandibular joint','Mandible','Lateral temporomandibular ligament|Sphenomandibular ligament|Stylomandibular ligament','','Deep part of masseter|Superficial part of masseter')
conf('Sacroiliac',[-42,931,-63],[-40,923,-39],312,148,5,'Hip bone','Sacrum|Coccyx|Vertebra L5','Interosseous sacro-iliac ligament|Sacrotuberous ligament|Sacrospinous ligament','','Piriformis muscle')
// Distal bone centres in the atlas, used for axial rotation through the joint.
const distal={Hip:[-77,446,-26],Shoulder:[-216,1108,-37]}
function longAxis(c,degrees){
 const v=c.pivot.map((p,i)=>p-distal[c.id][i]),length=Math.hypot(...v)
 const [x,y,z]=v.map(n=>n/length),a=degrees*rad,k=Math.cos(a),s=Math.sin(a),q=1-k
 return [k+x*x*q,x*y*q-z*s,x*z*q+y*s,y*x*q+z*s,k+y*y*q,y*z*q-x*s,z*x*q-y*s,z*y*q+x*s,k+z*z*q]
}
export function motion(c,act,t,part){
 let {id,pivot:[px,py,pz],mobile,base,ligs}=c, kind=act.name,deg=t*act.max
 if(act.caseName==='Trendelenburg sign'&&mobile.includes(part))return
 if(base.includes(part)&&act.caseName!=='Trendelenburg sign')return
 let a=0,b=0,g=0,dx=0,dy=0,dz=0
 if(kind==='Clinical'){
  switch(id){
   case 'Knee':if(act.caseName==='Valgus stress')g=-11*t;else if(act.caseName==='PCL tear'){a=55;dz=-15*t}else{a=23;dz=14*t}break
   case 'Shoulder':if(act.caseName==='Frozen shoulder'){b=-13*t;break}a=12;dy=-36*t;dz=40*t;break
   case 'Hip':if(act.caseName==='Trendelenburg sign'){g=-14*t;break}dy=22*t;dz=-49*t;dx=-23*t;break
   case 'Elbow':if(part!=='Radius')return;dy=-11*t;break
   case 'Wrist':a=-54*t;break
   case 'Ankle':a=18*t;g=27*t;break
   case 'Sternoclavicular':if(!mobile.includes(part))return;dz=-25*t;break
   case 'Acromioclavicular':dy=-34*t;break
   case 'Temporomandibular':a=20*t;dz=22*t;dy=-8*t;break
   case 'Sacroiliac':a=4*t;break
  }
 }else if(id==='Knee'){
  a=kind==='Extension'?act.max-deg:kind.includes('rotation')?40:deg
  if(kind.includes('rotation'))b=kind.startsWith('Medial')?deg:-deg
 }else if(id==='Wrist'){
  if(kind.includes('deviation'))g=kind.startsWith('Radial')?-deg:deg
  else a=kind==='Flexion'?-deg:deg
 }else if(id==='Ankle')a=kind==='Dorsiflexion'?-deg:deg
 else if(id==='Elbow')a=kind==='Extension'?deg-act.max:-deg
 else if(id==='Sternoclavicular'){
  if(kind==='Elevation'||kind==='Depression')g=kind==='Elevation'?-deg:deg
  else b=kind==='Protraction'?deg:-deg
 }else if(id==='Acromioclavicular')g=kind==='Upward rotation'?-deg:deg
 else if(id==='Temporomandibular'){a=kind==='Depression'?deg:act.max-deg;dz=a*.45;dy=-a*.18}
 else if(id==='Sacroiliac')a=kind==='Nutation'?deg:-deg
 else if(kind.includes('rotation'))b=kind.startsWith('Medial')?deg:-deg
 else if(kind==='Flexion'||kind==='Extension')a=kind==='Flexion'?-deg:deg
 else g=kind==='Abduction'?-deg:id==='Hip'?deg:deg-act.max
 if(!a&&!b&&!g&&!dx&&!dy&&!dz)return
 const driven=c.drivers&&c.soft.includes(part),quad=/vastus|rectus femoris/i.test(part)
 const m=b&&distal[id]?longAxis(c,b):rotation(b,a,g), isKnee=id==='Knee',isPat=isKnee&&part==='Patella',rigid=mobile.includes(part),lig=ligs.includes(part), pat=rotation(b*.2,a*.58,0)
 return (x,y,z,nx,ny,nz,mat)=>{
  let u=x-px,v=y-py,w=z-pz,weight=1
  if(!rigid&&act.caseName!=='Trendelenburg sign'){
   if(isKnee)weight=clamp((460-y)/42,0,1)
   else if(id==='Hip'||id==='Shoulder')weight=clamp((px-x+(id==='Hip'?-10:1))/35,0,1)
   else if(id==='Ankle')weight=clamp((88-y)/44,0,1)
   else weight=clamp((py+18-y)/38,0,1)
  }
  if(driven)weight=driverWeight(id,part,x,y,z)
  if(isKnee&&part.includes('meniscus'))weight=.94
  const A=isPat?pat:m
  let X=A[0]*u+A[1]*v+A[2]*w,Y=A[3]*u+A[4]*v+A[5]*w,Z=A[6]*u+A[7]*v+A[8]*w
  if(isKnee&&isPat){Y+=9*a/110;Z-=5*a/110+dz}
  if(isKnee&&quad&&y>409){
   const f=clamp((y-409)/21,0,1),gain=clamp((532-y)/77,0,1)
   X=u+(X-u)*(1-f);Y=v+(Y-v)*(1-f)+(pat[4]*v+pat[5]*w-v+9*a/110)*f*gain;Z=w+(Z-w)*(1-f)+(pat[7]*v+pat[8]*w-w-5*a/110)*f*gain-dz*f
   weight=1
  }
  return [x+(X-u+dx)*weight,y+(Y-v+dy)*weight,z+(Z-w+dz)*weight,nx+weight*(A[0]*nx+A[1]*ny+A[2]*nz-nx),ny+weight*(A[3]*nx+A[4]*ny+A[5]*nz-ny),nz+weight*(A[6]*nx+A[7]*ny+A[8]*nz-nz)]
 }
}

// Blend fixed and moving attachment regions in anatomical space.
// This illustrates tendon travel rather than solving muscle force or wrapping.
function driverWeight(id,n,x,y,z){
 let w
 switch(id){
 case 'Knee':
  if(/gastrocnemius/i.test(n))w=(478-y)/84
  else if(/popliteus/i.test(n))w=(x+112)/48
  else w=(559-y)/142
  break
 case 'Hip':
  if(/piriformis|gemellus|obturator|quadratus femoris/i.test(n))w=(-x-57)/53
  else if(/gluteus (minimus|medius)/i.test(n))w=(961-y)/110
  else if(/psoas|iliacus/i.test(n))w=(928-y)/129
  else if(/gluteus maximus/i.test(n))w=((918-y)+(-x-60)*.65)/156
  else w=(866-y)/171
  break
 case 'Shoulder':
  if(/deltoid|biceps|triceps|coracobrachialis/i.test(n))w=(1398-y)/115
  else if(/subscapularis|teres major|latissimus/i.test(n))w=(z+79)/59
  else w=(-x-111)/65
  break
 case 'Elbow':
  w=/triceps/i.test(n)?(1202-y)/96:/brachioradialis/i.test(n)?(1170-y)/130:(1184-y)/118
  break
 case 'Wrist':w=(939-y)/121;break
 case 'Ankle':w=(180-y)/125;break
 case 'Sternoclavicular':case 'Acromioclavicular':
  if(/serratus/i.test(n))w=(-z+22)/101
  else if(/pectoralis|subclavius/i.test(n))w=(y-1300)/86
  else if(/levator/i.test(n))w=(1489-y)/92
  else w=(-x-13)/98
  break
 case 'Temporomandibular':
  if(/posterior belly|intermediate tendon/i.test(n))return 0
  if(/hyoid|digastric/i.test(n))w=(z-36)/30
  else if(/lateral pterygoid/i.test(n))w=(-x-23)/26
  else w=(1596-y)/65
  break
 default:return 0
 }
 w=clamp(w,0,1)
 return w*w*(3-2*w)
}
