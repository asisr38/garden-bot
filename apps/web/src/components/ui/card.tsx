import type { PropsWithChildren } from 'react';
import { motion } from 'framer-motion';

import { cn } from '../../lib/cn';

interface CardProps extends PropsWithChildren {
  className?: string;
  interactive?: boolean;
}

export const Card = ({ children, className, interactive = false }: CardProps): JSX.Element => {
  return (
    <motion.section
      whileHover={interactive ? { y: -2 } : undefined}
      transition={{ duration: 0.18 }}
      className={cn(
        'rounded-2xl border border-slate-200/70 bg-surface/85 p-5 shadow-panel backdrop-blur dark:border-slate-700/60',
        interactive ? 'hover:shadow-panelHover' : '',
        className,
      )}
    >
      {children}
    </motion.section>
  );
};
