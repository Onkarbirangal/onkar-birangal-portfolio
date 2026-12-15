import { useState } from "react";
const CATEGORY_GRADIENTS = {
  "AI Projects": { bg: "from-[#12162A] via-[#171E38] to-[#0D1220]", accent: "#8B5CF6", secondary: "#22D3EE" },
  "MERN Stack": { bg: "from-[#0E1726] via-[#132238] to-[#0B1220]", accent: "#06B6D4", secondary: "#8B5CF6" },
  Django: { bg: "from-[#0E1921] via-[#14252E] to-[#0B131A]", accent: "#10B981", secondary: "#06B6D4" },
  "React.js": { bg: "from-[#10182B] via-[#16233E] to-[#0A101E]", accent: "#22D3EE", secondary: "#3B82F6" },
  Python: { bg: "from-[#141628] via-[#1D203A] to-[#0E101E]", accent: "#A78BFA", secondary: "#38BDF8" },
  "Full Stack": { bg: "from-[#131526] via-[#1C1F38] to-[#0B0E1A]", accent: "#8B5CF6", secondary: "#06B6D4" },
  Other: { bg: "from-[#151824] via-[#1F2436] to-[#0E1019]", accent: "#94A3B8", secondary: "#64748B" }
};
function resolveProjectThumbnailUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== "string") return "";
  if (rawUrl.startsWith("/src/assets/images/")) {
    return rawUrl.replace(/^\/src\/assets\/images\//, "/assets/images/");
  }
  return rawUrl;
}
function ProjectPreviewVisual({
  project,
  className = "aspect-video"
}) {
  const [imgError, setImgError] = useState(false);
  const palette = CATEGORY_GRADIENTS[project.category] || CATEGORY_GRADIENTS["Full Stack"];
  const resolvedThumb = resolveProjectThumbnailUrl(project.thumbnailUrl);
  if (resolvedThumb && !imgError) {
    return <div className={`relative overflow-hidden bg-[#0D1322] ${className}`}>
        <img
      src={resolvedThumb}
      alt={`${project.name} application preview`}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setImgError(true)}
      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
    />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080B14]/55 via-transparent to-transparent" />
      </div>;
  }
  return <div
    className={`relative overflow-hidden bg-gradient-to-br ${palette.bg} ${className} flex flex-col justify-between p-5 border-b border-white/5`}
  >
      {
    /* Clean subtle architectural grid SVG */
  }
      <svg
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 w-full h-full opacity-25"
    xmlns="http://www.w3.org/2000/svg"
  >
        <defs>
          <pattern id={`grid-${project.id}`} width="28" height="28" patternUnits="userSpaceOnUse">
            <path
    d="M 28 0 L 0 0 0 28"
    fill="none"
    stroke="rgba(255,255,255,0.14)"
    strokeWidth="0.7"
  />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#grid-${project.id})`} />
        <circle cx="88%" cy="18%" r="72" fill={palette.accent} fillOpacity="0.22" />
        <circle cx="14%" cy="88%" r="54" fill={palette.secondary} fillOpacity="0.16" />
      </svg>

      <div className="relative z-10 flex items-center justify-between text-xs font-mono text-slate-300/90">
        <span>{project.category}</span>
        <span>{project.status}</span>
      </div>

      <div className="relative z-10 space-y-2">
        <p className="font-display text-lg sm:text-xl font-semibold text-white tracking-tight leading-snug">
          {project.name}
        </p>
        <p className="font-mono text-xs text-slate-300/80 truncate">
          {project.technologies.slice(0, 4).join(" \xB7 ")}
        </p>
      </div>
    </div>;
}
export {
  ProjectPreviewVisual
};
