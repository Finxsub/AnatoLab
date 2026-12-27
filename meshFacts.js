import {bounds} from './viewer.js?v=9'

// These meshes can be selected independently of a Library topic. Material
// numbers describe rendering (e.g. the thyroid gland shares bone shading).
// Use the anatomical names, never the material, to identify each structure.
const notes=new Map()
function entries(data){
 for(const row of data.trim().split('\n')){
  const [names,location,point]=row.split('|')
  for(const name of names.split('/'))notes.set(name,[location,point])
 }
}

entries(`
Aortic arch|Between ascending and descending aorta.|The left recurrent laryngeal nerve loops under the arch near the ligamentum arteriosum.
Right common carotid artery|Arises from the brachiocephalic trunk.|Usually divides near the upper border of the thyroid cartilage.
Internal carotid artery|Ascends in the carotid sheath and enters the carotid canal.|Usually gives no branches in the neck.
External carotid artery|Ascends into the parotid gland.|Ends as the maxillary and superficial temporal arteries.
Right subclavian artery|From the brachiocephalic trunk to the lateral border of rib one.|Passes behind anterior scalene. The vein passes in front.
Axillary artery|From the lateral edge of rib one to the inferior border of teres major.|Pectoralis minor divides its course into three parts.
Posterior circumflex humeral artery|Axillary branch through the quadrangular space.|Accompanies the axillary nerve around the surgical neck of the humerus.
Circumflex scapular artery|Subscapular branch through the triangular space.|Participates in the scapular anastomosis.
Brachial artery|Continuation of the axillary artery below teres major.|In the cubital fossa it lies between the biceps tendon and the median nerve.
Deep brachial artery|Branch of the brachial artery entering the triangular interval.|Travels with the radial nerve in the radial groove.
Radial artery|Lateral forearm to the anatomical snuffbox.|Main contributor to the deep palmar arch.
Ulnar artery|Medial forearm to the hand superficial to the flexor retinaculum.|Main contributor to the superficial palmar arch.
Abdominal aorta|From the aortic hiatus at T12 to the usual bifurcation at L4.|Divides into right and left common iliac arteries.
Common iliac artery|From the aortic bifurcation toward the sacroiliac joint.|Divides into internal and external iliac arteries.
Internal iliac artery|Descends into the lesser pelvis.|Branches supply pelvic viscera, gluteal region and perineum.
External iliac artery|Along the medial border of psoas major.|Continues as the femoral artery deep to the inguinal ligament.
Inferior epigastric artery|From the external iliac artery into the rectus sheath.|Indirect inguinal hernias are lateral to these vessels. Direct hernias are medial.
Superior gluteal artery|Leaves the greater sciatic foramen above piriformis.|Deep branches run between gluteus medius and minimus.
Inferior gluteal artery|Leaves the greater sciatic foramen below piriformis.|Supplies gluteus maximus.
Internal pudendal artery|Passes around the ischial spine to the lesser sciatic foramen.|Runs with the pudendal nerve in the pudendal canal.
Femoral artery|From the midinguinal point to the adductor hiatus.|In the femoral triangle the nerve is lateral and the vein initially medial.
Deep femoral artery|Deep branch of the femoral artery in the thigh.|Perforating branches pass through adductor magnus to the posterior thigh.
Popliteal artery|From the adductor hiatus to the lower border of popliteus.|Deepest of the main neurovascular structures in the popliteal fossa.
Anterior tibial artery|Crosses the proximal interosseous membrane to the anterior leg.|Accompanies the deep fibular nerve and continues as dorsalis pedis.
Posterior tibial artery|Deep posterior leg to the tunnel behind the medial malleolus.|Divides into the medial and lateral plantar arteries.
Dorsalis pedis artery|Continuation of anterior tibial artery on the dorsum of the foot.|Usually palpable just lateral to the extensor hallucis longus tendon.
Internal jugular vein|From the jugular foramen down the carotid sheath.|Joins the subclavian vein to form the brachiocephalic vein.
Right subclavian vein|From the lateral border of the first rib to the right venous angle.|Passes anterior to anterior scalene.
Axillary vein|From the lower border of teres major to the lateral edge of rib one.|Receives the cephalic vein and becomes the subclavian vein.
Posterior circumflex humeral vein|Accompanies the corresponding artery around the surgical neck.|Passes through the quadrangular space.
Circumflex scapular vein|Accompanies the circumflex scapular artery through the triangular space.|Drains into the subscapular venous system.
Cephalic vein|Lateral superficial vein of forearm and arm.|Passes through the deltopectoral groove and pierces the clavipectoral fascia.
Basilic vein|Medial superficial vein of forearm and arm.|Pierces deep fascia in the arm and joins the brachial veins.
Median cubital vein|Variable superficial connection between cephalic and basilic veins.|The bicipital aponeurosis usually separates it from the brachial artery.
Radial veins/Ulnar veins|Paired deep veins accompanying the artery of the same name.|The radial and ulnar veins unite to form the brachial veins.
Brachial veins|Deep veins accompanying the brachial artery.|Join the basilic vein to form the axillary vein.
Inferior vena cava (abdominal part)|Right of the aorta from about L5 to the caval opening at T8.|Formed by the union of the common iliac veins.
Common iliac vein|Formed by internal and external iliac veins.|The left common iliac vein passes behind the right common iliac artery.
Internal iliac vein|Drains pelvic tributaries toward the common iliac vein.|Receives blood from pelvic venous plexuses.
External iliac vein|Continuation of the femoral vein above the inguinal ligament.|Joins the internal iliac vein to form the common iliac vein.
Femoral vein|Continuation of the popliteal vein through the adductor hiatus.|Receives the great saphenous vein near the groin.
Great saphenous vein|Passes anterior to the medial malleolus and ascends the medial leg.|Enters the femoral vein through the saphenous opening.
Small saphenous vein|Behind the lateral malleolus to the back of the calf.|Usually enters the popliteal vein.
Popliteal vein|In the popliteal fossa superficial to the artery.|Becomes the femoral vein at the adductor hiatus.
Posterior tibial veins|Deep veins accompanying the posterior tibial artery.|Return blood from the plantar foot through the deep posterior leg.
`)

