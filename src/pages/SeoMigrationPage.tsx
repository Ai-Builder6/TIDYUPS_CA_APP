import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Globe, Loader2, Search, Sparkles } from 'lucide-react';
import { REDIRECT_RULES } from '../data/siteData';

interface RedirectTestResult {
  input: string;
  statusCode: number;
  statusLabel: string;
  resolvedTarget: string;
  linkEquityPreserved: string;
  explanation: string;
}

interface SeoAuditResult {
  summary: string;
  redirectPlan: Array<{
    legacyUrl: string;
    action: string;
    targetPath: string;
    preservedKeyword: string;
    reason: string;
  }>;
  recommendedSeoPackage: {
    metaTitle: string;
    metaDescription: string;
    recommendedH1: string;
    internalLinks: string[];
  };
  faqSchemaItems: Array<{ question: string; answer: string }>;
  launchSafeguards: string[];
}

export function SeoMigrationPage() {
  const [testUrl, setTestUrl] = useState('/move-out-cleaning');
  const [testResult, setTestResult] = useState<RedirectTestResult | null>(null);
  const [isTesting, setIsTesting] = useState(false);

  const [auditUrls, setAuditUrls] = useState(
    '/house-cleaning-edmonton\n/office-cleaning-edmonton\n/book-now\nhttps://833tidyups.com/booking'
  );
  const [keywords, setKeywords] = useState(
    'Edmonton house cleaning, move out cleaning Edmonton, deep cleaning Edmonton'
  );
  const [auditResult, setAuditResult] = useState<SeoAuditResult | null>(null);
  const [isAuditing, setIsAuditing] = useState(false);
  const [auditError, setAuditError] = useState<string | null>(null);

  const handleTestRedirect = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsTesting(true);
    try {
      const res = await fetch('/api/seo/test-redirect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: testUrl }),
      });
      const data = await res.json();
      setTestResult(data);
    } finally {
      setIsTesting(false);
    }
  };

  const handleRunAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuditError(null);
    setIsAuditing(true);
    try {
      const res = await fetch('/api/ai/seo-audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ urls: auditUrls, keywords }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'SEO audit failed.');
      setAuditResult(data);
    } catch (err) {
      setAuditError(err instanceof Error ? err.message : 'Unable to generate SEO audit.');
    } finally {
      setIsAuditing(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-12">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#6D28D9] dark:text-[#C4B5FD] mb-2">
          SEO Parity & 301 Redirect Verification
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1A0B2E] dark:text-white mb-3">
          WordPress Backlink & Subdomain SEO Control
        </h1>
        <p className="text-base text-slate-600 dark:text-purple-200/80 leading-relaxed">
          Verify live HTTP 301 permanent redirects for legacy WordPress slugs, inspect canonical subdomain routing (`tidyups.ca`, `app.tidyups.ca`, `pre.tidyups.ca`, `hub.tidyups.ca`), or run an AI migration audit.
        </p>
      </div>

      {/* Live 301 Redirect Tester */}
      <section className="rounded-2xl border border-purple-100 dark:border-purple-900/60 bg-white dark:bg-[#140D26] p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-2">
          <Globe className="h-5 w-5 text-[#6D28D9]" />
          <h2 className="font-display text-xl font-bold text-[#1A0B2E] dark:text-white">
            Live 301 Redirect Tester
          </h2>
        </div>

        <form onSubmit={handleTestRedirect} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={testUrl}
            onChange={(e) => setTestUrl(e.target.value)}
            placeholder="Paste legacy slug or full URL (e.g. /move-out-cleaning or https://833tidyups.com/booking)"
            className="flex-1 rounded-xl border border-purple-200 dark:border-purple-800/70 bg-white dark:bg-[#130C24] px-4 py-2.5 text-sm font-mono text-[#1A0B2E] dark:text-white"
          />
          <button
            type="submit"
            disabled={isTesting}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
          >
            {isTesting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            Test Route
          </button>
        </form>

        {testResult && (
          <div className="rounded-xl border border-purple-100 dark:border-purple-900/60 bg-[#FDFBFF] dark:bg-[#100920] p-5 space-y-2 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono font-bold text-[#6D28D9] dark:text-[#C4B5FD]">
                HTTP {testResult.statusCode}
              </span>
              <span className="font-semibold text-[#1A0B2E] dark:text-white">
                {testResult.statusLabel}
              </span>
            </div>
            <p className="font-mono text-xs text-slate-600 dark:text-purple-200/80">
              {testResult.input} <ArrowRight className="inline h-3.5 w-3.5 mx-1" /> {testResult.resolvedTarget}
            </p>
            <p className="text-xs text-slate-600 dark:text-purple-200/80">{testResult.explanation}</p>
          </div>
        )}

        {/* Active Redirect Table */}
        <div className="overflow-x-auto pt-2">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-purple-100 dark:border-purple-900/60 text-slate-500 dark:text-purple-300/70">
                <th className="py-2.5 pr-4 font-semibold">Source Domain</th>
                <th className="py-2.5 pr-4 font-semibold">Legacy Path</th>
                <th className="py-2.5 pr-4 font-semibold">Canonical Target</th>
                <th className="py-2.5 font-semibold">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-purple-50 dark:divide-purple-900/40">
              {REDIRECT_RULES.map((rule, idx) => (
                <tr key={idx}>
                  <td className="py-2.5 pr-4 font-mono text-xs text-slate-600 dark:text-purple-200/80">
                    {rule.sourceDomain}
                  </td>
                  <td className="py-2.5 pr-4 font-mono text-xs text-rose-600 dark:text-rose-400">
                    {rule.fromPath}
                  </td>
                  <td className="py-2.5 pr-4 font-mono text-xs text-emerald-700 dark:text-emerald-400">
                    {rule.toPath}
                  </td>
                  <td className="py-2.5 text-xs text-slate-600 dark:text-purple-200/75">
                    {rule.notes}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* AI WordPress SEO Migration Assistant */}
      <section className="rounded-2xl border border-purple-100 dark:border-purple-900/60 bg-white dark:bg-[#140D26] p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-[#EC4899]" />
          <h2 className="font-display text-xl font-bold text-[#1A0B2E] dark:text-white">
            AI WordPress SEO Migration Audit
          </h2>
        </div>

        <form onSubmit={handleRunAudit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-purple-200 mb-1.5">
                Legacy WordPress URLs / Slugs (one per line)
              </label>
              <textarea
                rows={4}
                value={auditUrls}
                onChange={(e) => setAuditUrls(e.target.value)}
                className="w-full rounded-xl border border-purple-200 dark:border-purple-800/70 bg-white dark:bg-[#130C24] px-3.5 py-2.5 text-xs font-mono text-[#1A0B2E] dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-purple-200 mb-1.5">
                Target Edmonton Keywords to Protect
              </label>
              <textarea
                rows={4}
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                className="w-full rounded-xl border border-purple-200 dark:border-purple-800/70 bg-white dark:bg-[#130C24] px-3.5 py-2.5 text-sm text-[#1A0B2E] dark:text-white"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isAuditing}
            className="inline-flex items-center gap-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] disabled:opacity-60 px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
          >
            {isAuditing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            Generate SEO Migration Plan
          </button>

          {auditError && (
            <p className="text-sm text-rose-600 dark:text-rose-400">{auditError}</p>
          )}
        </form>

        {auditResult && (
          <div className="space-y-6 pt-4 border-t border-purple-100 dark:border-purple-900/60">
            <p className="text-sm text-slate-700 dark:text-purple-100/90 leading-relaxed">
              {auditResult.summary}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="rounded-xl border border-purple-100 dark:border-purple-900/60 bg-[#FDFBFF] dark:bg-[#100920] p-5 space-y-2 text-xs">
                <h3 className="font-display text-sm font-bold text-[#1A0B2E] dark:text-white">
                  Recommended Meta Package
                </h3>
                <p><strong>Title:</strong> {auditResult.recommendedSeoPackage.metaTitle}</p>
                <p><strong>H1:</strong> {auditResult.recommendedSeoPackage.recommendedH1}</p>
                <p><strong>Description:</strong> {auditResult.recommendedSeoPackage.metaDescription}</p>
              </div>
              <div className="rounded-xl border border-purple-100 dark:border-purple-900/60 bg-[#FDFBFF] dark:bg-[#100920] p-5 space-y-2 text-xs">
                <h3 className="font-display text-sm font-bold text-[#1A0B2E] dark:text-white">
                  Launch Safeguards
                </h3>
                <ul className="space-y-1.5">
                  {auditResult.launchSafeguards.map((step, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
