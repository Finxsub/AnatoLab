// Angles select a view of the active compartment. A suffix selects one head in muscle-mesh.json.
const chart={
 Shoulder:[
 [131,'Supraspinatus|Deltoid:0'],
 [17,'Pectoralis major|Latissimus dorsi|Teres major'],
 [38,'Deltoid:1|Pectoralis major:1|Coracobrachialis|Biceps brachii'],
 [141,'Deltoid:2|Latissimus dorsi|Teres major|Triceps brachii:1'],
 [147,'Infraspinatus|Teres minor|Deltoid:2'],
 [-22,'Subscapularis|Pectoralis major|Latissimus dorsi|Teres major|Deltoid:1']],
 Elbow:[[57,'Brachialis|Biceps brachii|Brachioradialis'],[126,'Triceps brachii|Anconeus']],
 Wrist:[[34,'Flexor carpi radialis|Flexor carpi ulnaris|Palmaris longus|Flexor digitorum superficialis'],[139,'Extensor carpi radialis longus|Extensor carpi radialis brevis|Extensor carpi ulnaris'],[36,'Flexor carpi radialis|Extensor carpi radialis longus|Extensor carpi radialis brevis|Abductor pollicis longus'],[-39,'Flexor carpi ulnaris|Extensor carpi ulnaris']],
 Hip:[[48,'Psoas major|Iliacus|Rectus femoris|Sartorius|Pectineus|Tensor fasciae latae'],[125,'Gluteus maximus|Semitendinosus|Semimembranosus|Biceps femoris:0|Adductor magnus'],[152,'Gluteus medius|Gluteus minimus|Tensor fasciae latae'],[-38,'Adductor longus|Adductor brevis|Adductor magnus|Gracilis|Pectineus'],[52,'Gluteus medius|Gluteus minimus|Tensor fasciae latae'],[159,'Piriformis|Obturator internus|Obturator externus|Superior gemellus|Inferior gemellus|Quadratus femoris|Gluteus maximus']],
 Knee:[[118,'Biceps femoris|Semitendinosus|Semimembranosus|Gastrocnemius|Sartorius|Gracilis|Popliteus'],[54,'Rectus femoris|Vastus medialis|Vastus lateralis|Vastus intermedius'],[-140,'Semitendinosus|Semimembranosus|Popliteus|Sartorius|Gracilis'],[126,'Biceps femoris']],
 Ankle:[[51,'Tibialis anterior|Extensor hallucis longus|Extensor digitorum longus|Fibularis tertius'],[121,'Gastrocnemius|Soleus|Tibialis posterior|Flexor hallucis longus|Flexor digitorum longus|Fibularis longus|Fibularis brevis']],
 Sternoclavicular:[[152,'Trapezius:1|Levator scapulae'],[16,'Subclavius|Pectoralis minor|Trapezius:0'],[48,'Serratus anterior|Pectoralis minor'],[154,'Trapezius:2|Rhomboid major|Rhomboid minor']],
 Acromioclavicular:[[144,'Trapezius:1|Trapezius:0|Serratus anterior'],[167,'Rhomboid major|Rhomboid minor|Levator scapulae|Pectoralis minor']],
 Temporomandibular:[[60,'Digastric|Mylohyoid|Geniohyoid|Lateral pterygoid:0'],[84,'Masseter|Temporalis|Medial pterygoid']],
 Sacroiliac:[[128,''],[128,'']]
}
const heads={Deltoid:['Middle deltoid','Anterior deltoid','Posterior deltoid'],Trapezius:['Lower trapezius','Upper trapezius','Middle trapezius'],'Biceps femoris':['Biceps femoris · long head'],'Triceps brachii':['','Triceps · long head'],'Pectoralis major':['','Pectoralis · clavicular head'],'Lateral pterygoid':['Inferior lateral pterygoid']}
export function install(joints,mm){
 for(let j of joints)j.movements.forEach((m,i)=>{
  const [angle,names]=chart[j.name.split(' ')[0]][i]
  m.angle=angle
  m.drivers=names?names.split('|').map(spec=>{
   const [name,h]=spec.split(':')
   return {name,label:h?heads[name][h]:name,keys:h?[mm[name][h]]:mm[name]}
  }):[]
  if(j.name==='Wrist joint'&&i===0)m.muscles+=' Flexor digitorum superficialis assists.'
  if(j.name==='Wrist joint'&&i===2)m.muscles+=' Abductor pollicis longus assists.'
  if(j.name==='Temporomandibular joint'&&!i)m.muscles='Gravity aids opening. '+m.muscles
 })
}
const frames={
 Shoulder:[[-152,1335,-16],424],Elbow:[[-206,1173,-11],490],Wrist:[[-245,927,2],397],
 Hip:[[-67,824,-9],607],Knee:[[-83,554,-54],792],Ankle:[[-77,189,-10],542],
 Sternoclavicular:[[-80,1365,-7],420],Acromioclavicular:[[-90,1359,-18],420],Temporomandibular:[[-41,1562,35],211]
}
export function motionScene(c,m,only){
 const [target,size]=frames[c.id]??[c.target,c.size]
 const drivers=only==null?m.drivers:[m.drivers[only]]
 const anchors={Knee:['Hip bone'],Elbow:['Scapula'],Wrist:['Humerus'],Hip:['Vertebra L1','Vertebra L2','Vertebra L3','Vertebra L4','Vertebra L5'],Ankle:['Femur'],Temporomandibular:['Hyoid bone'],Acromioclavicular:['First rib','Second rib','Third rib','Fourth rib','Fifth rib'],Sternoclavicular:['Third rib','Fourth rib','Fifth rib']}
 const base=[...c.base,...(anchors[c.id]||[])]
 const soft=[...new Set(drivers.flatMap(d=>d.keys))]
 const distal={Knee:['Talus','Calcaneus'],Hip:['Tibia','Fibula','Patella'],Shoulder:['Radius','Ulna']}
 const mobile=c.mobile.concat(distal[c.id]||[])
 return {...c,base,mobile,target,size,soft,drivers,extra:[],yaw:m.angle,pitch:m.name.includes('rotation')?20:4,roll:0}
}
export const viva={
 Shoulder:['Humeral head and shallow glenoid cavity. The labrum deepens the socket.','Rotator cuff tendons reinforce the capsule except inferiorly.','Abduction starts with supraspinatus, then middle deltoid predominates. Upward scapular rotation enables overhead reach.','Anterior dislocation can injure the axillary nerve. Test the lateral shoulder patch and deltoid.'],
 Elbow:['Trochlea with trochlear notch of ulna. Capitulum with radial head.','Ulnar and radial collateral complexes resist valgus and varus stress respectively.','Brachialis flexes in any forearm position. Triceps extends.','After a supracondylar fracture, check brachial artery perfusion and median nerve function.'],
 Wrist:['Distal radius and articular disc face scaphoid, lunate and triquetrum. The ulna has no direct carpal contact.','Palmar and dorsal radiocarpal ligaments plus collateral ligaments.','Radial deviation pairs FCR with radial wrist extensors. Ulnar deviation pairs FCU with ECU.','Snuffbox tenderness after a fall suggests scaphoid fracture. The proximal fragment risks avascular necrosis.'],
 Hip:['Femoral head except the fovea meets the lunate surface of the acetabulum.','Deep socket, labrum and spiralling capsule. Iliofemoral ligament resists hyperextension.','Iliopsoas flexes. Gluteus maximus and hamstrings extend. Gluteus medius and minimus steady the pelvis.','Posterior dislocation can injure the sciatic nerve. The limb typically lies flexed, adducted and internally rotated.'],
 Knee:['Femoral condyles meet tibial plateaus. Patella glides on the femoral trochlea.','ACL checks anterior tibial translation, PCL checks posterior translation. MCL resists valgus and LCL resists varus.','Quadriceps extend. Hamstrings flex. Popliteus unlocks the extended knee.','The medial meniscus is less mobile because it adheres to the capsule and deep MCL.'],
 Ankle:['Tibial plafond and both malleoli form a mortise around the talar trochlea.','Wider anterior trochlea wedges into the mortise in dorsiflexion.','Tibialis anterior leads dorsiflexion. Gastrocnemius and soleus plantarflex through the Achilles tendon.','Inversion in plantarflexion commonly injures the anterior talofibular ligament.'],
 Sternoclavicular:['Medial clavicle with manubrium and first costal cartilage. A disc divides the joint.','Costoclavicular ligament limits elevation.','Shrugging raises the clavicle. Serratus anterior draws the girdle forward.','Posterior displacement can compress the great vessels and trachea.'],
 Acromioclavicular:['Lateral clavicle and medial facet of the acromion.','Conoid and trapezoid parts of the coracoclavicular ligament support the scapula.','Trapezius and serratus anterior rotate the scapula upward.','A fall onto the shoulder may separate the joint. The arm and scapula sag relative to the clavicle.'],
 Temporomandibular:['Mandibular condyle faces the mandibular fossa and articular tubercle across a fibrous disc.','Lateral ligament reinforces the capsule.','Rotation occurs below the disc and translation above it. Masseter, temporalis and medial pterygoid close the jaw.','A wide yawn can displace the condyle anterior to the articular tubercle.'],
 Sacroiliac:['Auricular surfaces of sacrum and ilium.','Interosseous and posterior sacroiliac ligaments transmit load to the pelvis.','Nutation tips the sacral base forward and down. No dedicated prime mover.','Pain near the posterior superior iliac spine can refer to the buttock.']
}
