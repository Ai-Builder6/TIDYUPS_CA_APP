import { ArrowRight, Calendar, Clock } from 'lucide-react';
import { BLOG_POSTS } from '../data/siteData';

interface BlogPageProps {
  onNavigate: (path: string) => void;
}

export function BlogPage({ onNavigate }: BlogPageProps) {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div className="max-w-3xl mb-12">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#6D28D9] dark:text-[#C4B5FD] mb-2">
          Edmonton Home & Commercial Care
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#1A0B2E] dark:text-white mb-4">
          Practical Cleaning Guides & Alberta Checklists
        </h1>
        <p className="text-base text-slate-600 dark:text-purple-200/80 leading-relaxed">
          Advice straight from our Edmonton cleaning pros on protecting rental deposits, handling winter salt on hardwood, eco-safe indoor air, and Airbnb turnovers.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
        {BLOG_POSTS.map((post) => (
          <article
            key={post.slug}
            className="flex flex-col justify-between overflow-hidden rounded-2xl border border-purple-100 dark:border-purple-900/60 bg-white dark:bg-[#140D26] hover:border-purple-300 dark:hover:border-purple-700 transition-colors"
          >
            <div>
              <div className="aspect-[16/10] w-full overflow-hidden bg-purple-50 dark:bg-[#1B1233]">
                <img
                  src={post.image}
                  alt={post.title}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-6">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-purple-300/75 mb-2.5">
                  <span className="font-semibold text-[#6D28D9] dark:text-[#C4B5FD]">{post.category}</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {post.readTime}
                  </span>
                </div>
                <h2 className="font-display text-lg font-bold text-[#1A0B2E] dark:text-white mb-2.5 leading-snug">
                  {post.title}
                </h2>
                <p className="text-sm text-slate-600 dark:text-purple-200/80 leading-relaxed">
                  {post.excerpt}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-purple-50 dark:border-purple-900/50 px-6 py-4 text-xs">
              <span className="inline-flex items-center gap-1 text-slate-500 dark:text-purple-300/70 font-mono">
                <Calendar className="h-3.5 w-3.5" />
                {post.publishedDate}
              </span>
              <button
                type="button"
                onClick={() => onNavigate(post.slug)}
                className="inline-flex items-center gap-1 font-semibold text-[#6D28D9] dark:text-[#C4B5FD] hover:underline cursor-pointer"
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
