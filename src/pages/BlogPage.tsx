import { ArrowRight, Calendar, Clock } from 'lucide-react';
import { BLOG_POSTS } from '../data/siteData';

interface BlogPageProps {
  onNavigate: (path: string) => void;
}

export function BlogPage({ onNavigate }: BlogPageProps) {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div className="max-w-3xl mb-12">
        <p className="text-xs font-extrabold uppercase tracking-widest text-fuchsia-600 dark:text-pink-400 mb-2">
          Edmonton Home &amp; Commercial Care
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#1A0B2E] dark:text-white mb-4">
          Practical Cleaning Guides &amp; <span className="tidyups-gradient-text">Alberta Checklists</span>
        </h1>
        <p className="text-base text-slate-600 dark:text-fuchsia-100/80 leading-relaxed">
          Advice straight from our Edmonton cleaning pros on protecting rental deposits, handling winter salt on hardwood, eco-safe indoor air, and Airbnb turnovers.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
        {BLOG_POSTS.map((post) => (
          <article
            key={post.slug}
            className="flex flex-col justify-between overflow-hidden rounded-2xl border-2 border-fuchsia-200/80 dark:border-fuchsia-800/70 bg-white dark:bg-[#150B2E] hover:border-pink-400 dark:hover:border-pink-500 transition-all shadow-sm hover:shadow-xl tidyups-glow-card"
          >
            <div>
              <div className="aspect-[16/10] w-full overflow-hidden bg-fuchsia-50 dark:bg-[#1E103C]">
                <img
                  src={post.image}
                  alt={post.title}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-6">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-fuchsia-200/75 mb-2.5">
                  <span className="font-bold text-fuchsia-600 dark:text-pink-400">{post.category}</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {post.readTime}
                  </span>
                </div>
                <h2 className="font-display text-lg font-bold text-[#1A0B2E] dark:text-white mb-2.5 leading-snug">
                  {post.title}
                </h2>
                <p className="text-sm text-slate-600 dark:text-fuchsia-100/80 leading-relaxed">
                  {post.excerpt}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-fuchsia-100 dark:border-fuchsia-900/50 px-6 py-4 text-xs">
              <span className="inline-flex items-center gap-1 text-slate-500 dark:text-fuchsia-200/70 font-mono">
                <Calendar className="h-3.5 w-3.5" />
                {post.publishedDate}
              </span>
              <button
                type="button"
                onClick={() => onNavigate(post.slug)}
                className="inline-flex items-center gap-1 font-bold text-fuchsia-600 dark:text-pink-400 hover:text-purple-700 dark:hover:text-cyan-300 cursor-pointer"
              >
                Read Guide
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
