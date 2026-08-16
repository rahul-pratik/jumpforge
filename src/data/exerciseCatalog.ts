<<<<<<< HEAD
export interface ExerciseCatalogItem {
  id: string;
  name: string;
  category: 'Warmup & Potentiation' | 'Plyometrics' | 'Lower Power' | 'Core & Mobility' | 'Rest & Recovery' | 'Jump Testing';
  subCategory: string;
  targetMuscles: string[];
  equipment: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  defSets: number;
  defReps: string;
  procedure: string;
  benefits: string[];
  proTip: string;
}

export const EXERCISE_CATALOG: ExerciseCatalogItem[] = [
  // ==========================================
  // WARMUP & POTENTIATION EXERCISES
  // ==========================================
  {
    id: 'wm-1',
    name: 'Dynamic Ankle Pogos & Stiff Foot Bounds',
    category: 'Warmup & Potentiation',
    subCategory: 'Tendon Stiffness Warmup',
    targetMuscles: ['Achilles Tendon', 'Calves / Gastrocnemius', 'Ankle Complex'],
    equipment: 'Bodyweight',
    difficulty: 'Beginner',
    defSets: 2,
    defReps: '15-20 reps',
    procedure: 'Stand tall with knees slightly flexed but locked rigid. Bounce off the balls of your feet using only ankle joint stiffness, minimizing ground contact time. Drive toes upwards (dorsiflexion) while in mid-air.',
    benefits: [
      'Pre-activates the stretch-shortening cycle (SSC) in the Achilles tendon',
      'Warms up ankle capsule synovial fluid to prevent Achilles strains',
      'Teaches stiff, reactive ground contacts required for high-velocity jumping',
    ],
    proTip: 'Imagine the ground is hot iron. Do not let your heels touch the floor during the set.',
  },
  {
    id: 'wm-2',
    name: 'Hip Flexor & Quad Dynamic Mobility Flow',
    category: 'Warmup & Potentiation',
    subCategory: 'Hip Joint Opening',
    targetMuscles: ['Illiopsoas', 'Rectus Femoris', 'Hip Capsule'],
    equipment: 'Bodyweight',
    difficulty: 'Beginner',
    defSets: 2,
    defReps: '8 reps / leg',
    procedure: 'Enter a deep half-kneeling lunge. Squeeze your rear glute hard while pushing your hips forward and raising the arm on the kneeling side toward the ceiling. Hold for 2 seconds, then reset and repeat dynamically.',
    benefits: [
      'Unlocks full hip extension needed for max horizontal & vertical drive',
      'Relieves tight hip flexors caused by prolonged sitting',
      'Prepares rectus femoris for eccentric loading in depth jumps',
    ],
    proTip: 'Keep your core braced and avoid arching your lower back — force the movement through the hip joint.',
  },
  {
    id: 'wm-3',
    name: 'Band Glute Bridge & Posterior Chain Activation',
    category: 'Warmup & Potentiation',
    subCategory: 'Neuromuscular Firing',
    targetMuscles: ['Gluteus Maximus', 'Hamstrings', 'Lower Back'],
    equipment: 'Mini Resistance Band',
    difficulty: 'Beginner',
    defSets: 2,
    defReps: '15 reps + 5s hold',
    procedure: 'Place a mini-band right above your knees and lie flat on your back. Press your heels into the floor and drive your hips upward until your knees, hips, and shoulders form a straight line. Squeeze glutes at peak for 1 second.',
    benefits: [
      'Eliminates glute amnesia so your largest power muscle fires during takeoff',
      'Stabilizes knee alignment (prevents valgus knee collapse)',
      'Protects hamstring tendons against strains',
    ],
    proTip: 'Push outward against the band constantly to fire the gluteus medius alongside the gluteus maximus.',
  },
  {
    id: 'wm-4',
    name: 'Dynamic High Knees & A-Skips',
    category: 'Warmup & Potentiation',
    subCategory: 'Approach Rhythm & CNS Warmup',
    targetMuscles: ['Hip Flexors', 'Calves', 'Core', 'Quadriceps'],
    equipment: 'Bodyweight (20m Track/Court)',
    difficulty: 'Beginner',
    defSets: 2,
    defReps: '20 meters',
    procedure: 'Rhythmically bounce forward while driving your knee up to hip level in an exaggerated running action. Snap the foot down under your center of mass with a springy foot strike.',
    benefits: [
      'Engrain explosive knee drive for running vertical approaches',
      'Elevates core body temperature and neural conduction velocity',
      'Coordinates arm swing momentum with lower body takeoff',
    ],
    proTip: 'Stay tall through your torso and strike the ground on your midfoot, never landing back on your heels.',
  },
  {
    id: 'wm-5',
    name: 'Cossack Squat & Lateral Adductor Opener',
    category: 'Warmup & Potentiation',
    subCategory: 'Multi-Planar Mobility',
    targetMuscles: ['Adductors', 'Groin', 'Ankle Dorsiflexion', 'Glutes'],
    equipment: 'Bodyweight',
    difficulty: 'Intermediate',
    defSets: 2,
    defReps: '6 reps / side',
    procedure: 'Take a ultra-wide stance. Shift your weight over to one side, squatting deep into that leg while keeping the opposite leg straight with toes pointed up. Keep the heel of the working squatting leg planted firmly on the ground.',
    benefits: [
      'Opens adductor muscles to allow wide plant stances in broad jumps',
      'Increases ankle dorsiflexion range of motion under load',
      'Prevents groin pulls during lateral bounding warmups',
    ],
    proTip: 'If your ankle mobility is limited, elevate your heel slightly on a small weight plate.',
  },
  {
    id: 'wm-6',
    name: 'Isometrics Patellar Tendon Hold (Isometric Split Squat)',
    category: 'Warmup & Potentiation',
    subCategory: 'Tendon Analgesia & Potentiation',
    targetMuscles: ['Patellar Tendon', 'Quadriceps', 'Vastus Medialis (VMO)'],
    equipment: 'Bodyweight or Light Dumbbell',
    difficulty: 'Intermediate',
    defSets: 3,
    defReps: '30 sec / leg',
    procedure: 'Lower into a split squat until your front knee is at a 90-degree angle. Hold this static position without moving, keeping constant tension through the quad and patellar tendon.',
    benefits: [
      'Provides immediate pain relief (analgesic effect) for jumper’s knee / patellar tendinopathy',
      'Warms up the patellar tendon under safe isometric load before dynamic jumping',
      'Increases quad motor unit recruitment',
    ],
    proTip: 'Perform this 10 minutes before max effort depth jumps if you experience any knee discomfort.',
  },
  {
    id: 'wm-7',
    name: 'Sub-Maximal Box Jump Potentiation',
    category: 'Warmup & Potentiation',
    subCategory: 'CNS Neural Potentiation',
    targetMuscles: ['Glutes', 'Quads', 'Calves', 'Central Nervous System'],
    equipment: 'Low Box (12"-18")',
    difficulty: 'Intermediate',
    defSets: 2,
    defReps: '3 smooth jumps',
    procedure: 'Stand in front of a low box. Perform a clean, fluid countermovement jump onto the box, landing softly in a mid-squat stance. Step down carefully between repetitions.',
    benefits: [
      'Primes the central nervous system (CNS) without causing muscular fatigue',
      'Builds confidence in takeoff rhythm and vertical projection',
      'Ensures soft landing mechanics before heavy sessions',
    ],
    proTip: 'Focus 100% on landing as quietly as a cat to practice force absorption.',
  },

  // ==========================================
  // PLYOMETRICS EXERCISES
  // ==========================================
  {
    id: 'plyo-1',
    name: 'Depth Jumps (from 18" Box)',
    category: 'Plyometrics',
    subCategory: 'Maximal Reactive Power',
    targetMuscles: ['Patellar Tendon', 'Quadriceps', 'Glutes', 'Achilles'],
    equipment: '18"-24" Plyo Box',
    difficulty: 'Advanced',
    defSets: 4,
    defReps: '3 reps',
    procedure: 'Step off an 18-inch plyo box without jumping upward. Land on both feet simultaneously, absorb the impact rapidly, and immediately explode upward into a maximal height jump as fast as possible.',
    benefits: [
      'Highest stretch-shortening cycle (SSC) stimulus for vertical jump gain',
      'Drastically reduces ground contact time (<150ms)',
      'Increases Rate of Force Development (RFD)',
    ],
    proTip: 'Treat the ground like a trampoline. Rest 2 to 3 minutes between sets for full neural recovery.',
  },
  {
    id: 'plyo-2',
    name: 'Single-Leg Drop Jumps',
    category: 'Plyometrics',
    subCategory: 'Unilateral Elasticity',
    targetMuscles: ['Ankle Complex', 'Achilles', 'Glute Medius', 'Quadriceps'],
    equipment: '12" Plyo Box',
    difficulty: 'Advanced',
    defSets: 3,
    defReps: '4 reps / leg',
    procedure: 'Step off a low 12-inch box onto one leg. As soon as your foot contacts the ground, absorb the force and spring vertically upward into the air on that single leg.',
    benefits: [
      'Directly translates to single-leg approach jumpers (e.g. basketball layups/dunks)',
      'Fixes left/right unilateral limb power imbalance',
      'Builds massive ankle joint stability',
    ],
    proTip: 'Start with a low box (8-12 inches) before attempting higher drops.',
  },
  {
    id: 'plyo-3',
    name: 'Continuous Broad Bounds',
    category: 'Plyometrics',
    subCategory: 'Horizontal Power & Elasticity',
    targetMuscles: ['Glutes', 'Hamstrings', 'Calves', 'Hip Extensors'],
    equipment: 'Open Field / Court',
    difficulty: 'Intermediate',
    defSets: 3,
    defReps: '5 continuous bounds',
    procedure: 'Leap forward horizontally off both feet for maximum distance. Upon landing, immediately spring directly into the next forward leap with minimal pause on the ground.',
    benefits: [
      'Maximizes horizontal force production and standing broad jump distance',
      'Teaches forward momentum conversion for running vertical approaches',
    ],
    proTip: 'Pump your arms aggressively in sync with your hips to double your forward drive.',
  },
  {
    id: 'plyo-4',
    name: 'Unweighted Tuck Jumps',
    category: 'Plyometrics',
    subCategory: 'Repeated Explosive Power',
    targetMuscles: ['Quadriceps', 'Hip Flexors', 'Calves'],
    equipment: 'Bodyweight',
    difficulty: 'Intermediate',
    defSets: 3,
    defReps: '5 reps',
    procedure: 'Explode vertically upward off two feet. At the peak of your jump, pull your knees up sharply to chest level. Land softly on the balls of your feet and reset.',
    benefits: [
      'Improves fast hip flexor pull-up speed during mid-air flight',
      'High power output with zero equipment required',
    ],
    proTip: 'Maintain an upright posture; pull your knees up to your chest rather than dropping your chest down to your knees.',
  },

  // ==========================================
  // LOWER POWER EXERCISES
  // ==========================================
  {
    id: 'lp-1',
    name: 'Trap-Bar Jump Squat (30% 1RM)',
    category: 'Lower Power',
    subCategory: 'Loaded Explosive Strength',
    targetMuscles: ['Quadriceps', 'Gluteus Maximus', 'Trap Bar Grip'],
    equipment: 'Trap Bar + Light Plates',
    difficulty: 'Intermediate',
    defSets: 4,
    defReps: '4 reps',
    procedure: 'Grip a loaded trap bar (approx 20-30% of 1RM). Dip into a quarter-squat stance, then aggressively explode upward, leaving the floor completely into a jump. Land softly and reset.',
    benefits: [
      'Optimal velocity load (30% 1RM) for peak power output in watts',
      'Trap bar alignment centers load directly over center of mass, reducing lumbar strain',
    ],
    proTip: 'Focus on maximum takeoff velocity rather than heavy load.',
  },
  {
    id: 'lp-2',
    name: 'Heavy Back Squat (80-85% 1RM)',
    category: 'Lower Power',
    subCategory: 'Maximal Force Capacity',
    targetMuscles: ['Quadriceps', 'Glutes', 'Erector Spinae', 'Core'],
    equipment: 'Barbell + Squat Rack',
    difficulty: 'Advanced',
    defSets: 4,
    defReps: '3 reps',
    procedure: 'Unrack barbell across upper traps. Squat down with control until thighs are parallel to the floor, then drive forcefully through your midfoot back up to full standing extension.',
    benefits: [
      'Increases absolute force capacity (F_max) required for vertical jump ceiling',
      'Thickens patellar tendon cross-sectional area to handle high jump landings',
    ],
    proTip: 'Push the floor away as fast as possible on the concentric phase.',
  },
  {
    id: 'lp-3',
    name: 'Heavy Romanian Deadlift (RDL)',
    category: 'Lower Power',
    subCategory: 'Posterior Chain Power',
    targetMuscles: ['Hamstrings', 'Glutes', 'Lower Back'],
    equipment: 'Barbell or Dumbbells',
    difficulty: 'Intermediate',
    defSets: 3,
    defReps: '6 reps',
    procedure: 'Stand holding a barbell at hip height. Hinge backwards at the hips with knees slightly bent, lowering the bar along your shins until you feel a deep hamstring stretch. Squeeze glutes and drive hips forward to lock out.',
    benefits: [
      'Strengthens the primary hip extensor muscles responsible for penultimate step drive',
      'Protects hamstrings against sprint & takeoff pulls',
    ],
    proTip: 'Keep your spine completely flat and push your hips as far back toward the wall as possible.',
  },
  {
    id: 'lp-4',
    name: 'Nordic Hamstring Eccentric Curls',
    category: 'Lower Power',
    subCategory: 'Injury Prevention & Eccentric Strength',
    targetMuscles: ['Hamstrings (Biceps Femoris)'],
    equipment: 'Partner or Ankle Anchor Strap',
    difficulty: 'Advanced',
    defSets: 3,
    defReps: '5 eccentric reps',
    procedure: 'Kneel with your ankles anchored firmly. Keeping your hips locked straight, lower your torso forward toward the floor as slowly as possible using only your hamstrings to resist gravity.',
    benefits: [
      'Gold-standard exercise for preventing hamstring strain injuries',
      'Increases hamstring fascicle length for faster sprint approach speeds',
    ],
    proTip: 'Resist as long as you can before catching yourself in a push-up position at the bottom.',
  },

  // ==========================================
  // CORE & MOBILITY EXERCISES
  // ==========================================
  {
    id: 'cm-1',
    name: 'Anti-Rotation Pallof Press',
    category: 'Core & Mobility',
    subCategory: 'Core Anti-Rotation Stability',
    targetMuscles: ['Obliques', 'Transverse Abdominis', 'Glute Medius'],
    equipment: 'Resistance Band or Cable Machine',
    difficulty: 'Beginner',
    defSets: 3,
    defReps: '10 reps / side',
    procedure: 'Stand perpendicular to a cable machine or band anchor. Hold the handle at chest height, press it straight out in front of you while resisting the lateral pull, hold for 1 second, and return to chest.',
    benefits: [
      'Prevents rotational energy leaks during single-leg approach jump takeoffs',
      'Builds rock-solid core stiffness',
    ],
    proTip: 'Squeeze your glutes and keep your hips square to the front at all times.',
  },
  {
    id: 'cm-2',
    name: 'Hanging Leg Raises',
    category: 'Core & Mobility',
    subCategory: 'Lower Abdominal Power',
    targetMuscles: ['Rectus Abdominis', 'Hip Flexors', 'Grip Strength'],
    equipment: 'Pull-up Bar',
    difficulty: 'Intermediate',
    defSets: 3,
    defReps: '10-12 reps',
    procedure: 'Hang from a pull-up bar with arms extended. Bracing your core, raise your legs straight up until toes touch or approach the bar height. Lower with control.',
    benefits: [
      'Strengthens lower abs and hip flexors for rapid mid-air leg tucks',
      'Decompresses spine after heavy squatting sessions',
    ],
    proTip: 'Avoid swinging momentum; control both the ascent and descent.',
  },

  // ==========================================
  // JUMP TESTING EXERCISES
  // ==========================================
  {
    id: 'jt-1',
    name: 'Standing Vertical Jump Test',
    category: 'Jump Testing',
    subCategory: 'Static Two-Foot Power Metric',
    targetMuscles: ['Glutes', 'Quads', 'Calves', 'Achilles'],
    equipment: 'Vertec / Wall Measurement Tape',
    difficulty: 'Intermediate',
    defSets: 3,
    defReps: '1 max effort jump',
    procedure: 'Stand stationary with feet shoulder-width apart. Dip rapidly into a countermovement quarter-squat while swinging arms back, then explode vertically upward reaching for peak height with your dominant hand.',
    benefits: [
      'Gold-standard baseline test for pure concentric & elastic jump power',
      'Tracks vertical jump progress week over week',
    ],
    proTip: 'Take a full 60-90 seconds rest between jump attempts to ensure peak CNS freshness.',
  },
  {
    id: 'jt-2',
    name: 'Running Vertical Approach Jump Test',
    category: 'Jump Testing',
    subCategory: 'Approach Momentum Metric',
    targetMuscles: ['Glutes', 'Quads', 'Achilles', 'Calves'],
    equipment: 'Vertec / Rim / Wall Tape',
    difficulty: 'Advanced',
    defSets: 3,
    defReps: '1 max effort jump',
    procedure: 'Take a 2-step or 3-step approach at 90-100% velocity. Plant aggressively with a fast penultimate step into a block foot plant, launching vertically into the air.',
    benefits: [
      'Measures ability to convert horizontal approach speed into vertical lift',
      'Simulates game-dunking and volleyball spike approach takeoff',
    ],
    proTip: 'Focus on a long, fast penultimate step to store max elastic strain before plant.',
  },
  {
    id: 'jt-3',
    name: 'Standing Broad Jump Distance Test',
    category: 'Jump Testing',
    subCategory: 'Horizontal Power Metric',
    targetMuscles: ['Glutes', 'Hamstrings', 'Calves'],
    equipment: 'Measuring Tape / Field Line',
    difficulty: 'Intermediate',
    defSets: 3,
    defReps: '1 max effort jump',
    procedure: 'Stand behind a starting line. Dip and swing arms back, then launch horizontally forward as far as possible, landing on both feet with stable balance.',
    benefits: [
      'Measures horizontal force vector production',
      'Strongly correlates with 10m sprint acceleration ability',
    ],
    proTip: 'Stick the landing without falling backward; measurement is taken from the rear heel.',
  },
=======
export interface ExerciseCatalogItem {
  id: string;
  name: string;
  category: 'Warmup & Potentiation' | 'Plyometrics' | 'Lower Power' | 'Core & Mobility' | 'Rest & Recovery' | 'Jump Testing';
  subCategory: string;
  targetMuscles: string[];
  equipment: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  defSets: number;
  defReps: string;
  procedure: string;
  benefits: string[];
  proTip: string;
}

export const EXERCISE_CATALOG: ExerciseCatalogItem[] = [
  // ==========================================
  // WARMUP & POTENTIATION EXERCISES
  // ==========================================
  {
    id: 'wm-1',
    name: 'Dynamic Ankle Pogos & Stiff Foot Bounds',
    category: 'Warmup & Potentiation',
    subCategory: 'Tendon Stiffness Warmup',
    targetMuscles: ['Achilles Tendon', 'Calves / Gastrocnemius', 'Ankle Complex'],
    equipment: 'Bodyweight',
    difficulty: 'Beginner',
    defSets: 2,
    defReps: '15-20 reps',
    procedure: 'Stand tall with knees slightly flexed but locked rigid. Bounce off the balls of your feet using only ankle joint stiffness, minimizing ground contact time. Drive toes upwards (dorsiflexion) while in mid-air.',
    benefits: [
      'Pre-activates the stretch-shortening cycle (SSC) in the Achilles tendon',
      'Warms up ankle capsule synovial fluid to prevent Achilles strains',
      'Teaches stiff, reactive ground contacts required for high-velocity jumping',
    ],
    proTip: 'Imagine the ground is hot iron. Do not let your heels touch the floor during the set.',
  },
  {
    id: 'wm-2',
    name: 'Hip Flexor & Quad Dynamic Mobility Flow',
    category: 'Warmup & Potentiation',
    subCategory: 'Hip Joint Opening',
    targetMuscles: ['Illiopsoas', 'Rectus Femoris', 'Hip Capsule'],
    equipment: 'Bodyweight',
    difficulty: 'Beginner',
    defSets: 2,
    defReps: '8 reps / leg',
    procedure: 'Enter a deep half-kneeling lunge. Squeeze your rear glute hard while pushing your hips forward and raising the arm on the kneeling side toward the ceiling. Hold for 2 seconds, then reset and repeat dynamically.',
    benefits: [
      'Unlocks full hip extension needed for max horizontal & vertical drive',
      'Relieves tight hip flexors caused by prolonged sitting',
      'Prepares rectus femoris for eccentric loading in depth jumps',
    ],
    proTip: 'Keep your core braced and avoid arching your lower back — force the movement through the hip joint.',
  },
  {
    id: 'wm-3',
    name: 'Band Glute Bridge & Posterior Chain Activation',
    category: 'Warmup & Potentiation',
    subCategory: 'Neuromuscular Firing',
    targetMuscles: ['Gluteus Maximus', 'Hamstrings', 'Lower Back'],
    equipment: 'Mini Resistance Band',
    difficulty: 'Beginner',
    defSets: 2,
    defReps: '15 reps + 5s hold',
    procedure: 'Place a mini-band right above your knees and lie flat on your back. Press your heels into the floor and drive your hips upward until your knees, hips, and shoulders form a straight line. Squeeze glutes at peak for 1 second.',
    benefits: [
      'Eliminates glute amnesia so your largest power muscle fires during takeoff',
      'Stabilizes knee alignment (prevents valgus knee collapse)',
      'Protects hamstring tendons against strains',
    ],
    proTip: 'Push outward against the band constantly to fire the gluteus medius alongside the gluteus maximus.',
  },
  {
    id: 'wm-4',
    name: 'Dynamic High Knees & A-Skips',
    category: 'Warmup & Potentiation',
    subCategory: 'Approach Rhythm & CNS Warmup',
    targetMuscles: ['Hip Flexors', 'Calves', 'Core', 'Quadriceps'],
    equipment: 'Bodyweight (20m Track/Court)',
    difficulty: 'Beginner',
    defSets: 2,
    defReps: '20 meters',
    procedure: 'Rhythmically bounce forward while driving your knee up to hip level in an exaggerated running action. Snap the foot down under your center of mass with a springy foot strike.',
    benefits: [
      'Engrain explosive knee drive for running vertical approaches',
      'Elevates core body temperature and neural conduction velocity',
      'Coordinates arm swing momentum with lower body takeoff',
    ],
    proTip: 'Stay tall through your torso and strike the ground on your midfoot, never landing back on your heels.',
  },
  {
    id: 'wm-5',
    name: 'Cossack Squat & Lateral Adductor Opener',
    category: 'Warmup & Potentiation',
    subCategory: 'Multi-Planar Mobility',
    targetMuscles: ['Adductors', 'Groin', 'Ankle Dorsiflexion', 'Glutes'],
    equipment: 'Bodyweight',
    difficulty: 'Intermediate',
    defSets: 2,
    defReps: '6 reps / side',
    procedure: 'Take a ultra-wide stance. Shift your weight over to one side, squatting deep into that leg while keeping the opposite leg straight with toes pointed up. Keep the heel of the working squatting leg planted firmly on the ground.',
    benefits: [
      'Opens adductor muscles to allow wide plant stances in broad jumps',
      'Increases ankle dorsiflexion range of motion under load',
      'Prevents groin pulls during lateral bounding warmups',
    ],
    proTip: 'If your ankle mobility is limited, elevate your heel slightly on a small weight plate.',
  },
  {
    id: 'wm-6',
    name: 'Isometrics Patellar Tendon Hold (Isometric Split Squat)',
    category: 'Warmup & Potentiation',
    subCategory: 'Tendon Analgesia & Potentiation',
    targetMuscles: ['Patellar Tendon', 'Quadriceps', 'Vastus Medialis (VMO)'],
    equipment: 'Bodyweight or Light Dumbbell',
    difficulty: 'Intermediate',
    defSets: 3,
    defReps: '30 sec / leg',
    procedure: 'Lower into a split squat until your front knee is at a 90-degree angle. Hold this static position without moving, keeping constant tension through the quad and patellar tendon.',
    benefits: [
      'Provides immediate pain relief (analgesic effect) for jumper’s knee / patellar tendinopathy',
      'Warms up the patellar tendon under safe isometric load before dynamic jumping',
      'Increases quad motor unit recruitment',
    ],
    proTip: 'Perform this 10 minutes before max effort depth jumps if you experience any knee discomfort.',
  },
  {
    id: 'wm-7',
    name: 'Sub-Maximal Box Jump Potentiation',
    category: 'Warmup & Potentiation',
    subCategory: 'CNS Neural Potentiation',
    targetMuscles: ['Glutes', 'Quads', 'Calves', 'Central Nervous System'],
    equipment: 'Low Box (12"-18")',
    difficulty: 'Intermediate',
    defSets: 2,
    defReps: '3 smooth jumps',
    procedure: 'Stand in front of a low box. Perform a clean, fluid countermovement jump onto the box, landing softly in a mid-squat stance. Step down carefully between repetitions.',
    benefits: [
      'Primes the central nervous system (CNS) without causing muscular fatigue',
      'Builds confidence in takeoff rhythm and vertical projection',
      'Ensures soft landing mechanics before heavy sessions',
    ],
    proTip: 'Focus 100% on landing as quietly as a cat to practice force absorption.',
  },

  // ==========================================
  // PLYOMETRICS EXERCISES
  // ==========================================
  {
    id: 'plyo-1',
    name: 'Depth Jumps (from 18" Box)',
    category: 'Plyometrics',
    subCategory: 'Maximal Reactive Power',
    targetMuscles: ['Patellar Tendon', 'Quadriceps', 'Glutes', 'Achilles'],
    equipment: '18"-24" Plyo Box',
    difficulty: 'Advanced',
    defSets: 4,
    defReps: '3 reps',
    procedure: 'Step off an 18-inch plyo box without jumping upward. Land on both feet simultaneously, absorb the impact rapidly, and immediately explode upward into a maximal height jump as fast as possible.',
    benefits: [
      'Highest stretch-shortening cycle (SSC) stimulus for vertical jump gain',
      'Drastically reduces ground contact time (<150ms)',
      'Increases Rate of Force Development (RFD)',
    ],
    proTip: 'Treat the ground like a trampoline. Rest 2 to 3 minutes between sets for full neural recovery.',
  },
  {
    id: 'plyo-2',
    name: 'Single-Leg Drop Jumps',
    category: 'Plyometrics',
    subCategory: 'Unilateral Elasticity',
    targetMuscles: ['Ankle Complex', 'Achilles', 'Glute Medius', 'Quadriceps'],
    equipment: '12" Plyo Box',
    difficulty: 'Advanced',
    defSets: 3,
    defReps: '4 reps / leg',
    procedure: 'Step off a low 12-inch box onto one leg. As soon as your foot contacts the ground, absorb the force and spring vertically upward into the air on that single leg.',
    benefits: [
      'Directly translates to single-leg approach jumpers (e.g. basketball layups/dunks)',
      'Fixes left/right unilateral limb power imbalance',
      'Builds massive ankle joint stability',
    ],
    proTip: 'Start with a low box (8-12 inches) before attempting higher drops.',
  },
  {
    id: 'plyo-3',
    name: 'Continuous Broad Bounds',
    category: 'Plyometrics',
    subCategory: 'Horizontal Power & Elasticity',
    targetMuscles: ['Glutes', 'Hamstrings', 'Calves', 'Hip Extensors'],
    equipment: 'Open Field / Court',
    difficulty: 'Intermediate',
    defSets: 3,
    defReps: '5 continuous bounds',
    procedure: 'Leap forward horizontally off both feet for maximum distance. Upon landing, immediately spring directly into the next forward leap with minimal pause on the ground.',
    benefits: [
      'Maximizes horizontal force production and standing broad jump distance',
      'Teaches forward momentum conversion for running vertical approaches',
    ],
    proTip: 'Pump your arms aggressively in sync with your hips to double your forward drive.',
  },
  {
    id: 'plyo-4',
    name: 'Unweighted Tuck Jumps',
    category: 'Plyometrics',
    subCategory: 'Repeated Explosive Power',
    targetMuscles: ['Quadriceps', 'Hip Flexors', 'Calves'],
    equipment: 'Bodyweight',
    difficulty: 'Intermediate',
    defSets: 3,
    defReps: '5 reps',
    procedure: 'Explode vertically upward off two feet. At the peak of your jump, pull your knees up sharply to chest level. Land softly on the balls of your feet and reset.',
    benefits: [
      'Improves fast hip flexor pull-up speed during mid-air flight',
      'High power output with zero equipment required',
    ],
    proTip: 'Maintain an upright posture; pull your knees up to your chest rather than dropping your chest down to your knees.',
  },

  // ==========================================
  // LOWER POWER EXERCISES
  // ==========================================
  {
    id: 'lp-1',
    name: 'Trap-Bar Jump Squat (30% 1RM)',
    category: 'Lower Power',
    subCategory: 'Loaded Explosive Strength',
    targetMuscles: ['Quadriceps', 'Gluteus Maximus', 'Trap Bar Grip'],
    equipment: 'Trap Bar + Light Plates',
    difficulty: 'Intermediate',
    defSets: 4,
    defReps: '4 reps',
    procedure: 'Grip a loaded trap bar (approx 20-30% of 1RM). Dip into a quarter-squat stance, then aggressively explode upward, leaving the floor completely into a jump. Land softly and reset.',
    benefits: [
      'Optimal velocity load (30% 1RM) for peak power output in watts',
      'Trap bar alignment centers load directly over center of mass, reducing lumbar strain',
    ],
    proTip: 'Focus on maximum takeoff velocity rather than heavy load.',
  },
  {
    id: 'lp-2',
    name: 'Heavy Back Squat (80-85% 1RM)',
    category: 'Lower Power',
    subCategory: 'Maximal Force Capacity',
    targetMuscles: ['Quadriceps', 'Glutes', 'Erector Spinae', 'Core'],
    equipment: 'Barbell + Squat Rack',
    difficulty: 'Advanced',
    defSets: 4,
    defReps: '3 reps',
    procedure: 'Unrack barbell across upper traps. Squat down with control until thighs are parallel to the floor, then drive forcefully through your midfoot back up to full standing extension.',
    benefits: [
      'Increases absolute force capacity (F_max) required for vertical jump ceiling',
      'Thickens patellar tendon cross-sectional area to handle high jump landings',
    ],
    proTip: 'Push the floor away as fast as possible on the concentric phase.',
  },
  {
    id: 'lp-3',
    name: 'Heavy Romanian Deadlift (RDL)',
    category: 'Lower Power',
    subCategory: 'Posterior Chain Power',
    targetMuscles: ['Hamstrings', 'Glutes', 'Lower Back'],
    equipment: 'Barbell or Dumbbells',
    difficulty: 'Intermediate',
    defSets: 3,
    defReps: '6 reps',
    procedure: 'Stand holding a barbell at hip height. Hinge backwards at the hips with knees slightly bent, lowering the bar along your shins until you feel a deep hamstring stretch. Squeeze glutes and drive hips forward to lock out.',
    benefits: [
      'Strengthens the primary hip extensor muscles responsible for penultimate step drive',
      'Protects hamstrings against sprint & takeoff pulls',
    ],
    proTip: 'Keep your spine completely flat and push your hips as far back toward the wall as possible.',
  },
  {
    id: 'lp-4',
    name: 'Nordic Hamstring Eccentric Curls',
    category: 'Lower Power',
    subCategory: 'Injury Prevention & Eccentric Strength',
    targetMuscles: ['Hamstrings (Biceps Femoris)'],
    equipment: 'Partner or Ankle Anchor Strap',
    difficulty: 'Advanced',
    defSets: 3,
    defReps: '5 eccentric reps',
    procedure: 'Kneel with your ankles anchored firmly. Keeping your hips locked straight, lower your torso forward toward the floor as slowly as possible using only your hamstrings to resist gravity.',
    benefits: [
      'Gold-standard exercise for preventing hamstring strain injuries',
      'Increases hamstring fascicle length for faster sprint approach speeds',
    ],
    proTip: 'Resist as long as you can before catching yourself in a push-up position at the bottom.',
  },

  // ==========================================
  // CORE & MOBILITY EXERCISES
  // ==========================================
  {
    id: 'cm-1',
    name: 'Anti-Rotation Pallof Press',
    category: 'Core & Mobility',
    subCategory: 'Core Anti-Rotation Stability',
    targetMuscles: ['Obliques', 'Transverse Abdominis', 'Glute Medius'],
    equipment: 'Resistance Band or Cable Machine',
    difficulty: 'Beginner',
    defSets: 3,
    defReps: '10 reps / side',
    procedure: 'Stand perpendicular to a cable machine or band anchor. Hold the handle at chest height, press it straight out in front of you while resisting the lateral pull, hold for 1 second, and return to chest.',
    benefits: [
      'Prevents rotational energy leaks during single-leg approach jump takeoffs',
      'Builds rock-solid core stiffness',
    ],
    proTip: 'Squeeze your glutes and keep your hips square to the front at all times.',
  },
  {
    id: 'cm-2',
    name: 'Hanging Leg Raises',
    category: 'Core & Mobility',
    subCategory: 'Lower Abdominal Power',
    targetMuscles: ['Rectus Abdominis', 'Hip Flexors', 'Grip Strength'],
    equipment: 'Pull-up Bar',
    difficulty: 'Intermediate',
    defSets: 3,
    defReps: '10-12 reps',
    procedure: 'Hang from a pull-up bar with arms extended. Bracing your core, raise your legs straight up until toes touch or approach the bar height. Lower with control.',
    benefits: [
      'Strengthens lower abs and hip flexors for rapid mid-air leg tucks',
      'Decompresses spine after heavy squatting sessions',
    ],
    proTip: 'Avoid swinging momentum; control both the ascent and descent.',
  },

  // ==========================================
  // JUMP TESTING EXERCISES
  // ==========================================
  {
    id: 'jt-1',
    name: 'Standing Vertical Jump Test',
    category: 'Jump Testing',
    subCategory: 'Static Two-Foot Power Metric',
    targetMuscles: ['Glutes', 'Quads', 'Calves', 'Achilles'],
    equipment: 'Vertec / Wall Measurement Tape',
    difficulty: 'Intermediate',
    defSets: 3,
    defReps: '1 max effort jump',
    procedure: 'Stand stationary with feet shoulder-width apart. Dip rapidly into a countermovement quarter-squat while swinging arms back, then explode vertically upward reaching for peak height with your dominant hand.',
    benefits: [
      'Gold-standard baseline test for pure concentric & elastic jump power',
      'Tracks vertical jump progress week over week',
    ],
    proTip: 'Take a full 60-90 seconds rest between jump attempts to ensure peak CNS freshness.',
  },
  {
    id: 'jt-2',
    name: 'Running Vertical Approach Jump Test',
    category: 'Jump Testing',
    subCategory: 'Approach Momentum Metric',
    targetMuscles: ['Glutes', 'Quads', 'Achilles', 'Calves'],
    equipment: 'Vertec / Rim / Wall Tape',
    difficulty: 'Advanced',
    defSets: 3,
    defReps: '1 max effort jump',
    procedure: 'Take a 2-step or 3-step approach at 90-100% velocity. Plant aggressively with a fast penultimate step into a block foot plant, launching vertically into the air.',
    benefits: [
      'Measures ability to convert horizontal approach speed into vertical lift',
      'Simulates game-dunking and volleyball spike approach takeoff',
    ],
    proTip: 'Focus on a long, fast penultimate step to store max elastic strain before plant.',
  },
  {
    id: 'jt-3',
    name: 'Standing Broad Jump Distance Test',
    category: 'Jump Testing',
    subCategory: 'Horizontal Power Metric',
    targetMuscles: ['Glutes', 'Hamstrings', 'Calves'],
    equipment: 'Measuring Tape / Field Line',
    difficulty: 'Intermediate',
    defSets: 3,
    defReps: '1 max effort jump',
    procedure: 'Stand behind a starting line. Dip and swing arms back, then launch horizontally forward as far as possible, landing on both feet with stable balance.',
    benefits: [
      'Measures horizontal force vector production',
      'Strongly correlates with 10m sprint acceleration ability',
    ],
    proTip: 'Stick the landing without falling backward; measurement is taken from the rear heel.',
  },
>>>>>>> 969b0ff3e91c0a348b4fc328fd460f8a640615e1
];