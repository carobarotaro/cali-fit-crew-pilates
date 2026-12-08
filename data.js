// Every movement slot has a no-equipment option and equipment-specific substitutions.
const E={
 squat:{name:'Bodyweight squat',img:'fit-squat.webp',reps:'10–15',tip:'Sit hips back and down; stand tall. Keep knees tracking over toes.'},
 goblet:{name:'Kettlebell goblet squat',img:'fit-goblet.webp',reps:'8–12',tip:'Hold the bell at your chest, brace, squat comfortably, stand tall.'},
 legpress:{name:'Leg press',img:'fit-legpress.webp',reps:'8–12',tip:'Keep your back supported; do not lock knees.'},
 dbsquat:{name:'Dumbbell squat',img:'fit-dbsquat.webp',reps:'8–12',tip:'Hold dumbbells at sides; squat to comfortable depth.'},
 lunge:{name:'Reverse lunge',img:'fit-lunge.webp',reps:'8–12 each side',tip:'Step back softly; keep front foot planted. Use a wall for balance.'},
 dblunge:{name:'Dumbbell reverse lunge',img:'fit-dblunge.webp',reps:'8–12 each side',tip:'Hold weights at sides; step backward and push through front foot.'},
 kblunge:{name:'Kettlebell suitcase reverse lunge',img:'fit-kblunge.webp',reps:'8–10 each side',tip:'Hold bell at side; switch hands; keep torso upright.'},
 bridge:{name:'Glute bridge',img:'fit-bridge.webp',reps:'12–15',tip:'Lie on back, knees bent. Press heels down and lift hips without arching back.'},
 rdl:{name:'Dumbbell Romanian deadlift',img:'fit-rdl.webp',reps:'8–12',tip:'Soft knees, hinge at hips with weights near legs, then stand.'},
 kbdead:{name:'Kettlebell deadlift',img:'fit-kbdead.webp',reps:'8–12',tip:'Bell between feet; hinge and bend knees, grip, stand tall. Lower slowly.'},
 legcurl:{name:'Lying leg curl',img:'fit-legcurl.webp',reps:'10–15',tip:'Keep hips against pad and control the return.'},
 push:{name:'Incline push-up',img:'fit-push.webp',reps:'6–12',tip:'Hands on a stable wall or firm counter. Keep body straight and lower chest toward hands.'},
 press:{name:'Dumbbell chest press',img:'fit-press.webp',reps:'8–12',tip:'Press from a bench or floor; keep elbows slightly angled and lower slowly.'},
 kbpress:{name:'Kettlebell floor press',img:'fit-kbpress.webp',reps:'8–10 each side',tip:'Lie on floor, bell over elbow with wrist neutral; press and lower gently.'},
 row:{name:'One-arm dumbbell row',img:'fit-row.webp',reps:'8–12 each side',tip:'Support free hand on firm bench; draw elbow toward hip.'},
 kbrow:{name:'One-arm kettlebell row',img:'fit-kbrow.webp',reps:'8–12 each side',tip:'Hinge, support yourself on stable furniture; pull bell toward hip.'},
 prone:{name:'Prone W raise',img:'fit-prone.webp',reps:'10–15',tip:'Lie face down, elbows bent in W. Lift hands slightly and draw shoulder blades together.'},
 bandrow:{name:'Seated band row',img:'fit-bandrow.webp',reps:'10–15',tip:'Loop a long band securely around feet, pull elbows back; check band for damage.'},
 shoulder:{name:'Dumbbell shoulder press',img:'fit-shoulder.webp',reps:'8–12',tip:'Press upward without arching your back; stop if shoulder discomfort.'},
 kbshoulder:{name:'Single-arm kettlebell press',img:'fit-kbshoulder.webp',reps:'6–10 each side',tip:'Use a light bell, wrist straight, ribs down. Press smoothly.'},
 wallslide:{name:'Wall slide',img:'fit-wallslide.webp',reps:'10–15',tip:'Stand against wall; slide hands upward comfortably without arching.'},
 raise:{name:'Dumbbell lateral raise',img:'fit-raise.webp',reps:'10–15',tip:'Raise arms to shoulder height, elbows soft; lower slowly.'},
 calf:{name:'Standing calf raise',img:'fit-calf.webp',reps:'12–20',tip:'Hold wall for balance. Rise onto toes and lower slowly.'},
 seatedcalf:{name:'Seated calf raise',img:'fit-seatedcalf.webp',reps:'12–15',tip:'Raise heels under control; use light enough weight.'},
 step:{name:'Dumbbell step-up',img:'fit-step.webp',reps:'8–10 each side',tip:'Use a stable low step; drive through full foot, step down slowly.'},
 bird:{name:'Bird dog',img:'fit-bird.webp',reps:'8–10 each side',tip:'On all fours extend opposite arm and leg, keeping hips level.'},
 bug:{name:'Dead bug',img:'fit-bug.webp',reps:'8–10 each side',tip:'On back, ribs down; extend opposite arm and leg slowly.'},
 plank:{name:'Forearm plank',img:'fit-plank.webp',reps:'20–40 sec',tip:'Brace abdomen, keep hips aligned. Stop before form breaks.'},
 carry:{name:'Kettlebell suitcase carry',img:'fit-carry.webp',reps:'20–40 sec each side',tip:'Walk tall on clear floor, bell beside hip, avoid leaning. Switch sides.'},
 dbcarry:{name:'Dumbbell suitcase carry',img:'fit-dbcarry.webp',reps:'20–40 sec each side',tip:'Walk tall on clear floor holding weight at side; switch sides.'},
 march:{name:'Standing slow march',img:'fit-march.webp',reps:'30–45 sec',tip:'Stand tall, raise alternating knees slowly; hold wall if needed.'},
 bandpress:{name:'Band chest press',img:'fit-bandpress.webp',reps:'10–15',tip:'Use a band around upper back, not an unsecured door; press forward.'},
 bandhinge:{name:'Band hip hinge',img:'fit-bandhinge.webp',reps:'10–15',tip:'Stand on band and hold ends, hinge with soft knees then stand.'}
};
// Slots ordered gym, dumbbell, kettlebell, band, bodyweight; always offer alternatives.
const S={
 squat:['legpress','dbsquat','goblet','squat','squat'], hinge:['rdl','rdl','kbdead','bandhinge','bridge'],
 push:['press','press','kbpress','bandpress','push'], pull:['row','row','kbrow','bandrow','prone'],
 lunge:['dblunge','dblunge','kblunge','lunge','lunge'], shoulder:['shoulder','shoulder','kbshoulder','wallslide','wallslide'],
 glute:['legcurl','rdl','kbdead','bandhinge','bridge'], core:['plank','plank','plank','bird','plank'],
 calf:['seatedcalf','calf','calf','calf','calf'], carry:['dbcarry','dbcarry','carry','march','march'],
 bug:['bug','bug','bug','bug','bug']
};
const ROUTINES=[
 {name:'A · Full-body foundation',focus:'Legs • glutes • back • chest',slots:['squat','push','pull','hinge','core']},
 {name:'B · Strength & posture',focus:'Glutes • shoulders • balance • back',slots:['lunge','shoulder','pull','glute','bug']},
 {name:'C · Strong legs & core',focus:'Legs • calves • upper body • stability',slots:['squat','hinge','push','pull','calf','carry']},
 {name:'D · Kettlebell & squat focus',focus:'Goblet squats • glutes • legs • back • core',slots:['squat','hinge','lunge','pull','carry','core']}
];
const EQUIP=['Full gym','Dumbbells','Kettlebells','Resistance bands','No equipment'];
const LOC=['Home','Hotel / layover','Flight / duty','Recovery'];
const ENERGY=['Rested','Okay','Exhausted'];
