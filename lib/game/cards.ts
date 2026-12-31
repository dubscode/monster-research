export const TYPES = ['candy', 'dream', 'cosmic', 'wild', 'storm'] as const;
export type MonsterType = (typeof TYPES)[number];

/** Each type beats the next one, and the last beats the first. */
export function beats(attacker: MonsterType, defender: MonsterType) {
  return TYPES[(TYPES.indexOf(attacker) + 1) % TYPES.length] === defender;
}

export const TYPE_INFO: Record<
  MonsterType,
  { name: string; cereal: string; plan: string; beatsBecause: string }
> = {
  candy: {
    name: 'Candy',
    cereal: 'Clusters',
    plan: 'Heal up and pop bubbles. Hard to knock out.',
    beatsBecause: 'A sugar rush keeps Dream awake.'
  },
  dream: {
    name: 'Dream',
    cereal: 'Flakes',
    plan: 'Put enemies to sleep and draw extra cards.',
    beatsBecause: 'Dreams are bigger than Cosmic space.'
  },
  cosmic: {
    name: 'Cosmic',
    cereal: 'Hoops',
    plan: 'Scout for cards, then zap from far away.',
    beatsBecause: 'Meteors flatten the Wild.'
  },
  wild: {
    name: 'Wild',
    cereal: 'Puffs',
    plan: 'Guard each other and cheer the team on.',
    beatsBecause: 'Deep roots hold on in a Storm.'
  },
  storm: {
    name: 'Storm',
    cereal: 'Crisps',
    plan: 'Strike fast, before they are ready.',
    beatsBecause: 'Rain melts Candy.'
  }
};

export const ABILITIES = {
  guard: { name: 'Guard', text: 'Enemies must attack this monster first.' },
  quick: { name: 'Quick', text: 'Can attack on the turn you play it.' },
  bubble: { name: 'Bubble', text: 'Blocks the first hit it takes.' },
  zap: { name: 'Zap', text: 'When you play it, deal 2 damage to any enemy.' },
  heal: { name: 'Heal', text: 'When you play it, you get 3 hearts back.' },
  cheer: {
    name: 'Cheer',
    text: 'When you play it, your other monsters get +1 power.'
  },
  scout: { name: 'Scout', text: 'When you play it, draw a card.' },
  nap: {
    name: 'Nap',
    text: 'When you play it, an enemy monster sleeps through its next turn.'
  }
} as const;
export type Ability = keyof typeof ABILITIES;

export type Card = {
  id: string;
  name: string;
  type: MonsterType;
  cost: number;
  power: number;
  health: number;
  ability?: Ability;
  copies: 1 | 2;
  legendary?: true;
  line: string;
};

type CardRow = [
  id: string,
  name: string,
  cost: number,
  power: number,
  health: number,
  ability: Ability | null,
  copies: 1 | 2,
  line: string
];

