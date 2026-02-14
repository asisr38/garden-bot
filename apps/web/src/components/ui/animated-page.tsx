import type { PropsWithChildren } from 'react';
import { motion } from 'framer-motion';

export const AnimatedPage = ({ children }: PropsWithChildren): JSX.Element => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className="space-y-5"
    >
      {children}
    </motion.div>
  );
};