entries(`
Sesamoid bones of foot|Usually two beneath the first metatarsal head.|Embedded in the tendons of flexor hallucis brevis.
Sinus of frontal bone|Air space above the orbit in the frontal bone.|Drains into the middle nasal meatus.
Sinus of sphenoid bone|Air space within the body of the sphenoid.|Opens into the sphenoethmoidal recess below the pituitary region.
Sclera|Opaque outer coat of the eye continuous with the cornea.|Provides attachment for extraocular muscles.
Thyroid gland|Anterior neck with lobes beside the larynx and upper trachea.|Follicular cells produce thyroid hormones. Parafollicular cells secrete calcitonin.
Thyroid cartilage|Shield-shaped laryngeal cartilage above the cricoid.|The two laminae meet anteriorly at the laryngeal prominence.
Cricoid cartilage|Between thyroid cartilage and the first tracheal ring.|The only complete cartilaginous ring of the airway. Its broad lamina faces posteriorly.
Superior tarsus/Inferior tarsus|Dense connective tissue plate of the eyelid.|Supports the lid and contains the tarsal glands.
Common tendinous ring|At the orbital apex around the optic canal and part of the superior orbital fissure.|Gives origin to the four rectus muscles of the eye.
Trochlea of superior oblique muscle|Pulley at the superomedial orbit.|Redirects the superior oblique tendon backward and laterally.
Epicranial aponeurosis|Tendinous sheet in the scalp linking the frontal and occipital bellies.|Loose areolar tissue permits movement over the pericranium.
Tendinous arch of levator ani|Thickening of obturator fascia from pubis toward ischial spine.|Provides lateral origin for part of the pelvic diaphragm.
Iliotibial tract|Lateral thickening of fascia lata to the anterolateral tibia.|Receives tensor fasciae latae and gluteus maximus fibers.
Calcaneal tendon|From the posterior calf to the calcaneal tuberosity.|Transmits force for plantarflexion and push-off.
Acetabular labrum|Fibrocartilaginous rim of the hip socket.|Deepens the socket and helps maintain a fluid seal.
Glenoid labrum|Fibrocartilaginous rim of the glenoid cavity.|Deepens the socket. The superior part relates to the long head of biceps.
Articular disc of acromioclavicular joint|Between the acromion and lateral clavicle.|Variable fibrocartilaginous disc, often incomplete.
Articular disc of sternoclavicular joint|Between the medial clavicle and the sternum.|Divides the joint into two synovial compartments.
Articular disc of temporomandibular joint|Between the mandibular condyle and temporal bone.|Rotation occurs mainly below it. Translation occurs mainly above it.
Articular disc of distal radio-ulnar joint|Between the ulnar head and proximal carpal row.|Part of the triangular fibrocartilage complex. Separates the distal radioulnar and wrist joints.
Interpubic disc/Pubic symphysis|Midline fibrocartilaginous union of the pubic bodies.|Transfers load across the anterior pelvic ring.
Sacrococcygeal symphysis|Between the apex of the sacrum and the base of the coccyx.|Allows limited flexion and extension.
Triradiate cartilage|Growth cartilage at the meeting of ilium, ischium and pubis.|Contributes to acetabular growth before fusion.
Lateral meniscus|Nearly circular fibrocartilage on the lateral tibial plateau.|More mobile than the medial meniscus. The popliteus tendon separates it from the fibular collateral ligament.
Medial meniscus|C-shaped fibrocartilage on the medial tibial plateau.|Attached to the deep medial collateral ligament, limiting mobility.
`)

