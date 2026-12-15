/**
 * Pure, testable command engine for Onkar Ravindra Birangal's Interactive Developer Terminal.
 * Strictly grounded in live portfolio data (zero fabricated experience, metrics, or links).
 */

export const TERMINAL_COMMANDS = [
  "help",
  "whoami",
  "skills",
  "projects",
  "education",
  "contact",
  "github",
  "time",
  "clear",
];

export function formatPuneLocalTime(date = new Date()) {
  try {
    const formatted = new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(date);
    return `${formatted} IST`;
  } catch {
    return "IST (UTC+5:30)";
  }
}

export function executeTerminalCommand(rawInput, context = {}) {
  const input = String(rawInput || "").trim();
  const cmd = input.toLowerCase().split(/\s+/)[0];
  const profile = context.profile || {};
  const skills = Array.isArray(context.skills) ? context.skills : [];
  const projects = Array.isArray(context.projects) ? context.projects : [];
  const education = Array.isArray(context.education) ? context.education : [];

  if (!cmd) {
    return { clear: false, lines: [] };
  }

  if (cmd === "clear" || cmd === "cls") {
    return { clear: true, lines: [] };
  }

  if (cmd === "help" || cmd === "?") {
    return {
      clear: false,
      lines: [
        "Available commands:",
        "  whoami      — Developer profile & focus areas",
        "  skills      — Core technologies grouped by stack",
        "  projects    — Highlighted software projects",
        "  education   — Academic qualifications",
        "  github      — Verified GitHub & LinkedIn URLs",
        "  contact     — Email, phone, and Pune location",
        "  time        — Current local time in Pune, India (IST)",
        "  clear       — Clear terminal output",
      ],
    };
  }

  if (cmd === "whoami") {
    return {
      clear: false,
      lines: [
        `${profile.fullName || "Onkar Ravindra Birangal"}`,
        `${profile.professionalTitle || "Full-Stack Developer | MERN Stack Developer | Python & Django Developer"}`,
        `Location: ${profile.location || "Pune, Maharashtra, India"}`,
        `Focus: ${profile.heroDescription || "Modern, responsive, scalable web applications with React, Node.js, Express.js, MongoDB, Python, and Django."}`,
      ],
    };
  }

  if (cmd === "skills") {
    const names = skills.length > 0
      ? skills.map((s) => s.name).filter(Boolean)
      : ["Python", "Django", "Django REST Framework", "FastAPI", "React.js", "Node.js", "Express.js", "MongoDB"];
    return {
      clear: false,
      lines: [
        `Documented Technologies (${names.length}):`,
        names.join(" · "),
      ],
    };
  }

  if (cmd === "projects") {
    if (projects.length === 0) {
      return {
        clear: false,
        lines: ["No projects loaded yet. Scroll to the Projects section to browse."],
      };
    }
    const top = projects.slice(0, 6);
    return {
      clear: false,
      lines: [
        `Documented Projects (${projects.length} total, showing top ${top.length}):`,
        ...top.map((p, i) => `  ${i + 1}. ${p.name} [${p.category || "Web"}] — ${(p.technologies || []).slice(0, 3).join(", ")}`),
      ],
    };
  }

  if (cmd === "education") {
    if (education.length === 0) {
      return {
        clear: false,
        lines: [
          "MCA First Year — Pursuing",
          "BBA (Computer Applications) — CGPA 8.05 (Grade A)",
        ],
      };
    }
    return {
      clear: false,
      lines: education.map(
        (e) => `${e.degree} — ${e.institution} (${e.period}${e.score ? `, ${e.score}` : ""})`
      ),
    };
  }

  if (cmd === "github") {
    return {
      clear: false,
      lines: [
        `GitHub:   ${profile.githubUrl || "https://github.com/Onkarbirangal"}`,
        `LinkedIn: ${profile.linkedinUrl || "https://www.linkedin.com/in/onkar-birangal-69173a31a/"}`,
      ],
    };
  }

  if (cmd === "contact") {
    return {
      clear: false,
      lines: [
        `Email:    ${profile.email || "onkarbirangal564@gmail.com"}`,
        `Phone:    ${profile.phone || "+91 9307513281"}`,
        `Location: ${profile.location || "Pune, Maharashtra, India"}`,
      ],
    };
  }

  if (cmd === "time") {
    return {
      clear: false,
      lines: [`Pune, India local time: ${formatPuneLocalTime(context.now || new Date())}`],
    };
  }

  return {
    clear: false,
    lines: [
      `Command not found: "${cmd}". Type "help" to list supported portfolio commands.`,
    ],
  };
}
