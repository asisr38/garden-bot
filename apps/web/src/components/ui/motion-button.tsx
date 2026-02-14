import type { ButtonHTMLAttributes, PropsWithChildren } from 'react';
import { motion } from 'framer-motion';

import { cn } from '../../lib/cn';

type NativeButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  | 'onDrag'
  | 'onDragStart'
  | 'onDragEnd'
  | 'onAnimationStart'
  | 'onAnimationEnd'
  | 'onAnimationIteration'
>;

interface MotionButtonProps extends PropsWithChildren, NativeButtonProps {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
}

const variantClasses: Record<NonNullable<MotionButtonProps['variant']>, string> = {
  primary: 'bg-accent text-white hover:brightness-105',
  secondary: 'bg-surfaceAlt text-ink hover:bg-accentSoft',
  ghost: 'bg-transparent text-ink hover:bg-accentSoft/70',
  danger: 'bg-danger text-white hover:brightness-105',
};

export const MotionButton = ({
  children,
  className,
  variant = 'primary',
  type = 'button',
  ...props
}: MotionButtonProps): JSX.Element => {
  return (
    <motion.button
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.15, ease: 'easeOut' }}
      type={type}
      className={cn(
        'inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 disabled:cursor-not-allowed disabled:opacity-60',
        variantClasses[variant],
        className,
      )}
      {...props}
    >
      {children}
    </motion.button>
  );
};
