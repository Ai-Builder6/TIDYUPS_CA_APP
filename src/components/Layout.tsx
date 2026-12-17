import React, { useState } from 'react';
import {
  Menu,
  Moon,
  Sun,
  X,
  Phone,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  MapPin,
  Lock,
  HelpCircle,
  FileText,
  Trash2,
  CalendarCheck,
  BookOpen,
  Star,
} from 'lucide-react';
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
      <header
        className={`sticky top-0 z-40 border-b border-fuchsia-200/80 dark:border-fuchsia-800/50 bg-white/92 dark:bg-[#110726]/92 backdrop-blur-md ${
          currentPath === '/booking' ? 'booking-safe-header' : ''
        }`}
      >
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
            <span className="font-display text-xl font-bold tracking-tight text-[#1E0A3C] dark:text-white whitespace-nowrap shrink-0">
              Tidyups<span className="text-[#EC4899]">.ca</span>
            </span>
          </a>

          {/* Zone 2: Single-Row Navigation Links */}
          <nav aria-label="Primary" className="hidden md:flex items-center gap-5 lg:gap-7">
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
                  className={`whitespace-nowrap shrink-0 text-sm font-bold transition-colors ${
                    active
                      ? 'text-[#D946EF] dark:text-[#F472B6] underline decoration-2 underline-offset-4'
                      : 'text-slate-700 dark:text-fuchsia-100/85 hover:text-[#9333EA] dark:hover:text-[#38BDF8]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Bright/Dark Toggle + FAQ + Book Now CTA + Mobile Menu */}
          <div className="flex shrink-0 items-center gap-2.5 sm:gap-3.5">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to Bright Mode' : 'Switch to Dark Mode'}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-full border-2 border-fuchsia-200 dark:border-fuchsia-700/80 bg-fuchsia-50 dark:bg-[#1E0F3D] px-3 py-1.5 text-xs font-bold text-[#7C3AED] dark:text-[#F9A8D4] hover:border-[#EC4899] transition-all cursor-pointer"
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
              href="/reviews"
              onClick={(e) => handleLinkClick(e, '/reviews')}
              className={`hidden md:inline-flex whitespace-nowrap shrink-0 text-sm font-bold transition-colors ${
                currentPath === '/reviews'
                  ? 'text-[#D946EF] dark:text-[#F472B6] underline decoration-2 underline-offset-4'
                  : 'text-slate-700 dark:text-fuchsia-100/85 hover:text-[#9333EA] dark:hover:text-[#38BDF8]'
              }`}
            >
              Reviews
            </a>

            <a
              href="/faq"
              onClick={(e) => handleLinkClick(e, '/faq')}
              className={`hidden md:inline-flex whitespace-nowrap shrink-0 text-sm font-bold transition-colors ${
                currentPath === '/faq'
                  ? 'text-[#D946EF] dark:text-[#F472B6] underline decoration-2 underline-offset-4'
                  : 'text-slate-700 dark:text-fuchsia-100/85 hover:text-[#9333EA] dark:hover:text-[#38BDF8]'
              }`}
            >
              FAQ
            </a>

            <a
              href="/booking"
              onClick={(e) => handleLinkClick(e, '/booking')}
              className="hidden sm:inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl tidyups-btn-primary px-4 py-2.5 text-sm font-bold"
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
                className="block rounded-xl px-3.5 py-2.5 text-sm font-bold text-[#1E0A3C] dark:text-fuchsia-100 hover:bg-fuchsia-50 dark:hover:bg-fuchsia-950/60"
              >
                {item.label}
              </a>
            ))}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <a
                href="/privacy"
                onClick={(e) => handleLinkClick(e, '/privacy')}
                className="rounded-xl bg-sky-50 dark:bg-sky-950/50 px-3 py-2 text-xs font-bold text-sky-700 dark:text-[#38BDF8] text-center"
              >
                Privacy Policy
              </a>
              <a
                href="/t&c"
                onClick={(e) => handleLinkClick(e, '/t&c')}
                className="rounded-xl bg-purple-50 dark:bg-purple-950/50 px-3 py-2 text-xs font-bold text-purple-700 dark:text-[#C084FC] text-center"
              >
                Terms &amp; Conditions
              </a>
              <a
                href="/data-deletion"
                onClick={(e) => handleLinkClick(e, '/data-deletion')}
                className="col-span-2 rounded-xl bg-rose-50 dark:bg-rose-950/50 px-3 py-2 text-xs font-bold text-rose-700 dark:text-[#FB7185] text-center"
              >
                Data Deletion Request
              </a>
            </div>
            <div className="pt-2 border-t border-fuchsia-100 dark:border-fuchsia-900/60 flex items-center justify-between gap-2">
              <a
                href="/reviews"
                onClick={(e) => handleLinkClick(e, '/reviews')}
                className={`inline-flex items-center justify-center rounded-xl border border-fuchsia-200 dark:border-fuchsia-800 px-3 py-2.5 text-sm font-bold transition-colors ${
                  currentPath === '/reviews'
                    ? 'bg-fuchsia-100 dark:bg-fuchsia-950/70 text-[#D946EF] dark:text-[#F472B6]'
                    : 'text-[#1E0A3C] dark:text-fuchsia-100 hover:bg-fuchsia-50 dark:hover:bg-fuchsia-950/60'
                }`}
              >
                Reviews
              </a>
              <a
                href="/faq"
                onClick={(e) => handleLinkClick(e, '/faq')}
                className={`inline-flex items-center justify-center rounded-xl border border-fuchsia-200 dark:border-fuchsia-800 px-3 py-2.5 text-sm font-bold transition-colors ${
                  currentPath === '/faq'
                    ? 'bg-fuchsia-100 dark:bg-fuchsia-950/70 text-[#D946EF] dark:text-[#F472B6]'
                    : 'text-[#1E0A3C] dark:text-fuchsia-100 hover:bg-fuchsia-50 dark:hover:bg-fuchsia-950/60'
                }`}
              >
                FAQ
              </a>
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

      {/* Vibrant Pink & Purple Upper Footer + Screenshot-Matched Neon Bold Bottom Bar */}
      <footer
        className={`relative overflow-hidden bg-gradient-to-br from-[#6D28D9] via-[#A21CAF] to-[#EC4899] dark:from-[#1B083E] dark:via-[#6B126E] dark:to-[#9D174D] text-white ${
          currentPath === '/booking' ? 'booking-safe-footer' : ''
        }`}
      >
        <div className="h-1.5 w-full bg-gradient-to-r from-[#34D399] via-[#38BDF8] via-[#FACC15] to-[#FF4D9D]" />
        <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#22D3EE]/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[#F472B6]/25 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-12 pb-10">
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
              className="inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-white text-[#9333EA] hover:bg-pink-50 px-5 py-2.5 text-sm font-extrabold shadow-md transition-colors"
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
                  <span className="text-xs font-extrabold text-[#6EE7B7]">
                    Bright, Spotless &amp; Eco-Safe
                  </span>
                </div>
              </a>
              <p className="text-sm text-pink-50/95 leading-relaxed max-w-sm">
                Eco-friendly residential, deep, move-out, and commercial cleaning across Greater Edmonton, Leduc &amp; Beaumont. Backed by our 24-hour satisfaction guarantee.
              </p>
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={onToggleTheme}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white/20 hover:bg-white/30 border border-white/30 px-3.5 py-2 text-xs font-bold text-white transition-colors cursor-pointer"
                >
                  {theme === 'dark' ? (
                    <>
                      <Sun className="h-3.5 w-3.5 text-[#FACC15]" />
                      Switch to Bright Theme
                    </>
                  ) : (
                    <>
                      <Moon className="h-3.5 w-3.5 text-[#38BDF8]" />
                      Switch to Dark Theme
                    </>
                  )}
                </button>
                <PWAInstallButton />
              </div>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#FDE047]">
                Popular Services
              </h3>
              <ul className="space-y-2 text-sm">
                {[
                  ['Home Cleaning Services', '/home-cleaning-edmonton', 'text-[#6EE7B7] hover:text-white'],
                  ['Deep Cleaning Services', '/deep-cleaning-edmonton', 'text-[#7DD3FC] hover:text-white'],
                  ['Move Out Cleaning', '/move-out-cleaning-edmonton', 'text-[#FDE047] hover:text-white'],
                  ['Move In Cleaning', '/move-in-cleaning-edmonton', 'text-[#F9A8D4] hover:text-white'],
                  ['Commercial & Office', '/commercial-office-cleaning-edmonton', 'text-[#67E8F9] hover:text-white'],
                  ['Airbnb Turnover', '/airbnb-turnover-cleaning-edmonton', 'text-[#D8B4FE] hover:text-white'],
                  ['View All 16 Services →', '/services', 'text-white underline decoration-2 underline-offset-4 hover:text-[#FDE047]'],
                ].map(([label, href, colorClass]) => (
                  <li key={href}>
                    <a
                      href={href}
                      onClick={(e) => handleLinkClick(e, href)}
                      className={`font-bold transition-colors ${colorClass}`}
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-2 space-y-3">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#67E8F9]">
                Service Areas
              </h3>
              <ul className="space-y-2 text-sm">
                {[
                  ['Edmonton', '/edmonton-cleaning-services', 'text-[#7DD3FC] hover:text-white'],
                  ['St. Albert', '/st-albert-cleaning-services', 'text-[#6EE7B7] hover:text-white'],
                  ['Sherwood Park', '/sherwood-park-cleaning-services', 'text-[#FDE047] hover:text-white'],
                  ['Spruce Grove', '/spruce-grove-cleaning-services', 'text-[#F9A8D4] hover:text-white'],
                  ['Leduc', '/leduc-cleaning-services', 'text-[#67E8F9] hover:text-white'],
                  ['Beaumont', '/beaumont-cleaning-services', 'text-[#E9D5FF] hover:text-white'],
                  ['All 10 Areas →', '/locations', 'text-white underline decoration-2 underline-offset-4 hover:text-[#6EE7B7]'],
                ].map(([label, href, colorClass]) => (
                  <li key={href}>
                    <a
                      href={href}
                      onClick={(e) => handleLinkClick(e, href)}
                      className={`font-bold transition-colors ${colorClass}`}
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#6EE7B7]">
                Quick Links &amp; Legal
              </h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <a
                    href="/booking"
                    onClick={(e) => handleLinkClick(e, '/booking')}
                    className="inline-flex items-center gap-1.5 font-extrabold text-[#FDE047] hover:text-white underline decoration-2 underline-offset-4 transition-colors"
                  >
                    <CalendarCheck className="h-3.5 w-3.5" />
                    Online Booking App (/booking)
                  </a>
                </li>
                <li>
                  <a
                    href="/reviews"
                    onClick={(e) => handleLinkClick(e, '/reviews')}
                    className="inline-flex items-center gap-1.5 font-extrabold text-[#FACC15] hover:text-white underline decoration-2 underline-offset-4 transition-colors"
                  >
                    <Star className="h-3.5 w-3.5" />
                    Reviews (/reviews)
                  </a>
                </li>
                <li>
                  <a
                    href="/faq"
                    onClick={(e) => handleLinkClick(e, '/faq')}
                    className="inline-flex items-center gap-1.5 font-extrabold text-[#F9A8D4] hover:text-white underline decoration-2 underline-offset-4 transition-colors"
                  >
                    <HelpCircle className="h-3.5 w-3.5" />
                    FAQ (/faq)
                  </a>
                </li>
                <li>
                  <a
                    href="/support"
                    onClick={(e) => handleLinkClick(e, '/support')}
                    className="inline-flex items-center gap-1.5 font-extrabold text-[#6EE7B7] hover:text-white underline decoration-2 underline-offset-4 transition-colors"
                  >
                    <HelpCircle className="h-3.5 w-3.5" />
                    Customer Support (/support)
                  </a>
                </li>
                <li>
                  <a
                    href="/privacy"
                    onClick={(e) => handleLinkClick(e, '/privacy')}
                    className="inline-flex items-center gap-1.5 font-extrabold text-[#7DD3FC] hover:text-white underline decoration-2 underline-offset-4 transition-colors"
                  >
                    <Lock className="h-3.5 w-3.5" />
                    Privacy Policy (/privacy)
                  </a>
                </li>
                <li>
                  <a
                    href="/t&c"
                    onClick={(e) => handleLinkClick(e, '/t&c')}
                    className="inline-flex items-center gap-1.5 font-extrabold text-[#E9D5FF] hover:text-white underline decoration-2 underline-offset-4 transition-colors"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    Terms &amp; Conditions (/t&amp;c)
                  </a>
                </li>
                <li>
                  <a
                    href="/data-deletion"
                    onClick={(e) => handleLinkClick(e, '/data-deletion')}
                    className="inline-flex items-center gap-1.5 font-extrabold text-[#FDA4AF] hover:text-white underline decoration-2 underline-offset-4 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Data Deletion (/data-deletion)
                  </a>
                </li>
                <li>
                  <a
                    href="/blog"
                    onClick={(e) => handleLinkClick(e, '/blog')}
                    className="inline-flex items-center gap-1.5 font-bold text-[#67E8F9] hover:text-white transition-colors"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    Edmonton Cleaning Guides
                  </a>
                </li>
                <li className="pt-2">
                  <a
                    href="/owner"
                    onClick={(e) => handleLinkClick(e, '/owner')}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 hover:bg-white/25 border border-white/25 px-3 py-1.5 text-xs font-extrabold text-[#67E8F9] hover:text-white transition-colors"
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-[#FDE047]" />
                    Owner Hub (hub.tidyups.ca)
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Screenshot-Matched Signature Midnight Bar with Bright Colored Bold Links */}
        <div className="relative bg-[#0B0620] border-t border-fuchsia-400/30">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-7 text-center space-y-3.5">
            {/* Row 1: Copyright + Bright Bold Phone Numbers & Booking Email */}
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-xs sm:text-sm">
              <span className="font-semibold text-slate-300">
                © {new Date().getFullYear()} TidyUps Cleaning Service Inc. • Edmonton &amp; Area
              </span>
              <span className="text-slate-500" aria-hidden="true">•</span>
              <a
                href="tel:+18338439877"
                className="inline-flex items-center gap-1.5 font-extrabold text-[#34D399] hover:text-[#6EE7B7] transition-colors whitespace-nowrap"
              >
                <Phone className="h-3.5 w-3.5" />
                833-843-9877
              </a>
              <span className="text-slate-500" aria-hidden="true">•</span>
              <a
                href="tel:+15877422500"
                className="inline-flex items-center gap-1.5 font-extrabold text-[#38BDF8] hover:text-[#7DD3FC] transition-colors whitespace-nowrap"
              >
                <Phone className="h-3.5 w-3.5" />
                587-742-2500
              </a>
              <span className="text-slate-500" aria-hidden="true">•</span>
              <a
                href={`mailto:${brandCtx.profile.bookingEmail}`}
                className="font-extrabold text-[#38BDF8] hover:text-[#7DD3FC] transition-colors"
              >
                {brandCtx.profile.bookingEmail}
              </a>
              <span className="text-slate-500" aria-hidden="true">•</span>
              <a
                href="mailto:booking@tidyupscleaning.com"
                className="font-extrabold text-[#22D3EE] hover:text-cyan-200 transition-colors"
              >
                booking@tidyupscleaning.com
              </a>
            </div>

            {/* Row 2: Bright Emerald Domain Line */}
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm">
              <a
                href="/"
                onClick={(e) => handleLinkClick(e, '/')}
                className="font-extrabold text-[#34D399] hover:text-[#6EE7B7] tracking-wide transition-colors"
              >
                tidyups.ca
              </a>
              <span className="text-slate-500" aria-hidden="true">•</span>
              <a
                href="https://tidyupscleaning.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-extrabold text-[#34D399] hover:text-[#6EE7B7] tracking-wide transition-colors"
              >
                tidyupscleaning.com
              </a>
            </div>

            {/* Row 3: Bright Colored Bold Underlined Page Links with Icons (Screenshot Style) */}
            <nav
              aria-label="Footer Quick & Legal Links"
              className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5 pt-0.5 text-xs sm:text-sm"
            >
              <a
                href="/privacy"
                onClick={(e) => handleLinkClick(e, '/privacy')}
                className="inline-flex items-center gap-1.5 font-extrabold text-[#38BDF8] hover:text-[#7DD3FC] underline decoration-2 underline-offset-4 transition-colors whitespace-nowrap"
              >
                <Lock className="h-3.5 w-3.5 shrink-0" />
                Privacy Policy
              </a>
              <a
                href="/contact"
                onClick={(e) => handleLinkClick(e, '/contact')}
                className="inline-flex items-center gap-1.5 font-extrabold text-[#34D399] hover:text-[#6EE7B7] underline decoration-2 underline-offset-4 transition-colors whitespace-nowrap"
              >
                <Phone className="h-3.5 w-3.5 shrink-0" />
                Contact
              </a>
              <a
                href="/support"
                onClick={(e) => handleLinkClick(e, '/support')}
                className="inline-flex items-center gap-1.5 font-extrabold text-[#FACC15] hover:text-[#FDE047] underline decoration-2 underline-offset-4 transition-colors whitespace-nowrap"
              >
                <HelpCircle className="h-3.5 w-3.5 shrink-0" />
                Support
              </a>
              <a
                href="/t&c"
                onClick={(e) => handleLinkClick(e, '/t&c')}
                className="inline-flex items-center gap-1.5 font-extrabold text-[#C084FC] hover:text-[#E9D5FF] underline decoration-2 underline-offset-4 transition-colors whitespace-nowrap"
              >
                <FileText className="h-3.5 w-3.5 shrink-0" />
                Terms of Service
              </a>
              <a
                href="/booking"
                onClick={(e) => handleLinkClick(e, '/booking')}
                className="inline-flex items-center gap-1.5 font-extrabold text-[#FF4D9D] hover:text-[#F472B6] underline decoration-2 underline-offset-4 transition-colors whitespace-nowrap"
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0" />
                Book Cleaning
              </a>
              <a
                href="/reviews"
                onClick={(e) => handleLinkClick(e, '/reviews')}
                className="inline-flex items-center gap-1.5 font-extrabold text-[#FDE047] hover:text-white underline decoration-2 underline-offset-4 transition-colors whitespace-nowrap"
              >
                <Star className="h-3.5 w-3.5 shrink-0" />
                Reviews
              </a>
              <a
                href="/faq"
                onClick={(e) => handleLinkClick(e, '/faq')}
                className="inline-flex items-center gap-1.5 font-extrabold text-[#22D3EE] hover:text-cyan-200 underline decoration-2 underline-offset-4 transition-colors whitespace-nowrap"
              >
                <HelpCircle className="h-3.5 w-3.5 shrink-0" />
                FAQ
              </a>
              <a
                href="/data-deletion"
                onClick={(e) => handleLinkClick(e, '/data-deletion')}
                className="inline-flex items-center gap-1.5 font-extrabold text-[#FB7185] hover:text-[#FDA4AF] underline decoration-2 underline-offset-4 transition-colors whitespace-nowrap"
              >
                <Trash2 className="h-3.5 w-3.5 shrink-0" />
                Data Deletion
              </a>
            </nav>

            {/* Row 4: Street Address & Serving Communities Line */}
            <p className="text-xs sm:text-sm font-medium text-slate-400 pt-1">
              8306 Chappelle Way SW, Edmonton, AB T6W 4L3 • Serving Edmonton, St. Albert, Sherwood Park, Spruce Grove, Leduc &amp; Beaumont
            </p>
          </div>
        </div>
      </footer>

      <OfflineIndicator />
    </div>
  );
}