entries(`
Acromioclavicular ligament/Articular capsule of acromioclavicular joint|Between the acromion and lateral clavicle.|Resists horizontal displacement at the joint.
Conoid ligament/Trapezoid ligament|From coracoid to clavicle. Conoid is medial and trapezoid lateral.|Together they form the coracoclavicular ligament and resist vertical separation.
Anterior sternoclavicular ligament/Posterior sternoclavicular ligament|Medial clavicle to manubrium.|Reinforces the sternoclavicular capsule.
Interclavicular ligament|Between medial clavicles across the jugular notch.|Checks depression of the clavicle.
Costoclavicular ligament|First rib and costal cartilage to the inferior medial clavicle.|Limits clavicular elevation.
Coraco-acromial ligament|Coracoid to acromion over the humeral head.|Forms a protective arch limiting superior displacement.
Superior transverse scapular ligament|Bridges the suprascapular notch.|The suprascapular nerve passes underneath. The artery usually passes above.
Inferior transverse scapular ligament|Bridges the spinoglenoid notch.|The suprascapular nerve passes here toward infraspinatus.
Superior glenohumeral ligament|Superior shoulder capsule near the rotator interval.|Helps resist inferior translation with the arm adducted.
Middle glenohumeral ligament|Anterior shoulder capsule spanning the glenoid and humerus.|Limits anterior translation in mid-abduction.
Inferior glenohumeral ligament|Lower shoulder capsule with anterior and posterior bands.|The anterior band resists anterior translation in abduction and external rotation.
Coracohumeral ligament|Coracoid to proximal humerus.|Helps suspend the dependent arm.
Transverse humeral ligament|Across the intertubercular groove.|Related to the tendon of the long head of biceps.
Annular ligament of radius|From one margin of the radial notch of the ulna to the other.|Holds the radial head while permitting rotation.
Radial collateral ligament|Lateral epicondyle to annular ligament.|Resists varus stress at the elbow.
Ulnar collateral ligament|Medial epicondyle to coronoid and olecranon.|Anterior band resists valgus stress at the elbow.
Quadrate ligament|Lower edge of the radial notch of ulna to neck of radius.|Helps stabilize the proximal radioulnar joint during rotation.
Oblique cord|From proximal ulna to radius below the radial tuberosity.|Runs obliquely opposite to the main fibers of the interosseous membrane.
Interosseous membrane of forearm|Between radial and ulnar shafts.|Transfers load from radius to ulna and provides muscle attachment.
Flexor retinaculum of wrist|Scaphoid and trapezium to pisiform and hook of hamate.|Forms the roof of the carpal tunnel over the median nerve and nine flexor tendons.
Extensor retinaculum of wrist|Across the back of the wrist.|Holds the extensor tendons in six compartments.
Radial collateral ligament of wrist joint|Radial styloid toward the scaphoid.|Checks excessive ulnar deviation.
Ulnar collateral ligament of wrist joint|Ulnar styloid toward triquetrum and pisiform.|Checks excessive radial deviation.
Dorsal radio-ulnar ligament/Palmar radio-ulnar ligament|Distal radius to ulna within the triangular fibrocartilage complex.|Stabilizes the distal radioulnar joint during forearm rotation.
Scapholunate interosseous ligament|Between the scaphoid and lunate.|Disruption may widen the scapholunate interval.
Superior pubic ligament/Inferior pubic ligament|Bridges the pubic bodies.|Reinforces the pubic symphysis.
Inguinal ligament|Anterior superior iliac spine to pubic tubercle.|Forms the floor of the inguinal canal and the superior boundary of the femoral triangle.
Linea alba|Midline fibrous seam from xiphoid to pubis.|Formed by interlacing aponeuroses of the flat abdominal muscles.
Iliolumbar ligament|Lower lumbar transverse processes to ilium.|Stabilizes the lumbosacral junction.
Obturator membrane|Spans most of the obturator foramen.|Leaves the obturator canal superiorly for the nerve and vessels.
Sacrospinous ligament|Sacrum and coccyx to ischial spine.|Separates greater and lesser sciatic foramina. The pudendal nerve curves around the spine.
Sacrotuberous ligament|Posterior pelvis to ischial tuberosity.|Helps convert the sciatic notches into foramina and limit sacral nutation.
Anterior sacro-iliac ligament/Posterior sacro-iliac ligament/Interosseous sacro-iliac ligament|Between ilium and sacrum.|Supports the pelvic ring during load transfer to the lower limbs.
Intercornual ligament|Between sacral and coccygeal cornua.|Reinforces the sacrococcygeal junction.
Frenula capsulae|Retinacular folds along the femoral neck.|Carry vessels supplying the femoral head.
Zona orbicularis|Circular capsular fibers around the femoral neck.|Resists distraction of the hip.
Transverse acetabular ligament|Bridges the acetabular notch.|Continues the free rim of the labrum across the notch.
Descending part of iliofemoral ligament/Transverse part of iliofemoral ligament|From the anterior inferior iliac spine region to the intertrochanteric line.|Forms part of the Y-shaped restraint to hip hyperextension.
Pubofemoral ligament|Pubic rim of acetabulum to inferior hip capsule.|Limits excessive abduction and extension.
Ischiofemoral ligament|Posterior acetabular rim toward the femoral neck.|Checks medial rotation and extension.
Ligament of head of femur|Acetabular notch and transverse ligament to fovea capitis.|May carry an artery from the obturator system.
Anterior cruciate ligament|Anterior intercondylar tibia to medial aspect of lateral femoral condyle.|Restrains anterior tibial translation and hyperextension. Assessed by the Lachman test.
Posterior cruciate ligament|Posterior intercondylar tibia to lateral aspect of medial femoral condyle.|Restrains posterior tibial translation. Injury may produce posterior sag.
Deep part of tibial collateral ligament/Superficial part of tibial collateral ligament|Medial femoral epicondyle region to medial tibia.|Resists valgus stress. The deep part attaches to the medial meniscus.
Fibular collateral ligament|Lateral femoral epicondyle to fibular head.|Resists varus stress. Popliteus separates it from the lateral meniscus.
Arcuate popliteal ligament|Arches from fibular head over popliteus.|Reinforces the posterolateral knee capsule.
Oblique popliteal ligament|Expansion of the semimembranosus tendon across the posterior knee.|Reinforces the posterior capsule.
Popliteofibular ligament|Popliteus to fibular head.|Helps resist excessive external tibial rotation.
Medial patellar retinaculum/Lateral patellar retinaculum|Fibrous expansions beside the patella.|Help guide patellar tracking in the femoral trochlea.
Meniscopatellar ligament|Between the patellar region and the meniscus.|Links the extensor apparatus with the meniscus.
Transverse ligament of knee|Between the anterior horns of the menisci.|Links the two menisci anteriorly.
Anterior ligament of fibular head/Posterior ligament of fibular head|Fibular head to lateral tibial condyle.|Supports the proximal tibiofibular joint.
Interosseous membrane of leg|Between tibial and fibular shafts.|The anterior tibial artery crosses through a proximal opening.
Anterior talofibular ligament|Anterior lateral malleolus to talus.|Often injured in inversion with plantarflexion.
Posterior talofibular ligament|Lateral malleolar fossa to posterior talus.|Restrains posterior displacement of the talus.
Calcaneofibular ligament|Lateral malleolus to calcaneus.|Resists inversion and spans both ankle and subtalar joints.
Anterior tibiofibular ligament/Posterior tibiofibular ligament/Transverse tibiofibular ligament|Between distal tibia and fibula.|Supports the ankle mortise. Syndesmotic injury causes a high ankle sprain.
Posterior tibiotalar ligament/Tibiocalcaneal ligament/Tibionavicular ligament|Part of the deltoid complex from the medial malleolus.|Resists excessive eversion.
Flexor retinaculum of ankle|Medial malleolus to calcaneus.|Forms the roof of the tarsal tunnel over the tibial nerve and posterior tibial vessels.
Superior fibular retinaculum/Inferior fibular retinaculum|Lateral ankle over the fibular tendons.|Holds fibularis longus and brevis tendons against the skeleton.
Superior extensor retinaculum of ankle/Inferior extensor retinaculum of ankle|Across the anterior ankle.|Restrains extensor tendons during dorsiflexion.
Plantar calcaneonavicular ligament|Sustentaculum tali to navicular.|The spring ligament supports the talar head and medial longitudinal arch.
Plantar aponeurosis|From calcaneal tuberosity toward the toes.|Toe extension tightens the fascia and raises the longitudinal arch.
Long plantar ligament|Calcaneus to cuboid and metatarsal bases.|Supports the lateral longitudinal arch and forms a tunnel for fibularis longus.
Intersesamoid ligament|Between sesamoids under the first metatarsal head.|Helps form the groove for flexor hallucis longus.
`)

