import { Slot } from '@radix-ui/react-slot';
import { cn } from '@/lib/utils';

const LOOKS = {
  main: 'bg-plate text-panel hover:bg-plate/85',
  plain: 'bg-panel text-plate hover:bg-storm'
};

/** The game's one button: a printed label with a black rule. */
export function GameButton({
  look = 'main',
  asChild = false,
  className,
  ...props
}: React.ComponentProps<'button'> & {
  look?: keyof typeof LOOKS;
  asChild?: boolean;
}) {
  const Comp = asChild ? Slot : 'button';
  return (
    <Comp
      className={cn(
        'border-plate ease-snap inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border-2 px-5 py-2 text-base leading-tight font-extrabold transition-[transform,background-color] duration-200 active:scale-95 disabled:opacity-50 motion-reduce:transition-none',
        LOOKS[look],
        className
      )}
      {...props}
    />
  );
}
