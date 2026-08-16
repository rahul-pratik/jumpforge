import { ExerciseItem } from '../type';

export interface SportMatchGoal {
  id: string;
  sport: string;
  title: string;
  description: string;
  category: 'Match Objective' | 'In-Game Skill' | 'Aerial Duel' | 'Explosive Action' | 'Scoring Play';
  targetCount?: number;
  unit?: string;
  proTip: string;
  suggestedDrill: string;
  completed?: boolean;
  isCustom?: boolean;
}

export interface SportProfileDefinition {
  sportKey: string;
  displayName: string;
  icon: string;
  matchGoals: SportMatchGoal[];
  sportDrills: {
    name: string;
    sets: number;
    reps: string;
    equipment: string;
    procedure: string;
    proTip: string;
  }[];
}

export const SPORT_DEFINITIONS: Record<string, SportProfileDefinition> = {
  basketball: {
    sportKey: 'basketball',
    displayName: 'Basketball',
    icon: '🏀',
    matchGoals: [
      {
        id: 'bb-goal-1',
        sport: 'Basketball',
        title: 'Dunk 5 times today in match or open run',
        description: 'Flush 5 rim-grazes, breakaway jams, or putback dunks during live gameplay.',
        category: 'Match Objective',
        targetCount: 5,
        unit: 'dunks',
        proTip: 'Plant aggressively into your penultimate step and drive both arms skyward for maximum rim elevation.',
        suggestedDrill: '2-Step Penultimate Drop Step Rim Touches (4 sets × 3 max jumps)',
      },
      {
        id: 'bb-goal-2',
        sport: 'Basketball',
        title: 'Win 6 offensive rebound battles at peak rim reach',
        description: 'High-point contested boards over defenders at the apex of your vertical jump.',
        category: 'Aerial Duel',
        targetCount: 6,
        unit: 'rebounds',
        proTip: 'Anticipate the rim angle early and explode from a quick spring-loaded stance with zero hesitation.',
        suggestedDrill: 'Backboard Tap & Repeat Reactive Jumps (3 sets × 6 reps)',
      },
      {
        id: 'bb-goal-3',
        sport: 'Basketball',
        title: 'Block 3 shots at apex elevation',
        description: 'Time defensive shot contests to swat or deflect ball releases at your highest jump point.',
        category: 'In-Game Skill',
        targetCount: 3,
        unit: 'blocks',
        proTip: 'Stay discipline on pump fakes; jump second to contest at peak reach with straight verticality.',
        suggestedDrill: 'Lateral Slide into Immediate Vertical Block Jump (4 sets × 4 reps/side)',
      },
      {
        id: 'bb-goal-4',
        sport: 'Basketball',
        title: 'Execute 4 explosive step-back jump shots',
        description: 'Create separation with a rapid deceleration push-off and elevate high over the defender.',
        category: 'Explosive Action',
        targetCount: 4,
        unit: 'jump shots',
        proTip: 'Drop your hips quickly on the plant step and use tendon recoil for effortless lift.',
        suggestedDrill: 'Hard Deceleration Plant to Step-Back Jump (3 sets × 5 reps)',
      },
      {
        id: 'bb-goal-5',
        sport: 'Basketball',
        title: 'Complete 3 fastbreak transition rim attacks',
        description: 'Shatter transition defense with full-court sprint approach and explosive finish above the rim.',
        category: 'Scoring Play',
        targetCount: 3,
        unit: 'rim attacks',
        proTip: 'Convert horizontal sprint momentum directly into vertical lift by leaning back slightly on plant.',
        suggestedDrill: 'Full-Court Sprint to Running Vertical Rim Touch (4 sets × 2 reps)',
      },
    ],
    sportDrills: [
      {
        name: 'Penultimate Approach Rim Grabs',
        sets: 4,
        reps: '3 reps / side',
        equipment: 'Basketball Hoop / Rim',
        procedure: 'Take a 3-step rhythm approach (left-right-left for 2-foot or right-left for 1-foot). Drive arms backward and snap forward at plant to touch or grab the rim with both hands.',
        proTip: 'Keep the penultimate stride long and low, and make the final block foot short and punchy.',
      },
      {
        name: 'Drop-Step Power Jumps with Ball',
        sets: 3,
        reps: '5 reps / side',
        equipment: 'Basketball',
        procedure: 'Start with back to basket at the low block. Drop step aggressively toward the hoop, load both hips, and explode straight up to touch the backboard or dunk.',
        proTip: 'Power comes from hip rotation and forceful foot plant into the hardwood.',
      },
      {
        name: 'Reactive Rebound Tip & Putback Jumps',
        sets: 3,
        reps: '6 continuous reps',
        equipment: 'Basketball & Backboard',
        procedure: 'Throw ball off the backboard, jump to catch or tap it at peak elevation, land and immediately re-jump with minimal ground contact time to put it in.',
        proTip: 'Minimize knee bend on subsequent jumps; rely on ankle and Achilles elastic spring.',
      },
    ],
  },

  football: {
    sportKey: 'football',
    displayName: 'Football / Soccer',
    icon: '⚽',
    matchGoals: [
      {
        id: 'fb-goal-1',
        sport: 'Football / Soccer',
        title: 'Score 2 header goals today in match',
        description: 'Attack cross deliveries or set pieces in the penalty box to power 2 header goals into the net.',
        category: 'Scoring Play',
        targetCount: 2,
        unit: 'header goals',
        proTip: 'Time your leap to contact the ball right at the apex of your jump while driving forehead through the center of the ball.',
        suggestedDrill: 'Cross Delivery Timing Leaps & Header Finishes (4 sets × 4 reps)',
      },
      {
        id: 'fb-goal-2',
        sport: 'Football / Soccer',
        title: 'Win 5 aerial duels against defenders',
        description: 'Out-jump opposing center-backs on long goal kicks, corners, and midfield aerial balls.',
        category: 'Aerial Duel',
        targetCount: 5,
        unit: 'aerial duels',
        proTip: 'Establish body leverage early with your upper body and explode vertically before the opponent can jump.',
        suggestedDrill: 'Contested Header Box Jumps (3 sets × 5 reps with partner or toss)',
      },
      {
        id: 'fb-goal-3',
        sport: 'Football / Soccer',
        title: 'Execute 3 clearing defensive headers in the box',
        description: 'Clear opposing high crosses safely away from danger area with maximum vertical elevation.',
        category: 'In-Game Skill',
        targetCount: 3,
        unit: 'clearing headers',
        proTip: 'Head the bottom half of the ball upward and toward the touchlines for maximum clearance distance.',
        suggestedDrill: 'Vertical Clearing Header Jumps off Inward Crosses (4 sets × 3 reps)',
      },
      {
        id: 'fb-goal-4',
        sport: 'Football / Soccer',
        title: 'Win 4 50/50 aerial contested balls from goal kicks',
        description: 'Dominate midfield distribution by soaring above opponents on drop-kicks and clearances.',
        category: 'Aerial Duel',
        targetCount: 4,
        unit: 'aerial duels',
        proTip: 'Track the ball trajectory early and time a 2-step running approach jump to maximize reach.',
        suggestedDrill: 'Running Approach High-Point Header Touches (3 sets × 4 reps)',
      },
      {
        id: 'fb-goal-5',
        sport: 'Football / Soccer',
        title: 'Deliver 3 explosive leaping diving headers',
        description: 'Attack near-post or far-post low-to-mid crosses with full horizontal and vertical commitment.',
        category: 'Scoring Play',
        targetCount: 3,
        unit: 'diving headers',
        proTip: 'Launch horizontally with full body extension and snap your neck through the ball.',
        suggestedDrill: 'Plyo Mat Diving Header Leaps (3 sets × 3 reps)',
      },
    ],
    sportDrills: [
      {
        name: 'Soccer Aerial Duel High-Point Drill',
        sets: 4,
        reps: '4 jumps',
        equipment: 'Soccer Ball / High Target',
        procedure: 'Start 5 yards outside the 18-yard box. Have a partner cross high or throw ball upward. Time a 3-step running approach, explode up off one or two feet, and head the ball firmly into target corner.',
        proTip: 'Keep eyes open through contact and use your core and neck muscles to redirect momentum.',
      },
      {
        name: 'Box Jump to Lateral Header Deceleration',
        sets: 3,
        reps: '5 reps / side',
        equipment: '24" Plyo Box + Ball',
        procedure: 'Explode onto a 24" plyo box, immediately head a tossed ball at peak jump, and land softly with knees tracking over toes.',
        proTip: 'Absorb the landing softly on balls of feet before stepping down.',
      },
      {
        name: 'Single-Leg Takeoff Soccer Power Jumps',
        sets: 3,
        reps: '4 reps / leg',
        equipment: 'Cones',
        procedure: 'Sprint 3 strides, plant lead foot firmly into the ground, and drive trailing knee upward to 90 degrees for maximum header reach.',
        proTip: 'Knee drive of the non-takeoff leg generates up to 20% of your total vertical momentum.',
      },
    ],
  },

  volleyball: {
    sportKey: 'volleyball',
    displayName: 'Volleyball',
    icon: '🏐',
    matchGoals: [
      {
        id: 'vb-goal-1',
        sport: 'Volleyball',
        title: 'Deliver 6 bounce spike kills over the net tape',
        description: 'Soar above opposing blockers and hammer 6 kill spikes down into the opponent 10-foot court.',
        category: 'Scoring Play',
        targetCount: 6,
        unit: 'spike kills',
        proTip: 'Accelerate your 4-step approach; convert forward speed into vertical lift with a low penultimate plant.',
        suggestedDrill: '4-Step Spike Approach to Max Reach Touch (4 sets × 4 reps)',
      },
      {
        id: 'vb-goal-2',
        sport: 'Volleyball',
        title: 'Execute 4 roof block stops against outside hitters',
        description: 'Penetrate hands deep over the net tape at peak jump elevation to shut down opposing spikes.',
        category: 'Aerial Duel',
        targetCount: 4,
        unit: 'roof blocks',
        proTip: 'Press hands and wrists over the net rather than reaching straight up to take away angles.',
        suggestedDrill: 'Lateral Swing Block Footwork into Max Jump (4 sets × 4 reps/side)',
      },
      {
        id: 'vb-goal-3',
        sport: 'Volleyball',
        title: 'Complete 5 maximal float or jump-serve takeoffs',
        description: 'Launch aggressive jump-serves contacting the ball at highest reach with crisp top spin or float.',
        category: 'In-Game Skill',
        targetCount: 5,
        unit: 'jump serves',
        proTip: 'Toss consistently 3-4 feet in front of your hitting shoulder and chase it with explosive strides.',
        suggestedDrill: 'Jump Serve Approach & Arm-Swing Snaps (3 sets × 5 reps)',
      },
      {
        id: 'vb-goal-4',
        sport: 'Volleyball',
        title: 'Win 3 pipe-attack back-row kills behind 10-foot line',
        description: 'Take off behind the attack line with explosive forward-vertical launch to spike past the block.',
        category: 'Scoring Play',
        targetCount: 3,
        unit: 'pipe kills',
        proTip: 'Take off before the 10-foot line and let your mid-air momentum carry you over the court.',
        suggestedDrill: 'Broad Jump into High Spike Reach (3 sets × 4 reps)',
      },
    ],
    sportDrills: [
      {
        name: 'Volleyball Swing Block Penetration Jumps',
        sets: 4,
        reps: '4 reps / side',
        equipment: 'Net / Target Line',
        procedure: 'Start in middle blocker ready stance. Crossover step left or right, swing arms violently upward, and jump to penetrate hands 8 inches over the net tape.',
        proTip: 'Keep core tight and avoid touching the net tape with your stomach or arms on descent.',
      },
      {
        name: '3-Step Approach Spike Jump to Box',
        sets: 3,
        reps: '5 reps',
        equipment: '30" Plyo Box',
        procedure: 'Perform full volleyball left-right-left (or right-left-right) approach and land softly atop a 30" plyo box in a balanced quarter squat.',
        proTip: 'Focus on aggressive arm swing synchronization at the instant your block foot touches.',
      },
    ],
  },

  track: {
    sportKey: 'track',
    displayName: 'Track & Field',
    icon: '🏃',
    matchGoals: [
      {
        id: 'tf-goal-1',
        sport: 'Track & Field',
        title: 'Hit target runway takeoff mark with max penultimate speed',
        description: 'Execute full-approach takeoff without stuttering, converting horizontal sprint into vertical lift.',
        category: 'Match Objective',
        targetCount: 4,
        unit: 'clean takeoffs',
        proTip: 'Lower center of gravity slightly on penultimate step without dropping sprint velocity.',
        suggestedDrill: 'Full Runway 8-Stride Acceleration to Takeoff Board (4 sets × 2 reps)',
      },
      {
        id: 'tf-goal-2',
        sport: 'Track & Field',
        title: 'Clear 4 high-jump bar attempts at target height',
        description: 'Arch cleanly over bar with aggressive knee drive and head-shoulder drop.',
        category: 'In-Game Skill',
        targetCount: 4,
        unit: 'bar clearances',
        proTip: 'Drive inside knee up toward opposite shoulder at takeoff to induce automatic rotational tilt.',
        suggestedDrill: 'Curved Approach J-Curve High Jumps (4 sets × 3 reps)',
      },
      {
        id: 'tf-goal-3',
        sport: 'Track & Field',
        title: 'Complete 5 explosive hurdle clearances with zero hesitation',
        description: 'Snap lead leg up and trail leg fast over hurdle crossbars maintaining sprint rhythm.',
        category: 'Explosive Action',
        targetCount: 5,
        unit: 'hurdle sets',
        proTip: 'Cut step into hurdle takeoff rather than jumping; treat the hurdle as an extended stride.',
        suggestedDrill: 'Hurdle Mobility & Lead-Leg Snap Drills (3 sets × 5 hurdles)',
      },
    ],
    sportDrills: [
      {
        name: 'Penultimate Step Transition Runways',
        sets: 4,
        reps: '3 approaches',
        equipment: 'Track / Flat Runway',
        procedure: 'Sprint 6 strides smoothly, lower hips on stride 5, and punch the takeoff foot flat into the ground on stride 6 with violent knee drive.',
        proTip: 'Takeoff foot should strike the ground slightly in front of your hips in a active clawing motion.',
      },
    ],
  },

  tennis: {
    sportKey: 'tennis',
    displayName: 'Tennis / Badminton / Pickleball',
    icon: '🎾',
    matchGoals: [
      {
        id: 'tn-goal-1',
        sport: 'Tennis / Racket Sports',
        title: 'Hit 5 overhead jump-smash winners at full extension',
        description: 'Leap backward/upward to intercept deep defensive lobs and smash winners into open court.',
        category: 'Scoring Play',
        targetCount: 5,
        unit: 'jump smashes',
        proTip: 'Turn sideways early and execute a scissor-kick switch in mid-air to generate torque.',
        suggestedDrill: 'Scissor-Kick Overhead Smash Jumps (4 sets × 4 reps)',
      },
      {
        id: 'tn-goal-2',
        sport: 'Tennis / Racket Sports',
        title: 'Reach 6 deep baseline lobs with explosive leaping retrieves',
        description: 'Sprint back and leap at apex contact to keep ball in play or hit offensive overheads.',
        category: 'In-Game Skill',
        targetCount: 6,
        unit: 'retrievals',
        proTip: 'Push off back leg with explosive hip drive and hit ball at maximum racquet extension.',
        suggestedDrill: 'Backpedal to Scissor-Kick Jump Touch (3 sets × 5 reps)',
      },
      {
        id: 'tn-goal-3',
        sport: 'Tennis / Racket Sports',
        title: 'Execute 4 jumping drive volleys inside the service box',
        description: 'Cut off floating balls with forward leaping drive volleys that give opponents zero reaction time.',
        category: 'Explosive Action',
        targetCount: 4,
        unit: 'drive volleys',
        proTip: 'Step forward aggressively into the court and meet the ball above shoulder height.',
        suggestedDrill: 'Forward Split-Step into Leap Volley (4 sets × 3 reps)',
      },
    ],
    sportDrills: [
      {
        name: 'Tennis Scissor-Kick Overhead Smash Drill',
        sets: 3,
        reps: '6 reps',
        equipment: 'Racquet / Court',
        procedure: 'Split step at net, backpedal 3 quick crossover steps, jump off back foot, switch legs in mid-air (scissor kick), and land balanced on front foot.',
        proTip: 'The mid-air scissor kick enables smooth shoulder rotation and protects lower back from hyperextension.',
      },
    ],
  },

  americanFootball: {
    sportKey: 'americanFootball',
    displayName: 'American Football / Rugby',
    icon: '🏈',
    matchGoals: [
      {
        id: 'af-goal-1',
        sport: 'American Football / Rugby',
        title: 'High-point 3 contested jump catches in endzone',
        description: 'Elevate over defensive backs or safeties to secure deep passes at apex height.',
        category: 'Scoring Play',
        targetCount: 3,
        unit: 'high-point catches',
        proTip: 'Attack the ball with extended fingertips at top of leap; protect ball immediately on way down.',
        suggestedDrill: 'Redzone Fade High-Point Jump Catches (4 sets × 3 reps)',
      },
      {
        id: 'af-goal-2',
        sport: 'American Football / Rugby',
        title: 'Win 4 line-out or kickoff aerial contest reaches',
        description: 'Launch skyward to win critical possession on aerial kicks and line-outs.',
        category: 'Aerial Duel',
        targetCount: 4,
        unit: 'line-out wins',
        proTip: 'Coordinate takeoff timing with support lifters or time individual leap off sprint momentum.',
        suggestedDrill: 'Vertical Catch & Tuck Jumps (3 sets × 5 reps)',
      },
      {
        id: 'af-goal-3',
        sport: 'American Football / Rugby',
        title: 'Execute 3 explosive leaping tackle evasions in open field',
        description: 'Hurdle or side-hop low ankle tackles with reactive explosiveness.',
        category: 'Explosive Action',
        targetCount: 3,
        unit: 'tackle evasions',
        proTip: 'Load single leg and push horizontally with aggressive knee tuck over defender.',
        suggestedDrill: 'Lateral Hurdle Leap to Sprint Burst (3 sets × 4 reps)',
      },
    ],
    sportDrills: [
      {
        name: 'Contested High-Point Ball Catch Jumps',
        sets: 4,
        reps: '3 reps / side',
        equipment: 'Football / Target',
        procedure: 'Run 10-yard corner route, track high ball, leap vertically at 45-degree angle, snatch ball at peak extension, and tuck securely while landing.',
        proTip: 'Secure the ball with diamond hand grip before your feet touch the turf.',
      },
    ],
  },

  martialArts: {
    sportKey: 'martialArts',
    displayName: 'Martial Arts / Combat',
    icon: '🥋',
    matchGoals: [
      {
        id: 'ma-goal-1',
        sport: 'Martial Arts / Combat',
        title: 'Land 4 clean flying switch-kicks or jumping knees',
        description: 'Explode off front foot with rapid hip switch in mid-air to land flying strikes on target.',
        category: 'Scoring Play',
        targetCount: 4,
        unit: 'flying strikes',
        proTip: 'Fling non-striking knee up first to generate height, then whip hips to unleash strike.',
        suggestedDrill: 'Flying Knee Elevation Jumps on Heavy Bag (4 sets × 4 reps)',
      },
      {
        id: 'ma-goal-2',
        sport: 'Martial Arts / Combat',
        title: 'Execute 5 explosive level-change takedown explosions',
        description: 'Drop hips in an instant and explode horizontally across opponent legs.',
        category: 'Explosive Action',
        targetCount: 5,
        unit: 'takedown bursts',
        proTip: 'Drive lead knee across the mat with powerful rear leg drive and head up.',
        suggestedDrill: 'Penetration Step Deep Lunges to Explosive Drive (3 sets × 6 reps)',
      },
    ],
    sportDrills: [
      {
        name: 'Flying Knee & Switch-Kick Vertical Power Jumps',
        sets: 3,
        reps: '5 reps / side',
        equipment: 'Heavy Bag / Pads',
        procedure: 'In fight stance, take half-step, drive rear knee up to chest while launching off lead leg, and strike target at peak leap.',
        proTip: 'Keep hands up to guard chin even during explosive mid-air strike.',
      },
    ],
  },

  general: {
    sportKey: 'general',
    displayName: 'Athletics & General Sport',
    icon: '⚡',
    matchGoals: [
      {
        id: 'gen-goal-1',
        sport: 'Athletics',
        title: 'Execute 5 maximal explosive in-game leaps today',
        description: 'Unleash full vertical and horizontal power during decisive match or practice plays.',
        category: 'Match Objective',
        targetCount: 5,
        unit: 'explosive leaps',
        proTip: 'Commit 100% force into your ground plant and let tendon elasticity launch your momentum.',
        suggestedDrill: 'Maximal Effort Approach Jumps to Target (4 sets × 3 reps)',
      },
      {
        id: 'gen-goal-2',
        sport: 'Athletics',
        title: 'Win 6 high-intensity aerial / physical battles in match',
        description: 'Dominate 50/50 contested plays and transition moments with superior athletic elevation.',
        category: 'Aerial Duel',
        targetCount: 6,
        unit: 'aerial battles',
        proTip: 'Anticipate play trajectory 1 second before the pack and explode upwards first.',
        suggestedDrill: 'Reactive Box Drop Jumps with Rapid Arm Drive (3 sets × 5 reps)',
      },
      {
        id: 'gen-goal-3',
        sport: 'Athletics',
        title: 'Deliver 3 match-winning athletic highlights',
        description: 'Execute high-speed decelerations into explosive jump finishes when the game is on the line.',
        category: 'Explosive Action',
        targetCount: 3,
        unit: 'highlight plays',
        proTip: 'Stay relaxed through shoulders and face; tense muscles slow down fast explosive twitch.',
        suggestedDrill: 'Contrast Sprint (10m) into Immediate High Vertical Leap (3 sets × 3 reps)',
      },
    ],
    sportDrills: [
      {
        name: 'Multi-Directional Sprint to Jump Takeoff',
        sets: 4,
        reps: '3 reps / side',
        equipment: 'Cones',
        procedure: 'Sprint forward 5m, plant on right foot, cut 45 degrees left, sprint 3m, and launch into a maximal 2-foot vertical jump touch.',
        proTip: 'Absorb landing softly with hips back and knees bent at 90 degrees.',
      },
    ],
  },
};

