import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';

import logo from '../../assets/logo.svg';

const SPLASH_KEY = 'garden-bot-splash-seen';

export const SplashScreen = (): JSX.Element => {
  const [visible, setVisible] = useState(() => sessionStorage.getItem(SPLASH_KEY) !== 'true');

  useEffect(() => {
    if (!visible) {
      return;
    }

    const timer = window.setTimeout(() => {
      setVisible(false);
      sessionStorage.setItem(SPLASH_KEY, 'true');
    }, 520);

    return () => {
      window.clearTimeout(timer);
    };
  }, [visible]);

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="pointer-events-none fixed inset-0 z-[100] grid place-items-center bg-base/95 backdrop-blur-sm"
        >
          <motion.img
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.03 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            src={logo}
            alt="Garden Bot"
            className="h-12 w-auto"
          />
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
};
