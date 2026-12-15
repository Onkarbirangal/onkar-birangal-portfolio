import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  Code2,
  Layers,
  Server,
  Sparkles
} from "lucide-react";
import {
  MOTION_EASE,
  MagneticButton,
  MorphingShape,
  ScrollReveal,
  SectionBackdropAccent,
  TextReveal,
  TiltCard,
  smoothScrollTo,
  useMotion
} from "../animations";
const ENGINEERING_SERVICES = [
  {
    id: "django-systems",
    index: "01",
    title: "Python & Django Full-Stack Systems",
    stackSummary: "Python \xB7 Django \xB7 DRF \xB7 SQLite / PostgreSQL",
    description: "End-to-end web platforms engineered with structured ORM schemas, secure authentication, role-based admin portals, and maintainable server-rendered or API-driven architectures.",
    deliverables: [
      "Modular Django apps with clean model & serializer architecture",
      "Role-based dashboards, payment gateways (Razorpay), and PDF workflows",
      "Validated REST endpoints with automated backend test coverage"
    ],
    icon: "python"
  },
  {
    id: "fastapi-backends",
    index: "02",
    title: "FastAPI & REST API Engineering",
    stackSummary: "FastAPI \xB7 Pydantic \xB7 Async Python \xB7 OpenAPI",
    description: "High-throughput asynchronous API backends featuring strict typed schemas, clean service boundaries, interactive OpenAPI specs, and reliable third-party integrations.",
    deliverables: [
      "Typed request/response contracts with automated input validation",
      "JWT authentication, rate limiting, and structured error handling",
      "Database query optimization and clean modular router layers"
    ],
    icon: "api"
  },
  {
    id: "mern-applications",
    index: "03",
    title: "MERN Stack Web Applications",
    stackSummary: "MongoDB \xB7 Express.js \xB7 React.js \xB7 Node.js",
    description: "Responsive single-page applications and administrative panels combining dynamic React state management with resilient Node.js/Express APIs and MongoDB data models.",
    deliverables: [
      "Complete e-commerce storefronts, carts, and admin management consoles",
      "Reusable React + TypeScript UI component libraries with Tailwind CSS",
      "Real-time WebSocket & WebRTC communication modules"
    ],
    icon: "mern"
  },
  {
    id: "ai-interactive-ui",
    index: "04",
    title: "Applied AI & Interactive Frontend",
    stackSummary: "Gemini API \xB7 React \xB7 GSAP \xB7 Motion \xB7 Three.js",
    description: "Grounded AI assistants, resume/document tools, and hardware-friendly interactive interfaces designed for smooth 60 FPS motion and strict WCAG accessibility.",
    deliverables: [
      "Context-grounded AI chat & project/resume analysis workflows",
      "Scroll-linked choreography, 3D accents, and responsive dark/light themes",
      "Performance-tuned rendering for 8 GB RAM and mobile devices"
    ],
    icon: "ai"
  }
];
function ServiceIcon({ type }) {
  const cls = "w-5 h-5 text-[#7C3AED] dark:text-[#22D3EE]";
  switch (type) {
    case "python":
      return <Code2 className={cls} aria-hidden="true" />;
    case "api":
      return <Server className={cls} aria-hidden="true" />;
    case "mern":
      return <Layers className={cls} aria-hidden="true" />;
    case "ai":
    default:
      return <Sparkles className={cls} aria-hidden="true" />;
  }
}
function ServicesSection() {
  const { animationsEnabled, playSound } = useMotion();
  const [expandedId, setExpandedId] = useState(ENGINEERING_SERVICES[0].id);
  const handleDiscussService = (title) => {
    playSound("click");
    window.dispatchEvent(
      new CustomEvent("prefill-contact-subject", {
        detail: { subject: `Project Inquiry: ${title}` }
      })
    );
    smoothScrollTo("#contact", -72);
  };
  return <section
    id="services"
    data-testid="services-section"
    className="relative overflow-hidden py-16 lg:py-24 border-b border-slate-200/80 dark:border-white/10 scroll-mt-16"
  >
      <SectionBackdropAccent variant="dual" />
      <MorphingShape
    variant="violet"
    size={340}
    className="hidden lg:block absolute -right-24 top-12 opacity-60"
  />
      <MorphingShape
    variant="cyan"
    size={260}
    className="hidden lg:block absolute -left-20 bottom-10 opacity-50"
  />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <TextReveal
    as="p"
    mode="scramble"
    text="04. Engineering Services"
    className="text-sm font-medium text-[#7C3AED] dark:text-[#22D3EE]"
  />
            <TextReveal
    as="h2"
    mode="words"
    text="What I Architect & Deliver"
    className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 dark:text-white text-balance"
  />
            <ScrollReveal delay={0.06}>
              <p className="text-sm sm:text-base text-slate-600 dark:text-[#A1A9BB] leading-relaxed">
                Practical full-stack engineering across Python backends, MERN applications, and
                grounded AI interfaces—built for clarity, responsiveness, and long-term reliability.
              </p>
            </ScrollReveal>
          </div>
          <ScrollReveal delay={0.1}>
            <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
              4 core capability tracks · Direct collaboration
            </p>
          </ScrollReveal>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {ENGINEERING_SERVICES.map((service, idx) => {
    const isExpanded = expandedId === service.id;
    return <ScrollReveal key={service.id} delay={idx * 0.06} className="h-full">
                <TiltCard
      accentBorder
      cursorType="interactive"
      className="h-full rounded-2xl border border-slate-200/90 dark:border-white/12 bg-white/94 dark:bg-[#12192B]/90 p-6 sm:p-7 hover:border-[#8B5CF6]/55 transition-all duration-200 hover:shadow-xl hover:shadow-[#8B5CF6]/10"
    >
                  <div className="h-full flex flex-col justify-between gap-5">
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl border border-slate-200/80 dark:border-white/12 bg-slate-50 dark:bg-white/[0.04] shrink-0">
                        <ServiceIcon type={service.icon} />
                      </div>
                      <span className="font-mono text-xs text-slate-400 dark:text-slate-500 tabular-nums">
                        {service.index}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <p className="font-mono text-xs text-[#7C3AED] dark:text-[#22D3EE]">
                        {service.stackSummary}
                      </p>
                      <h3 className="font-display text-xl font-bold tracking-tight text-slate-950 dark:text-white leading-snug">
                        {service.title}
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-[#A1A9BB] leading-relaxed">
                        {service.description}
                      </p>
                    </div>

                    {
      /* Interactive Deliverables Disclosure */
    }
                    <div className="pt-2 border-t border-slate-200/75 dark:border-white/10">
                      <button
      type="button"
      aria-expanded={isExpanded}
      onClick={() => {
        playSound("toggle");
        setExpandedId(isExpanded ? null : service.id);
      }}
      className="cursor-pointer w-full flex items-center justify-between gap-2 py-1 text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-[#7C3AED] dark:hover:text-[#22D3EE] transition-colors"
    >
                        <span>Key Deliverables ({service.deliverables.length})</span>
                        <ChevronDown
      className={`w-4 h-4 transition-transform duration-200 ${isExpanded ? "rotate-180" : ""}`}
      aria-hidden="true"
    />
                      </button>

                      <AnimatePresence initial={false}>
                        {isExpanded && <motion.ul
      key="deliverables"
      initial={animationsEnabled ? { opacity: 0, height: 0 } : false}
      animate={{ opacity: 1, height: "auto" }}
      exit={animationsEnabled ? { opacity: 0, height: 0 } : void 0}
      transition={{ duration: 0.24, ease: MOTION_EASE.cinematic }}
      className="overflow-hidden pt-2.5 space-y-2"
    >
                            {service.deliverables.map((item) => <li
      key={item}
      className="flex items-start gap-2 text-xs sm:text-[13px] text-slate-600 dark:text-[#C4CAD9] leading-relaxed"
    >
                                <CheckCircle2
      className="w-3.5 h-3.5 text-[#8B5CF6] dark:text-[#22D3EE] shrink-0 mt-0.5"
      aria-hidden="true"
    />
                                <span>{item}</span>
                              </li>)}
                          </motion.ul>}
                      </AnimatePresence>
                    </div>
                  </div>

                  <div className="pt-2 flex items-center justify-between gap-3">
                    <MagneticButton strength={0.16}>
                      <button
      type="button"
      onClick={() => handleDiscussService(service.title)}
      data-testid={`service-cta-${service.id}`}
      className="group cursor-pointer inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50/90 dark:bg-white/[0.04] text-xs font-semibold text-slate-900 dark:text-white hover:border-[#8B5CF6] hover:text-[#7C3AED] dark:hover:border-[#22D3EE] dark:hover:text-[#22D3EE] transition-colors whitespace-nowrap"
    >
                        <span>Discuss This Service</span>
                        <ArrowUpRight
      className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
      aria-hidden="true"
    />
                      </button>
                    </MagneticButton>
                  </div>
                  </div>
                </TiltCard>
              </ScrollReveal>;
  })}
        </div>
      </div>
    </section>;
}
export {
  ENGINEERING_SERVICES,
  ServicesSection
};
