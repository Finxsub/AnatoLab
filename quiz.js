export const bank=`Knee joint|A planted foot twists and the knee swells rapidly. Which structure normally limits anterior tibial translation?|Anterior cruciate ligament|Posterior cruciate ligament|Lateral collateral ligament|Patellar ligament|The ACL runs from the anterior intercondylar tibia to the lateral femoral condyle. Think A for anterior glide.
Knee joint|A dashboard strikes the upper tibia while the knee is flexed. Which restraint is most at risk?|Posterior cruciate ligament|Anterior cruciate ligament|Medial collateral ligament|Quadriceps tendon|The impact drives the tibia posteriorly. The PCL normally checks that shift.
Knee joint|Which structure has a firm attachment to the deep medial collateral ligament?|Medial meniscus|Lateral meniscus|Fibular head|Patellar base|The medial meniscus is less mobile. The popliteus tendon separates the lateral meniscus from the LCL.
Knee joint|Which muscle unlocks the extended weight-bearing knee by laterally rotating the femur on the fixed tibia?|Popliteus|Vastus medialis|Biceps femoris|Plantaris|Popliteus also medially rotates the tibia on the femur when the foot is free.
Shoulder joint|After anterior shoulder dislocation, sensation over the lateral deltoid is reduced. Which nerve is most likely injured?|Axillary|Radial|Suprascapular|Musculocutaneous|The axillary nerve passes through the quadrangular space and around the surgical neck.
Shoulder joint|Which muscle initiates arm abduction and inserts on the superior facet of the greater tubercle?|Supraspinatus|Deltoid|Teres minor|Subscapularis|Supraspinatus starts the first 15 degrees. Deltoid becomes dominant beyond this.
Shoulder joint|Which rotator cuff muscle inserts onto the lesser tubercle?|Subscapularis|Infraspinatus|Teres minor|Supraspinatus|The three posterior or superior cuff tendons attach to the greater tubercle. Subscapularis rotates medially.
Hip joint|A patient stands on the right leg. The left side of the pelvis drops. Which nerve is most likely weak or injured?|Right superior gluteal|Left superior gluteal|Right inferior gluteal|Left femoral|The abductors on the stance side stabilize the opposite side of the pelvis.
Hip joint|Which artery chiefly supplies the adult femoral head through retinacular branches?|Medial circumflex femoral|Obturator|Inferior epigastric|Superior gluteal|An intracapsular neck fracture can interrupt the retinacular supply.
Hip joint|Which ligament is Y-shaped and strongly resists hip hyperextension?|Iliofemoral|Pubofemoral|Ischiofemoral|Transverse acetabular|It passes from the AIIS and adjacent rim to the intertrochanteric line.
Cubital fossa|Immediately medial to the biceps tendon in the cubital fossa lies which structure?|Brachial artery|Radial nerve|Median nerve|Ulnar nerve|From lateral to medial the central contents are tendon, artery and median nerve.
Femoral sheath|Which structure is outside the femoral sheath?|Femoral nerve|Femoral artery|Femoral vein|Femoral canal|The nerve lies lateral to the three compartments of the sheath.
Popliteal fossa|Which structure lies deepest in the center of the popliteal fossa?|Popliteal artery|Popliteal vein|Tibial nerve|Small saphenous vein|Recall NVA from superficial to deep.
Biceps femoris|Which posterior thigh muscle head is supplied by the common fibular division of the sciatic nerve?|Short head of biceps femoris|Long head of biceps femoris|Semimembranosus|Semitendinosus|The short head takes origin from the femur and crosses only the knee.
Carpal tunnel|Which tendon occupies its own compartment rather than the carpal tunnel proper?|Flexor carpi radialis|Flexor pollicis longus|Flexor digitorum superficialis|Flexor digitorum profundus|The tunnel carries four FDS, four FDP and one FPL tendon plus the median nerve.
Ankle joint|Which ligament is usually injured first when the plantarflexed foot inverts?|Anterior talofibular|Posterior talofibular|Deltoid|Posterior tibiofibular|The lateral ligament complex is vulnerable during inversion, especially the ATFL.
Humerus|A midshaft humeral fracture produces wrist drop. Which nerve is most likely injured?|Radial|Median|Ulnar|Axillary|The radial nerve travels in the radial groove along with the profunda brachii artery.
Scaphoid|A fracture through the waist of the scaphoid most threatens blood flow to which region?|Proximal pole|Distal tubercle|Hook of hamate|Trapezium|Much of the blood enters distally and travels back toward the proximal pole.
Inguinal canal|Where is the neck of a direct inguinal hernia relative to the inferior epigastric vessels?|Medial|Lateral|Inside the deep ring|Below the inguinal ligament|Medial direct, lateral indirect. Direct hernias traverse the posterior wall.
Anterior triangle of neck|Which muscle forms the lateral border of the anterior triangle?|Sternocleidomastoid|Trapezius|Sternohyoid|Anterior scalene|The anterior edge of sternocleidomastoid bounds the triangle laterally.
Flexor carpi ulnaris|Which superficial forearm flexor receives ulnar innervation?|Flexor carpi ulnaris|Pronator teres|Palmaris longus|Flexor carpi radialis|The other major exception to median supply in the flexor forearm is the medial half of FDP.
Femur|Where does primary ossification usually start in a developing long bone?|Diaphysis|Articular surface|Epiphysis|Growth plate reserve zone|The primary center forms in the shaft. Secondary centers generally appear later in the epiphyses.`.split('\n').map((row,i)=>{
 let [topic,prompt,answer,...extra]=row.split('|'),cue=extra.pop()
 return {topic,prompt,answer,cue,choices:[answer,...extra],type:'MCQ',id:'mc'+i}
})
export function questions(a){
 let common={topic:a.name,cue:a.tip,type:'Recall'}
 let q=[]
 const add=(prompt,answer)=>q.push({...common,prompt,answer,id:'q'+a.id+'-'+q.length})
 if(a.isNerve){
  for(let [prompt,ans] of [['Give the roots or cranial nerve number.',a.roots],['Trace the course.',a.route],['Describe the motor supply.',a.motor],['Give the sensory territory.',a.area],['Give a clinical test or lesion.',a.clinical]])add(a.name+' · '+prompt,ans)
 }else if(a.origin){
  for(let [s,t] of [['Where does it originate?',a.origin],['Where does it insert?',a.insertion],['Which nerve supplies it?',a.nerve],['What action does it produce?',a.action],['Which muscle group does it belong to?',a.group]])add(a.name+' · '+s,t)
 }else if(a.landmarks){
  add('Which bones articulate with the '+a.name.toLowerCase()+'?',a.articulations)
  for(let l of a.landmarks)add(a.name+' · Locate the '+l.name.toLowerCase()+' and give its significance.',l.description)
  add('Give one clinical correlation for the '+a.name.toLowerCase()+'.',a.clinical)
 }else if(a.movements){
  add('Classify the '+a.name.toLowerCase()+' and name its articular surfaces.',a.group+'. '+a.surfaces)
  for(let m of a.movements)add(a.name+' · Which muscles produce '+m.name.toLowerCase()+'?',m.muscles)
  for(let [n,d] of a.ligaments)add(a.name+' · Describe the '+n.toLowerCase()+'.',d)
  add(a.name+' · Describe the nerve and blood supply.',a.supply)
  add(a.name+' · What keeps this joint stable?',a.support)
 }else{
  add('Enumerate the contents of the '+a.name.toLowerCase()+'.',a.contents)
  add('Sketch and label the boundaries of the '+a.name.toLowerCase()+'.',a.boundaries.map(([s,t])=>s+' — '+t).join(' '))
  for(let [n,d] of a.boundaries)add(a.name+' · Recall the '+n.toLowerCase()+' boundary or relation.',d)
  add(a.name+' · Give an applied anatomy example.',a.clinical)
 }
 return q
}
