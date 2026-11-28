import React, { useState } from 'react';
import { Menu, Moon, Sun, X, Phone, ShieldCheck, ArrowRight } from 'lucide-react';
import { BUSINESS_INFO } from '../data/siteData';
import type { BrandContext } from '../lib/brandConfig';
import { PWAInstallButton } from './PWAInstallButton';
import { OfflineIndicator } from './OfflineIndicator';

interface LayoutProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  brandCtx: BrandContext;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  children: React.ReactNode;
}

const NAV_LINKS = [
  { label: 'Services', href: '/services' },
  { label: 'Locations', href: '/locations' },
  { label: 'Blog', href: '/blog' },
  { label: 'Support', href: '/support' },
  { label: 'Contact', href: '/contact' },
];

export function Layout({
  currentPath,
  onNavigate,
  brandCtx,
  theme,
  onToggleTheme,
  children,
}: LayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    onNavigate(href);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FDFBFF] dark:bg-[#0B0719] text-[#1A0B2E] dark:text-[#F8F5FF]">
      {brandCtx.role === 'preview' && (
        <div className="bg-amber-500 text-amber-950 px-4 py-2 text-center text-xs font-semibold">
          Staging Preview ({brandCtx.detectedHost || brandCtx.profile.previewHost}) · Search indexing disabled (noindex)
        </div>
      )}

      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-40 border-b border-purple-100/90 dark:border-purple-900/60 bg-[#FDFBFF]/92 dark:bg-[#0B0719]/92 backdrop-blur-md">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="/"
            onClick={(e) => handleLinkClick(e, '/')}
            className="flex shrink-0 items-center gap-2.5 whitespace-nowrap group"
          >
            <img
              src="/src/assets/images/brand_tidyups_emblem_1795827256695.jpg"
              alt="Tidyups emblem"
              className="h-9 w-9 rounded-xl object-cover shadow-sm ring-1 ring-purple-200 dark:ring-purple-800"
            />
            <span className="font-display text-xl font-bold tracking-tight text-[#1A0B2E] dark:text-white">
              Tidyups<span className="text-[#EC4899]">.ca</span>
            </span>
          </a>

          {/* Zone 2: Single-Row Navigation Links */}
          <nav aria-label="Primary" className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((item) => {
              const active =
                currentPath === item.href ||
                (item.href === '/services' && currentPath.endsWith('-edmonton')) ||
                (item.href === '/locations' && currentPath.endsWith('-cleaning-services')) ||
                (item.href === '/blog' && currentPath.startsWith('/blog/'));
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handleLinkClick(e, item.href)}
                  className={`whitespace-nowrap text-sm font-medium transition-colors ${
                    active
                      ? 'text-[#6D28D9] dark:text-[#C4B5FD]'
                      : 'text-slate-600 dark:text-purple-200/80 hover:text-[#1A0B2E] dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary CTA + Mobile Trigger */}
          <div className="flex shrink-0 items-center gap-3">
            <a
              href="/booking"
              onClick={(e) => handleLinkClick(e, '/booking')}
              className="hidden sm:inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors"
            >
              Book Now
              <ArrowRight className="h-4 w-4" />
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="inline-flex md:hidden items-center justify-center rounded-xl border border-purple-200 dark:border-purple-800 p-2 text-[#1A0B2E] dark:text-white cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-purple-100 dark:border-purple-900/60 bg-white dark:bg-[#120B24] px-4 py-4 space-y-2">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleLinkClick(e, item.href)}
                className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#1A0B2E] dark:text-purple-100 hover:bg-purple-50 dark:hover:bg-purple-900/40"
              >
                {item.label}
              </a>
            ))}
            <div className="pt-2 border-t border-purple-100 dark:border-purple-900/60 flex items-center justify-between gap-3">
              <a
                href="/booking"
                onClick={(e) => handleLinkClick(e, '/booking')}
                className="flex-1 text-center rounded-xl bg-[#6D28D9] px-4 py-2.5 text-sm font-semibold text-white"
              >
                Book Now
              </a>
              <a
                href={BUSINESS_INFO.phoneHref}
                className="inline-flex items-center gap-1.5 rounded-xl border border-purple-200 dark:border-purple-800 px-3.5 py-2.5 text-sm font-semibold text-[#1A0B2E] dark:text-white"
              >
                <Phone className="h-4 w-4 text-[#6D28D9]" />
                Call
              </a>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* Quiet Structured Footer */}
      <footer className="border-t border-purple-100 dark:border-purple-900/60 bg-white dark:bg-[#0E091E]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
            <div className="md:col-span-4 space-y-4">
              <a
                href="/"
                onClick={(e) => handleLinkClick(e, '/')}
                className="inline-flex items-center gap-2.5"
              >
                <img
                  src="/src/assets/images/brand_tidyups_emblem_1795827256695.jpg"
                  alt="Tidyups emblem"
                  className="h-8 w-8 rounded-lg object-cover"
                />
                <span className="font-display text-lg font-bold text-[#1A0B2E] dark:text-white">
                  {brandCtx.profile.brandName}
                </span>
              </a>
              <p className="text-sm text-slate-600 dark:text-purple-200/75 leading-relaxed max-w-sm">
                Eco-friendly residential, deep, move-out, and commercial cleaning across Greater Edmonton. Insured, WCB-covered local pros open 7 days a week.
              </p>
              <div className="space-y-1 text-sm text-slate-700 dark:text-purple-100/90">
                <p>
                  <a href={brandCtx.profile.phoneHref} className="font-semibold hover:text-[#6D28D9] dark:hover:text-[#C4B5FD]">
                    {brandCtx.profile.phoneDisplay} ({BUSINESS_INFO.phoneVanity})
                  </a>
                </p>
                <p>{brandCtx.profile.supportEmail}</p>
                <p className="text-slate-500 dark:text-purple-300/70">{brandCtx.profile.address}</p>
                <p className="text-slate-500 dark:text-purple-300/70">{BUSINESS_INFO.hours}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={onToggleTheme}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-purple-200 dark:border-purple-800/70 bg-[#FDFBFF] dark:bg-[#160F29] px-3 py-1.5 text-xs font-medium text-purple-900 dark:text-purple-100 hover:border-purple-400 transition-colors cursor-pointer"
                >
                  {theme === 'dark' ? <Sun className="h-3.5 w-3.5 text-amber-400" /> : <Moon className="h-3.5 w-3.5 text-purple-600" />}
                  {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
                </button>
                <PWAInstallButton />
              </div>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-purple-300/70">
                Popular Services
              </h3>
              <ul className="space-y-2 text-sm text-slate-600 dark:text-purple-200/80">
                {[
                  ['Home Cleaning Services', '/home-cleaning-edmonton'],
                  ['Deep Cleaning Services', '/deep-cleaning-edmonton'],
                  ['Move Out Cleaning', '/move-out-cleaning-edmonton'],
                  ['Move In Cleaning', '/move-in-cleaning-edmonton'],
                  ['Commercial & Office', '/commercial-office-cleaning-edmonton'],
                  ['Airbnb Turnover', '/airbnb-turnover-cleaning-edmonton'],
                  ['View All 16 Services', '/services'],
                ].map(([label, href]) => (
                  <li key={href}>
                    <a
                      href={href}
                      onClick={(e) => handleLinkClick(e, href)}
                      className="hover:text-[#6D28D9] dark:hover:text-[#C4B5FD] transition-colors"
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-2 space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-purple-300/70">
                Service Areas
              </h3>
              <ul className="space-y-2 text-sm text-slate-600 dark:text-purple-200/80">
                {[
                  ['Edmonton', '/edmonton-cleaning-services'],
                  ['St. Albert', '/st-albert-cleaning-services'],
                  ['Sherwood Park', '/sherwood-park-cleaning-services'],
                  ['Spruce Grove', '/spruce-grove-cleaning-services'],
                  ['Leduc & Nisku', '/leduc-cleaning-services'],
                  ['Beaumont', '/beaumont-cleaning-services'],
                  ['All 10 Areas', '/locations'],
                ].map(([label, href]) => (
                  <li key={href}>
                    <a
                      href={href}
                      onClick={(e) => handleLinkClick(e, href)}
                      className="hover:text-[#6D28D9] dark:hover:text-[#C4B5FD] transition-colors"
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-purple-300/70">
                Company & Portals
              </h3>
              <ul className="space-y-2 text-sm text-slate-600 dark:text-purple-200/80">
                {[
                  ['Voice & Online Booking App', '/booking'],
                  ['Edmonton Cleaning Blog', '/blog'],
                  ['Customer Support', '/support'],
                  ['Contact Us', '/contact'],
                  ['SEO & Redirect Verification', '/seo-migration'],
                  ['Terms & Conditions', '/terms'],
                  ['Privacy Policy', '/privacy'],
                ].map(([label, href]) => (
                  <li key={href}>
                    <a
                      href={href}
                      onClick={(e) => handleLinkClick(e, href)}
                      className="hover:text-[#6D28D9] dark:hover:text-[#C4B5FD] transition-colors"
                    >
                      {label}
                    </a>
                  </li>
                ))}
                <li className="pt-1">
                  <a
                    href="/owner"
                    onClick={(e) => handleLinkClick(e, '/owner')}
                    className="inline-flex items-center gap-1.5 font-medium text-[#6D28D9] dark:text-[#C4B5FD] hover:underline"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Owner Hub (hub.tidyups.ca)
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-purple-100 dark:border-purple-900/60 pt-6 text-xs text-slate-500 dark:text-purple-300/60">
            <p>© {new Date().getFullYear()} {brandCtx.profile.brandName} All rights reserved.</p>
            <p className="font-mono">
              tidyups.ca · app.tidyups.ca · hub.tidyups.ca
            </p>
          </div>
        </div>
      </footer>

      <OfflineIndicator />
    </div>
  );
}
