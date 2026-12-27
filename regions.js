import {configs} from './models.js'
const sides=await fetch('sides.json').then(r=>r.json())
export const whole={name:'Whole body',whole:true,type:'Joints',id:-1}
export const templates={}
const bones=s=>s.split('|')
const shoulder='Scapula|Clavicle|Humerus',wrist=['Radius','Ulna',...configs.Wrist.mobile].join('|'),pelvis='Hip bone|Femur|Sacrum',neck='Mandible|Hyoid bone|Clavicle|Thyroid cartilage|Cricoid cartilage'
function space(name,target,size,yaw,pitch,base,soft,deep,roof='',notes=''){
 let a=bones(base),b=bones(soft),v=bones(deep).filter(Boolean),sup=bones(roof).filter(Boolean)
 templates[name]={region:true,id:name,target,size,yaw,pitch,base:a,mobile:v,soft:b,ligs:[],extra:sup,order:[...v,...b,...a],notes}
}
space('Cubital fossa',[-219,1081,-20],176,-6,0,'Humerus|Radius|Ulna','Brachioradialis muscle|Superficial head of pronator teres|Long head of biceps brachii|Short head of biceps brachii|Brachialis muscle|Supinator','Radial nerve|Brachial artery|Median nerve|Radial artery|Ulnar artery','Median cubital vein|Cephalic vein|Basilic vein','Find the biceps tendon. Move medially to the brachial artery and median nerve. Add the superficial veins to see the venipuncture site.')
space('Axilla',[-128,1358,-11],220,19,-30,shoulder+'|First rib|Second rib|Third rib','Subscapularis muscle|Teres major muscle|Serratus anterior muscle|Latissimus dorsi muscle','Axillary artery|Axillary vein|Axillary nerve|Median nerve|Ulnar nerve|Musculocutaneous nerve','Pectoralis minor muscle|Clavicular head of pectoralis major muscle|Sternocostal head of pectoralis major muscle')
const windowMuscles='Teres minor muscle|Teres major muscle|Long head of triceps brachii'
space('Quadrangular space',[-162,1352,-39],155,171,7,shoulder,windowMuscles,'Axillary nerve|Posterior circumflex humeral artery|Posterior circumflex humeral vein','Scapular spinal part of deltoid muscle')
space('Triangular space',[-131,1333,-55],138,170,8,shoulder,windowMuscles,'Circumflex scapular artery|Circumflex scapular vein','Scapular spinal part of deltoid muscle')
space('Triangular interval',[-173,1292,-44],149,175,0,shoulder,'Teres major muscle|Long head of triceps brachii|Lateral head of triceps brachii','Radial nerve|Deep brachial artery','Latissimus dorsi muscle')
let fds='Humero-ulnar head of flexor digitorum superficialis|Radial head of flexor digitorum superficialis|Flexor digitorum profundus'
space('Carpal tunnel',[-264,846,21],126,-9,-15,wrist,fds+'|Flexor pollicis longus','Median nerve','Flexor retinaculum of wrist')
space('Anatomical snuffbox',[-283,852,26],106,110,-8,wrist,'Abductor pollicis longus|Extensor pollicis brevis|Extensor pollicis longus','Radial artery','Cephalic vein')
space('Guyon canal',[-245,846,31],87,-19,9,wrist,'Flexor carpi ulnaris'.replace('Flexor carpi ulnaris','Ulnar head of flexor carpi ulnaris')+'|Flexor retinaculum of wrist','Ulnar nerve|Ulnar artery','Abductor digiti minimi of hand')
const fem='Femoral nerve|Femoral artery|Femoral vein|Inguinal ligament'
space('Femoral triangle',[-64,839,37],240,5,0,pelvis,'Sartorius muscle|Adductor longus|Iliacus muscle|Psoas major|Pectineus muscle',fem+'|Deep femoral artery','Great saphenous vein')
space('Femoral sheath',[-59,867,44],135,2,12,'Hip bone|Femur','Pectineus muscle|Iliacus muscle|Psoas major',fem+'|External iliac vein|External iliac artery','Great saphenous vein','Trace the artery and vein under the inguinal ligament. The femoral nerve lies lateral to the sheath. The fascial sleeve itself is omitted.')
space('Femoral ring',[-49,877,41],115,-12,26,'Hip bone|Femur','Pectineus muscle|Iliacus muscle',fem+'|External iliac vein|External iliac artery','Great saphenous vein','Locate the space medial to the femoral vein. The model shows adjacent structures and omits the canal walls.')
space('Adductor canal',[-65,669,6],284,-48,12,'Femur','Vastus medialis muscle|Adductor longus|Adductor magnus','Femoral artery|Femoral vein|Saphenous nerve','Sartorius muscle')
space('Popliteal fossa',[-78,454,-49],242,184,0,'Femur|Tibia|Fibula','Long head of biceps femoris|Short head of biceps femoris|Semimembranosus muscle|Semitendinosus muscle|Medial head of gastrocnemius|Lateral head of gastrocnemius|Popliteus muscle','Tibial nerve|Common fibular nerve|Popliteal artery|Popliteal vein','Small saphenous vein','Start posteriorly. Peel away the tibial nerve and popliteal vein to find the deepest structure, the artery.')
space('Tarsal tunnel',[-58,58,-44],132,-109,3,'Tibia|Fibula|Talus|Calcaneus|Navicular bone','Tibialis posterior muscle|Flexor digitorum longus|Flexor hallucis longus','Posterior tibial artery|Posterior tibial veins|Tibial nerve','Flexor retinaculum of ankle')
space('Greater sciatic foramen',[-55,864,-49],194,148,0,pelvis,'Piriformis muscle|Obturator internus','Sciatic nerve|Pudendal nerve|Superior gluteal artery|Inferior gluteal artery|Superior gluteal nerve|Internal pudendal artery|Sacrospinous ligament|Sacrotuberous ligament','Gluteus maximus muscle')
space('Inguinal canal',[-51,922,60],212,7,2,'Hip bone','Internal abdominal oblique muscle|Transversus abdominis muscle','Inguinal ligament|Inferior epigastric artery','External abdominal oblique muscle','Identify the inguinal ligament and inferior epigastric artery. The rings and cord are described in the notes.')
space('Rectus sheath',[-50,1059,85],463,22,3,'Hip bone|Body of sternum|Xiphoid process|Seventh rib|Eighth rib','Rectus abdominis muscle|Transversus abdominis muscle|Internal abdominal oblique muscle','Inferior epigastric artery','External abdominal oblique muscle','Explore the muscle layers contributing to the sheath. The separate aponeurotic laminae are omitted.')
space('Midpalmar space',[-259,799,36],116,-14,-8,wrist,'Palmar interossei muscles|Dorsal interossei muscles of hand|Lumbrical muscles of hand','Ulnar nerve|Median nerve',fds)
space('Thenar space',[-285,802,41],113,4,-6,wrist,'Oblique head of adductor pollicis|Transverse head of adductor pollicis|Dorsal interossei muscles of hand|Lumbrical muscles of hand','Median nerve',fds)
space('Anterior triangle of neck',[-27,1480,20],224,35,0,neck,'Sternocleidomastoid muscle|Anterior belly of digastric muscle|Posterior belly of digastric muscle|Omohyoid muscle|Sternohyoid muscle','Right common carotid artery|Internal jugular vein|Thyroid gland','Platysma')
space('Carotid triangle',[-31,1495,5],140,50,0,neck,'Sternocleidomastoid muscle|Posterior belly of digastric muscle|Omohyoid muscle','Right common carotid artery|Internal carotid artery|External carotid artery|Internal jugular vein|Hypoglossal nerve (XII)|Vagus nerve (X)','Platysma')
export const systemNames=['Split view','Muscular','Skeletal','Nerves','Vessels','Nerves only']
export const regions={
 'Whole body':[[0,850,0],2180,0,0],
 'Head & neck':[[0,1555,10],398,18,2],
 'Upper limb':[[-222,1052,-5],975,4,2],
 'Thorax':[[0,1264,0],587,2,4],
 'Abdomen & pelvis':[[0,974,0],571,12,6],
 'Lower limb':[[-82,470,0],1170,6,3]
}
export function full(system=0,region='Whole body'){
 let [target,size,yaw,pitch]=regions[region],base=['Vagus nerve (X)','Hypoglossal nerve (XII)']
 for(let [n,pair] of Object.entries(sides)){
  base.push('~'+n)
  if(pair)base.push('!'+n)
 }
 return {whole:true,system,zone:region,base,soft:[],ligs:[],mobile:[],extra:[],target,size,yaw,pitch,span:[size*.43,size*.78,size*.23]}
}
