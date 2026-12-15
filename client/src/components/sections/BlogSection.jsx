import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Code2,
  Search,
  X
} from "lucide-react";
import {
  BLOG_CATEGORIES,
  BLOG_POSTS,
  filterBlogPosts
} from "../../data/blogPosts";
import {
  AnimatedCounter,
  CopyFeedbackButton,
  MOTION_EASE,
  MOTION_SPRING,
  ScrollReveal,
  SectionBackdropAccent,
  TextReveal,
  TiltCard,
  modalTransition,
  useMotion
} from "../animations";
function renderParagraphWithInlineCode(text) {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return <code
        key={idx}
        className="font-mono text-[13px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/[0.08] text-[#7C3AED] dark:text-[#67E8F9]"
      >
          {part.slice(1, -1)}
        </code>;
    }
    return <span key={idx}>{part}</span>;
  });
}
function formatBlogDate(iso) {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}
function BlogSection() {
  const { animationsEnabled } = useMotion();
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [activePost, setActivePost] = useState(null);
  const filtered = useMemo(
    () => filterBlogPosts(BLOG_POSTS, selectedCategory, query),
    [selectedCategory, query]
  );
  useEffect(() => {
    const onOpenBlogPost = (event) => {
      const custom = event;
      const slug = custom.detail?.slug;
      if (!slug) return;
      const match = BLOG_POSTS.find((post) => post.slug === slug);
      if (match) {
        setActivePost(match);
      }
    };
    window.addEventListener("open-blog-post", onOpenBlogPost);
    return () => window.removeEventListener("open-blog-post", onOpenBlogPost);
  }, []);
  useEffect(() => {
    if (!activePost) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setActivePost(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activePost]);
  return <section
    id="blog"
    className="relative overflow-hidden py-16 lg:py-24 border-b border-slate-200/80 dark:border-white/10 scroll-mt-16"
  >
      <SectionBackdropAccent variant="cyan" />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <TextReveal
    as="p"
    mode="scramble"
    text="10. Engineering Blog"
    className="text-sm font-medium text-[#7C3AED] dark:text-[#22D3EE]"
  />
            <TextReveal
    as="h2"
    mode="words"
    text="Architecture Notes & Backend Engineering Insights"
    className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 dark:text-white"
  />
            <p className="text-sm text-slate-600 dark:text-[#A1A9BB]">
              Practical write-ups covering Django REST Framework, FastAPI, grounded Gemini AI workflows, and real-time MERN architecture.
            </p>
          </div>

          <ScrollReveal delay={0.08} className="relative w-full md:w-72">
            <Search
    className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
    aria-hidden="true"
  />
            <label htmlFor="blog-search" className="sr-only">
              Search engineering blog articles
            </label>
            <input
    id="blog-search"
    type="search"
    value={query}
    onChange={(e) => setQuery(e.target.value)}
    placeholder="Search articles or tags..."
    className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-white/12 bg-white/90 dark:bg-[#12192B]/88 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/20 transition-all"
  />
          </ScrollReveal>
        </div>

        {
    /* Category Filter Tabs */
  }
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-white/10 pb-3">
          <div role="tablist" aria-label="Blog article categories" className="flex flex-wrap gap-2">
            {BLOG_CATEGORIES.map((category) => {
    const active = selectedCategory === category;
    return <button
      key={category}
      role="tab"
      aria-selected={active}
      type="button"
      onClick={() => setSelectedCategory(category)}
      className={`relative cursor-pointer px-3.5 py-2 rounded-lg text-xs font-medium transition-colors duration-150 ${active ? "text-white" : "text-slate-600 dark:text-[#A1A9BB] hover:text-slate-950 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-white/5"}`}
    >
                  {active && <motion.span
      layoutId="blog-active-tab"
      transition={MOTION_SPRING.snappy}
      className="absolute inset-0 rounded-lg bg-[#8B5CF6] shadow-sm shadow-[#8B5CF6]/30"
    />}
                  <span className="relative z-10">{category}</span>
                </button>;
  })}
          </div>
          <p className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Showing <AnimatedCounter value={filtered.length} /> of {BLOG_POSTS.length} articles
          </p>
        </div>

        {
    /* Article Cards Grid */
  }
        <AnimatePresence mode="popLayout">
          {filtered.length === 0 ? <motion.div
    key="blog-empty"
    initial={animationsEnabled ? { opacity: 0, y: 10 } : false}
    animate={{ opacity: 1, y: 0 }}
    exit={animationsEnabled ? { opacity: 0, y: -6 } : void 0}
    className="rounded-xl border border-dashed border-slate-300 dark:border-white/15 p-10 text-center space-y-3"
  >
              <p className="text-sm text-slate-600 dark:text-[#A1A9BB]">
                No engineering articles matched your current filter.
              </p>
              <button
    type="button"
    onClick={() => {
      setSelectedCategory("All");
      setQuery("");
    }}
    className="cursor-pointer text-sm font-medium text-[#7C3AED] dark:text-[#22D3EE] hover:underline"
  >
                Reset article filters
              </button>
            </motion.div> : <motion.div
    key={`${selectedCategory}-${query}`}
    initial={animationsEnabled ? { opacity: 0 } : false}
    animate={{ opacity: 1 }}
    transition={{ duration: 0.24 }}
    className="grid grid-cols-1 md:grid-cols-2 gap-6"
  >
              {filtered.map((post, idx) => <motion.article
    key={post.id}
    layout={animationsEnabled}
    initial={animationsEnabled ? { opacity: 0, y: 16 } : false}
    animate={{ opacity: 1, y: 0 }}
    transition={{
      duration: 0.32,
      delay: Math.min(idx * 0.06, 0.24),
      ease: MOTION_EASE.cinematic
    }}
  >
                  <TiltCard
    accentBorder
    className="h-full rounded-2xl border border-slate-200 dark:border-white/10 bg-white/95 dark:bg-[#12192B]/90 p-6 flex flex-col justify-between gap-5 hover:border-[#8B5CF6]/45 transition-all duration-200 hover:shadow-xl hover:shadow-[#8B5CF6]/10"
  >
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                        <span className="text-[#7C3AED] dark:text-[#22D3EE] font-medium">
                          {post.category}
                        </span>
                        <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                            {formatBlogDate(post.publishedAt)}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                            {post.readTimeMinutes} min read
                          </span>
                        </div>
                      </div>

                      <h3 className="font-display text-xl font-bold tracking-tight text-slate-950 dark:text-white leading-snug">
                        {post.title}
                      </h3>

                      <p className="text-sm leading-relaxed text-slate-600 dark:text-[#A1A9BB]">
                        {post.excerpt}
                      </p>
                    </div>

                    <div className="space-y-4 pt-2 border-t border-slate-100 dark:border-white/8">
                      <div className="flex flex-wrap gap-1.5">
                        {post.tags.map((tag) => <span
    key={tag}
    className="font-mono text-[11px] px-2 py-0.5 rounded bg-slate-100 dark:bg-white/[0.05] text-slate-600 dark:text-[#C4CAD9]"
  >
                            {tag}
                          </span>)}
                      </div>

                      <button
    type="button"
    onClick={() => setActivePost(post)}
    className="group cursor-pointer inline-flex items-center gap-2 text-sm font-semibold text-[#7C3AED] dark:text-[#22D3EE] hover:text-[#6D28D9] dark:hover:text-[#67E8F9] transition-colors"
  >
                        <BookOpen className="w-4 h-4" aria-hidden="true" />
                        <span>Read Article</span>
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                      </button>
                    </div>
                  </TiltCard>
                </motion.article>)}
            </motion.div>}
        </AnimatePresence>
      </div>

      {
    /* Interactive Article Reader Modal */
  }
      <AnimatePresence>
        {activePost && <div className="fixed inset-0 z-[85] flex items-center justify-center p-4 sm:p-6">
            <motion.div
    initial={animationsEnabled ? { opacity: 0 } : false}
    animate={{ opacity: 1 }}
    exit={animationsEnabled ? { opacity: 0 } : void 0}
    transition={{ duration: 0.18 }}
    onClick={() => setActivePost(null)}
    className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm"
    aria-hidden="true"
  />

            <motion.div
    role="dialog"
    aria-modal="true"
    aria-labelledby="blog-reader-title"
    variants={animationsEnabled ? modalTransition : void 0}
    initial={animationsEnabled ? "initial" : false}
    animate={animationsEnabled ? "animate" : void 0}
    exit={animationsEnabled ? "exit" : void 0}
    className="relative z-10 w-full max-w-2xl max-h-[86vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0D1322] shadow-2xl shadow-black/50"
  >
              {
    /* Modal Header */
  }
              <div className="sticky top-0 z-10 flex items-start justify-between gap-4 px-6 py-5 border-b border-slate-200 dark:border-white/10 bg-white/95 dark:bg-[#0D1322]/95 backdrop-blur-md">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
                    <span className="text-[#7C3AED] dark:text-[#22D3EE] font-medium">
                      {activePost.category}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {formatBlogDate(activePost.publishedAt)}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {activePost.readTimeMinutes} min read
                    </span>
                  </div>
                  <h3
    id="blog-reader-title"
    className="font-display text-xl sm:text-2xl font-bold text-slate-950 dark:text-white leading-snug"
  >
                    {activePost.title}
                  </h3>
                </div>

                <button
    type="button"
    onClick={() => setActivePost(null)}
    aria-label="Close article reader"
    className="cursor-pointer shrink-0 p-2 rounded-lg text-slate-500 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
  >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {
    /* Modal Body */
  }
              <div className="p-6 space-y-6">
                <div className="space-y-4">
                  {activePost.content.map((paragraph, idx) => <p
    key={idx}
    className="text-sm sm:text-[15px] leading-relaxed text-slate-700 dark:text-[#CBD2E1]"
  >
                      {renderParagraphWithInlineCode(paragraph)}
                    </p>)}
                </div>

                {activePost.codeSnippet && <div className="rounded-xl border border-slate-200 dark:border-white/12 bg-slate-950 overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/10 bg-white/[0.03]">
                      <div className="flex items-center gap-2 font-mono text-xs text-slate-300">
                        <Code2 className="w-3.5 h-3.5 text-[#22D3EE]" aria-hidden="true" />
                        <span>{activePost.codeSnippet.title}</span>
                      </div>
                      <CopyFeedbackButton
    text={activePost.codeSnippet.code}
    label="Copy snippet"
    className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-300 hover:text-[#22D3EE] transition-colors cursor-pointer"
  />
                    </div>
                    <pre className="p-4 overflow-x-auto text-xs font-mono leading-relaxed text-slate-200">
                      <code>{activePost.codeSnippet.code}</code>
                    </pre>
                  </div>}

                <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#121A2E] p-5 space-y-3">
                  <h4 className="font-display text-sm font-semibold text-slate-950 dark:text-white">
                    Key Engineering Takeaways
                  </h4>
                  <ul className="space-y-2">
                    {activePost.keyTakeaways.map((point) => <li
    key={point}
    className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-[#C4CAD9]"
  >
                        <CheckCircle2
    className="w-4 h-4 text-[#8B5CF6] dark:text-[#22D3EE] shrink-0 mt-0.5"
    aria-hidden="true"
  />
                        <span>{point}</span>
                      </li>)}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-white/10">
                  <div className="flex flex-wrap gap-1.5">
                    {activePost.tags.map((tag) => <span
    key={tag}
    className="font-mono text-[11px] px-2 py-0.5 rounded bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-[#C4CAD9]"
  >
                        {tag}
                      </span>)}
                  </div>

                  <button
    type="button"
    onClick={() => setActivePost(null)}
    className="cursor-pointer px-4 py-2 rounded-lg bg-[#8B5CF6] text-white text-xs font-semibold hover:bg-[#7C3AED] transition-colors"
  >
                    Done Reading
                  </button>
                </div>
              </div>
            </motion.div>
          </div>}
      </AnimatePresence>
    </section>;
}
export {
  BlogSection
};
