import { Suspense, lazy, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Toaster } from 'sonner';
import { Footer, Header, MobileNav } from '@/components/layout';
import { SkeletonCard } from '@/components/ui';

const HomePage = lazy(() => import('@/pages/HomePage'));
const CrowdPage = lazy(() => import('@/pages/CrowdPage'));
const DarshanPage = lazy(() => import('@/pages/DarshanPage'));
const TokenStatusPage = lazy(() => import('@/pages/TokenStatusPage'));
const EventsPage = lazy(() => import('@/pages/EventsPage'));
const SevaPage = lazy(() => import('@/pages/SevaPage'));
const DonatePage = lazy(() => import('@/pages/DonatePage'));
const AnnadanamPage = lazy(() => import('@/pages/AnnadanamPage'));
const TemplePage = lazy(() => import('@/pages/TemplePage'));
const GalleryPage = lazy(() => import('@/pages/GalleryPage'));
const ContactPage = lazy(() => import('@/pages/ContactPage'));
const NotificationsPage = lazy(() => import('@/pages/NotificationsPage'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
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
            <Route path="/seva" element={<SevaPage />} />
            <Route path="/donate" element={<DonatePage />} />
            <Route path="/annadanam" element={<AnnadanamPage />} />
            <Route path="/temple" element={<TemplePage />} />
            <Route path="/gallery" element={<GalleryPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>

      <Footer />
      <MobileNav />
      <Toaster
        position="top-center"
        richColors
        toastOptions={{ style: { fontFamily: 'Inter, system-ui, sans-serif' } }}
      />
    </div>
  );
}
