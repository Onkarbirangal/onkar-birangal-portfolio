import path from "path";
function slugify(input) {
  return input.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "project";
}
function sanitizeSafeUrl(raw) {
  if (typeof raw !== "string") return "";
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (
    trimmed.startsWith("/uploads/") ||
    trimmed.startsWith("/assets/") ||
    trimmed.startsWith("/src/assets/")
  ) {
    if (trimmed.includes("..") || trimmed.includes("\\")) return "";
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
    return "";
  } catch {
    return "";
  }
}
function sanitizePlainText(raw, maxLength = 2e3) {
  if (typeof raw !== "string") return "";
  return raw.replace(/\0/g, "").trim().slice(0, maxLength);
}
function sanitizeStringArray(raw, maxItems = 30, itemMax = 120) {
  if (Array.isArray(raw)) {
    return raw.map((item) => sanitizePlainText(item, itemMax)).filter(Boolean).slice(0, maxItems);
  }
  if (typeof raw === "string") {
    return raw.split(",").map((item) => sanitizePlainText(item, itemMax)).filter(Boolean).slice(0, maxItems);
  }
  return [];
}
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
function validateContactInput(body) {
  const errors = {};
  if (typeof body.website === "string" && body.website.trim().length > 0) {
    return { valid: false, errors: { form: "Submission rejected." } };
  }
  const fullName = sanitizePlainText(body.fullName, 120);
  const email = sanitizePlainText(body.email, 160).toLowerCase();
  const subject = sanitizePlainText(body.subject, 180);
  const message = sanitizePlainText(body.message, 3e3);
  if (fullName.length < 2) {
    errors.fullName = "Please enter your full name (at least 2 characters).";
  }
  if (!EMAIL_RE.test(email)) {
    errors.email = "Please enter a valid email address.";
  }
  if (subject.length < 3) {
    errors.subject = "Please enter a brief subject (at least 3 characters).";
  }
  if (message.length < 10) {
    errors.message = "Please enter a message (at least 10 characters).";
  }
  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }
  return {
    valid: true,
    errors: {},
    sanitized: { fullName, email, subject, message }
  };
}
function validatePasswordStrength(password) {
  if (typeof password !== "string" || password.length < 8) {
    return { valid: false, error: "Password must be at least 8 characters long." };
  }
  if (password.length > 128) {
    return { valid: false, error: "Password must be at most 128 characters long." };
  }
  return { valid: true };
}
function filterProjects(projects, options) {
  const category = (options.category || "All").trim();
  const query = (options.search || "").trim().toLowerCase();
  return projects.filter((p) => options.publishedOnly ? p.published : true).filter((p) => {
    if (!category || category === "All") return true;
    if (p.category === category) return true;
    if (category === "Featured") return p.featured;
    return p.technologies.some((t) => t.toLowerCase().includes(category.toLowerCase()));
  }).filter((p) => {
    if (!query) return true;
    return p.name.toLowerCase().includes(query) || p.shortDescription.toLowerCase().includes(query) || p.category.toLowerCase().includes(query) || p.technologies.some((t) => t.toLowerCase().includes(query));
  }).sort((a, b) => a.order - b.order);
}
function filterSkills(skills, options) {
  const category = (options.category || "All").trim();
  const query = (options.search || "").trim().toLowerCase();
  return skills.filter((s) => !category || category === "All" ? true : s.category === category).filter((s) => {
    if (!query) return true;
    return s.name.toLowerCase().includes(query) || s.category.toLowerCase().includes(query) || s.description.toLowerCase().includes(query);
  }).sort((a, b) => a.order - b.order);
}
function resolveConfinedPath(baseDir, fileName) {
  const normalizedBase = path.resolve(baseDir);
  const safeBaseName = path.basename(fileName);
  if (!safeBaseName || safeBaseName !== fileName) return null;
  const resolved = path.resolve(normalizedBase, safeBaseName);
  if (!resolved.startsWith(normalizedBase + path.sep)) {
    return null;
  }
  return resolved;
}
export {
  filterProjects,
  filterSkills,
  resolveConfinedPath,
  sanitizePlainText,
  sanitizeSafeUrl,
  sanitizeStringArray,
  slugify,
  validateContactInput,
  validatePasswordStrength
};
