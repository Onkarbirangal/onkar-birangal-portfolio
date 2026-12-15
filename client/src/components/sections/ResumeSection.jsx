import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Download, ExternalLink, Eye, FileText, Printer, X } from "lucide-react";
import {
  AnimatedCounter,
  MagneticButton,
  ScrollReveal,
  SectionBackdropAccent,
  TextReveal,
  TiltCard,
  modalTransition,
  useMotion
} from "../animations";
import { ResumeAssistantCard } from "../ai/ResumeAssistantCard";
function ResumeSection({
  profile,
  resume,
  education,
  training,
  skills,
  projects,
  onDownloadResume
}) {
  const { animationsEnabled } = useMotion();
  const [previewOpen, setPreviewOpen] = useState(false);
  useEffect(() => {
    if (!previewOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setPreviewOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [previewOpen]);
  const handlePrintPreview = () => {
    onDownloadResume();
    if (!resume.fileUrl) {
      window.print();
    }
  };
  return <section
    id="resume"
    className="relative overflow-hidden py-16 lg:py-24 border-b border-slate-200/80 dark:border-white/10 bg-slate-50/60 dark:bg-[#0A0F1D]/65 scroll-mt-16"
  >
      <SectionBackdropAccent variant="violet" />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <TextReveal
    as="p"
    mode="scramble"
    text="11. Resume & Curriculum Vitae"
    className="text-sm font-medium text-[#7C3AED] dark:text-[#22D3EE]"
  />
            <TextReveal
    as="h2"
    mode="words"
    text="Structured Developer Resume"
    className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 dark:text-white"
  />
              <p className="text-sm text-slate-600 dark:text-[#A1A9BB]">
                Version {resume.version} · Updated {new Date(resume.updatedAt).toLocaleDateString()} ·{" "}
                <span className="font-mono tabular-nums">
                  <AnimatedCounter value={resume.downloads} />
                </span>{" "}
                tracked downloads
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <MagneticButton>
                <button
    type="button"
    onClick={handlePrintPreview}
    className="cursor-pointer inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#8B5CF6] text-white text-sm font-semibold hover:bg-[#7C3AED] shadow-md shadow-[#8B5CF6]/25 transition-all whitespace-nowrap shrink-0"
  >
                  {resume.fileUrl ? <Download className="w-4 h-4" /> : <Printer className="w-4 h-4" />}
                  <span>
                    {resume.fileUrl ? "Download Resume PDF" : "Save / Print Resume PDF"}
                  </span>
                </button>
              </MagneticButton>
              <button
    type="button"
    onClick={() => setPreviewOpen(true)}
    data-testid="resume-preview-modal-trigger"
    className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-white/15 bg-white/92 dark:bg-[#111B30]/92 text-sm font-medium text-slate-900 dark:text-white hover:border-[#06B6D4] transition-colors whitespace-nowrap shrink-0"
  >
                <Eye className="w-4 h-4 text-[#06B6D4]" />
                <span>Preview Modal</span>
              </button>
              {resume.fileUrl && <a
    href={resume.fileUrl}
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-white/15 bg-white/92 dark:bg-[#111B30]/92 text-sm font-medium text-slate-900 dark:text-white hover:border-[#8B5CF6] transition-colors whitespace-nowrap shrink-0"
  >
                  <ExternalLink className="w-4 h-4" />
                  <span>Open PDF</span>
                </a>}
            </div>
          </div>


        {
    /* Live-synced Clean Typographic Resume Sheet */
  }
        <ScrollReveal direction="scale">
          <TiltCard
    enableTilt={false}
    accentBorder
    className="rounded-2xl border border-slate-200/90 dark:border-white/12 bg-white/92 dark:bg-[#12192B]/90 p-6 sm:p-10 hover:border-[#8B5CF6]/55 transition-colors shadow-xl shadow-slate-900/5 dark:shadow-black/25"
  >
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-slate-200 dark:border-white/10">
                <div>
                  <h3 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
                    {profile.fullName}
                  </h3>
                  <p className="text-sm font-medium text-[#7C3AED] dark:text-[#22D3EE] mt-1">
                    {profile.professionalTitle}
                  </p>
                </div>
                <div className="text-xs sm:text-sm text-slate-600 dark:text-[#A1A9BB] sm:text-right space-y-0.5 font-mono">
                  <p>{profile.location}</p>
                  <p>{profile.email}</p>
                  <p className="tabular-nums">{profile.phone}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-7 space-y-6">
                  <div>
                    <h4 className="text-xs font-semibold tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                      Professional Summary
                    </h4>
                    <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                      {profile.aboutIntro}
                    </p>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                      Key Projects
                    </h4>
                    <div className="space-y-3">
                      {projects.slice(0, 5).map((p) => <div key={p.id} className="text-sm">
                          <p className="font-semibold text-slate-900 dark:text-white">
                            {p.name}{" "}
                            <span className="font-normal font-mono text-xs text-slate-500 dark:text-slate-400">
                              — {p.technologies.slice(0, 4).join(", ")}
                            </span>
                          </p>
                          <p className="text-slate-600 dark:text-[#A1A9BB] text-xs sm:text-sm mt-0.5">
                            {p.shortDescription}
                          </p>
                        </div>)}
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-5 space-y-6 lg:border-l lg:border-slate-200 dark:lg:border-white/10 lg:pl-8">
                  <div>
                    <h4 className="text-xs font-semibold tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                      Education
                    </h4>
                    <ul className="space-y-3 text-sm">
                      {education.map((edu) => <li key={edu.id}>
                          <p className="font-semibold text-slate-900 dark:text-white">
                            {edu.degree}
                          </p>
                          <p className="text-xs text-slate-600 dark:text-[#A1A9BB]">
                            {edu.institution} · {edu.period}
                          </p>
                          {edu.score && <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                              {edu.score} {edu.grade ? `(${edu.grade})` : ""}
                            </p>}
                        </li>)}
                    </ul>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                      Technical Skills
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                      {skills.map((s) => s.name).join(" \xB7 ")}
                    </p>
                  </div>

                  {training.length > 0 && <div>
                      <h4 className="text-xs font-semibold tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                        Training
                      </h4>
                      {training.map((t) => <div key={t.id} className="text-xs sm:text-sm">
                          <p className="font-semibold text-slate-900 dark:text-white">
                            {t.program}
                          </p>
                          <p className="text-slate-600 dark:text-[#A1A9BB]">
                            {t.organization}, {t.location}
                          </p>
                        </div>)}
                    </div>}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-white/10 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {resume.fileUrl ? `Uploaded PDF active: ${resume.fileName}` : "Dynamically generated from live database records. Upload a custom PDF anytime in the Admin Dashboard."}
                </span>
              </div>
            </div>
          </TiltCard>
        </ScrollReveal>

        <ScrollReveal delay={0.05}>
          <ResumeAssistantCard />
        </ScrollReveal>
      </div>

      {/* Fullscreen Resume Preview Modal */}
      <AnimatePresence>
        {previewOpen && <div className="fixed inset-0 z-[85] flex items-center justify-center p-4 sm:p-6">
            <motion.div
    initial={animationsEnabled ? { opacity: 0 } : false}
    animate={{ opacity: 1 }}
    exit={animationsEnabled ? { opacity: 0 } : void 0}
    transition={{ duration: 0.16 }}
    onClick={() => setPreviewOpen(false)}
    className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm"
    aria-hidden="true"
  />
            <motion.div
    role="dialog"
    aria-modal="true"
    aria-label="Resume Preview Modal"
    data-testid="resume-preview-modal"
    variants={animationsEnabled ? modalTransition : void 0}
    initial={animationsEnabled ? "initial" : false}
    animate={animationsEnabled ? "animate" : void 0}
    exit={animationsEnabled ? "exit" : void 0}
    className="relative z-10 w-full max-w-4xl max-h-[88vh] rounded-2xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0D1425] shadow-2xl overflow-hidden flex flex-col"
  >
              <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#111B30]">
                <div className="min-w-0">
                  <p className="font-display text-sm sm:text-base font-bold text-slate-950 dark:text-white truncate">
                    {profile.fullName} — Resume Preview
                  </p>
                  <p className="text-xs font-mono text-slate-500 dark:text-[#94A3B8]">
                    Version {resume.version} · {resume.fileName || "Structured Developer CV"}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
    type="button"
    onClick={handlePrintPreview}
    className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#8B5CF6] text-white text-xs font-semibold hover:bg-[#7C3AED] transition-colors"
  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </button>
                  <button
    type="button"
    onClick={() => setPreviewOpen(false)}
    aria-label="Close resume preview"
    className="cursor-pointer p-1.5 rounded-lg border border-slate-200 dark:border-white/15 text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white"
  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-5 sm:p-8 bg-white dark:bg-[#070A13]">
                {resume.fileUrl ? <iframe
    src={resume.fileUrl}
    title={`${profile.fullName} Resume PDF`}
    className="w-full h-[68vh] rounded-xl border border-slate-200 dark:border-white/10 bg-white"
  /> : <div className="max-w-3xl mx-auto space-y-6 text-slate-800 dark:text-slate-100">
                    <div className="border-b border-slate-200 dark:border-white/10 pb-4">
                      <h3 className="font-display text-2xl font-bold">{profile.fullName}</h3>
                      <p className="text-sm text-[#7C3AED] dark:text-[#06B6D4] font-medium mt-1">
                        {profile.professionalTitle}
                      </p>
                      <p className="text-xs font-mono text-slate-500 dark:text-[#94A3B8] mt-1">
                        {profile.location} · {profile.email} · {profile.phone}
                      </p>
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold tracking-wider text-slate-500 dark:text-[#94A3B8] mb-1.5">
                        Summary
                      </h4>
                      <p className="text-sm leading-relaxed">{profile.aboutIntro}</p>
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold tracking-wider text-slate-500 dark:text-[#94A3B8] mb-2">
                        Core Stack ({skills.length})
                      </h4>
                      <p className="text-sm leading-relaxed">
                        {skills.map((s) => s.name).join(" · ")}
                      </p>
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold tracking-wider text-slate-500 dark:text-[#94A3B8] mb-2">
                        Education
                      </h4>
                      <ul className="space-y-2 text-sm">
                        {education.map((edu) => <li key={edu.id}>
                            <span className="font-semibold">{edu.degree}</span> — {edu.institution} ({edu.period}
                            {edu.score ? `, ${edu.score}` : ""})
                          </li>)}
                      </ul>
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold tracking-wider text-slate-500 dark:text-[#94A3B8] mb-2">
                        Highlighted Projects
                      </h4>
                      <ul className="space-y-2.5 text-sm">
                        {projects.slice(0, 6).map((p) => <li key={p.id}>
                            <span className="font-semibold">{p.name}</span>{" "}
                            <span className="font-mono text-xs text-slate-500 dark:text-[#94A3B8]">
                              ({p.technologies.slice(0, 4).join(", ")})
                            </span>
                            <p className="text-xs text-slate-600 dark:text-[#94A3B8] mt-0.5">
                              {p.shortDescription}
                            </p>
                          </li>)}
                      </ul>
                    </div>
                  </div>}
              </div>
            </motion.div>
          </div>}
      </AnimatePresence>
    </section>;
}
export {
  ResumeSection
};