entries(`
Anterior longitudinal ligament|Anterior surfaces of vertebral bodies and discs.|Limits excessive spinal extension.
Posterior longitudinal ligament|Posterior vertebral bodies within the vertebral canal.|Checks flexion. Its narrower lateral coverage leaves the posterolateral disc less protected.
Ligamenta flava|Between adjacent vertebral laminae.|Elastic fibers help restore posture after flexion.
Interspinous ligaments/Supraspinous ligament|Between spinous processes or along their tips.|Resist excessive vertebral flexion.
Intertransverse ligaments|Between adjacent transverse processes.|Resist lateral bending to the opposite side.
Nuchal ligament|Midline septum from occiput to cervical spinous processes.|Supports the head and provides muscle attachment.
External intercostal membrane|Anterior continuation of external intercostal muscle.|Bridges the interval between adjacent costal cartilages.
Internal intercostal membrane|Posterior continuation of internal intercostal muscle.|Extends from the region of the rib angles toward the vertebral column.
Costotransverse ligament|Neck of rib to transverse process of the corresponding vertebra.|Reinforces the costotransverse articulation.
Intra-articular ligament of head of rib|Crest of a typical rib head to the intervertebral disc.|Divides the joint cavity into two compartments.
Radiate ligament of head of rib|Fans from the rib head to the vertebral column.|Reinforces the front of the costovertebral capsule.
Lateral temporomandibular ligament|Articular tubercle region to mandibular neck.|Limits posterior displacement of the mandibular condyle.
Stylomandibular ligament|Styloid process to angle of mandible.|Accessory restraint to excessive protrusion.
Sphenomandibular ligament|Spine of sphenoid to lingula of mandible.|Related to the inferior alveolar nerve near the mandibular foramen.
Stylohyoid ligament|Styloid process to lesser horn of hyoid.|Part of the suspended support of the hyoid bone.
Pterygospinous ligament|Lateral pterygoid plate to sphenoid spine.|Ossification may form a bony foramen near branches of the mandibular nerve.
Quadrangular membrane|Epiglottis to arytenoid cartilage.|Its lower free edge forms the vestibular ligament.
Median cricothyroid ligament|Anterior midline between thyroid and cricoid cartilages.|Palpable landmark for emergency access to the airway.
Median thyrohyoid ligament/Lateral thyrohyoid ligament|Between thyroid cartilage and hyoid bone.|Thickened part of the thyrohyoid membrane.
Cricopharyngeal ligament|At the pharyngoesophageal junction near the cricoid.|The nearby cricopharyngeus contributes to the upper esophageal sphincter.
Dorsal radiocarpal ligament|Posterior distal radius to carpus.|Checks excessive wrist flexion.
Radioscaphocapitate ligament/Radiocapitate ligament|From the distal radius toward the capitate.|Helps stabilize the carpus relative to the radius.
Dorsal ulnocarpal ligament/Ulnocapitate ligament/Ulnolunate ligament/Ulnopisiform ligament/Ulnotriquetral ligament|Ulnar side of the wrist toward the carpus.|Contributes to ulnar-sided carpal stability.
Pisohamate ligament/Pisometacarpal ligament|From pisiform to hook of hamate or fifth metacarpal base.|Continues the pull of flexor carpi ulnaris.
Radiate carpal ligament|Fans from the capitate toward neighboring carpal bones.|Supports the palmar carpus.
Scaphotrapeziotrapezoidal ligament|Scaphoid to trapezium and trapezoid.|Stabilizes the radial side of the midcarpal region.
Calcaneocuboid ligament/Calcaneonavicular ligament|From the anterior calcaneus toward cuboid or navicular.|The two bands of the bifurcate ligament support the transverse tarsal region.
Talonavicular ligament|Between talus and navicular.|Reinforces the medial part of the transverse tarsal joint.
`)

