import { SportsDrillItem } from '../type';

export const SPORTS_DRILLS: SportsDrillItem[] = [
  // BASKETBALL DRILLS
  {
    id: 'drill-bb-1',
    name: 'Penultimate Step Plant & Dunk Approach',
    sport: 'Basketball',
    category: 'Technique & Approach',
    difficulty: 'Intermediate',
    focusArea: 'Approach Speed Conversion & Takeoff Angle',
    equipment: 'Basketball Court / Rim',
    durationMinutes: 15,
    setsReps: '5 sets x 2 max touches',
    procedure:
      'Begin at the top of the key. Execute a controlled 3-step acceleration leading into an aggressive, low penultimate stride. Plant the block foot sharply at a 45-degree angle to brake horizontal momentum and convert force straight up into the rim.',
    proTip:
      'Keep your chest tall during the penultimate plant and drive the lead knee upward aggressively to maximize vertical displacement.',
  },
  {
    id: 'drill-bb-2',
    name: 'Closeout Lateral Slide to Vertical Block',
    sport: 'Basketball',
    category: 'Agility & Reaction',
    difficulty: 'Beginner',
    focusArea: 'Defensive Deceleration into Reactive Jump',
    equipment: 'Cones',
    durationMinutes: 12,
    setsReps: '4 sets x 4 reps each side',
    procedure:
      'Start in athletic stance in the paint. Sprint 3 steps forward to contest a shooter cone, chop feet into a breakdown stop, execute 2 rapid lateral slide steps, then immediately explode into a two-foot vertical block contest.',
    proTip:
      'Do not cross your feet during the lateral slide. Absorb ground force through your hips so your ankles remain loaded for the jump.',
  },
  {
    id: 'drill-bb-3',
    name: 'Drop-Step Power Rim Explosion',
    sport: 'Basketball',
    category: 'Explosive Power',
    difficulty: 'Intermediate',
    focusArea: 'Low-Post Power & Zero-Step Elasticity',
    equipment: 'Basketball Rim & Ball',
    durationMinutes: 10,
    setsReps: '4 sets x 5 reps/side',
    procedure:
      'Set up with back to basket at low block. Catch a pass, drop-step deeply with baseline foot, gather with two hands, and explode upwards off two feet for a rim touch or dunk without taking an extra dribble.',
    proTip:
      'Keep elbows out wide to protect the gather. Land on both feet simultaneously in a power squat stance before launching.',
  },
  {
    id: 'drill-bb-4',
    name: 'Continuous Backboard Reactive Tap Jump',
    sport: 'Basketball',
    category: 'Footwork & Plant',
    difficulty: 'Advanced',
    focusArea: 'Repeat Vertical Power & Quick Rebound',
    equipment: 'Backboard / Wall Target',
    durationMinutes: 8,
    setsReps: '4 sets x 6 continuous taps',
    procedure:
      'Stand directly beneath the backboard. Jump and tap the backboard at max reach with both hands. Upon landing, immediately spring back up with minimal ground contact time, repeating consecutively.',
    proTip:
      'Focus on stiff ankle rebounds. Minimize knee collapse and spend less than 0.25s touching the ground between jumps.',
  },

  // VOLLEYBALL DRILLS
  {
    id: 'drill-vb-1',
    name: '4-Step Outside Hitter Spike Approach',
    sport: 'Volleyball',
    category: 'Technique & Approach',
    difficulty: 'Intermediate',
    focusArea: 'Approach Timing, Double Arm Swing, & Spike Reach',
    equipment: 'Volleyball Net',
    durationMinutes: 15,
    setsReps: '6 sets x 3 max approach jumps',
    procedure:
      'Start outside the court (Left-Right-Left-Right for righties). Take slow directional step 1, accelerated step 2, dynamic long penultimate step 3 with full backswing, and hard block plant step 4, swinging both arms overhead into spike position.',
    proTip:
      'Sync the lowest dip of your arm backswing precisely with the heel strike of your penultimate foot.',
  },
  {
    id: 'drill-vb-2',
    name: 'Middle Blocker Lateral Shift & Penetration Jump',
    sport: 'Volleyball',
    category: 'Agility & Reaction',
    difficulty: 'Intermediate',
    focusArea: 'Lateral Crossover & Net Penetration',
    equipment: 'Net or Wall line',
    durationMinutes: 12,
    setsReps: '5 sets x 3 lateral block cycles',
    procedure:
      'Start in ready position at center net. Execute a fast 3-step dynamic crossover step to the right pin, plant hard, jump vertically without drifting into the net, and reach hands aggressively across the plane of the net.',
    proTip:
      'Pike your core slightly at the apex to press hands deeper across the net while preventing net violations.',
  },
  {
    id: 'drill-vb-3',
    name: 'Sprawl Defense to Fast Transition Spike',
    sport: 'Volleyball',
    category: 'Deceleration & Landing',
    difficulty: 'Advanced',
    focusArea: 'Floor Recovery to Explosive Takeoff Transition',
    equipment: 'Volleyball Mat / Court',
    durationMinutes: 12,
    setsReps: '4 sets x 3 reps',
    procedure:
      'Perform a defensive floor dive/sprawl touch on the 10ft line, pop up dynamically using hip thrust, backpedal 2 steps, and immediately launch into a full spike approach jump.',
    proTip:
      'Push off the floor with your palms in one fluid motion. Treat the recovery like an explosive burpee takeoff.',
  },

  // TRACK & FIELD / SPRINTS
  {
    id: 'drill-tf-1',
    name: 'Dynamic A-Skips & Power Bounds',
    sport: 'Track & Field',
    category: 'Footwork & Plant',
    difficulty: 'Beginner',
    focusArea: 'Hip Flexor Snap, Ankle Stiffness, & Triple Extension',
    equipment: 'Track or Open Turf (30m)',
    durationMinutes: 10,
    setsReps: '4 sets x 25m bounds',
    procedure:
      'Perform high-knee rhythmic A-skips with dorsiflexed toes for 15m, then transition directly into maximal horizontal-vertical power bounds with aggressive contralateral arm drives.',
    proTip:
      'Strike the track directly under your center of mass with a clawing motion, never overstriding out in front.',
  },
  {
    id: 'drill-tf-2',
    name: 'Flying 30m Max Velocity Sprint Drill',
    sport: 'Track & Field',
    category: 'Technique & Approach',
    difficulty: 'Advanced',
    focusArea: 'Top Speed Neuromuscular Recruitment',
    equipment: 'Cones & Stopwatch',
    durationMinutes: 15,
    setsReps: '4 reps with 3 min full rest',
    procedure:
      'Build speed smoothly over a 20m acceleration zone. Hit top speed exactly at cone 1 and maintain relaxed, upright, maximal velocity sprinting through the 30m fly zone without straining.',
    proTip:
      'Stay tall with neutral pelvis. Relax facial muscles and jaw to prevent upper body tension from slowing your cadence.',
  },
  {
    id: 'drill-tf-3',
    name: 'Continuous Hurdle Cadence Hops',
    sport: 'Track & Field',
    category: 'Explosive Power',
    difficulty: 'Intermediate',
    focusArea: 'Elastic Reactive Strength & Ground Force',
    equipment: '5 Mini Hurdles (12-18")',
    durationMinutes: 10,
    setsReps: '5 sets x 5 hurdle clearance hops',
    procedure:
      'Set 5 mini hurdles 3.5 feet apart. Bound through the hurdles with two-foot stiffness, bouncing like a superball without pausing or allowing heels to touch the track.',
    proTip:
      'Keep your torso locked upright. Pull knees up quickly toward chest rather than tucking heels behind.',
  },

  // SOCCER & FOOTBALL
  {
    id: 'drill-sc-1',
    name: '5-10-5 Pro Agility Shuttle with Deceleration Plant',
    sport: 'Soccer',
    category: 'Agility & Reaction',
    difficulty: 'Intermediate',
    focusArea: 'Change of Direction & Deceleration Brakes',
    equipment: '3 Cones (5 yards apart)',
    durationMinutes: 12,
    setsReps: '5 sets x 2 reps (alternating lead side)',
    procedure:
      'Straddle center cone. Sprint 5 yards to right cone, touch line with right hand, sprint 10 yards across to left cone, touch line with left hand, and sprint 5 yards through center cone.',
    proTip:
      'Lower your center of gravity before changing directions. Keep your plant foot outside your frame to generate lateral push.',
  },
  {
    id: 'drill-sc-2',
    name: 'Crowded Box Header Takeoff & Landing Drill',
    sport: 'Soccer',
    category: 'Explosive Power',
    difficulty: 'Intermediate',
    focusArea: 'Single-Leg Knee Drive in Traffic & Controlled Landing',
    equipment: 'Soccer Ball on Rope / Cross Target',
    durationMinutes: 10,
    setsReps: '4 sets x 4 jump headers',
    procedure:
      'Start with a 2-step curved run to simulate corner kick delivery. Take off single-legged with high driving opposite knee for aerial protection, head ball at highest point, and land balanced on two feet.',
    proTip:
      'Engage your abdominal wall before neck contact to transfer full torso power through the ball.',
  },
  {
    id: 'drill-sc-3',
    name: 'Zigzag Cone Cut & Burst Acceleration',
    sport: 'Soccer',
    category: 'Footwork & Plant',
    difficulty: 'Beginner',
    focusArea: 'Cutting Sharpness & Acceleration Re-Engagement',
    equipment: '6 Cones in Slalom Pattern',
    durationMinutes: 10,
    setsReps: '4 sets x 3 runs',
    procedure:
      'Arrange 6 cones in a zigzag 5m apart at 60-degree angles. Sprint to cone 1, plant outside foot with sharp deceleration cut, instantly explode toward cone 2, repeating through all cones.',
    proTip:
      'Drop your inside shoulder toward the new direction as you plant to initiate seamless weight transfer.',
  },

  // TENNIS & RACKET SPORTS
  {
    id: 'drill-tn-1',
    name: 'Split-Step Dynamic Trigger to Overhead Smash Jump',
    sport: 'Tennis',
    category: 'Technique & Approach',
    difficulty: 'Intermediate',
    focusArea: 'Reactive Hop to Scissor-Kick Smash Takeoff',
    equipment: 'Tennis Court / Racket',
    durationMinutes: 12,
    setsReps: '4 sets x 5 overhead jump reps',
    procedure:
      'Perform baseline split-step landing on balls of feet. On audio/visual cue, sprint backward at 45 degrees, plant rear foot, and execute a scissor-kick jumping smash with high contact point.',
    proTip:
      'Switch your feet cleanly in mid-air so your front foot lands forward to absorb landing and step into the court.',
  },
  {
    id: 'drill-tn-2',
    name: 'Baseline Figure-8 Lateral Slide & Push',
    sport: 'Tennis',
    category: 'Agility & Reaction',
    difficulty: 'Beginner',
    focusArea: 'Lateral Agility, Hip Stamina, & Quick Recovery',
    equipment: '2 Cones 4m apart',
    durationMinutes: 10,
    setsReps: '3 sets x 30 sec work / 30 sec rest',
    procedure:
      'Weave around 2 baseline cones in a figure-8 path using low, fast lateral shuffle steps, always keeping chest and eyes facing forward toward the opponent net.',
    proTip:
      'Stay in deep athletic stance; your head height should remain perfectly level throughout the figure-8.',
  },

  // MULTISPORT & AGILITY POWER
  {
    id: 'drill-gen-1',
    name: 'Skater Lateral Power Bounds with Single-Leg Stick',
    sport: 'Agility & Power',
    category: 'Deceleration & Landing',
    difficulty: 'Beginner',
    focusArea: 'Lateral Elastic Power & Knee Joint Stability',
    equipment: 'Open Floor Space',
    durationMinutes: 8,
    setsReps: '4 sets x 8 bounds total',
    procedure:
      'Stand on right leg. Push laterally with max power to leap 5-6 feet to the left, landing softly on left leg in athletic single-leg squat. Stick and hold landing for 2 seconds before leaping back.',
    proTip:
      'Absorb landing into your hip and glute. Never let the knee cave inward (valgus collapse) on contact.',
  },
  {
    id: 'drill-gen-2',
    name: '4-Corner Reactive Cone Touch & Burst',
    sport: 'Agility & Power',
    category: 'Agility & Reaction',
    difficulty: 'Intermediate',
    focusArea: 'Multi-Directional Reaction Time & Core Braking',
    equipment: '4 Cones in 4x4m Square',
    durationMinutes: 10,
    setsReps: '4 sets x 20 sec reactive work',
    procedure:
      'Start in center of 4-cone box. React to partner calling cone number 1-4 or cycle clockwise, sprint/touch cone with hand, backpedal or slide back to center, and immediately burst to the next.',
    proTip:
      'Stay on the balls of your feet in center base; keep hands up and active like a defender.',
  },
  {
    id: 'drill-gen-3',
    name: 'Hexagon Footwork Elasticity Test Drill',
    sport: 'Agility & Power',
    category: 'Footwork & Plant',
    difficulty: 'Advanced',
    focusArea: 'High-Frequency Ankle Reaction & Proprioception',
    equipment: 'Hexagon Marked with Tape / Agility Grid',
    durationMinutes: 8,
    setsReps: '3 sets x 3 complete rotations',
    procedure:
      'Stand in center of 24-inch hexagon. Jump with both feet over side 1 and back to center, then side 2 and back, continuing clockwise for 3 complete rotations as fast as possible.',
    proTip:
      'Keep jumps compact and low to the ground. Minimal air time equals maximum speed.',
  },
];
