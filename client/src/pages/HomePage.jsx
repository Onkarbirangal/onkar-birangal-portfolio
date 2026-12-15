import { useEffect, useRef } from "react";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { HeroSection } from "../components/sections/HeroSection";
import { AboutAndJourneySection } from "../components/sections/AboutAndJourneySection";
import { SkillsSection } from "../components/sections/SkillsSection";
import { ServicesSection } from "../components/sections/ServicesSection";
import { ProjectsSection } from "../components/sections/ProjectsSection";
import { EducationAndTrainingSection } from "../components/sections/EducationAndTrainingSection";
import { GitHubAndAchievementsSection } from "../components/sections/GitHubAndAchievementsSection";
import { BlogSection } from "../components/sections/BlogSection";
import { ResumeSection } from "../components/sections/ResumeSection";
import { ContactSection } from "../components/sections/ContactSection";
import {
  CinematicSection,
  EditorialMarqueeRibbon,
  ParticleBackground,
  SectionChapterRail,
  smoothScrollTo
} from "../components/animations";
import { usePortfolio } from "../context/PortfolioContext";
import { api } from "../services/api";
import { updateDocumentSeo } from "../utils/seo";
const HERO_MARQUEE_ITEMS = [
  "Python",
  "Django & DRF",
  "FastAPI",
  "React.js",
  "Node.js & Express",
  "MongoDB & SQL",
  "Applied AI & Gemini",
  "Three.js WebGL",
  "WebRTC Real-Time"
];
const CHAPTER_MARQUEE_ITEMS = [
  "Full-Stack Architecture",
  "REST API Engineering",
  "AI-Powered Workflows",
  "Clean Modular Code",
  "SPPU BBA (CA) 8.05 CGPA",
  "MCA First Year",
  "12 Shipped Projects"
];
function HomePage({ initialSection = null }) {
  const { data, loading, error, refresh } = usePortfolio();
  const trackedPathRef = useRef("");
  const targetPath = initialSection ? `/${initialSection}` : "/";
  useEffect(() => {
    if (trackedPathRef.current !== targetPath) {
      trackedPathRef.current = targetPath;
      void api.trackVisit(targetPath, document.referrer).catch(() => {
      });
    }
  }, [targetPath]);
  useEffect(() => {
    if (!data?.settings) return;
    updateDocumentSeo({
      title: data.settings.siteTitle,
      description: data.settings.metaDescription,
      canonicalPath: targetPath
    });
  }, [data?.settings, targetPath]);
  useEffect(() => {
    if (!initialSection || !data) return void 0;
    const timer = window.setTimeout(() => {
      smoothScrollTo(`#${initialSection}`, -72);
    }, 120);
    return () => window.clearTimeout(timer);
  }, [initialSection, data]);
  const handleDownloadResume = async () => {
    try {
      const res = await api.trackResumeDownload();
      if (res.fileUrl) {
        const link = document.createElement("a");
        link.href = res.fileUrl;
        link.download = res.fileName || "Onkar_Ravindra_Birangal_Resume.pdf";
        link.rel = "noopener noreferrer";
        document.body.appendChild(link);
        link.click();
        link.remove();
      } else {
        smoothScrollTo("#resume", -72);
      }
      void refresh();
    } catch {
      smoothScrollTo("#resume", -72);
    }
  };
  if (loading && !data) {
    return <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#070A13] flex flex-col">
        <Navbar />
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-16 space-y-8">
          <div className="h-12 w-2/3 rounded-xl bg-slate-200 dark:bg-[#141C2E] animate-pulse" />
          <div className="h-64 rounded-2xl bg-slate-200 dark:bg-[#141C2E] animate-pulse" />
        </main>
      </div>;
  }
  if (error || !data) {
    return <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#070A13] flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141C2E] p-8 text-center space-y-4">
            <h1 className="font-display text-xl font-bold text-slate-950 dark:text-white">
              Unable to Load Portfolio
            </h1>
            <p className="text-sm text-slate-600 dark:text-[#A1A9BB]">
              {error || "Please verify the server is running and try again."}
            </p>
            <button
      type="button"
      onClick={() => void refresh()}
      className="px-5 py-2.5 rounded-lg bg-[#8B5CF6] text-white text-sm font-medium hover:bg-[#7C3AED] transition-colors"
    >
              Retry
            </button>
          </div>
        </main>
      </div>;
  }
  return <div className="relative min-h-screen bg-[#F8FAFC] dark:bg-[#070A13] text-slate-900 dark:text-[#F8FAFC] flex flex-col">
      <a
    href="#main-content"
    className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[95] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#8B5CF6] focus:text-white focus:text-sm focus:font-semibold focus:shadow-lg"
  >
        Skip to main content
      </a>
      <ParticleBackground />
      <SectionChapterRail />
      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar onDownloadResume={handleDownloadResume} />
        <main id="main-content" className="flex-1">
          <HeroSection
    profile={data.profile}
    projects={data.projects}
    skills={data.skills}
    education={data.education}
    onDownloadResume={handleDownloadResume}
  />
          <EditorialMarqueeRibbon items={HERO_MARQUEE_ITEMS} />
          <CinematicSection>
            <AboutAndJourneySection profile={data.profile} experience={data.experience} />
          </CinematicSection>
          <CinematicSection>
            <SkillsSection skills={data.skills} />
          </CinematicSection>
          <CinematicSection>
            <ServicesSection />
          </CinematicSection>
          <CinematicSection>
            <ProjectsSection projects={data.projects} />
          </CinematicSection>
          <EditorialMarqueeRibbon items={CHAPTER_MARQUEE_ITEMS} reverse />
          <CinematicSection>
            <EducationAndTrainingSection education={data.education} training={data.training} />
          </CinematicSection>
          <CinematicSection>
            <GitHubAndAchievementsSection profile={data.profile} achievements={data.achievements} />
          </CinematicSection>
          <CinematicSection>
            <BlogSection />
          </CinematicSection>
          <CinematicSection>
            <ResumeSection
    profile={data.profile}
    resume={data.resume}
    education={data.education}
    training={data.training}
    skills={data.skills}
    projects={data.projects}
    onDownloadResume={handleDownloadResume}
  />
          </CinematicSection>
          <CinematicSection>
            <ContactSection profile={data.profile} />
          </CinematicSection>
        </main>
        <Footer />
      </div>
    </div>;
}
export {
  HomePage
};
