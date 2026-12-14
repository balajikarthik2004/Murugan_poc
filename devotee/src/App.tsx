import { Suspense, lazy, useEffect } from 'react';
import { Navigate, Route, Routes, useLocation, useMatch } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Toaster } from 'sonner';
import { Footer, Header, MobileNav } from '@/components/layout';
import { AccountShell } from '@/components/account/AccountShell';
import { SkeletonCard } from '@/components/ui';

/* Static imports for signed-in hub pages so route transitions inside
   AccountShell happen instantaneously without Suspense unmounts or reloads. */
import AccountDashboardPage from '@/pages/account/AccountDashboardPage';
import AccountDarshanPage from '@/pages/account/AccountDarshanPage';
import AccountPoojaPage from '@/pages/account/AccountPoojaPage';
import AccountCalendarPage from '@/pages/account/AccountCalendarPage';
import AccountGivePage from '@/pages/account/AccountGivePage';
import AccountStorePage from '@/pages/account/AccountStorePage';
import BookingsPage from '@/pages/account/BookingsPage';
import DonationHistoryPage from '@/pages/account/DonationHistoryPage';
import MembershipPage from '@/pages/account/MembershipPage';
import AccountAnnadanamPage from '@/pages/account/AccountAnnadanamPage';
import ProfilePage from '@/pages/account/ProfilePage';
import AlertPreferencesPage from '@/pages/account/AlertPreferencesPage';

const HomePage = lazy(() => import('@/pages/HomePage'));
const CrowdPage = lazy(() => import('@/pages/CrowdPage'));
const DarshanPage = lazy(() => import('@/pages/DarshanPage'));
const TokenStatusPage = lazy(() => import('@/pages/TokenStatusPage'));
const EventPage = lazy(() => import('@/pages/EventPage'));
const EventsPage = lazy(() => import('@/pages/EventsPage'));
const MarriagePage = lazy(() => import('@/pages/MarriagePage'));
const SevaPage = lazy(() => import('@/pages/SevaPage'));
const DonatePage = lazy(() => import('@/pages/DonatePage'));
const TemplePage = lazy(() => import('@/pages/TemplePage'));
const GalleryPage = lazy(() => import('@/pages/GalleryPage'));
const ContactPage = lazy(() => import('@/pages/ContactPage'));
const NotificationsPage = lazy(() => import('@/pages/NotificationsPage'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));
const SignInPage = lazy(() => import('@/pages/SignInPage'));
const RegisterPage = lazy(() => import('@/pages/RegisterPage'));

function ScrollToTop() {
  const { pathname, hash, key } = useLocation();
  useEffect(() => {
    if (!hash) window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, hash, key]);
  return null;
}

function PageFallback() {
  return (
    <div className="container-page space-y-4 py-16">
      <SkeletonCard />
      <SkeletonCard />
    </div>
  );
}

export default function App() {
  const { t } = useTranslation();
  const { pathname } = useLocation();

  const inHub = pathname.startsWith('/account');
  const onSignIn = useMatch('/signin') !== null;

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="skip-link">
        {t('a11y.skipToContent')}
      </a>
      <ScrollToTop />
      {!inHub && <Header />}

      <main id="main" className={onSignIn ? 'flex-1 lg:flex' : 'flex-1'}>
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/crowd" element={<CrowdPage />} />
            <Route path="/darshan" element={<DarshanPage />} />
            <Route path="/darshan/status" element={<TokenStatusPage />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/events/:eventId" element={<EventPage />} />
            <Route path="/marriage" element={<MarriagePage />} />
            <Route path="/seva" element={<SevaPage />} />
            <Route path="/donate" element={<DonatePage />} />
            {/* The public annadanam page folded into giving; keep old links alive. */}
            <Route path="/annadanam" element={<Navigate to="/donate" replace />} />
            <Route path="/temple" element={<TemplePage />} />
            <Route path="/gallery" element={<GalleryPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />

            {/* Devotee portal with persistent AccountShell across all nested routes */}
            <Route path="/signin" element={<SignInPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/account" element={<AccountShell />}>
              <Route index element={<AccountDashboardPage />} />
              <Route path="bookings" element={<BookingsPage />} />
              <Route path="darshan" element={<AccountDarshanPage />} />
              <Route path="pooja" element={<AccountPoojaPage />} />
              <Route path="calendar" element={<AccountCalendarPage />} />
              <Route path="marriage" element={<Navigate to="/account/pooja" replace />} />
              <Route path="donations" element={<AccountGivePage />} />
              <Route path="receipts" element={<DonationHistoryPage />} />
              <Route path="store" element={<AccountStorePage />} />
              <Route path="membership" element={<MembershipPage />} />
              <Route path="annadanam" element={<AccountAnnadanamPage />} />
              <Route path="profile" element={<ProfilePage />} />
              <Route path="alerts" element={<AlertPreferencesPage />} />
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>

      {!inHub && <Footer className={onSignIn ? 'lg:hidden' : undefined} />}
      {!inHub && <MobileNav />}
      <Toaster
        position="top-center"
        richColors
        toastOptions={{ style: { fontFamily: 'Inter, system-ui, sans-serif' } }}
      />
    </div>
  );
}