const SET: Record<MonsterType, CardRow[]> = {
  candy: [
    [
      'bouncy-bloppler',
      'Bouncy Bloppler',
      1,
      1,
      1,
      'bubble',
      2,
      'Boing. Boing. Boing. It never gets old.'
    ],
    [
      'pipkin-poppernook',
      'Pipkin Poppernook',
      2,
      2,
      2,
      'heal',
      2,
      'Smells like birthday cake. Always.'
    ],
    [
      'whimsical-fluffernut',
      'Whimsical Fluffernut',
      2,
      2,
      3,
      null,
      2,
      'Surfs on sprinkles. Do not lick.'
    ],
    [
      'chocomupple',
      'ChocoMupple',
      3,
      2,
      4,
      'guard',
      2,
      'Crunchy outside. Brave inside.'
    ],
    [
      'blobblegum-zyrgula',
      'Blobblegum Zyrgula',
      3,
      3,
      3,
      'nap',
      2,
      'Step in its sticky trap and you are stuck.'
    ],
    [
      'marshmallow-monstersaur',
      'Marshmallow Monstersaur',
      4,
      5,
      4,
      null,
      2,
      'Breathes fire to toast itself.'
    ],
    [
      'bubblegum-globetrotter',
      'Bubblegum Globetrotter',
      4,
      4,
      4,
      'bubble',
      2,
      'Has rolled around the world twice.'
    ],
    [
      'bumblebubble-behemoth',
      'Bumblebubble Behemoth',
      5,
      4,
      6,
      'guard',
      2,
      'One bubble for every joke it knows.'
    ],
    [
      'gloopy-glittergulp',
      'Gloopy Glittergulp',
      3,
      4,
      3,
      null,
      1,
      'Swallowed a jewelry box. No regrets.'
    ],
    [
      'bubble-burster',
      'Bubble Burster',
      5,
      5,
      4,
      'zap',
      1,
      'Can hear a balloon from a mile away.'
    ],
    [
      'bubblegum-behemoth',
      'Bubblegum Behemoth',
      6,
      5,
      6,
      'guard',
      1,
      'Big enough to have its own weather.'
    ],
    [
      'bubblegum-juggernaut',
      'Bubblegum Juggernaut',
      7,
      7,
      7,
      'heal',
      1,
      'You cannot chew your way out of this one.'
    ]
  ],
  dream: [
    [
      'gigglewisp-spookster',
      'Gigglewisp Spookster',
      1,
      1,
      1,
      'bubble',
      2,
      'Says boo, then says sorry.'
    ],
    [
      'quixotic-quandor',
      'Quixotic Quandor',
      2,
      2,
      2,
      'scout',
      2,
      'Knows the end of your dream already.'
    ],
    [
      'glimmer-glopnarg',
      'Glimmer Glopnarg',
      2,
      2,
      3,
      'nap',
      2,
      'One look and you are daydreaming.'
    ],
    [
      'lumos-elusivus',
      'Lumos Elusivus',
      3,
      3,
      3,
      'scout',
      2,
      'Follow the glow. Maybe.'
    ],
    [
      'cuddleclaw-mothmellow',
      'Cuddleclaw Mothmellow',
      3,
      3,
      4,
      'heal',
      2,
      'Tucks in everyone, even its enemies.'
    ],
    [
      'flibbergidget-glimmerknob',
      'Flibbergidget Glimmerknob',
      4,
      5,
      4,
      null,
      2,
      'Hums a tune nobody can remember.'
    ],
    [
      'fizzlewhisk-tumbleglow',
      'Fizzlewhisk Tumbleglow',
      4,
      4,
      4,
      'bubble',
      2,
      'Best pranks happen after bedtime.'
    ],
    [
      'elderglow-luminoid',
      'Elderglow Luminoid',
      5,
      4,
      6,
      'guard',
      2,
      'Older than nighttime.'
    ],
    [
      'whispring-willowisp',
      'Whispring Willowisp',
      3,
      4,
      4,
      null,
      1,
      'Runs on moonlight. Literally on it.'
    ],
    [
      'luminaut-lullabloom',
      'Luminaut Lullabloom',
      5,
      5,
      5,
      'nap',
      1,
      'Its lullaby has never lost a match.'
    ],
    [
      'polychrome-prestophantom',
      'Polychrome PrestoPhantom',
      6,
      6,
      5,
      'bubble',
      1,
      'Now you see it. Now it sees you.'
    ],
    [
      'chrono-caterwauler',
      'Chrono Caterwauler',
      7,
      7,
      7,
      'nap',
      1,
      'Its roar can stop a clock.'
    ]
  ],
  cosmic: [
    [
      'nebula-nibbler',
      'Nebula Nibbler',
      1,
      2,
      1,
      null,
      2,
      'Ate a small moon once. Tasted like toast.'
    ],
    [
      'nebulark-doodlefinch',
      'Nebulark Doodlefinch',
      2,
      2,
      2,
      'scout',
      2,
      'Draws new constellations when bored.'
    ],
    [
      'quantum-quasarling',
      'Quantum Quasarling',
      2,
      3,
      2,
      null,
      2,
      'Is it here or there? Yes.'
    ],
    [
      'quirktopus-nebulon',
      'Quirktopus Nebulon',
      3,
      3,
      3,
      'scout',
      2,
      'Eight arms, nine ideas.'
    ],
    [
      'starry-mesmerling',
      'Starry Mesmerling',
      3,
      3,
      3,
      'nap',
      2,
      'Its wings show tomorrow night.'
    ],
    [
      'fractal-frenzied-fenrir',
      'Fractal Frenzied Fenrir',
      4,
      5,
      3,
      'quick',
      2,
      'Chases its tail through three dimensions.'
    ],
    [
      'sir-glomblor',
      'Sir Glomblor',
      4,
      4,
      4,
      'zap',
      2,
      'Juggles stars. Drops some on purpose.'
    ],
    [
      'nebulaphant-luminara',
      'Nebulaphant Luminara',
      5,
      4,
      6,
      'guard',
      2,
      'Never forgets a galaxy.'
    ],
    [
      'quasar-quokka',
      'Quasar Quokka',
      3,
      3,
      3,
      'cheer',
      1,
      'The happiest thing in outer space.'
    ],
    [
      'glimmering-gobblegorgon',
      'Glimmering Gobblegorgon',
      5,
      5,
      4,
      'zap',
      1,
      'Hiccups at the speed of light.'
    ],
    [
      'galaxor-mirthquake',
      'Galaxor Mirthquake',
      6,
      7,
      6,
      null,
      1,
      'When it laughs, planets wobble.'
    ],
    [
      'celestial-serenphin',
      'Celestial Serenphin',
      7,
      7,
      7,
      'scout',
      1,
      'Sings and new stars show up to listen.'
    ]
  ],
  wild: [
    [
      'twinkletooth-tumblewisp',
      'Twinkletooth Tumblewisp',
      1,
      1,
      2,
      null,
      2,
      'Good luck in a very small package.'
    ],
    [
      'snickerwhirl-chirpdragon',
      'Snickerwhirl Chirpdragon',
      2,
      3,
      2,
      null,
      2,
      'Turns invisible when it giggles.'
    ],
    [
      'glumboon-sprighthopper',
      'Glumboon Sprighthopper',
      2,
      2,
      2,
      'cheer',
      2,
      'Every hop is a drum beat.'
    ],
    [
      'prismadillo',
      'Prismadillo',
      3,
      2,
      4,
      'guard',
      2,
      'Its armor bounces back your stare.'
    ],
    [
      'electravine-sproutina',
      'ElectraVine Sproutina',
      3,
      3,
      2,
      'zap',
      2,
      'Please do not hug the plant.'
    ],
    [
      'whimsy-wartle',
      'Whimsy Wartle',
      4,
      4,
      5,
      null,
      2,
      'Bubble bath champion, ten years running.'
    ],
    [
      'wobbling-wyrm',
      'The Wobbling Wyrm',
      4,
      4,
      3,
      'quick',
      2,
      'Surfs in. Splashes everyone. Surfs out.'
    ],
    [
      'cuddlebristle-chortler',
      'Cuddlebristle Chortler',
      5,
      4,
      6,
      'guard',
      2,
      'The hug you cannot get past.'
    ],
    [
      'glimmer-glomp',
      'Glimmer Glomp',
      3,
      3,
      4,
      'heal',
      1,
      'King of one very nice puddle.'
    ],
    [
      'fungusaur-fantasia',
      'Fungusaur Fantasia',
      5,
      4,
      5,
      'cheer',
      1,
      'The mushrooms are its best friends.'
    ],
    [
      'gigantura-lumina',
      'Gigantura Lumina',
      6,
      5,
      7,
      'heal',
      1,
      'The whole reef swims to say hello.'
    ],
    [
      'clatterscale-pyroclops',
      'Clatterscale Pyroclops',
      7,
      8,
      6,
      'zap',
      1,
      'Dances on lava. The lava is nervous.'
    ]
  ],
  storm: [
    [
      'zany-zephyrling',
      'Zany Zephyrling',
      1,
      1,
      1,
      'quick',
      2,
      'It took your hat. It is wearing your hat.'
    ],
    [
      'whirlwind-wobblekin',
      'Whirlwind Wobblekin',
      2,
      3,
      2,
      null,
      2,
      'A cloud that skipped cloud school.'
    ],
    [
      'frostbloom-fluffersprite',
      'Frostbloom Fluffersprite',
      2,
      2,
      2,
      'nap',
      2,
      'Its snowflakes come with a snooze button.'
    ],
    [
      'zapploid-zaggler',
      'Zapploid Zaggler',
      3,
      2,
      2,
      'zap',
      2,
      'Eats thunderbolt stew for breakfast.'
    ],
    [
      'whimsical-weatherglide',
      'Whimsical Weatherglide',
      3,
      2,
      3,
      'quick',
      2,
      'Here comes the sun. And hail.'
    ],
    [
      'aetherwhisker-poppet',
      'Aetherwhisker Poppet',
      4,
      3,
      4,
      'cheer',
      2,
      'Hope with whiskers on.'
    ],
    [
      'fizzlepop-frostling',
      'Fizzlepop Frostling',
      4,
      4,
      5,
      null,
      2,
      'Paints the northern lights on weekends.'
    ],
    [
      'snowsquall-wuffler',
      'Snowsquall Wuffler',
      5,
      4,
      6,
      'guard',
      2,
      'Blizzards calm down when it sits.'
    ],
    [
      'cacophonous-chromajet',
      'Cacophonous Chromajet',
      3,
      3,
      2,
      'quick',
      1,
      'You hear the rainbow before you see it.'
    ],
    [
      'zephyrial-quirkwhirl',
      'Zephyrial Quirkwhirl',
      5,
      5,
      3,
      'quick',
      1,
      'Tells riddles while it runs you over.'
    ],
    [
      'blazing-syclonix',
      'Blazing Syclonix',
      6,
      5,
      5,
      'zap',
      1,
      'Half hurricane, half campfire.'
    ],
    [
      'gigastrid',
      'Gigastrid',
      7,
      6,
      6,
      'quick',
      1,
      'Storms ask it for permission.'
    ]
  ]
};

const LEGENDARY_COST = 7;

export const CARDS: Card[] = TYPES.flatMap((type) =>
  SET[type].map(
    ([id, name, cost, power, health, ability, copies, line]): Card => ({
      id,
      name,
      type,
      cost,
      power,
      health,
      ...(ability && { ability }),
      copies,
      ...(cost === LEGENDARY_COST && { legendary: true as const }),
      line
    })
  )
);

const byId = new Map(CARDS.map((card) => [card.id, card]));

export function getCard(id: string): Card {
  const card = byId.get(id);
  if (!card) throw new Error(`Unknown card: ${id}`);
  return card;
}

export function deckCards(type: MonsterType) {
  return CARDS.filter((card) => card.type === type).toSorted(
    (a, b) => a.cost - b.cost
  );
}

export function isMonsterType(value: unknown): value is MonsterType {
  return TYPES.includes(value as MonsterType);
}
