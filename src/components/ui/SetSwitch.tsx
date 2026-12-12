import { useState } from 'react';
import { motion } from 'motion/react';
import { Chip } from '@/components/ui/Chip';
import { Icon } from '@/components/ui/Icon';
import { UI_TEXT } from '@/config/site';
import { cn } from '@/lib/cn';

export type SwitchSet = {
  /** Value of the `?set=` query parameter, for example `3-4`. */
  param: string;
  label: string;
};

type SetSwitchProps = {
  sets: SwitchSet[];
  /** Selected `param`, or null while nothing is chosen. */
  activeParam: string | null;
  onChange: (param: string) => void;
  /** Accessible name of the group. */
  label: string;
};

/**
 * Chapter/set switcher:
 * - Before a set is chosen: displays all tactile set chips clearly.
 * - Once a set is chosen: collapses down to ONLY the currently active chip to save vertical space
 *   (other sets live in the collapsible left sidebar dropdown, or click the active chip to swap).
 */
export function SetSwitch({ sets, activeParam, onChange, label }: SetSwitchProps) {
  const [expanded, setExpanded] = useState(false);
  const activeSet = sets.find((set) => set.param === activeParam) ?? null;

  if (!activeSet) {
    return (
      <div role="group" aria-label={label} className="flex flex-wrap justify-center gap-3">
        {sets.map((set) => (
          <Chip
            key={set.param}
            layoutId="set-chip"
            active={false}
            className="whitespace-nowrap max-sm:grow"
            onClick={() => onChange(set.param)}
          >
            {set.label}
          </Chip>
        ))}
      </div>
    );
  }

  return (
    <div role="group" aria-label={label} className="flex flex-col items-center gap-2.5">
      <button
        type="button"
        aria-pressed="true"
        aria-expanded={expanded}
        onClick={() => setExpanded((value) => !value)}
        className="tactile-btn-coral type-body inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-pill px-5 py-2 font-semibold whitespace-nowrap"
      >
        <span>{activeSet.label}</span>
        <Icon
          name="chevron-down"
          size={17}
          className={cn(
            'transition-transform duration-200 motion-reduce:transition-none',
            expanded && 'rotate-180',
          )}
        />
      </button>

      {expanded && (
        <motion.div
          initial={{ opacity: 0, y: -6, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
          className="tactile-card-sm flex flex-wrap justify-center gap-2 rounded-lg p-2.5"
        >
          <span className="sr-only">{UI_TEXT.switchSet}</span>
          {sets
            .filter((set) => set.param !== activeParam)
            .map((set) => (
              <button
                key={set.param}
                type="button"
                aria-pressed="false"
                onClick={() => {
                  setExpanded(false);
                  onChange(set.param);
                }}
                className="tactile-btn-outline type-caption min-h-10 cursor-pointer rounded-pill px-4 py-1.5 font-semibold whitespace-nowrap"
              >
                {set.label}
              </button>
            ))}
        </motion.div>
      )}
    </div>
  );
}
