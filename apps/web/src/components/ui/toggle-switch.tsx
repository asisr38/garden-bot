import { motion } from 'framer-motion';

import { cn } from '../../lib/cn';

interface ToggleSwitchProps {
  enabled: boolean;
  onChange: (nextState: boolean) => void;
  label: string;
}

export const ToggleSwitch = ({ enabled, onChange, label }: ToggleSwitchProps): JSX.Element => {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      aria-label={label}
      onClick={() => onChange(!enabled)}
      className={cn(
        'relative inline-flex h-7 w-12 items-center rounded-full p-1 transition',
        enabled ? 'bg-accent/90' : 'bg-slate-300 dark:bg-slate-700',
      )}
    >
      <motion.span
        layout
        transition={{ type: 'spring', stiffness: 500, damping: 34 }}
        className={cn('h-5 w-5 rounded-full bg-white shadow', enabled ? 'translate-x-5' : 'translate-x-0')}
      />
    </button>
  );
};
