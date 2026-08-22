export interface SportOption {
  id: string;
  name: string;
  category: 'Court' | 'Field' | 'Track & Gym' | 'Racket' | 'Combat & Other';
  icon: string;
  description: string;
  primaryMetric: 'standingVert' | 'runningVert' | 'standingHoriz' | 'runningHoriz';
}

export const SPORTS_LIST: SportOption[] = [
  {
    id: 'none_fitness',
    name: 'None (Pure Vertical & Fitness)',
    category: 'Track & Gym',
    icon: '⚡',
    description: 'No specific sport — pure focus on maximal vertical jump, speed & athletic power',
    primaryMetric: 'standingVert',
  },
  {
    id: 'basketball',
    name: 'Basketball',
    category: 'Court',
    icon: '🏀',
    description: 'Rim attacks, rebounds, and block height',
    primaryMetric: 'runningVert',
  },
  {
    id: 'volleyball',
    name: 'Volleyball',
    category: 'Court',
    icon: '🏐',
    description: 'Spike reach, block penetration, and lateral quickness',
    primaryMetric: 'standingVert',
  },
  {
    id: 'track_field',
    name: 'Track & Field / Sprints',
    category: 'Track & Gym',
    icon: '🏃',
    description: 'Explosive start power, long jump, and triple jump',
    primaryMetric: 'standingHoriz',
  },
  {
    id: 'football_soccer',
    name: 'Football (Soccer)',
    category: 'Field',
    icon: '⚽',
    description: 'Aerial headers, explosive sprints, and goalkeeper saves',
    primaryMetric: 'runningVert',
  },
  {
    id: 'american_football',
    name: 'American Football',
    category: 'Field',
    icon: '🏈',
    description: 'Combine broad & vertical jump, burst acceleration',
    primaryMetric: 'standingVert',
  },
  {
    id: 'rugby',
    name: 'Rugby',
    category: 'Field',
    icon: '🏉',
    description: 'Lineout jumping, collision drive, and breakaway speed',
    primaryMetric: 'standingVert',
  },
  {
    id: 'gymnastics_calisthenics',
    name: 'Gymnastics & Calisthenics',
    category: 'Track & Gym',
    icon: '🤸',
    description: 'Tumbling height, relative strength, and power-to-weight',
    primaryMetric: 'standingVert',
  },
  {
    id: 'tennis_racket',
    name: 'Tennis',
    category: 'Racket',
    icon: '🎾',
    description: 'Overhead smash reach, split step quickness, and change of direction',
    primaryMetric: 'runningVert',
  },
  {
    id: 'badminton',
    name: 'Badminton',
    category: 'Racket',
    icon: '🏸',
    description: 'Jump smashes, lunges, and rapid directional shifts',
    primaryMetric: 'runningVert',
  },
  {
    id: 'baseball_softball',
    name: 'Baseball / Softball',
    category: 'Field',
    icon: '⚾',
    description: 'Wall jumps, sprint bursts, and rotational torque',
    primaryMetric: 'runningHoriz',
  },
  {
    id: 'combat_mma',
    name: 'Combat Sports & MMA',
    category: 'Combat & Other',
    icon: '🥋',
    description: 'Explosive takedown shots, hip power, and reactive agility',
    primaryMetric: 'standingHoriz',
  },
  {
    id: 'handball',
    name: 'Handball',
    category: 'Court',
    icon: '🤾',
    description: 'Jump shots over the wall, fast break acceleration',
    primaryMetric: 'runningVert',
  },
  {
    id: 'cricket',
    name: 'Cricket',
    category: 'Field',
    icon: '🏏',
    description: 'Fast bowling jump-off, boundary catches, running between wickets',
    primaryMetric: 'runningHoriz',
  },
  {
    id: 'general_athletics',
    name: 'General Athletics & Fitness',
    category: 'Track & Gym',
    icon: '⚡',
    description: 'All-around athletic development, plyometrics, and power',
    primaryMetric: 'standingVert',
  },
];
