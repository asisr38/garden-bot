import type { PropsWithChildren } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface ModalProps extends PropsWithChildren {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
}

export const Modal = ({ open, title, subtitle, onClose, children }: ModalProps): JSX.Element => {
  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 8 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="w-full max-w-md rounded-2xl border border-slate-200/80 bg-surface p-5 shadow-panel dark:border-slate-700/70"
            onClick={(event) => event.stopPropagation()}
          >
            <header className="mb-4">
              <h3 className="font-heading text-lg font-semibold text-ink">{title}</h3>
              {subtitle ? <p className="text-sm text-muted">{subtitle}</p> : null}
            </header>
            {children}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
};