// Repeated vertebral levels and small paired ligaments share the same anatomy.
const families=[
 [/^Intervertebral disc /,'Between adjacent vertebral bodies.','An outer annulus fibrosus surrounds a hydrated nucleus pulposus. Together they distribute compression.'],
 [/^Nucleus pulposus /,'Hydrated central region of the intervertebral disc.','Distributes compressive load to the annulus fibrosus. Disc material can herniate through a weakened annulus.'],
 [/^Costal cartilage /,'Hyaline cartilage at the anterior end of the rib.','Ribs one to seven reach the sternum directly. Ribs eight to ten usually join the costal margin indirectly.'],
 [/^(Upper|Lower) .*(incisor|canine|molar)/,'Tooth anchored in an alveolar socket by the periodontal ligament.','Incisors cut, canines tear and premolars and molars crush food.'],
 [/meniscotibial/,'Meniscal margin to tibial plateau.','Anchors the peripheral meniscus while allowing limited motion.'],
 [/talocalcaneal/i,'Between talus and calcaneus.','Helps stabilize the subtalar joint during inversion and eversion.'],
 [/^Collateral /,'Side of a digit joint.','Restrains excessive side-to-side displacement.'],
 [/interphalangeal|metatarsophalangeal/,'Thickening of the joint capsule on the flexor side.','The plate limits hyperextension of the digit.'],
 [/^Deep transverse /,'Links adjacent plantar or palmar plates at the bases of the digits.','Limits excessive spreading of the metacarpal or metatarsal heads.'],
 [/^Superficial transverse /,'Superficial fibrous band across the bases of the digits.','Helps support the interdigital web spaces.'],
 [/carpometacarpal/,'Between the distal carpal row and metacarpal bases.','Stabilizes the transition from wrist to palm.'],
 [/tarsometatarsal|cuneometatarsal/i,'Between distal tarsal bones and metatarsal bases.','Supports the Lisfranc joint complex.'],
 [/metacarpal/i,'Between adjacent metacarpal bases.','Supports the transverse curvature of the palm.'],
 [/metatarsal/i,'Between adjacent metatarsal bases.','Helps stabilize the transverse arch of the foot.'],
 [/cuneo|cuboid|intercuneiform/i,'Between adjacent tarsal bones of the midfoot.','Reinforces the midfoot during weight transfer to the forefoot.'],
 [/carpal|capitate|hamate|trapezoidal|triquetral|capitohamate/i,'Between carpal bones of the wrist.','Guides coordinated carpal motion and limits separation of adjacent bones.']
]

export function meshRows(topic,quick){
 const {name,keys,shared,groups=[]}=topic
 const [location,point]=notes.get(name)||families.find(([pattern])=>pattern.test(name))?.slice(1)||[topic.type]
 if(quick)return [['Key point',point||location]]
 const rows=[['Location',location],['Key point',point]]
 if(shared)rows.push(['Shared by',shared.join(' and ')])
 if(groups.length)rows.push(['Atlas models',groups.map(t=>t.name).join(' · ')])
 const extent=bounds(keys).span.map(n=>Math.round(n)).join(' × ')
 rows.push(['Model dimensions',extent+' mm (width × height × depth)'])
 return rows
}
