import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, Github, Linkedin, Loader2, Mail, MapPin, Phone, Send } from "lucide-react";
import { api, ApiError } from "../../services/api";
import {
  CelebrationSparkBurst,
  CopyFeedbackButton,
  MOTION_EASE,
  MagneticButton,
  MorphingShape,
  ScrollReveal,
  SectionBackdropAccent,
  TextReveal,
  TiltCard,
  useMotion
} from "../animations";
function ContactSection({ profile }) {
  const { animationsEnabled, playSound } = useMotion();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [validationShakeKey, setValidationShakeKey] = useState(0);
  const [generalError, setGeneralError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  useEffect(() => {
    const onPrefillSubject = (event) => {
      const custom = event;
      const nextSubject = custom.detail?.subject?.trim();
      if (nextSubject) {
        setSuccessMessage(null);
        setSubject(nextSubject);
        setFieldErrors((prev) => ({ ...prev, subject: "" }));
      }
    };
    window.addEventListener("prefill-contact-subject", onPrefillSubject);
    return () => window.removeEventListener("prefill-contact-subject", onPrefillSubject);
  }, []);
  const handleSubmit = async (e) => {
    e.preventDefault();
    setGeneralError(null);
    setSuccessMessage(null);
    const localErrors = {};
    if (fullName.trim().length < 2) {
      localErrors.fullName = "Please enter your full name (at least 2 characters).";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      localErrors.email = "Please enter a valid email address.";
    }
    if (subject.trim().length < 3) {
      localErrors.subject = "Please enter a subject (at least 3 characters).";
    }
    if (message.trim().length < 10) {
      localErrors.message = "Please enter a message (at least 10 characters).";
    }
    if (Object.keys(localErrors).length > 0) {
      setFieldErrors(localErrors);
      setValidationShakeKey((k) => k + 1);
      return;
    }
    setFieldErrors({});
    setSubmitting(true);
    try {
      const res = await api.submitContact({
        fullName: fullName.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
        website
      });
      setSuccessMessage(res.message);
      playSound("success");
      setFullName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.fieldErrors) {
          setFieldErrors(err.fieldErrors);
          setValidationShakeKey((k) => k + 1);
        }
        setGeneralError(err.message);
      } else {
        setGeneralError("Unable to send message right now. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };
  return <section id="contact" className="relative overflow-hidden py-16 lg:py-24 scroll-mt-16">
      <SectionBackdropAccent variant="dual" />
      <MorphingShape
    variant="cyan"
    size={300}
    className="hidden lg:block absolute -left-24 top-16 opacity-45"
  />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          {
    /* Left Column: Direct Details */
  }
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <TextReveal
    as="p"
    mode="scramble"
    text="12. Contact"
    className="text-sm font-medium text-[#7C3AED] dark:text-[#22D3EE]"
  />
              <TextReveal
    as="h2"
    mode="words"
    text="Let's Build Something Amazing Together."
    className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 dark:text-white text-balance"
  />
              <ScrollReveal delay={0.08}>
                <p className="text-sm sm:text-base text-slate-600 dark:text-[#A1A9BB] leading-relaxed">
                  Reach out for software development opportunities, project collaborations, or
                  technical discussions. Messages submitted here are saved directly to the backend
                  inbox.
                </p>
              </ScrollReveal>
            </div>

            <ScrollReveal delay={0.12} direction="right" className="space-y-3.5 pt-2 text-sm">
              <TiltCard
    enableTilt={false}
    className="rounded-xl border border-slate-200/90 dark:border-white/12 bg-white/88 dark:bg-[#12192B]/84 hover:border-[#8B5CF6]/70 hover:-translate-y-0.5 transition-all"
  >
                <div className="flex items-center justify-between gap-2 p-4">
                  <a href={`mailto:${profile.email}`} className="flex items-start gap-3.5 min-w-0 flex-1">
                    <Mail className="w-5 h-5 text-[#8B5CF6] mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs text-slate-500 dark:text-slate-400">Email</p>
                      <p className="font-medium text-slate-950 dark:text-white truncate">
                        {profile.email}
                      </p>
                    </div>
                  </a>
                  <CopyFeedbackButton text={profile.email} label="email address" />
                </div>
              </TiltCard>

              <TiltCard
    enableTilt={false}
    className="rounded-xl border border-slate-200/90 dark:border-white/12 bg-white/88 dark:bg-[#12192B]/84 hover:border-[#06B6D4]/70 hover:-translate-y-0.5 transition-all"
  >
                <div className="flex items-center justify-between gap-2 p-4">
                  <a
    href={`tel:${profile.phone.replace(/\s+/g, "")}`}
    className="flex items-start gap-3.5 min-w-0 flex-1"
  >
                    <Phone className="w-5 h-5 text-[#06B6D4] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Phone</p>
                      <p className="font-medium text-slate-950 dark:text-white tabular-nums">
                        {profile.phone}
                      </p>
                    </div>
                  </a>
                  <CopyFeedbackButton text={profile.phone} label="phone number" />
                </div>
              </TiltCard>

              <TiltCard
    enableTilt={false}
    className="rounded-xl border border-slate-200/90 dark:border-white/12 bg-white/92 dark:bg-[#12192B]/90"
  >
                <div className="flex items-start gap-3.5 p-4">
                  <MapPin className="w-5 h-5 text-[#8B5CF6] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Location</p>
                    <p className="font-medium text-slate-950 dark:text-white">{profile.location}</p>
                  </div>
                </div>
              </TiltCard>
            </ScrollReveal>

            <ScrollReveal delay={0.16} className="flex items-center gap-3 pt-2">
              <motion.a
    whileHover={animationsEnabled ? { y: -2 } : void 0}
    whileTap={animationsEnabled ? { scale: 0.96 } : void 0}
    href={profile.linkedinUrl}
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-white/12 bg-white/85 dark:bg-[#12192B]/85 text-sm font-medium text-slate-800 dark:text-slate-100 hover:border-[#06B6D4] transition-colors"
  >
                <Linkedin className="w-4 h-4" />
                <span>LinkedIn</span>
              </motion.a>
              <motion.a
    whileHover={animationsEnabled ? { y: -2 } : void 0}
    whileTap={animationsEnabled ? { scale: 0.96 } : void 0}
    href={profile.githubUrl}
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-white/12 bg-white/85 dark:bg-[#12192B]/85 text-sm font-medium text-slate-800 dark:text-slate-100 hover:border-[#8B5CF6] transition-colors"
  >
                <Github className="w-4 h-4" />
                <span>GitHub</span>
              </motion.a>
            </ScrollReveal>
          </div>

          {
    /* Right Column: Interactive Floating-Label Contact Form */
  }
          <ScrollReveal delay={0.1} direction="left" className="lg:col-span-7">
            <TiltCard
    enableTilt={false}
    accentBorder
    className="rounded-2xl border border-slate-200/90 dark:border-white/12 bg-white/94 dark:bg-[#12192B]/92 p-6 sm:p-8 shadow-xl shadow-slate-900/5 dark:shadow-black/25"
  >
              <AnimatePresence mode="wait">
                {successMessage ? <motion.div
    key="contact-premium-success"
    role="status"
    initial={animationsEnabled ? { opacity: 0, scale: 0.95, y: 10 } : false}
    animate={{ opacity: 1, scale: 1, y: 0 }}
    exit={animationsEnabled ? { opacity: 0, scale: 0.96 } : void 0}
    transition={{ duration: 0.34, ease: MOTION_EASE.cinematic }}
    className="relative overflow-hidden py-10 px-4 text-center space-y-5"
  >
                    <div className="relative mx-auto w-16 h-16 rounded-2xl bg-emerald-500/12 border border-emerald-500/30 flex items-center justify-center">
                      <CelebrationSparkBurst />
                      <svg
    viewBox="0 0 40 40"
    className="relative z-10 w-9 h-9 text-emerald-500"
    fill="none"
    aria-hidden="true"
  >
                        <motion.circle
    cx="20"
    cy="20"
    r="17"
    stroke="currentColor"
    strokeWidth="2.2"
    initial={animationsEnabled ? { pathLength: 0 } : false}
    animate={{ pathLength: 1 }}
    transition={{ duration: 0.48, ease: MOTION_EASE.cinematic }}
  />
                        <motion.path
    d="M12.5 20.5L17.5 25.5L27.5 14.5"
    stroke="currentColor"
    strokeWidth="2.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    initial={animationsEnabled ? { pathLength: 0 } : false}
    animate={{ pathLength: 1 }}
    transition={{ duration: 0.38, delay: 0.22, ease: MOTION_EASE.cinematic }}
  />
                      </svg>
                    </div>

                    <div className="space-y-2 max-w-md mx-auto">
                      <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-950 dark:text-white">
                        Message Received
                      </h3>
                      <p className="text-sm text-emerald-700 dark:text-emerald-300 leading-relaxed">
                        {successMessage}
                      </p>
                    </div>

                    <motion.button
    type="button"
    whileHover={animationsEnabled ? { y: -1 } : void 0}
    whileTap={animationsEnabled ? { scale: 0.97 } : void 0}
    onClick={() => setSuccessMessage(null)}
    className="cursor-pointer inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#141C2E] text-sm font-medium text-slate-900 dark:text-white hover:border-[#8B5CF6] transition-colors"
  >
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      <span>Send Another Message</span>
                    </motion.button>
                  </motion.div> : <motion.form
    key={`contact-form-${validationShakeKey}`}
    onSubmit={handleSubmit}
    noValidate
    initial={false}
    animate={animationsEnabled && validationShakeKey > 0 ? { x: [0, -7, 7, -4, 4, 0] } : { x: 0 }}
    transition={{ duration: 0.36 }}
    className="space-y-5"
  >
                    {
    /* Hidden spam trap */
  }
                    <div className="hidden" aria-hidden="true">
                      <label htmlFor="contact-website">Website</label>
                      <input
    id="contact-website"
    type="text"
    tabIndex={-1}
    autoComplete="off"
    value={website}
    onChange={(e) => setWebsite(e.target.value)}
  />
                    </div>

                    <AnimatePresence>
                      {generalError && <motion.div
    key="contact-error"
    role="alert"
    initial={animationsEnabled ? { opacity: 0, y: -6 } : false}
    animate={{ opacity: 1, y: 0 }}
    exit={animationsEnabled ? { opacity: 0 } : void 0}
    transition={{ duration: 0.22 }}
    className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-300"
  >
                          {generalError}
                        </motion.div>}
                    </AnimatePresence>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="space-y-1.5">
                        <div className="relative">
                          <input
    id="contact-fullName"
    name="fullName"
    type="text"
    required
    placeholder=" "
    value={fullName}
    onChange={(e) => {
      setFullName(e.target.value);
      if (fieldErrors.fullName) {
        setFieldErrors((prev) => ({ ...prev, fullName: "" }));
      }
    }}
    className={`peer w-full px-3.5 pt-5 pb-2 text-sm rounded-lg border bg-slate-50/90 dark:bg-[#0B1020]/90 text-slate-950 dark:text-white focus:outline-none focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/20 transition-all ${fieldErrors.fullName ? "border-rose-500/75" : "border-slate-300 dark:border-white/15"}`}
  />
                          <label
    htmlFor="contact-fullName"
    className="pointer-events-none absolute left-3.5 top-3.5 text-sm text-slate-500 dark:text-slate-400 transition-all duration-200 origin-left -translate-y-2.5 scale-[0.78] peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:-translate-y-2.5 peer-focus:scale-[0.78] peer-focus:text-[#7C3AED] dark:peer-focus:text-[#22D3EE]"
  >
                            Full Name
                          </label>
                        </div>
                        <AnimatePresence>
                          {fieldErrors.fullName && <motion.p
    role="alert"
    initial={{ opacity: 0, y: -4 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -4 }}
    className="text-xs text-rose-600 dark:text-rose-400"
  >
                              {fieldErrors.fullName}
                            </motion.p>}
                        </AnimatePresence>
                      </div>

                      <div className="space-y-1.5">
                        <div className="relative">
                          <input
    id="contact-email"
    name="email"
    type="email"
    required
    placeholder=" "
    value={email}
    onChange={(e) => {
      setEmail(e.target.value);
      if (fieldErrors.email) {
        setFieldErrors((prev) => ({ ...prev, email: "" }));
      }
    }}
    className={`peer w-full px-3.5 pt-5 pb-2 text-sm rounded-lg border bg-slate-50/90 dark:bg-[#0B1020]/90 text-slate-950 dark:text-white focus:outline-none focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/20 transition-all ${fieldErrors.email ? "border-rose-500/75" : "border-slate-300 dark:border-white/15"}`}
  />
                          <label
    htmlFor="contact-email"
    className="pointer-events-none absolute left-3.5 top-3.5 text-sm text-slate-500 dark:text-slate-400 transition-all duration-200 origin-left -translate-y-2.5 scale-[0.78] peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:-translate-y-2.5 peer-focus:scale-[0.78] peer-focus:text-[#7C3AED] dark:peer-focus:text-[#22D3EE]"
  >
                            Email Address
                          </label>
                        </div>
                        <AnimatePresence>
                          {fieldErrors.email && <motion.p
    role="alert"
    initial={{ opacity: 0, y: -4 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -4 }}
    className="text-xs text-rose-600 dark:text-rose-400"
  >
                              {fieldErrors.email}
                            </motion.p>}
                        </AnimatePresence>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="relative">
                        <input
    id="contact-subject"
    name="subject"
    type="text"
    required
    placeholder=" "
    value={subject}
    onChange={(e) => {
      setSubject(e.target.value);
      if (fieldErrors.subject) {
        setFieldErrors((prev) => ({ ...prev, subject: "" }));
      }
    }}
    className={`peer w-full px-3.5 pt-5 pb-2 text-sm rounded-lg border bg-slate-50/90 dark:bg-[#0B1020]/90 text-slate-950 dark:text-white focus:outline-none focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/20 transition-all ${fieldErrors.subject ? "border-rose-500/75" : "border-slate-300 dark:border-white/15"}`}
  />
                        <label
    htmlFor="contact-subject"
    className="pointer-events-none absolute left-3.5 top-3.5 text-sm text-slate-500 dark:text-slate-400 transition-all duration-200 origin-left -translate-y-2.5 scale-[0.78] peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:-translate-y-2.5 peer-focus:scale-[0.78] peer-focus:text-[#7C3AED] dark:peer-focus:text-[#22D3EE]"
  >
                          Subject
                        </label>
                      </div>
                      <AnimatePresence>
                        {fieldErrors.subject && <motion.p
    role="alert"
    initial={{ opacity: 0, y: -4 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -4 }}
    className="text-xs text-rose-600 dark:text-rose-400"
  >
                            {fieldErrors.subject}
                          </motion.p>}
                      </AnimatePresence>
                    </div>

                    <div className="space-y-1.5">
                      <div className="relative">
                        <textarea
    id="contact-message"
    name="message"
    rows={5}
    required
    placeholder=" "
    value={message}
    onChange={(e) => {
      setMessage(e.target.value);
      if (fieldErrors.message) {
        setFieldErrors((prev) => ({ ...prev, message: "" }));
      }
    }}
    className={`peer w-full px-3.5 pt-6 pb-2.5 text-sm rounded-lg border bg-slate-50/90 dark:bg-[#0B1020]/90 text-slate-950 dark:text-white focus:outline-none focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/20 transition-all resize-y ${fieldErrors.message ? "border-rose-500/75" : "border-slate-300 dark:border-white/15"}`}
  />
                        <label
    htmlFor="contact-message"
    className="pointer-events-none absolute left-3.5 top-3.5 text-sm text-slate-500 dark:text-slate-400 transition-all duration-200 origin-left -translate-y-2 scale-[0.78] peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:-translate-y-2 peer-focus:scale-[0.78] peer-focus:text-[#7C3AED] dark:peer-focus:text-[#22D3EE]"
  >
                          Message
                        </label>
                      </div>
                      <AnimatePresence>
                        {fieldErrors.message && <motion.p
    role="alert"
    initial={{ opacity: 0, y: -4 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -4 }}
    className="text-xs text-rose-600 dark:text-rose-400"
  >
                            {fieldErrors.message}
                          </motion.p>}
                      </AnimatePresence>
                    </div>

                    <MagneticButton className="w-full sm:w-auto inline-block">
                      <motion.button
    type="submit"
    disabled={submitting}
    whileHover={animationsEnabled ? { y: -1 } : void 0}
    whileTap={animationsEnabled ? { scale: 0.97 } : void 0}
    className="group relative overflow-hidden cursor-pointer inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#8B5CF6] text-white text-sm font-semibold hover:bg-[#7C3AED] shadow-md shadow-[#8B5CF6]/25 disabled:opacity-60 transition-all w-full sm:w-auto"
  >
                        {animationsEnabled && <span
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent animate-cta-sheen"
  />}
                        {submitting ? <Loader2 className="relative z-10 w-4 h-4 animate-spin" /> : <Send className="relative z-10 w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" />}
                        <span className="relative z-10">
                          {submitting ? "Sending Message..." : "Send Message"}
                        </span>
                      </motion.button>
                    </MagneticButton>
                  </motion.form>}
              </AnimatePresence>
            </TiltCard>
          </ScrollReveal>
        </div>
      </div>
    </section>;
}
export {
  ContactSection
};
