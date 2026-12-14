import { Suspense, lazy } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AdminShell } from '@/components/layout';
import { Skeleton } from '@/components/ui';
import { useAuthStore } from '@/store/authStore';

const OperationsPage = lazy(() => import('@/pages/OperationsPage'));
const BookingsPage = lazy(() => import('@/pages/BookingsPage'));
const OverviewPage = lazy(() => import('@/pages/OverviewPage'));
const LoginPage = lazy(() => import('@/pages/LoginPage'));
const DashboardPage = lazy(() => import('@/pages/DashboardPage'));
const CrowdPage = lazy(() => import('@/pages/CrowdPage'));
const AlertsPage = lazy(() => import('@/pages/AlertsPage'));
const IncidentsPage = lazy(() => import('@/pages/IncidentsPage'));
const CctvPage = lazy(() => import('@/pages/CctvPage'));
const PlaybackPage = lazy(() => import('@/pages/PlaybackPage'));
const CameraHealthPage = lazy(() => import('@/pages/CameraHealthPage'));
const QueuePage = lazy(() => import('@/pages/QueuePage'));
const SlotsPage = lazy(() => import('@/pages/SlotsPage'));
const CampaignsPage = lazy(() => import('@/pages/CampaignsPage'));
const EventsPage = lazy(() => import('@/pages/EventsPage'));
const DonationsPage = lazy(() => import('@/pages/DonationsPage'));
const SevaPage = lazy(() => import('@/pages/SevaPage'));
const AnnadanamPage = lazy(() => import('@/pages/AnnadanamPage'));
const NotificationsPage = lazy(() => import('@/pages/NotificationsPage'));
const ReportsPage = lazy(() => import('@/pages/ReportsPage'));
const SettingsPage = lazy(() => import('@/pages/SettingsPage'));

function PageFallback() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-8 w-48" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>
      <Skeleton className="h-64" />
    </div>
  );
}

function RequireAuth({ children }: { children: React.ReactNode }) {
  const user = useAuthStore((s) => s.user);
  const location = useLocation();

  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  return <AdminShell>{children}</AdminShell>;
}

export default function App() {
  return (
    <>
      <Suspense
        fallback={
          <div className="p-6">
            <PageFallback />
          </div>
        }
      >
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route
            path="/campaigns"
            element={
              <RequireAuth>
                <CampaignsPage />
              </RequireAuth>
            }
          />
          <Route
            path="/operations"
            element={
              <RequireAuth>
                <OperationsPage />
              </RequireAuth>
            }
          />
          <Route
            path="/bookings"
            element={
              <RequireAuth>
                <BookingsPage />
              </RequireAuth>
            }
          />
          <Route
            path="/overview"
            element={
              <RequireAuth>
                <OverviewPage />
              </RequireAuth>
            }
          />
          <Route
            path="/"
            element={
              <RequireAuth>
                <DashboardPage />
              </RequireAuth>
            }
          />
          <Route
            path="/crowd"
            element={
              <RequireAuth>
                <CrowdPage />
              </RequireAuth>
            }
          />
          <Route
            path="/crowd/alerts"
            element={
              <RequireAuth>
                <AlertsPage />
              </RequireAuth>
            }
          />
          <Route
            path="/crowd/incidents"
            element={
              <RequireAuth>
                <IncidentsPage />
              </RequireAuth>
            }
          />
          <Route
            path="/cctv"
            element={
              <RequireAuth>
                <CctvPage />
              </RequireAuth>
            }
          />
          <Route
            path="/cctv/playback"
            element={
              <RequireAuth>
                <PlaybackPage />
              </RequireAuth>
            }
          />
          <Route
            path="/cctv/health"
            element={
              <RequireAuth>
                <CameraHealthPage />
              </RequireAuth>
            }
          />
          <Route
            path="/queue"
            element={
              <RequireAuth>
                <QueuePage />
              </RequireAuth>
            }
          />
          <Route
            path="/queue/slots"
            element={
              <RequireAuth>
                <SlotsPage />
              </RequireAuth>
            }
          />
          <Route
            path="/events"
            element={
              <RequireAuth>
                <EventsPage />
              </RequireAuth>
            }
          />
          <Route
            path="/donations"
            element={
              <RequireAuth>
                <DonationsPage />
              </RequireAuth>
            }
          />
          <Route
            path="/seva"
            element={
              <RequireAuth>
                <SevaPage />
              </RequireAuth>
            }
          />
          <Route
            path="/annadanam"
            element={
              <RequireAuth>
                <AnnadanamPage />
              </RequireAuth>
            }
          />
          <Route
            path="/notifications"
            element={
              <RequireAuth>
                <NotificationsPage />
              </RequireAuth>
            }
          />
          <Route
            path="/reports"
            element={
              <RequireAuth>
                <ReportsPage />
              </RequireAuth>
            }
          />
          <Route
            path="/settings"
            element={
              <RequireAuth>
                <SettingsPage />
              </RequireAuth>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>

      <Toaster position="bottom-right" theme="dark" richColors closeButton />
    </>
  );
}
