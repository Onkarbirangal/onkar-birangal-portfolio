import { useState } from "react";
import { motion } from "motion/react";
import {
  MOTION_EASE,
  ParallaxImage,
  ScrollReveal,
  SectionBackdropAccent,
  SvgTimeline,
  TextReveal,
  TiltCard,
  VIEWPORT_ONCE,
  useMotion
} from "../animations";
const FOCUS_STACK_TAGS = [
  "Python",
  "Django & DRF",
  "FastAPI",
  "React.js",
  "Node.js & Express",
  "MongoDB & SQL",
  "Applied AI"
];
function AboutAndJourneySection({
  profile,
  experience
}) {
  const { animationsEnabled } = useMotion();
  const [portraitFailed, setPortraitFailed] = useState(false);
  return <section
    id="about"
    className="relative overflow-hidden py-16 lg:py-24 border-b border-slate-200/80 dark:border-white/10 scroll-mt-16"
  >
      <SectionBackdropAccent variant="violet" />

      {
    /* Animated ambient lighting + subtle floating geometric SVG accent */
  }
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
    className={`absolute top-1/3 -left-24 w-[420px] h-[420px] rounded-full opacity-25 dark:opacity-35 ${animationsEnabled ? "animate-aurora-drift" : ""}`}
    style={{
      background: "radial-gradient(circle, rgba(139, 92, 246, 0.34) 0%, rgba(34, 211, 238, 0.12) 48%, transparent 72%)"
    }}
  />
        <div
    className={`absolute bottom-1/4 -right-24 w-[380px] h-[380px] rounded-full opacity-20 dark:opacity-30 ${animationsEnabled ? "animate-aurora-drift-reverse" : ""}`}
    style={{
      background: "radial-gradient(circle, rgba(34, 211, 238, 0.3) 0%, rgba(139, 92, 246, 0.1) 50%, transparent 72%)"
    }}
  />
        <svg
    viewBox="0 0 180 180"
    className={`hidden lg:block absolute top-14 right-12 w-32 h-32 text-[#8B5CF6]/18 dark:text-[#22D3EE]/16 ${animationsEnabled ? "animate-geo-orbit" : ""}`}
    fill="none"
  >
          <polygon
    points="90,14 158,52 158,128 90,166 22,128 22,52"
    stroke="currentColor"
    strokeWidth="1.2"
  />
          <circle cx="90" cy="90" r="34" stroke="currentColor" strokeDasharray="4 6" strokeWidth="1" />
        </svg>
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 space-y-16">
        {
    /* About Me */
  }
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          <div className="lg:col-span-5 space-y-5">
            <TextReveal
    as="p"
    mode="scramble"
    text="01. About Me"
    className="text-sm font-medium text-[#7C3AED] dark:text-[#22D3EE]"
  />
            <TextReveal
    as="h2"
    mode="words"
    text="Practical Python & Full-Stack Engineering Built on Strong Fundamentals"
    className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 dark:text-white text-balance"
  />
            <ScrollReveal delay={0.08}>
              <p className="text-sm sm:text-base text-slate-600 dark:text-[#A1A9BB] leading-relaxed">
                {profile.aboutIntro}
              </p>
            </ScrollReveal>

            {
    /* Parallax & Masked Profile Portrait Showcase */
  }
            <ScrollReveal delay={0.12} direction="scale">
              <TiltCard
    enableTilt
    accentBorder
    className="group rounded-2xl border border-slate-200/90 dark:border-white/12 bg-white/90 dark:bg-[#111829]/90 p-3.5 shadow-lg shadow-slate-900/5 dark:shadow-black/25"
  >
                <div className="flex items-center gap-4">
                  <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden shrink-0 border border-slate-200/80 dark:border-white/15 bg-slate-900">
                    <ParallaxImage parallaxOffset={10} className="w-full h-full">
                      {profile.avatarUrl && !portraitFailed ? <img
    src={profile.avatarUrl}
    alt={profile.fullName}
    referrerPolicy="no-referrer"
    onError={() => setPortraitFailed(true)}
    className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-110"
  /> : <div className="w-full h-full bg-gradient-to-br from-[#8B5CF6]/40 via-[#141C2E] to-[#22D3EE]/35 flex items-center justify-center font-display text-xl font-bold text-white">
                          OB
                        </div>}
                    </ParallaxImage>
                    <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#8B5CF6]/20 via-transparent to-[#22D3EE]/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
  />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <p className="font-display text-sm sm:text-base font-semibold text-slate-950 dark:text-white truncate">
                      {profile.fullName}
                    </p>
                    <p className="text-xs text-[#7C3AED] dark:text-[#22D3EE] font-medium">
                      Python · Django · MERN Architect
                    </p>
                    <p className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
                      {profile.location}
                    </p>
                  </div>
                </div>
              </TiltCard>
            </ScrollReveal>

            <ScrollReveal delay={0.14}>
              <div className="pt-1 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-mono text-slate-600 dark:text-slate-300">
                {FOCUS_STACK_TAGS.map((tag, idx) => <motion.span
    key={tag}
    whileHover={animationsEnabled ? { y: -2 } : void 0}
    transition={{ duration: 0.14 }}
    className="inline-flex items-center gap-3 hover:text-[#7C3AED] dark:hover:text-[#22D3EE] transition-colors"
  >
                    <span>{tag}</span>
                    {idx < FOCUS_STACK_TAGS.length - 1 && <span aria-hidden="true" className="text-slate-300 dark:text-white/20">
                        ·
                      </span>}
                  </motion.span>)}
              </div>
            </ScrollReveal>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <ScrollReveal delay={0.06} direction="right">
              <TiltCard
    enableTilt
    className="h-full rounded-xl border border-slate-200/90 dark:border-white/12 bg-white/92 dark:bg-[#111829]/90 p-6 hover:border-[#8B5CF6]/65 hover:shadow-lg hover:shadow-[#8B5CF6]/10 transition-all duration-200"
  >
                <div className="space-y-2">
                  <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white">
                    Technical Focus
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-[#A1A9BB] leading-relaxed">
                    {profile.technicalInterests}
                  </p>
                </div>
              </TiltCard>
            </ScrollReveal>

            <ScrollReveal delay={0.12} direction="left">
              <TiltCard
    enableTilt
    className="h-full rounded-xl border border-slate-200/90 dark:border-white/12 bg-white/92 dark:bg-[#111829]/90 p-6 hover:border-[#8B5CF6]/65 hover:shadow-lg hover:shadow-[#8B5CF6]/10 transition-all duration-200"
  >
                <div className="space-y-2">
                  <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white">
                    Development Philosophy
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-[#A1A9BB] leading-relaxed">
                    {profile.developmentPhilosophy}
                  </p>
                </div>
              </TiltCard>
            </ScrollReveal>

            <ScrollReveal delay={0.16} direction="scale" className="sm:col-span-2">
              <TiltCard
    enableTilt={false}
    accentBorder
    className="rounded-xl border border-slate-200/90 dark:border-white/12 bg-white/92 dark:bg-[#111829]/90 p-6 hover:border-[#8B5CF6]/60 transition-colors duration-200"
  >
                <div className="space-y-2">
                  <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white">
                    Career Direction &amp; Profile
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-[#A1A9BB] leading-relaxed mb-4">
                    {profile.careerGoals}
                  </p>
                  <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-200 dark:border-white/10 text-sm">
                    <div>
                      <dt className="text-xs text-slate-500 dark:text-slate-400">Location</dt>
                      <dd className="font-medium text-slate-900 dark:text-white mt-0.5">
                        {profile.location}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500 dark:text-slate-400">Email</dt>
                      <dd className="font-medium text-slate-900 dark:text-white mt-0.5 truncate">
                        {profile.email}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500 dark:text-slate-400">Phone</dt>
                      <dd className="font-medium text-slate-900 dark:text-white mt-0.5 tabular-nums">
                        {profile.phone}
                      </dd>
                    </div>
                  </dl>
                </div>
              </TiltCard>
            </ScrollReveal>
          </div>
        </div>

        {
    /* Learning & Engineering Journey Timeline (GSAP ScrollTrigger SVG path drawing) */
  }
        <div className="space-y-8 pt-6 border-t border-slate-200/80 dark:border-white/10">
          <div className="max-w-2xl space-y-2">
            <TextReveal
    as="p"
    mode="scramble"
    text="02. Learning & Engineering Journey"
    className="text-sm font-medium text-[#7C3AED] dark:text-[#22D3EE]"
  />
            <TextReveal
    as="h3"
    mode="words"
    text="Academic Growth & Hands-On Development Milestones"
    className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-white"
  />
          </div>

          <SvgTimeline>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {experience.map((item, idx) => <motion.div
    key={item.id}
    initial={animationsEnabled ? { opacity: 0, y: 18 } : false}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={VIEWPORT_ONCE}
    transition={{ duration: 0.42, delay: idx * 0.06, ease: MOTION_EASE.cinematic }}
    className="relative"
  >
                  <span
    data-timeline-node
    aria-hidden="true"
    className={`${idx % 2 === 1 ? "md:hidden" : ""} absolute -left-[22px] sm:-left-[30px] top-7 w-3 h-3 rounded-full bg-[#8B5CF6] ring-4 ring-[#8B5CF6]/20 shadow-[0_0_10px_rgba(139,92,246,0.55)]`}
  />

                  <TiltCard
    enableTilt
    className="h-full rounded-xl border border-slate-200/90 dark:border-white/12 bg-white/92 dark:bg-[#111829]/90 p-6 hover:border-[#8B5CF6]/65 hover:shadow-lg hover:shadow-[#8B5CF6]/10 transition-all duration-200"
  >
                    <article className="flex flex-col justify-between gap-4 h-full">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono">
                          <span className="text-[#7C3AED] dark:text-[#22D3EE] font-medium">
                            {item.period}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{item.type}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.context}</span>
                        </div>
                        <h4 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                          {item.title}
                        </h4>
                        <p className="text-sm text-slate-600 dark:text-[#A1A9BB] leading-relaxed">
                          {item.summary}
                        </p>
                      </div>

                      {item.highlights.length > 0 && <ul className="space-y-1.5 pt-3 border-t border-slate-200/80 dark:border-white/10 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                          {item.highlights.map((hl) => <li key={hl} className="flex items-start gap-2">
                              <span className="text-[#8B5CF6] mt-0.5" aria-hidden="true">
                                –
                              </span>
                              <span>{hl}</span>
                            </li>)}
                        </ul>}
                    </article>
                  </TiltCard>
                </motion.div>)}
            </div>
          </SvgTimeline>
        </div>
      </div>
    </section>;
}
export {
  AboutAndJourneySection
};
