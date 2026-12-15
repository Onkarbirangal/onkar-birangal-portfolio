const BLOG_CATEGORIES = [
  "All",
  "Python & Django",
  "Backend Architecture",
  "Applied AI",
  "Full-Stack"
];
const BLOG_POSTS = [
  {
    id: "blog-drf-modular-rbac",
    slug: "designing-role-based-lms-apis-with-django-rest-framework",
    title: "Designing Role-Based LMS APIs with Django REST Framework",
    excerpt: "How to structure clean serializer boundaries, object-level permissions, and query optimization for student, instructor, and admin workflows without N+1 bottlenecks.",
    category: "Python & Django",
    publishedAt: "2026-02-18",
    readTimeMinutes: 6,
    tags: ["Python", "Django", "DRF", "PostgreSQL", "RBAC"],
    content: [
      "Building a multi-role learning platform like EduSphere LMS Pro quickly exposes the limits of naive viewsets. When students, instructors, and administrators interact with the same courses, lessons, and enrollment records, scattering role checks inside view methods leads to subtle authorization gaps.",
      "A cleaner pattern is separating domain access rules into dedicated DRF permission classes paired with queryset scoping inside `get_queryset()`. Instead of loading every enrollment and rejecting unauthorized requests after serialization, each role receives a pre-filtered queryset backed by `select_related()` and `prefetch_related()`.",
      "Pairing explicit write serializers with read-only nested serializers also keeps API contracts predictable. Instructors get atomic course-module creation endpoints while students receive fast, cache-friendly curriculum payloads with minimal database round-trips."
    ],
    codeSnippet: {
      language: "python",
      title: "courses/permissions.py",
      code: `from rest_framework.permissions import BasePermission, SAFE_METHODS

class IsCourseInstructorOrReadOnly(BasePermission):
    """Allow students read access while restricting writes to course owners."""

    def has_object_permission(self, request, view, obj):
        if request.method in SAFE_METHODS:
            return True
        return bool(
            request.user
            and request.user.is_authenticated
            and (request.user.is_staff or obj.instructor_id == request.user.id)
        )`
    },
    keyTakeaways: [
      "Enforce role boundaries in reusable DRF permission classes plus scoped get_queryset() methods.",
      "Use select_related() and prefetch_related() to prevent N+1 queries on nested course modules.",
      "Split write input serializers from read representation serializers for safer API evolution."
    ]
  },
  {
    id: "blog-fastapi-vs-drf",
    slug: "choosing-between-fastapi-and-django-for-python-backends",
    title: "FastAPI vs. Django REST Framework: Practical Backend Trade-Offs",
    excerpt: "A grounded engineering comparison of async I/O microservices in FastAPI versus batteries-included relational web platforms in Django for real student and production apps.",
    category: "Backend Architecture",
    publishedAt: "2026-01-29",
    readTimeMinutes: 5,
    tags: ["FastAPI", "Django", "AsyncIO", "REST APIs", "Architecture"],
    content: [
      "Python developers frequently treat FastAPI and Django as mutually exclusive choices, but each shines in distinct problem spaces. Django excels when your domain revolves around relational schemas, authentication, admin workflows, and rapid iteration backed by mature migrations.",
      "FastAPI stands out when building lightweight API gateways, AI inference proxies, or async services that orchestrate external HTTP APIs and streaming responses. Pydantic v2 validation and automatic OpenAPI schemas eliminate huge amounts of boilerplate.",
      "In modern full-stack systems, combining them is often the strongest architecture: keep transactional data models, user roles, and CMS workflows in Django or Express/SQLite, and isolate high-concurrency AI or analytics endpoints in stateless async handlers."
    ],
    codeSnippet: {
      language: "python",
      title: "api/health_router.py",
      code: `from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

router = APIRouter(prefix="/v1/analyze", tags=["analysis"])

class PromptPayload(BaseModel):
    query: str = Field(..., min_length=3, max_length=500)
    include_sources: bool = True

@router.post("/")
async def analyze_query(payload: PromptPayload):
    if not payload.query.strip():
        raise HTTPException(status_code=422, detail="Query cannot be blank.")
    return {"status": "accepted", "length": len(payload.query)}`
    },
    keyTakeaways: [
      "Choose Django when relational data integrity, ORM migrations, and built-in auth drive velocity.",
      "Choose FastAPI for async I/O pipelines, AI inference gateways, and strict Pydantic schema contracts.",
      "Validate every payload at the API edge and never trust client-supplied role or pricing fields."
    ]
  },
  {
    id: "blog-grounded-ai-assistant",
    slug: "building-a-grounded-portfolio-ai-assistant-with-gemini",
    title: "Building a Grounded Portfolio AI Assistant Without Hallucinations",
    excerpt: "How to wire a server-side Gemini proxy grounded strictly in live SQLite portfolio records with rate limiting, structured JSON output, and graceful fallbacks.",
    category: "Applied AI",
    publishedAt: "2026-03-04",
    readTimeMinutes: 7,
    tags: ["Applied AI", "Gemini API", "Express", "SQLite", "Security"],
    content: [
      "Most AI chat widgets on developer websites fail for one reason: they let the model improvise facts about experience, degrees, or project URLs. A portfolio assistant must behave like a grounded technical recruiter\u2014answering strictly from verified database records.",
      "To keep API keys off the browser and responses factual, route every chat and resume-matching request through a dedicated Express endpoint. On each request, assemble a compact JSON context snapshot directly from the portfolio SQLite tables (profile, skills, projects, education, and training) and instruct the model to cite only those facts.",
      "Equally important is resilience: add per-IP rate limiting, validate request message arrays, and provide a deterministic local search fallback if upstream quotas or network calls fail so recruiters never hit a broken interface."
    ],
    codeSnippet: {
      language: "typescript",
      title: "server/utils/grounding.ts",
      code: `export function buildPortfolioContextSnapshot(snapshot: {
  fullName: string;
  headline: string;
  projectNames: string[];
  topSkills: string[];
}) {
  return [
    \`Candidate: \${snapshot.fullName} \u2014 \${snapshot.headline}\`,
    \`Verified Projects: \${snapshot.projectNames.join(', ')}\`,
    \`Core Stack: \${snapshot.topSkills.join(', ')}\`,
    'Rule: Answer strictly using the verified records above.',
  ].join('\\n');
}`
    },
    keyTakeaways: [
      "Keep Gemini API credentials strictly on the server inside Express /api/ai/* routes.",
      "Inject live database records into the system instruction to eliminate hallucinated credentials.",
      "Pair rate limiting with deterministic fallbacks so the UI remains reliable under any condition."
    ]
  },
  {
    id: "blog-webrtc-mern-signaling",
    slug: "realtime-video-signaling-architecture-react-node-webrtc",
    title: "Real-Time Video Signaling Architecture with React, Node.js & WebRTC",
    excerpt: "Lessons from building a peer-to-peer video and voice calling app: handling SDP offer/answer negotiation, ICE candidate queuing, and clean media track teardown.",
    category: "Full-Stack",
    publishedAt: "2026-01-12",
    readTimeMinutes: 6,
    tags: ["React", "Node.js", "WebRTC", "WebSockets", "MERN"],
    content: [
      "Peer-to-peer media streaming in the browser feels magical once connected, yet the hardest engineering challenges happen in the first 800 milliseconds of signaling. If ICE candidates arrive before `setRemoteDescription()` resolves, connections fail silently across strict NATs.",
      "A dependable React + Node.js signaling layer queues incoming ICE candidates in a ref until the remote SDP description is applied, then flushes them in order. Separating WebSocket signaling events from `RTCPeerConnection` lifecycle hooks makes reconnects and mute/camera toggles predictable.",
      "Finally, always stop every `MediaStreamTrack` on component unmount and hang-up actions. Proper track cleanup releases the user\u2019s camera hardware indicator immediately and prevents lingering memory leaks across repeated calls."
    ],
    codeSnippet: {
      language: "typescript",
      title: "hooks/useIceCandidateQueue.ts",
      code: `export async function flushIceCandidates(
  pc: RTCPeerConnection,
  queue: RTCIceCandidateInit[]
): Promise<void> {
  while (queue.length > 0) {
    const candidate = queue.shift();
    if (candidate) {
      await pc.addIceCandidate(new RTCIceCandidate(candidate));
    }
  }
}`
    },
    keyTakeaways: [
      "Queue ICE candidates until setRemoteDescription() finishes to avoid race conditions.",
      "Keep signaling transport decoupled from RTCPeerConnection state management.",
      "Explicitly stop every MediaStreamTrack on hang-up and unmount to release camera/mic cleanly."
    ]
  }
];
function filterBlogPosts(posts, category, query) {
  const q = query.trim().toLowerCase();
  return posts.filter((post) => {
    const categoryMatch = category === "All" || post.category === category;
    if (!categoryMatch) return false;
    if (!q) return true;
    const haystack = [
      post.title,
      post.excerpt,
      post.category,
      ...post.tags
    ].join(" ").toLowerCase();
    return haystack.includes(q);
  });
}
export {
  BLOG_CATEGORIES,
  BLOG_POSTS,
  filterBlogPosts
};
