import { ArrowLeft, ArrowRight, Calendar, Clock } from 'lucide-react';
import type { BlogPost } from '../data/siteData';

interface BlogPostPageProps {
  post: BlogPost;
  onNavigate: (path: string) => void;
}

export function BlogPostPage({ post, onNavigate }: BlogPostPageProps) {
  return (
    <article className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <button
        type="button"
        onClick={() => onNavigate('/blog')}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-purple-200/80 hover:text-[#6D28D9] mb-8 cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Cleaning Guides
      </button>

      <header className="space-y-4 mb-8">
        <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold text-[#6D28D9] dark:text-[#C4B5FD]">
          <span>{post.category}</span>
          <span>·</span>
          <span className="inline-flex items-center gap-1 font-mono text-slate-500 dark:text-purple-300/75">
            <Calendar className="h-3.5 w-3.5" />
            {post.publishedDate}
          </span>
          <span>·</span>
          <span className="inline-flex items-center gap-1 text-slate-500 dark:text-purple-300/75">
            <Clock className="h-3.5 w-3.5" />
            {post.readTime}
          </span>
        </div>

        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1A0B2E] dark:text-white leading-tight">
          {post.title}
        </h1>
        <p className="text-base sm:text-lg text-slate-600 dark:text-purple-200/80 leading-relaxed">
          {post.excerpt}
        </p>
        <p className="text-xs text-slate-500 dark:text-purple-300/70">By {post.author}</p>
      </header>

      <div className="overflow-hidden rounded-2xl border border-purple-100 dark:border-purple-900/60 mb-10">
        <img src={post.image} alt={post.title} className="aspect-[16/9] w-full object-cover" />
      </div>

      <div className="space-y-8">
        {post.sections.map((section) => (
          <section key={section.heading} className="space-y-3">
            <h2 className="font-display text-2xl font-bold text-[#1A0B2E] dark:text-white">
              {section.heading}
            </h2>
            {section.paragraphs.map((p, idx) => (
              <p
                key={idx}
                className="text-base text-slate-700 dark:text-purple-100/85 leading-relaxed"
              >
                {p}
              </p>
            ))}
          </section>
        ))}
      </div>

      <div className="mt-12 rounded-2xl border border-purple-200 dark:border-purple-800/70 bg-purple-50/60 dark:bg-[#140D26] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-xl font-bold text-[#1A0B2E] dark:text-white">
            Want our Edmonton pros to handle it for you?
          </h3>
          <p className="text-sm text-slate-600 dark:text-purple-200/80 mt-1">
            Speak or type your home details in our voice-active booking app in under two minutes.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('/booking')}
          className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] px-5 py-3 text-sm font-semibold text-white transition-colors cursor-pointer"
        >
          Book Cleaning
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </article>
  );
}
