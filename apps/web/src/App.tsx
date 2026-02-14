import { AnimatePresence } from 'framer-motion';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';

import { AppLayout } from './components/layout/app-layout';
import { AnimatedPage } from './components/ui/animated-page';
import { DeviceDetailPage } from './pages/device-detail-page';
import { DevicesPage } from './pages/devices-page';
import { LogsPage } from './pages/logs-page';
import { OfflinePage } from './pages/offline-page';
import { OverviewPage } from './pages/overview-page';
import { RulesPage } from './pages/rules-page';

export const App = (): JSX.Element => {
  const location = useLocation();

  return (
    <AppLayout>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route
            path="/"
            element={
              <AnimatedPage>
                <OverviewPage />
              </AnimatedPage>
            }
          />
          <Route
            path="/devices"
            element={
              <AnimatedPage>
                <DevicesPage />
              </AnimatedPage>
            }
          />
          <Route
            path="/devices/:id"
            element={
              <AnimatedPage>
                <DeviceDetailPage />
              </AnimatedPage>
            }
          />
          <Route
            path="/rules"
            element={
              <AnimatedPage>
                <RulesPage />
              </AnimatedPage>
            }
          />
          <Route
            path="/logs"
            element={
              <AnimatedPage>
                <LogsPage />
              </AnimatedPage>
            }
          />
          <Route
            path="/offline"
            element={
              <AnimatedPage>
                <OfflinePage />
              </AnimatedPage>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
    </AppLayout>
  );
};
