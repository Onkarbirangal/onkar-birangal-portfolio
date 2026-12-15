const CACHE_TTL_MS = 15 * 60 * 1e3;
let cachedResponse = null;
function buildVerifiedFallback(username) {
  const profile = {
    login: username,
    name: "Onkar Ravindra Birangal",
    avatar_url: "https://avatars.githubusercontent.com/u/176764571?s=200&v=4",
    html_url: `https://github.com/${username}`,
    bio: "Full-Stack Developer | MERN Stack, Python & Django",
    location: "Pune, Maharashtra, India",
    public_repos: 12,
    followers: 0,
    following: 0
  };
  const repositories = [
    {
      id: 1,
      name: "EduSphere-LMS-Pro",
      description: "AI-powered Learning Management System and Education ERP featuring live lectures, recorded classes, student and teacher dashboards, AI tutoring, attendance, and examinations.",
      html_url: `https://github.com/${username}/EduSphere-LMS-Pro`,
      homepage: "https://edusphere-lms-pro-cwgc.onrender.com/",
      language: "Python",
      stargazers_count: 0,
      forks_count: 0,
      updated_at: (/* @__PURE__ */ new Date()).toISOString(),
      topics: ["python", "django", "django-rest-framework", "artificial-intelligence"]
    },
    {
      id: 2,
      name: "ResumeAI-Pro",
      description: "AI-Powered Resume Builder with Multiple Templates, Live Preview, PDF Export, Admin Dashboard and User Authentication.",
      html_url: `https://github.com/${username}/ResumeAI-Pro`,
      homepage: "https://resumeai-pro-jla8.onrender.com/",
      language: "Python",
      stargazers_count: 0,
      forks_count: 0,
      updated_at: (/* @__PURE__ */ new Date()).toISOString(),
      topics: ["python", "django", "resume-builder"]
    },
    {
      id: 3,
      name: "AgroMaharashtra",
      description: "Full-Stack Agriculture E-Commerce Platform built with Python, Django, SQLite, Bootstrap 5, JavaScript, and Razorpay Payment Gateway.",
      html_url: `https://github.com/${username}/AgroMaharashtra`,
      homepage: "https://agromaharashtra.onrender.com/",
      language: "Python",
      stargazers_count: 0,
      forks_count: 0,
      updated_at: (/* @__PURE__ */ new Date()).toISOString(),
      topics: ["django", "ecommerce", "razorpay"]
    },
    {
      id: 4,
      name: "CONNECTBOOK",
      description: "Facebook-inspired Social Networking Platform built with Django, Python, WebSockets, WebRTC and Bootstrap 5.",
      html_url: `https://github.com/${username}/CONNECTBOOK`,
      homepage: "https://connectbook-3wej.onrender.com/",
      language: "Python",
      stargazers_count: 0,
      forks_count: 0,
      updated_at: (/* @__PURE__ */ new Date()).toISOString(),
      topics: ["django", "websockets", "webrtc"]
    },
    {
      id: 5,
      name: "Mern-E-Commerce-Frontend_Website",
      description: "Complete MERN E-Commerce storefront with Razorpay payment gateway.",
      html_url: `https://github.com/${username}/Mern-E-Commerce-Frontend_Website`,
      homepage: "https://mern-e-commerce-frontend-website.vercel.app/",
      language: "JavaScript",
      stargazers_count: 0,
      forks_count: 0,
      updated_at: (/* @__PURE__ */ new Date()).toISOString(),
      topics: ["mern", "react", "ecommerce"]
    },
    {
      id: 6,
      name: "airline-management-system",
      description: "Airline management system built with PHP, MySQL, and Bootstrap.",
      html_url: `https://github.com/${username}/airline-management-system`,
      homepage: null,
      language: "PHP",
      stargazers_count: 0,
      forks_count: 0,
      updated_at: (/* @__PURE__ */ new Date()).toISOString(),
      topics: ["php", "mysql"]
    }
  ];
  return {
    source: "fallback",
    fetchedAt: (/* @__PURE__ */ new Date()).toISOString(),
    profile,
    repositories
  };
}
async function fetchGitHubData(username) {
  const safeUser = /^[a-zA-Z0-9-]{1,39}$/.test(username) ? username : "Onkarbirangal";
  const now = Date.now();
  if (cachedResponse && cachedResponse.username === safeUser && cachedResponse.expiresAt > now) {
    return cachedResponse.data;
  }
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "OnkarBirangal-Portfolio-Server"
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    const [profileRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${safeUser}`, { headers, signal: controller.signal }),
      fetch(`https://api.github.com/users/${safeUser}/repos?sort=updated&per_page=12`, {
        headers,
        signal: controller.signal
      })
    ]);
    clearTimeout(timer);
    if (!profileRes.ok || !reposRes.ok) {
      throw new Error(`GitHub API returned ${profileRes.status}/${reposRes.status}`);
    }
    const rawProfile = await profileRes.json();
    const rawRepos = await reposRes.json();
    const data = {
      source: "live",
      fetchedAt: (/* @__PURE__ */ new Date()).toISOString(),
      profile: {
        login: rawProfile.login,
        name: rawProfile.name,
        avatar_url: rawProfile.avatar_url,
        html_url: rawProfile.html_url,
        bio: rawProfile.bio,
        location: rawProfile.location,
        public_repos: rawProfile.public_repos,
        followers: rawProfile.followers,
        following: rawProfile.following
      },
      repositories: rawRepos.map((repo) => ({
        id: repo.id,
        name: repo.name,
        description: repo.description,
        html_url: repo.html_url,
        homepage: repo.homepage,
        language: repo.language,
        stargazers_count: repo.stargazers_count,
        forks_count: repo.forks_count,
        updated_at: repo.updated_at,
        topics: repo.topics || []
      }))
    };
    cachedResponse = { username: safeUser, expiresAt: now + CACHE_TTL_MS, data };
    return data;
  } catch {
    const fallback = buildVerifiedFallback(safeUser);
    cachedResponse = { username: safeUser, expiresAt: now + 3 * 60 * 1e3, data: fallback };
    return fallback;
  }
}
export {
  fetchGitHubData
};
