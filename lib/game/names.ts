const TITLES = [
  'Captain',
  'Professor',
  'Doctor',
  'Agent',
  'Ranger',
  'Wizard',
  'Scout',
  'Chef',
  'Pilot',
  'Major',
  'Detective',
  'Coach'
];

const NAMES = [
  'Wobble',
  'Fizz',
  'Noodle',
  'Pickle',
  'Sparkle',
  'Waffle',
  'Zigzag',
  'Bonkers',
  'Nugget',
  'Gizmo',
  'Pancake',
  'Thunder',
  'Marbles',
  'Doodle',
  'Biscuit',
  'Comet',
  'Tater',
  'Whiskers',
  'Bubbles',
  'Turbo'
];

/** Players pick from these, so nobody types a real name. */
const PLAYER_NAMES = TITLES.flatMap((title) =>
  NAMES.map((name) => `${title} ${name}`)
);

export function isPlayerName(value: unknown): value is string {
  return PLAYER_NAMES.includes(value as string);
}

export function randomName(random: () => number = Math.random) {
  return PLAYER_NAMES[Math.floor(random() * PLAYER_NAMES.length)];
}
