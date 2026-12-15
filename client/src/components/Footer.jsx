import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowUp, Github, Linkedin, Mail, ShieldCheck } from "lucide-react";
import { usePortfolio } from "../context/PortfolioContext";
import { ScrollReveal, smoothScrollTo, useMotion } from "./animations";
function Footer() {
  const { data } = usePortfolio();
  const { animationsEnabled } = useMotion();
  const location = useLocation();
  const navigate = useNavigate();
  const profile = data?.profile;
  const settings = data?.settings;
  const featuredProjects = (data?.projects || []).filter((p) => p.featured).slice(0, 4);
  const scrollToTop = () => {
    smoothScrollTo(0);
  };
  const handleSectionJump = (sectionId) => {
    if (location.pathname !== "/") {
      navigate(`/#${sectionId}`);
      window.setTimeout(() => smoothScrollTo(`#${sectionId}`, -72), 140);
      return;
    }
    smoothScrollTo(`#${sectionId}`, -72);
  };
  return <footer className="relative overflow-hidden border-t border-slate-200 dark:border-white/10 bg-slate-50/95 dark:bg-[#0B0F1C]/95">
      {
    /* Subtle top luminous gradient hairline with gliding light beam */
  }
      <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#8B5CF6]/60 to-transparent overflow-hidden"
  >
        {animationsEnabled && <span className="block h-full w-1/4 bg-gradient-to-r from-transparent via-[#22D3EE] to-transparent animate-section-beam" />}
      </div>
      <div
    aria-hidden="true"
    className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-[640px] h-[180px] opacity-35 dark:opacity-55"
    style={{
      background: "radial-gradient(ellipse at 50% 0%, rgba(139, 92, 246, 0.2) 0%, transparent 72%)"
    }}
  />

      <ScrollReveal className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-10 border-b border-slate-200 dark:border-white/10">
          <div className="md:col-span-2 space-y-3">
            <Link
    to="/"
    onClick={scrollToTop}
    className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white hover:text-[#7C3AED] dark:hover:text-[#22D3EE] transition-colors inline-block"
  >
              {settings?.brandMark || "OB."}
            </Link>
            <p className="text-sm text-slate-600 dark:text-[#A1A9BB] max-w-md leading-relaxed">
              {profile?.fullName || "Onkar Ravindra Birangal"} —{" "}
              {profile?.professionalTitle || "Full-Stack Developer"}.{" "}
              {settings?.footerTagline || "Building reliable MERN, Python, and Django web applications."}
            </p>
            <div className="flex items-center gap-3 pt-2">
              <motion.a
    whileHover={animationsEnabled ? { y: -3, scale: 1.05 } : void 0}
    whileTap={animationsEnabled ? { scale: 0.94 } : void 0}
    href={profile?.githubUrl || "https://github.com/Onkarbirangal"}
    target="_blank"
    rel="noopener noreferrer"
    aria-label="GitHub profile"
    className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-[#8B5CF6] hover:text-[#8B5CF6] transition-colors"
  >
                <Github className="w-4 h-4" />
              </motion.a>
              <motion.a
    whileHover={animationsEnabled ? { y: -3, scale: 1.05 } : void 0}
    whileTap={animationsEnabled ? { scale: 0.94 } : void 0}
    href={profile?.linkedinUrl || "https://www.linkedin.com/in/onkar-birangal-69173a31a/"}
    target="_blank"
    rel="noopener noreferrer"
    aria-label="LinkedIn profile"
    className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-[#06B6D4] hover:text-[#06B6D4] transition-colors"
  >
                <Linkedin className="w-4 h-4" />
              </motion.a>
              <motion.a
    whileHover={animationsEnabled ? { y: -3, scale: 1.05 } : void 0}
    whileTap={animationsEnabled ? { scale: 0.94 } : void 0}
    href={`mailto:${profile?.email || "onkarbirangal564@gmail.com"}`}
    aria-label="Send email"
    className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-[#8B5CF6] hover:text-[#8B5CF6] transition-colors"
  >
                <Mail className="w-4 h-4" />
              </motion.a>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Navigation</h3>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-[#A1A9BB]">
              {[
    { id: "about", label: "About & Journey" },
    { id: "skills", label: "Technical Skills" },
    { id: "services", label: "Services" },
    { id: "projects", label: "Projects" },
    { id: "blog", label: "Engineering Blog" },
    { id: "github", label: "GitHub & Achievements" },
    { id: "contact", label: "Contact" }
  ].map((link) => <li key={link.id}>
                  <a
    href={`/#${link.id}`}
    onClick={(e) => {
      e.preventDefault();
      handleSectionJump(link.id);
    }}
    className="link-underline-slide inline-block hover:text-slate-950 dark:hover:text-white transition-colors"
  >
                    {link.label}
                  </a>
                </li>)}
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Featured Work</h3>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-[#A1A9BB]">
              {featuredProjects.map((project) => <li key={project.id}>
                  <Link
    to={`/projects/${project.slug}`}
    className="link-underline-slide inline-block hover:text-slate-950 dark:hover:text-white transition-colors"
  >
                    {project.name}
                  </Link>
                </li>)}
              <li className="pt-2">
                <Link
    to="/admin/login"
    className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300 hover:text-[#8B5CF6] transition-colors font-medium"
  >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Admin Portal</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <p className="text-center sm:text-left">
            © {(/* @__PURE__ */ new Date()).getFullYear()} {profile?.fullName || "Onkar Ravindra Birangal"}. All
            rights reserved.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-5">
            <span className="break-all">{profile?.email || "onkarbirangal564@gmail.com"}</span>
            <motion.button
    type="button"
    whileHover={animationsEnabled ? { y: -2 } : void 0}
    whileTap={animationsEnabled ? { scale: 0.95 } : void 0}
    onClick={scrollToTop}
    aria-label="Back to top"
    className="group cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-[#8B5CF6] hover:text-[#8B5CF6] transition-colors whitespace-nowrap shrink-0"
  >
              <ArrowUp className="w-3.5 h-3.5 transition-transform duration-150 group-hover:-translate-y-0.5" />
              <span>Back to top</span>
            </motion.button>
          </div>
        </div>
      </ScrollReveal>
    </footer>;
}
export {
  Footer
};
