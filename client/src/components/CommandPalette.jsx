import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  BookOpen,
  FolderKanban,
  Keyboard,
  Monitor,
  Moon,
  MousePointer2,
  Navigation,
  Search,
  Sparkles,
  Sun,
  Terminal,
  X
} from "lucide-react";
import { usePortfolio } from "../context/PortfolioContext";
import { useTheme } from "../context/ThemeContext";
import { BLOG_POSTS } from "../data/blogPosts";
import {
  BACKGROUND_PRESETS,
  CURSOR_STYLES,
  filterCommandItems,
  modalTransition,
  smoothScrollTo,
  useMotion
} from "./animations";
function CommandPalette() {
  const { data } = usePortfolio();
  const { theme, themeMode, setThemeMode } = useTheme();
  const {
    animationsEnabled,
    preferences,
    cursorStyle,
    backgroundPreset,
    autoCycleWorlds,
    updatePreferences,
    activateAllAnimations
  } = useMotion();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [viewMode, setViewMode] = useState("commands");
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);
  useEffect(() => {
    const isTypingTarget = (target) => {
      if (!target) return false;
      const tag = target.tagName;
      return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
    };
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setViewMode("commands");
        setOpen((prev) => !prev);
      } else if (e.key === "?" && !e.metaKey && !e.ctrlKey && !e.altKey && !isTypingTarget(e.target)) {
        e.preventDefault();
        setViewMode("shortcuts");
        setOpen(true);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    const onCustomOpen = () => {
      setViewMode("commands");
      setOpen(true);
    };
    const onShortcutsOpen = () => {
      setViewMode("shortcuts");
      setOpen(true);
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("open-command-palette", onCustomOpen);
    window.addEventListener("open-keyboard-shortcuts", onShortcutsOpen);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("open-command-palette", onCustomOpen);
      window.removeEventListener("open-keyboard-shortcuts", onShortcutsOpen);
    };
  }, []);
  useEffect(() => {
    if (open) {
      setQuery("");
      setSelectedIndex(0);
      if (viewMode === "commands") {
        window.setTimeout(() => inputRef.current?.focus(), 40);
      }
    }
  }, [open, viewMode]);
  const jumpToSection = (sectionId) => {
    setOpen(false);
    if (location.pathname !== "/") {
      navigate(`/#${sectionId}`);
      window.setTimeout(() => {
        smoothScrollTo(`#${sectionId}`, -72);
      }, 120);
      return;
    }
    smoothScrollTo(`#${sectionId}`, -72);
  };
  const allActions = useMemo(() => {
    const navActions = [
      { id: "nav-about", title: "About Onkar", subtitle: "Engineering bio & journey", group: "Navigate", keywords: ["bio", "profile", "about"], onSelect: () => jumpToSection("about") },
      { id: "nav-skills", title: "Technical Skills", subtitle: "Python, Django, FastAPI, React, MERN", group: "Navigate", keywords: ["stack", "tech", "skills"], onSelect: () => jumpToSection("skills") },
      { id: "nav-projects", title: "Project Portfolio", subtitle: "Explore all built software projects", group: "Navigate", keywords: ["work", "apps", "projects"], onSelect: () => jumpToSection("projects") },
      { id: "nav-education", title: "Education & Training", subtitle: "MCA, BBA (CA) 8.05 CGPA, QSpiders", group: "Navigate", keywords: ["college", "degree", "sppu"], onSelect: () => jumpToSection("education") },
      { id: "nav-github", title: "GitHub & Achievements", subtitle: "Public repositories & milestones", group: "Navigate", keywords: ["open source", "repos", "github"], onSelect: () => jumpToSection("github") },
      { id: "nav-blog", title: "Engineering Blog", subtitle: "Technical articles on Django, FastAPI & AI", group: "Navigate", keywords: ["blog", "articles", "writing", "notes"], onSelect: () => jumpToSection("blog") },
      { id: "nav-resume", title: "Developer Resume", subtitle: "View & download structured CV", group: "Navigate", keywords: ["cv", "pdf", "resume"], onSelect: () => jumpToSection("resume") },
      { id: "nav-contact", title: "Contact Onkar", subtitle: "Send a direct message or copy email", group: "Navigate", keywords: ["email", "hire", "message"], onSelect: () => jumpToSection("contact") }
    ];
    const bgActions = [
      {
        id: "fx-activate-all",
        title: "Activate All Live Animations (High Intensity)",
        subtitle: "Enable Quantum Nexus, Auto-Cycle worlds, 3D Scenes, Smooth Scroll & High motion",
        group: "Background Animations",
        keywords: ["activate", "all", "high", "live", "animations", "fx", "upgrade"],
        onSelect: () => {
          activateAllAnimations();
          setOpen(false);
        }
      },
      {
        id: "fx-reduced-motion",
        title: preferences.reducedMotion ? "Disable Reduced Motion Override" : "Enable Reduced Motion",
        subtitle: "Immediately pause non-essential motion across the entire portfolio",
        group: "Background Animations",
        keywords: ["reduced", "motion", "accessibility", "calm", "stop"],
        active: preferences.reducedMotion,
        onSelect: () => {
          updatePreferences({ reducedMotion: !preferences.reducedMotion });
          setOpen(false);
        }
      },
      {
        id: "fx-auto-cycle",
        title: autoCycleWorlds ? "Pause Auto-Cycle Worlds" : "Enable Auto-Cycle Worlds",
        subtitle: "Automatically transition across all 7 live particle worlds",
        group: "Background Animations",
        keywords: ["auto", "cycle", "rotate", "worlds", "background", "live"],
        active: preferences.enableParticles && autoCycleWorlds,
        onSelect: () => {
          updatePreferences({ enableParticles: true, autoCycleWorlds: !autoCycleWorlds });
          setOpen(false);
        }
      },
      ...BACKGROUND_PRESETS.map((bg) => ({
        id: `bg-${bg.id}`,
        title: `Background: ${bg.label}`,
        subtitle: bg.description,
        group: "Background Animations",
        keywords: ["background", "bg", "animation", "world", bg.id, bg.label.toLowerCase()],
        active: preferences.enableParticles && backgroundPreset === bg.id,
        onSelect: () => {
          updatePreferences({ enableParticles: true, autoCycleWorlds: false, backgroundPreset: bg.id });
          setOpen(false);
        }
      }))
    ];
    const cursorActions = CURSOR_STYLES.map((cs) => ({
      id: `cursor-${cs.id}`,
      title: `Cursor: ${cs.label}`,
      subtitle: cs.description,
      group: "Cursor Animations",
      keywords: ["cursor", "mouse", "pointer", "trail", cs.id, cs.label.toLowerCase()],
      active: preferences.enableCursor && cursorStyle === cs.id,
      onSelect: () => {
        updatePreferences({ enableCursor: true, cursorStyle: cs.id });
        setOpen(false);
      }
    }));
    const projectActions = (data?.projects || []).map((project) => ({
      id: `proj-${project.id}`,
      title: project.name,
      subtitle: `${project.category} \xB7 ${project.technologies.slice(0, 3).join(", ")}`,
      group: "Projects",
      keywords: [...project.technologies, project.category, "project", "case study"],
      onSelect: () => {
        setOpen(false);
        navigate(`/projects/${project.slug}`);
      }
    }));
    const utilityActions = [
      {
        id: "util-open-terminal",
        title: "Open Interactive Developer Terminal",
        subtitle: "Run commands like whoami, skills, projects, contact, and time",
        group: "Tools",
        keywords: ["terminal", "cli", "console", "shell", "commands"],
        onSelect: () => {
          setOpen(false);
          window.dispatchEvent(new CustomEvent("open-developer-terminal"));
        }
      },
      {
        id: "util-shortcuts",
        title: "View Keyboard Shortcuts Help",
        subtitle: "See all active keyboard shortcuts across the portfolio",
        group: "Tools",
        keywords: ["keyboard", "shortcuts", "help", "hotkeys", "?"],
        onSelect: () => {
          setViewMode("shortcuts");
        }
      },
      {
        id: "util-theme-dark",
        title: "Theme: Dark Mode",
        subtitle: "Deep obsidian futuristic appearance",
        group: "Appearance",
        keywords: ["theme", "dark", "night", "mode"],
        active: themeMode === "dark",
        onSelect: () => {
          setThemeMode("dark");
          setOpen(false);
        }
      },
      {
        id: "util-theme-light",
        title: "Theme: Light Mode",
        subtitle: "Crisp high-contrast daylight appearance",
        group: "Appearance",
        keywords: ["theme", "light", "day", "mode"],
        active: themeMode === "light",
        onSelect: () => {
          setThemeMode("light");
          setOpen(false);
        }
      },
      {
        id: "util-theme-system",
        title: "Theme: System Auto",
        subtitle: "Follow your operating system appearance automatically",
        group: "Appearance",
        keywords: ["theme", "system", "auto", "os", "mode"],
        active: themeMode === "system",
        onSelect: () => {
          setThemeMode("system");
          setOpen(false);
        }
      },
      {
        id: "util-cursor-toggle",
        title: preferences.enableCursor ? "Disable Custom Cursor" : "Enable Custom Cursor",
        subtitle: "Toggle desktop cursor effects on or off",
        group: "Cursor Animations",
        keywords: ["cursor", "toggle", "off", "on"],
        onSelect: () => {
          updatePreferences({ enableCursor: !preferences.enableCursor });
          setOpen(false);
        }
      }
    ];
    const blogActions = BLOG_POSTS.map((post) => ({
      id: `blog-${post.id}`,
      title: post.title,
      subtitle: `${post.category} \xB7 ${post.readTimeMinutes} min read`,
      group: "Blog",
      keywords: ["blog", "article", post.category, ...post.tags],
      onSelect: () => {
        setOpen(false);
        const openArticle = () => {
          smoothScrollTo("#blog", -72);
          window.dispatchEvent(new CustomEvent("open-blog-post", { detail: { slug: post.slug } }));
        };
        if (location.pathname !== "/") {
          navigate("/#blog");
          window.setTimeout(openArticle, 160);
        } else {
          openArticle();
        }
      }
    }));
    return [
      ...bgActions,
      ...cursorActions,
      ...navActions,
      ...projectActions,
      ...blogActions,
      ...utilityActions
    ];
  }, [
    activateAllAnimations,
    autoCycleWorlds,
    backgroundPreset,
    cursorStyle,
    data?.projects,
    location.pathname,
    navigate,
    preferences.enableParticles,
    preferences.enableCursor,
    preferences.reducedMotion,
    setThemeMode,
    themeMode,
    updatePreferences
  ]);
  const filtered = useMemo(() => filterCommandItems(allActions, query), [allActions, query]);
  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);
  const handleInputKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => filtered.length > 0 ? (prev + 1) % filtered.length : 0);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex(
        (prev) => filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0
      );
    } else if (e.key === "Enter" && filtered[selectedIndex]) {
      e.preventDefault();
      filtered[selectedIndex].onSelect();
    }
  };
  const renderGroupIcon = (group) => {
    if (group === "Projects") return <FolderKanban className="w-3.5 h-3.5 text-[#8B5CF6]" />;
    if (group === "Blog") return <BookOpen className="w-3.5 h-3.5 text-[#22D3EE]" />;
    if (group === "Tools") return <Terminal className="w-3.5 h-3.5 text-[#06B6D4]" />;
    if (group === "Background Animations") return <Sparkles className="w-3.5 h-3.5 text-[#22D3EE]" />;
    if (group === "Cursor Animations") return <MousePointer2 className="w-3.5 h-3.5 text-[#A78BFA]" />;
    if (group === "Appearance")
      return themeMode === "system" ? <Monitor className="w-3.5 h-3.5 text-[#22D3EE]" /> : theme === "dark" ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-[#7C3AED]" />;
    return <Navigation className="w-3.5 h-3.5 text-slate-400" />;
  };
  const SHORTCUT_ITEMS = [
    { keys: "Ctrl + K / ⌘ + K", action: "Open or close Quick Command Palette" },
    { keys: "?", action: "Open Keyboard Shortcuts Help panel" },
    { keys: "↑ / ↓", action: "Navigate highlighted command items" },
    { keys: "Enter", action: "Execute selected command or jump to section" },
    { keys: "Esc", action: "Close any open modal, terminal, or AI assistant panel" },
    { keys: "Tab", action: "Autocomplete commands inside the Developer Terminal" }
  ];
  return <AnimatePresence>
      {open && <div className="fixed inset-0 z-[80] flex items-start justify-center px-4 pt-16 sm:pt-24">
          {
    /* Backdrop */
  }
          <motion.div
    initial={animationsEnabled ? { opacity: 0 } : false}
    animate={{ opacity: 1 }}
    exit={animationsEnabled ? { opacity: 0 } : void 0}
    transition={{ duration: 0.16 }}
    onClick={() => setOpen(false)}
    className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
    aria-hidden="true"
  />

          {
    /* Dialog */
  }
          <motion.div
    role="dialog"
    aria-modal="true"
    aria-label="Quick command palette"
    variants={animationsEnabled ? modalTransition : void 0}
    initial={animationsEnabled ? "initial" : false}
    animate={animationsEnabled ? "animate" : void 0}
    exit={animationsEnabled ? "exit" : void 0}
    className="relative z-10 w-full max-w-xl rounded-2xl border border-slate-200 dark:border-white/15 bg-white/98 dark:bg-[#0D1322]/98 backdrop-blur-xl shadow-2xl shadow-black/45 overflow-hidden"
  >
            {/* Header / Search Input + View Mode Toggle */}
            <div className="flex items-center gap-2.5 px-4 py-3.5 border-b border-slate-200 dark:border-white/10">
              {viewMode === "commands" ? <>
                  <Search className="w-4 h-4 text-[#8B5CF6] shrink-0" aria-hidden="true" />
                  <label htmlFor="command-palette-input" className="sr-only">
                    Search sections, projects, cursor styles, or background worlds
                  </label>
                  <input
    ref={inputRef}
    id="command-palette-input"
    type="text"
    value={query}
    onChange={(e) => setQuery(e.target.value)}
    onKeyDown={handleInputKeyDown}
    placeholder="Search projects, terminal, cursor, or background..."
    className="flex-1 bg-transparent text-sm text-slate-950 dark:text-white placeholder:text-slate-400 focus:outline-none"
  />
                </> : <div className="flex-1 flex items-center gap-2 text-sm font-semibold text-slate-950 dark:text-white">
                  <Keyboard className="w-4 h-4 text-[#06B6D4] shrink-0" aria-hidden="true" />
                  <span>Keyboard Shortcuts</span>
                </div>}
              <button
    type="button"
    onClick={() => setViewMode((m) => m === "commands" ? "shortcuts" : "commands")}
    className="cursor-pointer inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 dark:border-white/12 text-[11px] font-mono text-slate-600 dark:text-slate-300 hover:border-[#8B5CF6] transition-colors shrink-0"
  >
                <Keyboard className="w-3 h-3" aria-hidden="true" />
                <span>{viewMode === "commands" ? "Shortcuts" : "Commands"}</span>
              </button>
              <button
    type="button"
    onClick={() => setOpen(false)}
    aria-label="Close command palette"
    className="cursor-pointer p-1 rounded-md text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
  >
                <X className="w-4 h-4" />
              </button>
            </div>

            {viewMode === "shortcuts" ? <div className="p-4 space-y-2.5">
                {SHORTCUT_ITEMS.map((item) => <div
      key={item.keys}
      className="flex items-center justify-between gap-4 px-3 py-2.5 rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.03]"
    >
                    <span className="text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                      {item.action}
                    </span>
                    <kbd className="font-mono text-[11px] px-2 py-1 rounded-md border border-slate-300 dark:border-white/15 bg-white dark:bg-[#070A13] text-slate-900 dark:text-[#22D3EE] whitespace-nowrap shrink-0">
                      {item.keys}
                    </kbd>
                  </div>)}
              </div> : <div
    role="listbox"
    aria-label="Available commands"
    className="max-h-[360px] overflow-y-auto p-2 space-y-1"
  >
                {filtered.length === 0 ? <p className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                    No commands match &ldquo;{query}&rdquo;.
                  </p> : filtered.slice(0, 14).map((item, idx) => {
    const isFocused = idx === selectedIndex;
    return <button
      key={item.id}
      type="button"
      role="option"
      aria-selected={isFocused}
      onMouseEnter={() => setSelectedIndex(idx)}
      onClick={item.onSelect}
      className={`cursor-pointer w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left transition-colors ${isFocused ? "bg-[#8B5CF6]/14 dark:bg-[#8B5CF6]/22 text-slate-950 dark:text-white" : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5"}`}
    >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-slate-100 dark:bg-white/[0.06] shrink-0">
                            {renderGroupIcon(item.group)}
                          </span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-medium truncate">{item.title}</p>
                              {item.active && <span className="font-mono text-[10px] text-[#7C3AED] dark:text-[#22D3EE]">
                                  Active
                                </span>}
                            </div>
                            {item.subtitle && <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                {item.subtitle}
                              </p>}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="hidden sm:inline font-mono text-[10px] text-slate-400">
                            {item.group}
                          </span>
                          <ArrowRight
      className={`w-3.5 h-3.5 transition-opacity ${isFocused ? "opacity-100 text-[#22D3EE]" : "opacity-30"}`}
    />
                        </div>
                      </button>;
  })}
              </div>}

            {/* Footer Hints */}
            <div className="px-4 py-2.5 border-t border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-white/[0.02] flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400">
              <span>↑↓ Navigate · Enter Select · ? Shortcuts</span>
              <span>Esc to close</span>
            </div>
          </motion.div>
        </div>}
    </AnimatePresence>;
}
export {
  CommandPalette
};
