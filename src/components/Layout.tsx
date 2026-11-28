import React, { useState } from 'react';
import { Menu, Moon, Sun, X, Phone, ShieldCheck, ArrowRight, Sparkles, MapPin } from 'lucide-react';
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

const OFFICIAL_LOGO = '/assets/aistudio/Tidyups_Cleaning_Logo_2026_25af8d08.jpeg';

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
    <div className="min-h-screen flex flex-col bg-[#FFF8FE] dark:bg-[#0B051A] text-[#1E0A3C] dark:text-[#FDF4FF] transition-colors duration-200">
      {brandCtx.role === 'preview' && (
        <div className="bg-gradient-to-r from-[#F59E0B] via-[#EC4899] to-[#9333EA] text-white px-4 py-2 text-center text-xs font-semibold">
          Staging Preview ({brandCtx.detectedHost || brandCtx.profile.previewHost}) · Search indexing disabled (noindex)
        </div>
      )}

      {/* Vibrant Top Bar with Prominent Bright / Dark Theme Toggle */}
      <header className="sticky top-0 z-40 border-b border-fuchsia-200/80 dark:border-fuchsia-800/50 bg-white/92 dark:bg-[#110726]/92 backdrop-blur-md">
        <div className="h-1 w-full bg-gradient-to-r from-[#EC4899] via-[#A855F7] to-[#06B6D4]" />
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 sm:gap-6 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Official Tidyups Logo & Wordmark */}
          <a
            href="/"
            onClick={(e) => handleLinkClick(e, '/')}
            className="flex shrink-0 items-center gap-2.5 whitespace-nowrap group"
          >
            <img
              src={OFFICIAL_LOGO}
              alt="Tidyups Cleaning Service Inc. Logo"
              className="h-11 w-11 rounded-xl object-contain bg-white p-0.5 shadow-sm ring-2 ring-[#EC4899]/40 group-hover:ring-[#EC4899] transition-all"
            />
            <div className="leading-tight">
              <span className="font-display text-xl font-bold tracking-tight text-[#1E0A3C] dark:text-white block">
                Tidyups<span className="text-[#EC4899]">.ca</span>
              </span>
              <span className="hidden sm:block text-[10px] font-semibold uppercase tracking-wider text-[#9333EA] dark:text-[#F472B6]">
                Edmonton · Leduc · Beaumont
              </span>
            </div>
          </a>

          {/* Zone 2: Single-Row Navigation Links */}
          <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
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
                  className={`whitespace-nowrap text-sm font-semibold transition-colors ${
                    active
                      ? 'text-[#D946EF] dark:text-[#F472B6]'
                      : 'text-slate-700 dark:text-fuchsia-100/80 hover:text-[#9333EA] dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Bright/Dark Toggle + Book Now CTA + Mobile Menu */}
          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to Bright Mode' : 'Switch to Dark Mode'}
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-fuchsia-200 dark:border-fuchsia-700/80 bg-fuchsia-50 dark:bg-[#1E0F3D] px-3 py-1.5 text-xs font-bold text-[#7C3AED] dark:text-[#F9A8D4] hover:border-[#EC4899] transition-all cursor-pointer"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-amber-300" />
                  <span className="hidden sm:inline">Bright</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-[#9333EA]" />
                  <span className="hidden sm:inline">Dark</span>
                </>
              )}
            </button>

            <a
              href="/booking"
              onClick={(e) => handleLinkClick(e, '/booking')}
              className="hidden sm:inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl tidyups-btn-primary px-4 py-2.5 text-sm font-bold"
            >
              <Sparkles className="h-4 w-4" />
              Book Now
              <ArrowRight className="h-4 w-4" />
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="inline-flex md:hidden items-center justify-center rounded-xl border border-fuchsia-200 dark:border-fuchsia-800 bg-fuchsia-50/70 dark:bg-[#1E0F3D] p-2 text-[#1E0A3C] dark:text-white cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-fuchsia-100 dark:border-fuchsia-900/60 bg-white dark:bg-[#140A2B] px-4 py-4 space-y-2 shadow-xl">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleLinkClick(e, item.href)}
                className="block rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#1E0A3C] dark:text-fuchsia-100 hover:bg-fuchsia-50 dark:hover:bg-fuchsia-950/60"
              >
                {item.label}
              </a>
            ))}
            <div className="pt-2 border-t border-fuchsia-100 dark:border-fuchsia-900/60 flex items-center justify-between gap-2.5">
              <a
                href="/booking"
                onClick={(e) => handleLinkClick(e, '/booking')}
                className="flex-1 text-center rounded-xl tidyups-btn-primary px-4 py-2.5 text-sm font-bold"
              >
                Book Now
              </a>
              <a
                href={BUSINESS_INFO.phoneHref}
                className="inline-flex items-center gap-1.5 rounded-xl border border-fuchsia-200 dark:border-fuchsia-800 px-3.5 py-2.5 text-sm font-bold text-[#1E0A3C] dark:text-white"
              >
                <Phone className="h-4 w-4 text-[#EC4899]" />
                Call
              </a>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* Bright Vibrant Pink & Purple Gradient Footer */}
      <footer className="relative overflow-hidden bg-gradient-to-br from-[#6D28D9] via-[#A21CAF] to-[#EC4899] dark:from-[#1B083E] dark:via-[#6B126E] dark:to-[#9D174D] text-white">
        <div className="h-1.5 w-full bg-gradient-to-r from-[#22D3EE] via-[#F472B6] to-[#FACC15]" />
        <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#22D3EE]/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[#F472B6]/25 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
          {/* Vibrant Service Area Highlight Banner */}
          <div className="mb-10 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#C026D3] shadow-sm">
                <MapPin className="h-5 w-5" />
              </div>
              <div>
                <p className="font-display text-base sm:text-lg font-bold text-white">
                  Tidyups Cleaning — Edmonton, St. Albert, Sherwood Park, Spruce Grove, Leduc &amp; Beaumont
                </p>
                <p className="text-xs sm:text-sm text-pink-100/95">
                  Also serving Stony Plain, Fort Saskatchewan, Devon &amp; Nisku · Eco-safe, WCB-insured local crews 7 days a week.
                </p>
              </div>
            </div>
            <a
              href="/booking"
              onClick={(e) => handleLinkClick(e, '/booking')}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white text-[#9333EA] hover:bg-pink-50 px-5 py-2.5 text-sm font-bold shadow-md transition-colors"
            >
              <Sparkles className="h-4 w-4 text-[#EC4899]" />
              Book Online Today
            </a>
          </div>

          <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
            <div className="md:col-span-4 space-y-4">
              <a
                href="/"
                onClick={(e) => handleLinkClick(e, '/')}
                className="inline-flex items-center gap-3"
              >
                <img
                  src={OFFICIAL_LOGO}
                  alt="Tidyups Cleaning Service Inc."
                  className="h-14 w-14 rounded-2xl object-contain bg-white p-1 shadow-md"
                />
                <div>
                  <span className="font-display text-xl font-bold text-white block leading-tight">
                    {brandCtx.profile.brandName}
                  </span>
                  <span className="text-xs font-semibold text-cyan-200">
                    Bright, Spotless &amp; Eco-Safe
                  </span>
                </div>
              </a>
              <p className="text-sm text-pink-50/90 leading-relaxed max-w-sm">
                Eco-friendly residential, deep, move-out, and commercial cleaning across Greater Edmonton, Leduc &amp; Beaumont. Backed by our 24-hour satisfaction guarantee.
              </p>
              <div className="space-y-1 text-sm text-white">
                <p>
                  <a href={brandCtx.profile.phoneHref} className="font-bold text-cyan-200 hover:text-white transition-colors">
                    {brandCtx.profile.phoneDisplay} ({BUSINESS_INFO.phoneVanity})
                  </a>
                </p>
                <p className="text-pink-50">{brandCtx.profile.supportEmail}</p>
                <p className="text-pink-100/85">{brandCtx.profile.address}</p>
                <p className="text-pink-100/85">{BUSINESS_INFO.hours}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={onToggleTheme}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white/20 hover:bg-white/30 border border-white/30 px-3.5 py-2 text-xs font-bold text-white transition-colors cursor-pointer"
                >
                  {theme === 'dark' ? (
                    <>
                      <Sun className="h-3.5 w-3.5 text-amber-300" />
                      Switch to Bright Theme
                    </>
                  ) : (
                    <>
                      <Moon className="h-3.5 w-3.5 text-cyan-200" />
                      Switch to Dark Theme
                    </>
                  )}
                </button>
                <PWAInstallButton />
              </div>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-200">
                Popular Services
              </h3>
              <ul className="space-y-2 text-sm text-pink-50/95">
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
                      className="hover:text-cyan-200 transition-colors font-medium"
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-2 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-200">
                Service Areas
              </h3>
              <ul className="space-y-2 text-sm text-pink-50/95">
                {[
                  ['Edmonton', '/edmonton-cleaning-services'],
                  ['St. Albert', '/st-albert-cleaning-services'],
                  ['Sherwood Park', '/sherwood-park-cleaning-services'],
                  ['Spruce Grove', '/spruce-grove-cleaning-services'],
                  ['Leduc', '/leduc-cleaning-services'],
                  ['Beaumont', '/beaumont-cleaning-services'],
                  ['All 10 Areas', '/locations'],
                ].map(([label, href]) => (
                  <li key={href}>
                    <a
                      href={href}
                      onClick={(e) => handleLinkClick(e, href)}
                      className="hover:text-cyan-200 transition-colors font-medium"
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-200">
                Company &amp; Portals
              </h3>
              <ul className="space-y-2 text-sm text-pink-50/95">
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
                      className="hover:text-cyan-200 transition-colors font-medium"
                    >
                      {label}
                    </a>
                  </li>
                ))}
                <li className="pt-2">
                  <a
                    href="/owner"
                    onClick={(e) => handleLinkClick(e, '/owner')}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 hover:bg-white/25 border border-white/25 px-3 py-1.5 text-xs font-bold text-white transition-colors"
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-cyan-200" />
                    Owner Hub (hub.tidyups.ca)
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/20 pt-6 text-xs text-pink-100/90">
            <p>© {new Date().getFullYear()} {brandCtx.profile.brandName} All rights reserved.</p>
            <p className="font-mono text-cyan-100">
              tidyups.ca · app.tidyups.ca · hub.tidyups.ca
            </p>
          </div>
        </div>
      </footer>

      <OfflineIndicator />
    </div>
  );
}
