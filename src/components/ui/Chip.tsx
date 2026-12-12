import type { ButtonHTMLAttributes } from 'react';
import { motion } from 'motion/react';
import { cn } from '@/lib/cn';

type ChipProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-pressed'> & {
  active: boolean;
  /** When set, the active fill is a shared element that slides between chips with this layout id. */
  layoutId?: string;
};

/**
 * Tactile 3D chapter-set chip. Inactive: cream stationery card with warm bottom ledge.
 * Active: peach-coral tactile pill with sliding highlight fill.
 */
export function Chip({
  active,
  layoutId,
  className,
  type = 'button',
  children,
  ...rest
}: ChipProps) {
  return (
    <button
      type={type}
      aria-pressed={active}
      className={cn(
        'type-chip relative min-h-12 cursor-pointer rounded-md border-2 px-5 py-2.5 text-ink transition-[transform,box-shadow,background-color,border-color] duration-100 motion-reduce:transition-none',
        active
          ? 'border-coral-dark shadow-[0_4px_0_var(--color-coral-dark)] active:translate-y-[3px] active:shadow-[0_1px_0_var(--color-coral-dark)]'
          : 'border-hairline bg-surface shadow-[0_4px_0_var(--color-hairline)] hover:border-coral/60 hover:bg-coral/10 active:translate-y-[3px] active:shadow-[0_1px_0_var(--color-hairline)]',
        !layoutId && active && 'bg-coral',
        className,
      )}
      {...rest}
    >
      {layoutId && active && (
        <motion.span
          layoutId={layoutId}
          aria-hidden="true"
          className="absolute inset-0 rounded-[calc(var(--radius-md)-2px)] bg-coral"
          transition={{ type: 'spring', stiffness: 460, damping: 34 }}
        />
      )}
      <span className="relative">{children}</span>
    </button>
  );
}