/**
 * Intelligently finds the best matching sport definition for any custom user string
 */
export function getSportProfile(userSportInput?: string): SportProfileDefinition {
  if (!userSportInput) return SPORT_DEFINITIONS.basketball;

  const clean = userSportInput.toLowerCase().trim();

  if (
    clean.includes('basket') ||
    clean.includes('hoop') ||
    clean.includes('dunk') ||
    clean.includes('nba') ||
    clean.includes('point guard') ||
    clean.includes('shooting guard') ||
    clean.includes('forward') ||
    clean.includes('center')
  ) {
    return SPORT_DEFINITIONS.basketball;
  }

  if (
    clean.includes('foot') ||
    clean.includes('socc') ||
    clean.includes('futbol') ||
    clean.includes('striker') ||
    clean.includes('winger') ||
    clean.includes('defender') ||
    clean.includes('goalie') ||
    clean.includes('goalkeeper')
  ) {
    return SPORT_DEFINITIONS.football;
  }

  if (clean.includes('volley') || clean.includes('spik') || clean.includes('libero') || clean.includes('setter')) {
    return SPORT_DEFINITIONS.volleyball;
  }

  if (
    clean.includes('track') ||
    clean.includes('high jump') ||
    clean.includes('long jump') ||
    clean.includes('triple jump') ||
    clean.includes('hurdle') ||
    clean.includes('sprint')
  ) {
    return SPORT_DEFINITIONS.track;
  }

  if (
    clean.includes('american football') ||
    clean.includes('rugby') ||
    clean.includes('nfl') ||
    clean.includes('receiver') ||
    clean.includes('cornerback')
  ) {
    return SPORT_DEFINITIONS.americanFootball;
  }

  if (
    clean.includes('tennis') ||
    clean.includes('badminton') ||
    clean.includes('pickle') ||
    clean.includes('squash') ||
    clean.includes('padel') ||
    clean.includes('racket')
  ) {
    return SPORT_DEFINITIONS.tennis;
  }

  if (
    clean.includes('martial') ||
    clean.includes('mma') ||
    clean.includes('taekwondo') ||
    clean.includes('kickbox') ||
    clean.includes('karate') ||
    clean.includes('muay') ||
    clean.includes('judo') ||
    clean.includes('combat') ||
    clean.includes('boxing')
  ) {
    return SPORT_DEFINITIONS.martialArts;
  }

  // Generate dynamic custom profile with the user's exact sport name!
  const customSportName = userSportInput.trim();
  return {
    sportKey: 'custom',
    displayName: customSportName,
    icon: '⚡',
    matchGoals: [
      {
        id: `custom-goal-1-${Date.now()}`,
        sport: customSportName,
        title: `Execute 5 maximal explosive plays in today's ${customSportName} match`,
        description: `Unleash full vertical and horizontal power during decisive ${customSportName} game situations.`,
        category: 'Match Objective',
        targetCount: 5,
        unit: 'plays',
        proTip: `Commit 100% force into your ground plant and let tendon elasticity launch your momentum in ${customSportName}.`,
        suggestedDrill: '2-Step Penultimate Approach Jumps (4 sets × 3 max jumps)',
      },
      {
        id: `custom-goal-2-${Date.now()}`,
        sport: customSportName,
        title: `Win 6 high-intensity aerial & physical battles in ${customSportName}`,
        description: `Dominate contested plays and fast transition moments with superior athletic elevation.`,
        category: 'Aerial Duel',
        targetCount: 6,
        unit: 'contests',
        proTip: 'Anticipate play trajectory early and explode upwards with forceful knee and arm drive.',
        suggestedDrill: 'Reactive Box Drop Jumps with Rapid Arm Drive (3 sets × 5 reps)',
      },
      {
        id: `custom-goal-3-${Date.now()}`,
        sport: customSportName,
        title: `Score or finish 3 highlight athletic plays in today's ${customSportName} session`,
        description: `Deliver game-breaking explosive moves when the match is on the line.`,
        category: 'Scoring Play',
        targetCount: 3,
        unit: 'highlights',
        proTip: 'Stay relaxed through shoulders; tense muscles slow down fast explosive twitch velocity.',
        suggestedDrill: 'Sprint into Immediate High Vertical Leap (3 sets × 3 reps)',
      },
    ],
    sportDrills: [
      {
        name: `${customSportName} Explosive Penultimate Jump Drill`,
        sets: 4,
        reps: '4 reps / side',
        equipment: 'Court / Field Target',
        procedure: `Take a 3-step aggressive approach suited for ${customSportName}, plant lead foot with low hips, and explode vertically with full double arm swing.`,
        proTip: 'Keep ground contact time under 0.20 seconds to maximize stretch-shortening cycle elasticity.',
      },
    ],
  };
}

/**
 * Loads sport goal completion status from localStorage
 */
export function loadSportGoalsStatus(): Record<string, boolean> {
  try {
    const data = localStorage.getItem('jumpforge_sport_goals_status');
    if (data) return JSON.parse(data);
  } catch (e) {
    console.error('Error loading sport goals status:', e);
  }
  return {};
}

/**
 * Saves sport goal completion status to localStorage
 */
export function saveSportGoalsStatus(status: Record<string, boolean>): void {
  try {
    localStorage.setItem('jumpforge_sport_goals_status', JSON.stringify(status));
  } catch (e) {
    console.error('Error saving sport goals status:', e);
  }
}

/**
 * Converts a sport drill into an ExerciseItem for today's workout or weekly schedule
 */
export function createExerciseFromSportDrill(drill: {
  name: string;
  sets: number;
  reps: string;
  equipment: string;
  procedure: string;
  proTip: string;
}): ExerciseItem {
  return {
    id: `ex-sport-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    name: drill.name,
    sets: drill.sets,
    reps: drill.reps,
    completed: false,
    procedure: drill.procedure,
    proTip: drill.proTip,
  };
}
