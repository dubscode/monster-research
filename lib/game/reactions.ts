export const REACTIONS = [
  'Nice one!',
  'Whoa!',
  'Uh-oh.',
  'So close!',
  'Hmm...',
  'Good game!'
] as const;
type Reaction = (typeof REACTIONS)[number];

/** The last reaction from each seat. `n` tells a repeat from an old one. */
type SentReaction = { text: Reaction; n: number };
export type Reactions = [SentReaction | null, SentReaction | null];

export function isReaction(value: unknown): value is Reaction {
  return REACTIONS.includes(value as Reaction);
}
