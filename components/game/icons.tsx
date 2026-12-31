import { ABILITIES, type Ability, type MonsterType } from '@/lib/game/cards';
import {
  BedSingle,
  Binoculars,
  Candy,
  CircleDashed,
  CloudLightning,
  HeartPlus,
  type LucideIcon,
  Megaphone,
  MoonStar,
  Orbit,
  Rabbit,
  Shield,
  Trees,
  Zap
} from 'lucide-react';

import { cn } from '@/lib/utils';

const TYPE_ICONS: Record<MonsterType, LucideIcon> = {
  candy: Candy,
  dream: MoonStar,
  cosmic: Orbit,
  wild: Trees,
  storm: CloudLightning
};

const ABILITY_ICONS: Record<Ability, LucideIcon> = {
  guard: Shield,
  quick: Rabbit,
  bubble: CircleDashed,
  zap: Zap,
  heal: HeartPlus,
  cheer: Megaphone,
  scout: Binoculars,
  nap: BedSingle
};

type IconProps = { className?: string };

export function TypeIcon({
  type,
  className
}: IconProps & { type: MonsterType }) {
  const Icon = TYPE_ICONS[type];
  return <Icon aria-hidden strokeWidth={2.5} className={className} />;
}

export function AbilityIcon({
  ability,
  className
}: IconProps & { ability: Ability }) {
  const Icon = ABILITY_ICONS[ability];
  return <Icon aria-hidden strokeWidth={2.5} className={className} />;
}

/** The ability as a printed mark: its icon with its word. */
export function AbilityMark({
  ability,
  className
}: IconProps & { ability: Ability }) {
  return (
    <span
      className={cn(
        'bg-plate text-panel inline-flex items-center gap-1 rounded-sm px-1.5 py-0.5 text-xs font-bold',
        className
      )}
    >
      <AbilityIcon ability={ability} className='size-3.5' />
      {ABILITIES[ability].name}
    </span>
  );
}
