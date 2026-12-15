import { motion } from "motion/react";
import {
  MOTION_EASE,
  SectionBackdropAccent,
  SvgTimeline,
  TextReveal,
  TiltCard,
  VIEWPORT_ONCE,
  useMotion
} from "../animations";
function EducationAndTrainingSection({
  education,
  training
}) {
  const { animationsEnabled } = useMotion();
  return <section
    id="education"
    className="relative overflow-hidden py-16 lg:py-24 border-b border-slate-200/80 dark:border-white/10 bg-slate-50/60 dark:bg-[#0A0F1D]/65 scroll-mt-16"
  >
      <SectionBackdropAccent variant="violet" />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 space-y-16">
        {
    /* Academic Education — GSAP ScrollTrigger SVG Path-Drawn Timeline */
  }
        <div className="space-y-8">
          <div className="max-w-2xl space-y-2">
            <TextReveal
    as="p"
    mode="scramble"
    text="06. Education"
    className="text-sm font-medium text-[#7C3AED] dark:text-[#22D3EE]"
  />
            <TextReveal
    as="h2"
    mode="words"
    text="Academic Qualifications"
    className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 dark:text-white"
  />
          </div>

          <SvgTimeline>
            <div className="space-y-5">
              {education.map((edu, idx) => <motion.div
    key={edu.id}
    initial={animationsEnabled ? { opacity: 0, x: -16 } : false}
    whileInView={{ opacity: 1, x: 0 }}
    viewport={VIEWPORT_ONCE}
    transition={{ duration: 0.44, delay: idx * 0.07, ease: MOTION_EASE.cinematic }}
    className="relative"
  >
                  <span
    data-timeline-node
    aria-hidden="true"
    className={`absolute -left-[22px] sm:-left-[30px] top-7 w-3 h-3 rounded-full ring-4 ${edu.status === "In Progress" ? "bg-[#22D3EE] ring-[#22D3EE]/25 shadow-[0_0_12px_rgba(34,211,238,0.65)]" : "bg-[#8B5CF6] ring-[#8B5CF6]/20 shadow-[0_0_10px_rgba(139,92,246,0.5)]"}`}
  />

                  <TiltCard
    enableTilt={false}
    accentBorder={edu.status === "In Progress"}
    className="rounded-xl border border-slate-200/90 dark:border-white/12 bg-white/88 dark:bg-[#12192B]/84 p-6 hover:border-[#8B5CF6]/65 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#8B5CF6]/10 transition-all duration-200"
  >
                    <article className="flex flex-col justify-between gap-3">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                        <div className="space-y-1.5">
                          <h3 className="font-display text-lg sm:text-xl font-semibold text-slate-950 dark:text-white">
                            {edu.degree}
                          </h3>
                          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                            {edu.institution}
                          </p>
                        </div>

                        <div className="flex flex-wrap sm:flex-col sm:items-end gap-2 sm:gap-1 text-xs font-mono shrink-0">
                          <span className="text-[#7C3AED] dark:text-[#22D3EE] font-semibold">
                            {edu.period}
                          </span>
                          <span
    className={edu.status === "In Progress" ? "text-[#7C3AED] dark:text-[#A78BFA] font-medium" : "text-emerald-700 dark:text-emerald-400 font-medium"}
  >
                            {edu.status}
                          </span>
                        </div>
                      </div>

                      {edu.description && <p className="text-sm text-slate-600 dark:text-[#A1A9BB] leading-relaxed max-w-3xl">
                          {edu.description}
                        </p>}

                      {(edu.score || edu.grade) && <div className="pt-3 border-t border-slate-200/80 dark:border-white/10 flex items-center gap-3 text-xs font-mono text-slate-700 dark:text-slate-300 tabular-nums">
                          {edu.score && <span className="font-semibold">{edu.score}</span>}
                          {edu.grade && <>
                              <span aria-hidden="true">·</span>
                              <span>{edu.grade}</span>
                            </>}
                        </div>}
                    </article>
                  </TiltCard>
                </motion.div>)}
            </div>
          </SvgTimeline>
        </div>

        {
    /* Professional Training — GSAP ScrollTrigger SVG Path-Drawn Timeline */
  }
        <div id="training" className="space-y-8 pt-6 border-t border-slate-200/80 dark:border-white/10 scroll-mt-20">
          <div className="max-w-2xl space-y-2">
            <TextReveal
    as="p"
    mode="scramble"
    text="07. Technical Training"
    className="text-sm font-medium text-[#7C3AED] dark:text-[#22D3EE]"
  />
            <TextReveal
    as="h3"
    mode="words"
    text="Structured Hands-On Training Programs"
    className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-white"
  />
          </div>

          <SvgTimeline>
            <div className="space-y-5">
              {training.map((item, idx) => <motion.div
    key={item.id}
    initial={animationsEnabled ? { opacity: 0, x: -16 } : false}
    whileInView={{ opacity: 1, x: 0 }}
    viewport={VIEWPORT_ONCE}
    transition={{ duration: 0.44, delay: idx * 0.07, ease: MOTION_EASE.cinematic }}
    className="relative"
  >
                  <span
    data-timeline-node
    aria-hidden="true"
    className="absolute -left-[22px] sm:-left-[30px] top-8 w-3 h-3 rounded-full bg-[#06B6D4] ring-4 ring-[#06B6D4]/20 shadow-[0_0_12px_rgba(6,182,212,0.55)]"
  />

                  <TiltCard
    enableTilt={false}
    accentBorder={idx === 0}
    className="rounded-2xl border border-slate-200/90 dark:border-white/12 bg-white/88 dark:bg-[#12192B]/84 p-6 sm:p-8 hover:border-[#8B5CF6]/65 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#8B5CF6]/10 transition-all duration-200"
  >
                    <article className="space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="space-y-1">
                          <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                            {item.organization} · {item.location}
                          </p>
                          <h4 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
                            {item.program}
                          </h4>
                        </div>
                        <div className="text-xs font-mono text-slate-600 dark:text-slate-300 sm:text-right">
                          <p className="text-[#7C3AED] dark:text-[#22D3EE] font-semibold">
                            {item.status}
                          </p>
                          <p className="text-slate-500 dark:text-slate-400">{item.period}</p>
                        </div>
                      </div>

                      <p className="text-sm text-slate-600 dark:text-[#A1A9BB] leading-relaxed max-w-3xl">
                        {item.description}
                      </p>

                      {item.topics.length > 0 && <p className="text-xs font-mono text-slate-600 dark:text-slate-300 pt-3 border-t border-slate-200/80 dark:border-white/10">
                          Core Curriculum: {item.topics.join(" \xB7 ")}
                        </p>}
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
  EducationAndTrainingSection
};
