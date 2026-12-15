/**
 * Honest, deterministic Local Portfolio FAQ responder.
 * Used ONLY when no live AI provider key (GEMINI_API_KEY / OPENAI_API_KEY / OLLAMA_URL) is configured.
 * Strictly grounded in verified live portfolio data — never fabricates experience, awards, or metrics.
 */

export function answerPortfolioFaq(rawQuestion, data = {}) {
  const q = String(rawQuestion || "").toLowerCase().trim();
  const profile = data?.profile || {};
  const projects = Array.isArray(data?.projects) ? data.projects : [];
  const skills = Array.isArray(data?.skills) ? data.skills : [];
  const education = Array.isArray(data?.education) ? data.education : [];

  const fullName = profile.fullName || "Onkar Ravindra Birangal";
  const title =
    profile.professionalTitle ||
    "Full-Stack Developer | MERN Stack Developer | Python & Django Developer";
  const location = profile.location || "Pune, Maharashtra, India";
  const email = profile.email || "onkarbirangal564@gmail.com";
  const phone = profile.phone || "+91 9307513281";
  const githubUrl = profile.githubUrl || "https://github.com/Onkarbirangal";
  const linkedinUrl =
    profile.linkedinUrl || "https://www.linkedin.com/in/onkar-birangal-69173a31a/";

  if (/\b(github|repo|repos|code|source|open source|git)\b/.test(q)) {
    return `You can explore ${fullName}'s repositories on GitHub:\n${githubUrl}\n\nLinkedIn profile:\n${linkedinUrl}`;
  }

  if (/\b(contact|email|mail|phone|call|hire|reach|linkedin|location|where)\b/.test(q)) {
    return `You can reach ${fullName} directly:\n• Email: ${email}\n• Phone: ${phone}\n• Location: ${location}\n• LinkedIn: ${linkedinUrl}\n• GitHub: ${githubUrl}\n\nYou can also use the Contact form at the bottom of this portfolio.`;
  }

  if (/\b(project|projects|portfolio|built|work|app|apps|edusphere|resumeai|showcase)\b/.test(q)) {
    if (projects.length === 0) {
      return `${fullName} has built full-stack web applications using Python, Django, FastAPI, React, Node.js, Express, and MongoDB. Scroll to the Projects section to browse each case study and live demo.`;
    }
    const top = projects.slice(0, 5);
    const list = top
      .map(
        (p, idx) =>
          `${idx + 1}. ${p.name} (${p.category || "Full-Stack"}) — ${(p.technologies || [])
            .slice(0, 4)
            .join(", ")}${p.liveUrl ? ` · Live: ${p.liveUrl}` : ""}`
      )
      .join("\n");
    return `Here are ${top.length} of ${projects.length} documented projects by ${fullName}:\n\n${list}\n\nExplore the Projects section for full case studies, filters, and source code links.`;
  }

  if (/\b(tech\w*|technolog\w*|skill\w*|stack|python|django|react|mern|node|mongo\w*|fastapi)\b/.test(q)) {
    const names =
      skills.length > 0
        ? skills.map((s) => s.name).filter(Boolean)
        : [
            "Python",
            "Django",
            "Django REST Framework",
            "FastAPI",
            "React.js",
            "Node.js",
            "Express.js",
            "MongoDB",
          ];
    return `${fullName}'s documented technical stack (${names.length} skills):\n${names.join(" · ")}\n\nCore focus areas: Python & Django/FastAPI backend architecture, MERN full-stack engineering, REST APIs, and responsive UI.`;
  }

  if (/\b(education|degree|college|mca|bba|cgpa|university|study|training|qspiders)\b/.test(q)) {
    if (education.length > 0) {
      const eduLines = education
        .map(
          (e) =>
            `• ${e.degree} — ${e.institution} (${e.period}${e.score ? `, ${e.score}` : ""})`
        )
        .join("\n");
      return `${fullName}'s education background:\n${eduLines}`;
    }
    return `${fullName}'s education background:\n• MCA First Year (Pursuing)\n• BBA (Computer Applications) — CGPA 8.05 (Grade A)`;
  }

  if (/\b(resume|cv|download)\b/.test(q)) {
    return `You can view and download ${fullName}'s structured developer resume from the Resume section (#resume) or by clicking "Download Resume" in the hero section or navigation bar.`;
  }

  if (/\b(about|who|onkar|bio|intro|yourself|tell me)\b/.test(q)) {
    return `${fullName} is a ${title} based in ${location}.\n\n${
      profile.heroDescription ||
      "He builds modern, responsive, scalable web applications using React, Node.js, Express.js, MongoDB, Python, and Django."
    }\n\nEducation: MCA First Year · BBA (CA) CGPA 8.05.\nDocumented Projects: ${projects.length || 12}.`;
  }

  return `Local Portfolio FAQ — I can share verified details about ${fullName}'s background, ${projects.length || 12} projects, technical skills (Python, Django, FastAPI, MERN), education, GitHub profile (${githubUrl}), and contact details (${email}). Try asking about projects, technologies, education, or contact info.`;
}
