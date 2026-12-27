// A part may have a useful description even when the atlas has one mesh
// for the entire muscle. Only separately modeled parts can be isolated.
const parts={
 'Pectoralis major':[
  ['Clavicular head','The fibers from the medial clavicle help flex the arm.'],
  ['Sternocostal head','The fibers from the sternum and costal cartilages help extend a flexed arm.'],
  ['Abdominal part','The lowest fibers arise from the external oblique aponeurosis.']],
 Trapezius:[
  ['Descending part','Upper fibers elevate the scapula and assist upward rotation.'],
  ['Transverse part','Middle fibers draw the scapula toward the spine.'],
  ['Ascending part','Lower fibers depress the scapula and assist upward rotation.']],
 Deltoid:[
  ['Clavicular part','Anterior fibers flex and medially rotate the arm.'],
  ['Acromial part','Middle fibers are the main abductors after the initial phase of abduction.'],
  ['Scapular spinal part','Posterior fibers extend and laterally rotate the arm.']],
 'Biceps brachii':[
  ['Long head','Its tendon passes over the humeral head and descends in the intertubercular groove.'],
  ['Short head','It shares a proximal attachment on the coracoid process with coracobrachialis.']],
 'Triceps brachii':[
  ['Long head','It crosses the shoulder and elbow. It helps extend and adduct the arm.'],
  ['Lateral head','It arises above the radial groove of the humerus.'],
  ['Medial head','It arises below the radial groove and lies deep to the other two heads.']],
 'Pronator teres':[
  ['Superficial head','The humeral head arises from the medial epicondyle.'],
  ['Deep head','The ulnar head arises from the coronoid process. The median nerve usually runs between the heads.']],
 'Flexor carpi ulnaris':[
  ['Humeral head','It shares the common flexor origin at the medial epicondyle.'],
  ['Ulnar head','It arises from the olecranon and posterior border of the ulna. The ulnar nerve passes between the heads.']],
 'Flexor digitorum superficialis':[
  ['Humero-ulnar head','Attachments include the medial epicondyle, ulnar collateral ligament and coronoid process.'],
  ['Radial head','It arises from the anterior radius. The median nerve passes deep to the arch between the heads.']],
 'Extensor carpi ulnaris':[
  ['Humeral head','It shares the common extensor origin at the lateral epicondyle.'],
  ['Ulnar head','It arises along the posterior border of the ulna.']],
 'Flexor pollicis brevis':[
  ['Superficial head','Usually supplied by the recurrent branch of the median nerve.'],
  ['Deep head','Often supplied by the deep branch of the ulnar nerve.']],
 'Adductor pollicis':[
  ['Oblique head','Fibers run from the capitate and bases of metacarpals 2 and 3 toward the thumb.'],
  ['Transverse head','Fibers cross the palm from the shaft of metacarpal 3 toward the thumb.']],
 'Rectus femoris':[
  ['Straight head','Arises from the anterior inferior iliac spine.'],
  ['Reflected head','Arises from the groove superior to the acetabulum.']],
 'Adductor magnus':[
  ['Adductor part','The obturator nerve supplies the fibers that attach along the linea aspera.'],
  ['Hamstring part','The tibial division of the sciatic nerve supplies the fibers running to the adductor tubercle.']],
 'Biceps femoris':[
  ['Long head','Crosses both the hip and knee. The tibial division of the sciatic nerve supplies it.'],
  ['Short head','Crosses the knee only. The common fibular division of the sciatic nerve supplies it.']],
 'Extensor digitorum longus':[
  ['Muscle belly','The belly lies in the anterior compartment of the leg.','Extensor digitorum longus'],
  ['Tendon','Four tendons pass onto the dorsum of the foot toward toes 2–5.']],
 Gastrocnemius:[
  ['Medial head','Its proximal attachment lies above the medial femoral condyle.'],
  ['Lateral head','Its proximal attachment lies on the lateral femoral condyle.'],
  ['Calcaneal tendon','Gastrocnemius and soleus transmit force through this tendon to the calcaneus.']],
 Soleus:[
  ['Muscle belly','Deep to gastrocnemius, it acts at the ankle even with the knee bent.','Soleus muscle'],
  ['Calcaneal tendon','The tendon joins that of gastrocnemius to attach to the posterior calcaneus.']],
 'Flexor hallucis brevis':[
  ['Medial head','The medial sesamoid lies in its tendon beneath the head of metatarsal 1.'],
  ['Lateral head','The lateral sesamoid lies in its tendon. The tendon of flexor hallucis longus passes between the sesamoids.']],
 'Adductor hallucis':[
  ['Oblique head','Runs from the metatarsal bases toward the great toe.'],
  ['Transverse head','Runs across the forefoot and helps maintain the transverse arch.']],
 Iliocostalis:[
  ['Iliocostalis lumborum','The lumbar portion ascends from the pelvis toward the lower ribs.'],
  ['Iliocostalis thoracis','The thoracic portion links lower rib angles to the upper ribs.'],
  ['Iliocostalis colli','The cervical portion links upper ribs to cervical transverse processes.']],
 Longissimus:[
  ['Longissimus thoracis','Fibers attach to thoracic transverse processes and ribs.'],
  ['Longissimus colli','The cervical portion attaches to cervical transverse processes.'],
  ['Longissimus capitis','The cranial portion reaches the mastoid process and helps turn the head to the same side.']],
 Spinalis:[
  ['Spinalis thoracis','The most distinct portion links spinous processes in the thoracic region.'],
  ['Spinalis colli','The cervical portion extends toward the upper cervical spinous processes.'],
  ['Spinalis capitis','This variable portion often blends with semispinalis capitis.']],
 Semispinalis:[
  ['Semispinalis thoracis','Fibers ascend from thoracic transverse processes to upper thoracic and lower cervical spinous processes.'],
  ['Semispinalis colli','Fibers run from the upper thoracic transverse processes toward cervical spinous processes.'],
  ['Semispinalis capitis','Fibers reach the occipital bone and help extend the head.']],
 Multifidus:[
  ['Multifidus lumborum','The lumbar portion is especially thick and helps stabilize the lumbar vertebrae.'],
  ['Multifidus thoracis','Thoracic fibers arise from transverse processes and ascend toward spinous processes.'],
  ['Multifidus colli','Cervical fibers arise from articular processes and ascend toward spinous processes.']],
 Interspinales:[
  ['Interspinales colli','Short paired fibers link adjacent cervical spinous processes.'],
  ['Interspinales thoracis','These small muscles are sparse in the thoracic region.'],
  ['Interspinales lumborum','Short paired fibers link adjacent lumbar spinous processes.']],
 Intertransversarii:[
  ['Dorsal parts','These are the posterior slips of the lateral lumbar intertransversarii.'],
  ['Ventral parts','These are the anterior slips of the lateral lumbar intertransversarii.']],
 'Levatores costarum':[
  ['Levatores breves','Short fibers reach the rib immediately below their vertebral origin.'],
  ['Levatores longi','Long fibers skip one rib and reach the next rib below.']],
 Digastric:[
  ['Anterior belly','The nerve to mylohyoid supplies this belly from the mandibular division of the trigeminal nerve.'],
  ['Intermediate tendon','A fibrous sling holds the tendon near the hyoid bone.'],
  ['Posterior belly','The facial nerve supplies this belly arising from the mastoid notch.']],
 Masseter:[
  ['Superficial part','Oblique fibers help protrude the mandible during elevation.'],
  ['Deep part','More vertical fibers elevate the mandible and help retract it from protrusion.']],
 'Lateral pterygoid':[
  ['Inferior head','Arises from the lateral pterygoid plate and helps advance the mandibular condyle.'],
  ['Superior head','Arises from the greater wing of the sphenoid and helps control the disc during closure.']],
 Occipitofrontalis:[
  ['Occipitalis','The posterior belly retracts the scalp through the epicranial aponeurosis.'],
  ['Frontalis','The anterior belly raises the eyebrows and wrinkles the forehead.']],
 'Orbicularis oculi':[
  ['Orbital part','Closes the eyelids forcefully.'],
  ['Palpebral part','Closes the eyelids gently during blinking.']],
 Cricothyroid:[
  ['Oblique part','Fibers run backward and upward toward the inferior horn of the thyroid cartilage.'],
  ['Straight part','Fibers run upward to the inferior border of the thyroid cartilage.']]
}

export function musclePartKey(record,name){
 const part=parts[record.name]?.find(([label])=>label===name)
 if(!part)return
 const prefix=part[2]||name
 return record.keys?.find(key=>key.replace(/^\(/,'').startsWith(prefix))
}

export function muscleRows(a,records){
 const motions=records.flatMap(j=>j.movements?.filter(m=>m.drivers.some(d=>d.name===a.name))
  .map(m=>[j.name+' · '+m.name,m.muscles])||[])
 const peers=records.filter(m=>m.origin&&m!==a&&m.group===a.group&&m.region===a.region)
  .map(m=>[m.name,m.action])
 return [['Origin',a.origin],['Insertion',a.insertion],['Parts',parts[a.name]],
  ['Action',a.action],['Nerve',a.nerve],['Joint movements',motions],
  ['Group',a.group],['Other muscles in this group',peers],['Recall',a.tip]]
}
