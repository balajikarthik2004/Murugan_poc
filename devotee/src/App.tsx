import { Suspense, lazy, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Toaster } from 'sonner';
import { Footer, Header, MobileNav } from '@/components/layout';
import { AccountShell } from '@/components/account/AccountShell';
import { SkeletonCard } from '@/components/ui';

const HomePage = lazy(() => import('@/pages/HomePage'));
const CrowdPage = lazy(() => import('@/pages/CrowdPage'));
const DarshanPage = lazy(() => import('@/pages/DarshanPage'));
const TokenStatusPage = lazy(() => import('@/pages/TokenStatusPage'));
const EventsPage = lazy(() => import('@/pages/EventsPage'));
const MarriagePage = lazy(() => import('@/pages/MarriagePage'));
const SevaPage = lazy(() => import('@/pages/SevaPage'));
const DonatePage = lazy(() => import('@/pages/DonatePage'));
const AnnadanamPage = lazy(() => import('@/pages/AnnadanamPage'));
const TemplePage = lazy(() => import('@/pages/TemplePage'));
const GalleryPage = lazy(() => import('@/pages/GalleryPage'));
const ContactPage = lazy(() => import('@/pages/ContactPage'));
const NotificationsPage = lazy(() => import('@/pages/NotificationsPage'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));

/* Devotee accounts */
const SignInPage = lazy(() => import('@/pages/SignInPage'));
const RegisterPage = lazy(() => import('@/pages/RegisterPage'));
const AccountDashboardPage = lazy(() => import('@/pages/account/AccountDashboardPage'));
const BookingsPage = lazy(() => import('@/pages/account/BookingsPage'));
const DonationHistoryPage = lazy(() => import('@/pages/account/DonationHistoryPage'));
const MembershipPage = lazy(() => import('@/pages/account/MembershipPage'));
const AccountAnnadanamPage = lazy(() => import('@/pages/account/AccountAnnadanamPage'));
const ProfilePage = lazy(() => import('@/pages/account/ProfilePage'));
const AlertPreferencesPage = lazy(() => import('@/pages/account/AlertPreferencesPage'));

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

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="skip-link">
        {t('a11y.skipToContent')}
      </a>
      <ScrollToTop />
      <Header />

      <main id="main" className="flex-1">
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/crowd" element={<CrowdPage />} />
            <Route path="/darshan" element={<DarshanPage />} />
            <Route path="/darshan/status" element={<TokenStatusPage />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/marriage" element={<MarriagePage />} />
            <Route path="/seva" element={<SevaPage />} />
            <Route path="/donate" element={<DonatePage />} />
            <Route path="/annadanam" element={<AnnadanamPage />} />
            <Route path="/temple" element={<TemplePage />} />
            <Route path="/gallery" element={<GalleryPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />

            {/* Devotee accounts. Every /account route is guarded inside
                AccountShell, which redirects to /signin with the intended
                path in location state. */}
            <Route path="/signin" element={<SignInPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route
              path="/account"
              element={
                <AccountShell>
                  <AccountDashboardPage />
                </AccountShell>
              }
            />
            <Route
              path="/account/bookings"
              element={
                <AccountShell>
                  <BookingsPage />
                </AccountShell>
              }
            />
            <Route
              path="/account/donations"
              element={
                <AccountShell>
                  <DonationHistoryPage />
                </AccountShell>
              }
            />
            <Route
              path="/account/membership"
              element={
                <AccountShell>
                  <MembershipPage />
                </AccountShell>
              }
            />
            <Route
              path="/account/annadanam"
              element={
                <AccountShell>
                  <AccountAnnadanamPage />
                </AccountShell>
              }
            />
            <Route
              path="/account/profile"
              element={
                <AccountShell>
                  <ProfilePage />
                </AccountShell>
              }
            />
            <Route
              path="/account/alerts"
              element={
                <AccountShell>
                  <AlertPreferencesPage />
                </AccountShell>
              }
            />

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>

      <Footer />
      {pathname !== '/' && <MobileNav />}
      <Toaster
        position="top-center"
        richColors
        toastOptions={{ style: { fontFamily: 'Inter, system-ui, sans-serif' } }}
      />
    </div>
  );
}
