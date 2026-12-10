import { useCallback, useEffect, useMemo, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import {
  BLOG_POSTS,
  findRedirectTarget,
  getRouteSeoMeta,
  normalizePathname,
  SERVICES,
} from './data/siteData';
import { LOCATIONS } from './data/locationsData';
import { getClientBrandContext } from './lib/brandConfig';
import { HomePage } from './pages/HomePage';
import { ServicesPage } from './pages/ServicesPage';
import { ServiceDetailPage } from './pages/ServiceDetailPage';
import { LocationsPage } from './pages/LocationsPage';
import { LocationDetailPage } from './pages/LocationDetailPage';
import { BlogPage } from './pages/BlogPage';
import { BlogPostPage } from './pages/BlogPostPage';
import { BookingPage } from './pages/BookingPage';
import { ContactPage } from './pages/ContactPage';
import { SupportPage } from './pages/SupportPage';
import { ReviewsPage } from './pages/ReviewsPage';
import { FaqPage } from './pages/FaqPage';
import { LegalPage } from './pages/LegalPage';
import { DataDeletionPage } from './pages/DataDeletionPage';
import { SeoMigrationPage } from './pages/SeoMigrationPage';
import { OwnerHubPage } from './pages/OwnerHubPage';

export default function App() {
  const brandCtx = useMemo(() => getClientBrandContext(), []);

  const [locationState, setLocationState] = useState(() => ({
    pathname: window.location.pathname || '/',
    search: window.location.search || '',
  }));

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      return localStorage.getItem('tidyups_theme') === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const navigate = useCallback((target: string) => {
    const [rawPath, rawQuery] = target.split('?');
    const normalized = normalizePathname(rawPath);
    const search = rawQuery ? `?${rawQuery}` : '';
    const fullUrl = `${normalized}${search}`;
    window.history.pushState({}, '', fullUrl);
    setLocationState({ pathname: normalized, search });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setLocationState({
        pathname: window.location.pathname || '/',
        search: window.location.search || '',
      });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Client-side redirect parity for legacy WordPress slugs
  useEffect(() => {
    const rule = findRedirectTarget(locationState.pathname);
    if (rule && rule.toPath.startsWith('/')) {
      const nextUrl = `${rule.toPath}${locationState.search}`;
      window.history.replaceState({}, '', nextUrl);
      setLocationState((prev) => ({ ...prev, pathname: rule.toPath }));
    }
  }, [locationState.pathname, locationState.search]);

  const effectivePath = useMemo(() => {
    const normalized = normalizePathname(locationState.pathname);
    if (normalized === '/' && brandCtx.role === 'app') return '/booking';
    if (normalized === '/' && brandCtx.role === 'hub') return '/owner';
    return normalized;
  }, [locationState.pathname, brandCtx.role]);

  // Synchronize document title & meta description on route navigation
  useEffect(() => {
    const meta = getRouteSeoMeta(effectivePath, brandCtx.edition);
    document.title = meta.title;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) {
      descEl.setAttribute('content', meta.description);
    }
  }, [effectivePath, brandCtx.edition]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem('tidyups_theme', next);
      } catch {
        // ignore storage errors
      }
      if (next === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      return next;
    });
  }, []);

  const renderPage = () => {
    if (effectivePath === '/') {
      return <HomePage onNavigate={navigate} />;
    }
    if (effectivePath === '/booking') {
      return (
        <BookingPage
          onNavigate={navigate}
          initialQuery={locationState.search}
          theme={theme}
          onToggleTheme={toggleTheme}
        />
      );
    }
    if (effectivePath === '/services') {
      return <ServicesPage onNavigate={navigate} />;
    }
    if (effectivePath === '/locations') {
      return <LocationsPage onNavigate={navigate} />;
    }
    if (effectivePath === '/blog') {
      return <BlogPage onNavigate={navigate} />;
    }
    if (effectivePath === '/contact') {
      return <ContactPage />;
    }
    if (effectivePath === '/support') {
      return <SupportPage onNavigate={navigate} />;
    }
    if (effectivePath === '/reviews') {
      return <ReviewsPage onNavigate={navigate} />;
    }
    if (effectivePath === '/faq') {
      return <FaqPage onNavigate={navigate} />;
    }
    if (effectivePath === '/terms' || effectivePath === '/t&c') {
      return <LegalPage mode="terms" onNavigate={navigate} />;
    }
    if (effectivePath === '/privacy') {
      return <LegalPage mode="privacy" onNavigate={navigate} />;
    }
    if (effectivePath === '/data-deletion' || effectivePath === '/delete-data') {
      return <DataDeletionPage onNavigate={navigate} />;
    }
    if (effectivePath === '/seo-migration') {
      return <SeoMigrationPage />;
    }
    if (effectivePath === '/owner') {
      return <OwnerHubPage onNavigate={navigate} />;
    }

    const matchedService = SERVICES.find((s) => normalizePathname(s.slug) === effectivePath);
    if (matchedService) {
      return <ServiceDetailPage service={matchedService} onNavigate={navigate} />;
    }

    const matchedLocation = LOCATIONS.find((l) => normalizePathname(l.slug) === effectivePath);
    if (matchedLocation) {
      return <LocationDetailPage location={matchedLocation} onNavigate={navigate} />;
    }

    const matchedPost = BLOG_POSTS.find((p) => normalizePathname(p.slug) === effectivePath);
    if (matchedPost) {
      return <BlogPostPage post={matchedPost} onNavigate={navigate} />;
    }

    return <HomePage onNavigate={navigate} />;
  };

  return (
    <ErrorBoundary>
      <Layout
        currentPath={effectivePath}
        onNavigate={navigate}
        brandCtx={brandCtx}
        theme={theme}
        onToggleTheme={toggleTheme}
      >
        {renderPage()}
      </Layout>
    </ErrorBoundary>
  );
}
