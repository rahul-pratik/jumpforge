export interface SportMatchGoal {
  id: string;
  sport: string;
  sportIcon?: string;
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
  matchGoals: SportMatchGoal[]; // Exactly 2 goals per sport
}

export const SPORT_DEFINITIONS: Record<string, SportProfileDefinition> = {
  none_fitness: {
    sportKey: 'none_fitness',
    displayName: 'Pure Vertical & Fitness',
    icon: '⚡',
    matchGoals: [
      {
        id: 'fit-goal-1',
        sport: 'Pure Vertical & Fitness',
        sportIcon: '⚡',
        title: 'Complete 10 maximal vertical jump apex touches',
        description: 'Execute 10 full-intent, high-velocity vertical jumps reaching for your absolute peak height target.',
        category: 'Explosive Action',
        targetCount: 10,
        unit: 'max jumps',
        proTip: 'Rest 45-60 seconds between jumps to allow complete CNS and ATP-CP recovery for maximum output.',
        suggestedDrill: 'Sub-Max Penultimate Approach into Maximal Reach Touches (5 sets × 2 reps)',
      },
      {
        id: 'fit-goal-2',
        sport: 'Pure Vertical & Fitness',
        sportIcon: '⚡',
        title: 'Establish a new personal record or test peak jump metric',
        description: 'Warm up thoroughly and register an official test attempt on standing vertical, running vert, or broad jump.',
        category: 'Match Objective',
        targetCount: 1,
        unit: 'PR attempt',
        proTip: 'Ensure a long, progressive warm-up with ankle stiffness and hip activation drills before testing.',
        suggestedDrill: 'Progressive Intensity Approach Jumps & Calisthenic Potentiation (3 sets × 1 max test)',
      },
    ],
  },

  basketball: {
    sportKey: 'basketball',
    displayName: 'Basketball',
    icon: '🏀',
    matchGoals: [
      {
        id: 'bb-goal-1',
        sport: 'Basketball',
        sportIcon: '🏀',
        title: 'Dunk or rim-graze 5 times today in match or open run',
        description: 'Flush 5 rim-grazes, breakaway jams, or putback dunks during live gameplay.',
        category: 'Match Objective',
        targetCount: 5,
        unit: 'dunks/touches',
        proTip: 'Plant aggressively into your penultimate step and drive both arms skyward for maximum rim elevation.',
        suggestedDrill: '2-Step Penultimate Drop Step Rim Touches (4 sets × 3 max jumps)',
      },
      {
        id: 'bb-goal-2',
        sport: 'Basketball',
        sportIcon: '🏀',
        title: 'Win 6 offensive rebound battles at peak rim reach',
        description: 'High-point contested boards over defenders at the apex of your vertical jump.',
        category: 'Aerial Duel',
        targetCount: 6,
        unit: 'rebounds',
        proTip: 'Anticipate the rim angle early and explode from a quick spring-loaded stance with zero hesitation.',
        suggestedDrill: 'Backboard Tap & Repeat Reactive Jumps (3 sets × 6 reps)',
      },
    ],
  },

  football: {
    sportKey: 'football',
    displayName: 'Football (Soccer)',
    icon: '⚽',
    matchGoals: [
      {
        id: 'fb-goal-1',
        sport: 'Football (Soccer)',
        sportIcon: '⚽',
        title: 'Score 2 header goals or box finishes today',
        description: 'Attack cross deliveries or set pieces in the penalty box with explosive leaping headers.',
        category: 'Scoring Play',
        targetCount: 2,
        unit: 'header goals',
        proTip: 'Time your leap to contact the ball right at the apex of your jump while driving forehead through the center.',
        suggestedDrill: 'Cross Delivery Timing Leaps & Header Finishes (4 sets × 4 reps)',
      },
      {
        id: 'fb-goal-2',
        sport: 'Football (Soccer)',
        sportIcon: '⚽',
        title: 'Win 5 aerial duels against opposing defenders',
        description: 'Out-jump opposing center-backs on long goal kicks, corners, and midfield aerial balls.',
        category: 'Aerial Duel',
        targetCount: 5,
        unit: 'aerial duels',
        proTip: 'Establish body leverage early with your upper body and explode vertically before the opponent can jump.',
        suggestedDrill: 'Contested Header Box Jumps (3 sets × 5 reps)',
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
        sportIcon: '🏐',
        title: 'Deliver 6 bounce spike kills over the net tape',
        description: 'Soar above opposing blockers and hammer 6 kill spikes down into the opponent 10-foot court.',
        category: 'Scoring Play',
        targetCount: 6,
        unit: 'spike kills',
        proTip: 'Accelerate your approach; convert forward speed into vertical lift with a low penultimate plant.',
        suggestedDrill: '4-Step Spike Approach to Max Reach Touch (4 sets × 4 reps)',
      },
      {
        id: 'vb-goal-2',
        sport: 'Volleyball',
        sportIcon: '🏐',
        title: 'Execute 4 roof block stops against outside hitters',
        description: 'Penetrate hands deep over the net tape at peak jump elevation to shut down opposing spikes.',
        category: 'Aerial Duel',
        targetCount: 4,
        unit: 'roof blocks',
        proTip: 'Press hands and wrists over the net rather than reaching straight up to take away angles.',
        suggestedDrill: 'Lateral Swing Block Footwork into Max Jump (4 sets × 4 reps/side)',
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
        sportIcon: '🏃',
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
        sportIcon: '🏃',
        title: 'Clear 4 high-jump bar attempts or max bounds',
        description: 'Arch cleanly over bar or complete multi-jump bounds with explosive knee drive.',
        category: 'In-Game Skill',
        targetCount: 4,
        unit: 'clean bounds',
        proTip: 'Drive inside knee up toward opposite shoulder at takeoff to induce automatic rotational tilt.',
        suggestedDrill: 'Curved Approach J-Curve High Jumps (4 sets × 3 reps)',
      },
    ],
  },

  tennis: {
    sportKey: 'tennis',
    displayName: 'Tennis & Racket Sports',
    icon: '🎾',
    matchGoals: [
      {
        id: 'tn-goal-1',
        sport: 'Tennis & Racket',
        sportIcon: '🎾',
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
        sport: 'Tennis & Racket',
        sportIcon: '🎾',
        title: 'Intercept 6 short drop balls with explosive split-step burst',
        description: 'Explode forward off the split step to retrieve drop shots and pass the opponent at the net.',
        category: 'Explosive Action',
        targetCount: 6,
        unit: 'split-step bursts',
        proTip: 'Land on the balls of your feet during the opponent swing and immediately push in target direction.',
        suggestedDrill: 'Split Step to 3-Stride Forward Sprint Touch (4 sets × 4 reps)',
      },
    ],
  },

  badminton: {
    sportKey: 'badminton',
    displayName: 'Badminton',
    icon: '🏸',
    matchGoals: [
      {
        id: 'bd-goal-1',
        sport: 'Badminton',
        sportIcon: '🏸',
        title: 'Land 5 steep jump smash winners from rear court',
        description: 'Execute scissor-kick vertical jump smashes with high contact point to drill steep angle winners.',
        category: 'Scoring Play',
        targetCount: 5,
        unit: 'jump smashes',
        proTip: 'Catch the shuttlecock at the highest apex reachable before your head tilts back.',
        suggestedDrill: 'Rear Court Scissor Jump Smash Drills (4 sets × 4 reps)',
      },
      {
        id: 'bd-goal-2',
        sport: 'Badminton',
        sportIcon: '🏸',
        title: 'Intercept 6 net kills with rapid leaping lunges',
        description: 'Pounce on loose tumbling net shots with explosive forward bounding footwork.',
        category: 'Explosive Action',
        targetCount: 6,
        unit: 'net kills',
        proTip: 'Push off the rear heel explosively and extend racket arm fully prior to landing.',
        suggestedDrill: 'Forecourt Shadow Net Lunge Push-Offs (3 sets × 6 reps)',
      },
    ],
  },

  americanFootball: {
    sportKey: 'americanFootball',
    displayName: 'American Football & Rugby',
    icon: '🏈',
    matchGoals: [
      {
        id: 'af-goal-1',
        sport: 'American Football',
        sportIcon: '🏈',
        title: 'Catch 4 high-point contested passes above the defender',
        description: 'Elevate over cornerbacks or safeties to secure deep contested catches at maximum reach.',
        category: 'Aerial Duel',
        targetCount: 4,
        unit: 'high-point catches',
        proTip: 'Snatch the ball with extended fingertips at the apex before descending into ground contact.',
        suggestedDrill: 'High-Point Pass Reception off Vertical Plant (4 sets × 3 reps)',
      },
      {
        id: 'af-goal-2',
        sport: 'American Football',
        sportIcon: '🏈',
        title: 'Break away with 3 explosive first-step burst accelerations',
        description: 'Separate from coverage or burst through line of scrimmage holes with maximum drive.',
        category: 'Explosive Action',
        targetCount: 3,
        unit: 'burst plays',
        proTip: 'Maintain positive shin angle on first three strides to convert horizontal force without slipping.',
        suggestedDrill: '3-Point Stance 5m Burst Accelerations (4 sets × 3 reps)',
      },
    ],
  },

  martialArts: {
    sportKey: 'martialArts',
    displayName: 'Combat Sports & MMA',
    icon: '🥋',
    matchGoals: [
      {
        id: 'ma-goal-1',
        sport: 'Combat Sports & MMA',
        sportIcon: '🥋',
        title: 'Land 4 explosive flying or switch jumping strikes',
        description: 'Execute explosive flying knees, switch kicks, or leaping superman punches with precision.',
        category: 'Explosive Action',
        targetCount: 4,
        unit: 'jumping strikes',
        proTip: 'Drive off the lead hip and tuck the non-striking leg tight to the chest for balance.',
        suggestedDrill: 'Flying Knee & Switch-Kick Heavy Bag Explosions (4 sets × 4 reps)',
      },
      {
        id: 'ma-goal-2',
        sport: 'Combat Sports & MMA',
        sportIcon: '🥋',
        title: 'Execute 3 rapid level-change takedown burst shots',
        description: 'Drop hips instantly under opponent defense and drive through the hips with horizontal force.',
        category: 'Match Objective',
        targetCount: 3,
        unit: 'burst takedowns',
        proTip: 'Decelerate smoothly on lead knee slide and propel from the trailing power leg.',
        suggestedDrill: 'Penetration Step Takedown Shots (4 sets × 3 reps)',
      },
    ],
  },

  gymnastics: {
    sportKey: 'gymnastics',
    displayName: 'Gymnastics & Calisthenics',
    icon: '🤸',
    matchGoals: [
      {
        id: 'gym-goal-1',
        sport: 'Gymnastics & Calisthenics',
        sportIcon: '🤸',
        title: 'Stick 4 high-amplitude tumbling or box landings',
        description: 'Elevate into high flips, vaults, or jumps and absorb landing with zero balance step.',
        category: 'Match Objective',
        targetCount: 4,
        unit: 'stuck landings',
        proTip: 'Spot the ground early in flight and open the body to prepare knees and ankles for absorption.',
        suggestedDrill: 'High Box Drop to Stable Stick Landing (4 sets × 3 reps)',
      },
      {
        id: 'gym-goal-2',
        sport: 'Gymnastics & Calisthenics',
        sportIcon: '🤸',
        title: 'Complete 5 maximal explosive bar or ring muscle-up pulls',
        description: 'Generate violent hip pop and explosive pull to transition smoothly above the apparatus.',
        category: 'Explosive Action',
        targetCount: 5,
        unit: 'muscle-ups',
        proTip: 'Time the hip drive at the apex of the hollow-body arch to make the transition weightless.',
        suggestedDrill: 'Kipping Bar Pull to High Sternum Touch (4 sets × 3 reps)',
      },
    ],
  },

  handball: {
    sportKey: 'handball',
    displayName: 'Handball',
    icon: '🤾',
    matchGoals: [
      {
        id: 'hb-goal-1',
        sport: 'Handball',
        sportIcon: '🤾',
        title: 'Score 4 jump-shot goals over the 6m defensive wall',
        description: 'Take off outside the 9m line and release powerful shots at maximum vertical apex.',
        category: 'Scoring Play',
        targetCount: 4,
        unit: 'jump-shot goals',
        proTip: 'Hang at the apex by holding core tight before unleashing rotational shoulder whip.',
        suggestedDrill: '3-Step Approach Jump Shots over Defensive Dummy (4 sets × 3 reps)',
      },
      {
        id: 'hb-goal-2',
        sport: 'Handball',
        sportIcon: '🤾',
        title: 'Complete 3 fast-break transition finishes above goalkeeper',
        description: 'Sprint full court and leap horizontally/vertically into the goal crease for clean finish.',
        category: 'Explosive Action',
        targetCount: 3,
        unit: 'fastbreak finishes',
        proTip: 'Launch off single foot with maximum forward momentum and wait out the goalkeeper motion.',
        suggestedDrill: 'Single-Leg Runway Takeoff to In-Air Target Throw (3 sets × 4 reps)',
      },
    ],
  },

  cricket: {
    sportKey: 'cricket',
    displayName: 'Cricket',
    icon: '🏏',
    matchGoals: [
      {
        id: 'ck-goal-1',
        sport: 'Cricket',
        sportIcon: '🏏',
        title: 'Take 2 leaping boundary or slips catches',
        description: 'Elevate vertically or dive horizontally to snatch aerial catches cleanly.',
        category: 'Aerial Duel',
        targetCount: 2,
        unit: 'boundary catches',
        proTip: 'Track the ball in flight with soft knees and explode upward at the final 3 feet.',
        suggestedDrill: 'Boundary Leaping Catch & Tap-Back Drills (4 sets × 3 reps)',
      },
      {
        id: 'ck-goal-2',
        sport: 'Cricket',
        sportIcon: '🏏',
        title: 'Execute 5 maximal pace delivery gather jumps',
        description: 'Bound aggressively into the delivery stride with violent back-foot gather for peak pace.',
        category: 'Explosive Action',
        targetCount: 5,
        unit: 'delivery bounds',
        proTip: 'Drive front knee high toward the batsman to transfer runway momentum straight through the bowling crease.',
        suggestedDrill: 'Run-Up to Delivery Stride Bound (4 sets × 4 reps)',
      },
    ],
  },

  baseball: {
    sportKey: 'baseball',
    displayName: 'Baseball & Softball',
    icon: '⚾',
    matchGoals: [
      {
        id: 'bs-goal-1',
        sport: 'Baseball & Softball',
        sportIcon: '⚾',
        title: 'Make 2 leaping outfield wall catches or rob home runs',
        description: 'Time running stride to leap vertically and secure balls above the fence or glove reach.',
        category: 'Aerial Duel',
        targetCount: 2,
        unit: 'wall catches',
        proTip: 'Find the wall with your off-hand and use your legs to spring straight upward.',
        suggestedDrill: 'Wall Plant to Vertical Glove Reach (4 sets × 3 reps)',
      },
      {
        id: 'bs-goal-2',
        sport: 'Baseball & Softball',
        sportIcon: '⚾',
        title: 'Execute 4 explosive base-stealing jump starts',
        description: 'Explode laterally off lead foot with zero false-step to reach top speed immediately.',
        category: 'Explosive Action',
        targetCount: 4,
        unit: 'jump starts',
        proTip: 'Cross over lead leg with low hip height to maximize ground contact force.',
        suggestedDrill: 'Lead-Off Lateral Crossover Sprints (4 sets × 3 reps)',
      },
    ],
  },
};

/**
 * Match a single sport string to its definition
 */
export function getSingleSportProfile(userSportInput?: string): SportProfileDefinition {
  if (!userSportInput) return SPORT_DEFINITIONS.basketball;

  const clean = userSportInput.toLowerCase().trim();

  if (
    clean.includes('none') ||
    clean.includes('no sport') ||
    clean.includes('pure vertical') ||
    clean.includes('general fitness') ||
    clean.includes('fitness &')
  ) {
    return SPORT_DEFINITIONS.none_fitness;
  }

  if (
    clean.includes('basket') ||
    clean.includes('hoop') ||
    clean.includes('dunk') ||
    clean.includes('nba')
  ) {
    return SPORT_DEFINITIONS.basketball;
  }

  if (
    clean.includes('foot') ||
    clean.includes('socc') ||
    clean.includes('futbol') ||
    clean.includes('striker')
  ) {
    return SPORT_DEFINITIONS.football;
  }

  if (clean.includes('volley') || clean.includes('spik') || clean.includes('setter')) {
    return SPORT_DEFINITIONS.volleyball;
  }

  if (
    clean.includes('track') ||
    clean.includes('high jump') ||
    clean.includes('long jump') ||
    clean.includes('sprint')
  ) {
    return SPORT_DEFINITIONS.track;
  }

  if (
    clean.includes('american football') ||
    clean.includes('rugby') ||
    clean.includes('nfl')
  ) {
    return SPORT_DEFINITIONS.americanFootball;
  }

  if (clean.includes('badminton')) {
    return SPORT_DEFINITIONS.badminton;
  }

  if (
    clean.includes('tennis') ||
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
    clean.includes('combat') ||
    clean.includes('box') ||
    clean.includes('karate') ||
    clean.includes('judo')
  ) {
    return SPORT_DEFINITIONS.martialArts;
  }

  if (clean.includes('gymnast') || clean.includes('calisthenic')) {
    return SPORT_DEFINITIONS.gymnastics;
  }

  if (clean.includes('handball')) {
    return SPORT_DEFINITIONS.handball;
  }

  if (clean.includes('cricket')) {
    return SPORT_DEFINITIONS.cricket;
  }

  if (clean.includes('baseball') || clean.includes('softball')) {
    return SPORT_DEFINITIONS.baseball;
  }

  // Fallback custom profile with exactly 2 goals
  const customName = userSportInput.trim();
  return {
    sportKey: 'custom',
    displayName: customName,
    icon: '⚡',
    matchGoals: [
      {
        id: `custom-goal-1-${customName.toLowerCase().replace(/\s+/g, '-')}`,
        sport: customName,
        sportIcon: '⚡',
        title: `Execute 5 maximal explosive plays in today's ${customName} session`,
        description: `Unleash full vertical and horizontal power during decisive ${customName} moments.`,
        category: 'Match Objective',
        targetCount: 5,
        unit: 'plays',
        proTip: `Commit 100% force into your ground plant and let tendon elasticity launch your momentum.`,
        suggestedDrill: '2-Step Penultimate Approach Jumps (4 sets × 3 max jumps)',
      },
      {
        id: `custom-goal-2-${customName.toLowerCase().replace(/\s+/g, '-')}`,
        sport: customName,
        sportIcon: '⚡',
        title: `Win 6 high-intensity aerial & physical battles in ${customName}`,
        description: `Dominate contested plays and fast transition moments with superior athletic elevation.`,
        category: 'Aerial Duel',
        targetCount: 6,
        unit: 'contests',
        proTip: 'Anticipate play trajectory early and explode upwards with forceful knee and arm drive.',
        suggestedDrill: 'Reactive Box Drop Jumps with Rapid Arm Drive (3 sets × 5 reps)',
      },
    ],
  };
}

/**
 * Returns sport profile definitions for all sports the user plays (1 or more)
 */
export function getSportProfiles(userSportOrSports?: string | string[]): SportProfileDefinition[] {
  let sportNames: string[] = [];

  if (Array.isArray(userSportOrSports)) {
    sportNames = userSportOrSports;
  } else if (typeof userSportOrSports === 'string' && userSportOrSports.trim()) {
    sportNames = userSportOrSports.split(',').map((s) => s.trim()).filter(Boolean);
  }

  if (sportNames.length === 0) {
    return [SPORT_DEFINITIONS.none_fitness];
  }

  const profiles: SportProfileDefinition[] = [];
  const seenKeys = new Set<string>();

  for (const name of sportNames) {
    const prof = getSingleSportProfile(name);
    if (!seenKeys.has(prof.sportKey)) {
      seenKeys.add(prof.sportKey);
      profiles.push(prof);
    }
  }

  return profiles.length > 0 ? profiles : [SPORT_DEFINITIONS.none_fitness];
}

/**
 * Main compatibility function returning single sport definition or combined
 */
export function getSportProfile(userSportInput?: string): SportProfileDefinition {
  return getSingleSportProfile(userSportInput);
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
