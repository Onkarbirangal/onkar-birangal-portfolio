function createInitialSeedState() {
  const now = (/* @__PURE__ */ new Date()).toISOString();
  return {
    admin: {
      email: process.env.ADMIN_EMAIL || "onkarbirangal564@gmail.com",
      passwordHash: null,
      role: "admin",
      createdAt: now,
      updatedAt: now
    },
    profile: {
      fullName: "Onkar Ravindra Birangal",
      shortName: "OB.",
      professionalTitle: "Full-Stack Developer | MERN Stack Developer | Python & Django Developer",
      animatedRoles: [
        "Full-Stack Developer",
        "MERN Stack Developer",
        "Python & Django Developer",
        "AI & Web Application Developer"
      ],
      tagline: "Building Modern Digital Experiences Through Python, Code, Creativity & Innovation.",
      heroDescription: "I build modern, responsive, scalable web applications using React, Node.js, Express.js, MongoDB, Python, and Django.",
      aboutIntro: "I am Onkar Ravindra Birangal, a Python-focused Full-Stack Developer based in Pune, Maharashtra, India. My primary stack centers on Python, Django, Django REST Framework, and FastAPI alongside the MERN stack (MongoDB, Express.js, React.js, Node.js). I enjoy designing practical software solutions, crafting clean user experiences, integrating REST APIs and real-time protocols, and continuously sharpening my engineering and problem-solving skills.",
      technicalInterests: "Python backend engineering (Django, DRF, FastAPI), full-stack web architecture, RESTful API design, real-time communication (WebSockets & WebRTC), SQL & NoSQL database modeling, and AI-assisted web platforms.",
      developmentPhilosophy: "Write maintainable, readable code with clear separation between frontend interfaces, backend business logic, and data persistence\u2014always shipping responsive interfaces that work reliably across devices.",
      careerGoals: "Contribute as a Python & Full-Stack Software Engineer building production web platforms while advancing my computer science fundamentals through postgraduate MCA studies.",
      location: "Pune, Maharashtra, India",
      phone: "+91 9307513281",
      email: "onkarbirangal564@gmail.com",
      linkedinUrl: "https://www.linkedin.com/in/onkar-birangal-69173a31a/",
      githubUrl: "https://github.com/Onkarbirangal",
      githubUsername: "Onkarbirangal",
      avatarUrl: "https://avatars.githubusercontent.com/u/176764571?s=400&v=4",
      showAvailability: false,
      availabilityText: "Open to Full-Stack Developer roles & internships",
      updatedAt: now
    },
    projects: [
      {
        id: "proj-edusphere",
        slug: "edusphere-lms-pro",
        name: "EduSphere LMS Pro",
        shortDescription: "AI-powered Learning Management System and Education ERP featuring live lectures, recorded classes, student and teacher dashboards, AI tutoring, attendance, and examinations.",
        detailedDescription: "EduSphere LMS Pro is an end-to-end Learning Management System and Education ERP built with Python and Django. It unifies role-based portals for students, educators, and administrators\u2014supporting live and recorded classes, attendance tracking, examination workflows, AI-assisted tutoring, and structured course management.",
        category: "AI Projects",
        status: "Live",
        technologies: [
          "Python",
          "Django",
          "Django REST Framework",
          "JavaScript",
          "Bootstrap",
          "SQLite"
        ],
        features: [
          "Role-based dashboards for students, teachers, and administrators",
          "Live lectures and recorded class catalog management",
          "Integrated AI tutoring assistance for learners",
          "Attendance tracking and online examination workflows"
        ],
        challenges: "Coordinating multiple educational workflows (classes, attendance, exams, and role permissions) inside a unified Django architecture without slowing page loads.",
        solutions: "Structured modular Django apps with REST endpoints, normalized relational models, and clean template separation for each user role.",
        liveUrl: "https://edusphere-lms-pro-cwgc.onrender.com/",
        githubUrl: "https://github.com/Onkarbirangal/EduSphere-LMS-Pro",
        thumbnailUrl: "/assets/images/project_edusphere_lms_1796886342331.jpg",
        screenshots: ["/assets/images/project_edusphere_lms_1796886342331.jpg"],
        featured: true,
        published: true,
        order: 1,
        views: 0,
        createdAt: now,
        updatedAt: now
      },
      {
        id: "proj-resumeai",
        slug: "resumeai-pro",
        name: "ResumeAI Pro",
        shortDescription: "AI-powered resume builder with multiple professional templates, live preview, PDF export, user authentication, and an admin dashboard.",
        detailedDescription: "ResumeAI Pro streamlines creating recruiter-ready resumes through customizable templates, instant live preview while editing sections, clean PDF export, user account authentication, and centralized administrative controls.",
        category: "AI Projects",
        status: "Live",
        technologies: ["Python", "Django", "JavaScript", "HTML5", "CSS3", "Bootstrap"],
        features: [
          "Multiple structured resume templates with instant live preview",
          "Clean PDF export ready for job applications",
          "User authentication to save and revisit drafts",
          "Administrative dashboard for managing platform activity"
        ],
        challenges: "Maintaining faithful typography and consistent spacing between the interactive browser preview and exported PDF documents.",
        solutions: "Built dedicated print-safe layout rules and synchronized state updates so edits immediately reflect in the final document structure.",
        liveUrl: "https://resumeai-pro-jla8.onrender.com/",
        githubUrl: "https://github.com/Onkarbirangal/ResumeAI-Pro",
        thumbnailUrl: "/assets/images/project_resumeai_pro_1796886343405.jpg",
        screenshots: ["/assets/images/project_resumeai_pro_1796886343405.jpg"],
        featured: true,
        published: true,
        order: 2,
        views: 0,
        createdAt: now,
        updatedAt: now
      },
      {
        id: "proj-agromaharashtra",
        slug: "agromaharashtra",
        name: "AgroMaharashtra",
        shortDescription: "Full-stack agriculture e-commerce platform built with Python, Django, SQLite, Bootstrap 5, JavaScript, and Razorpay payment gateway.",
        detailedDescription: "AgroMaharashtra connects customers directly with agricultural products through a full-stack e-commerce workflow featuring product listings, category browsing, shopping cart management, order tracking, and Razorpay payment gateway integration.",
        category: "Django",
        status: "Live",
        technologies: ["Python", "Django", "SQLite", "Bootstrap 5", "JavaScript", "Razorpay"],
        features: [
          "Structured agricultural product catalog and search",
          "Cart and multi-step checkout experience",
          "Razorpay payment gateway integration",
          "Product and order administration workflows"
        ],
        challenges: "Handling reliable checkout state and payment verification alongside responsive mobile storefront browsing.",
        solutions: "Implemented server-side order verification hooks with Django views and responsive Bootstrap 5 product grids.",
        liveUrl: "https://agromaharashtra.onrender.com/",
        githubUrl: "https://github.com/Onkarbirangal/AgroMaharashtra",
        thumbnailUrl: "/assets/images/project_agromaharashtra_1796886339769.jpg",
        screenshots: ["/assets/images/project_agromaharashtra_1796886339769.jpg"],
        featured: true,
        published: true,
        order: 3,
        views: 0,
        createdAt: now,
        updatedAt: now
      },
      {
        id: "proj-mern-ecommerce",
        slug: "mern-e-commerce-website",
        name: "MERN E-Commerce Website",
        shortDescription: "Complete MERN stack e-commerce storefront with product catalog, shopping cart, order management, and Razorpay payment gateway integration.",
        detailedDescription: "A complete full-stack e-commerce web application built on MongoDB, Express.js, React.js, and Node.js. Includes user authentication, dynamic product browsing, cart persistence, order management, and Razorpay checkout integration.",
        category: "MERN Stack",
        status: "Live",
        technologies: ["MongoDB", "Express.js", "React.js", "Node.js", "JavaScript", "Razorpay"],
        features: [
          "Full product catalog with category filtering and details",
          "Persistent shopping cart and checkout workflow",
          "Razorpay payment gateway integration",
          "RESTful Node.js & Express.js API backed by MongoDB"
        ],
        challenges: "Keeping frontend cart state, user authentication, and backend inventory/order records synchronized.",
        solutions: "Designed clear REST API contracts with React state management and dedicated backend order controllers.",
        liveUrl: "https://mern-e-commerce-frontend-website.vercel.app/",
        githubUrl: "https://github.com/Onkarbirangal/Mern-E-Commerce-Frontend_Website",
        thumbnailUrl: "/assets/images/project_mern_ecommerce_1796886340671.jpg",
        screenshots: ["/assets/images/project_mern_ecommerce_1796886340671.jpg"],
        featured: true,
        published: true,
        order: 4,
        views: 0,
        createdAt: now,
        updatedAt: now
      },
      {
        id: "proj-connectbook",
        slug: "connectbook",
        name: "CONNECTBOOK",
        shortDescription: "Facebook-inspired social networking platform built with Django, Python, WebSockets, WebRTC, and Bootstrap 5.",
        detailedDescription: "CONNECTBOOK is a social networking web application enabling user profiles, posts, social interactions, and real-time communication capabilities powered by WebSockets and WebRTC on top of a Django backend.",
        category: "Django",
        status: "Live",
        technologies: ["Python", "Django", "WebSockets", "WebRTC", "Bootstrap 5", "JavaScript"],
        features: [
          "User authentication and social profile pages",
          "Real-time messaging powered by WebSockets",
          "Browser-based peer communication with WebRTC",
          "Responsive Bootstrap 5 social feed layout"
        ],
        challenges: "Integrating asynchronous WebSocket messaging and WebRTC signaling within a traditional Django web application.",
        solutions: "Separated real-time event channels from standard HTTP views for responsive live interactions.",
        liveUrl: "https://connectbook-3wej.onrender.com/",
        githubUrl: "https://github.com/Onkarbirangal/CONNECTBOOK",
        thumbnailUrl: "",
        screenshots: [],
        featured: false,
        published: true,
        order: 5,
        views: 0,
        createdAt: now,
        updatedAt: now
      },
      {
        id: "proj-file-conversion",
        slug: "file-conversion-system",
        name: "File Conversion System",
        shortDescription: "Python Django-based web system for uploading, converting, and downloading files with authentication, user dashboard, and admin management.",
        detailedDescription: "A web-based file conversion utility built with Python and Django that allows registered users to upload files, convert formats cleanly on the server, track conversion history in a dashboard, and download processed outputs.",
        category: "Python",
        status: "Live",
        technologies: ["Python", "Django", "JavaScript", "HTML5", "CSS3", "Bootstrap", "SQLite"],
        features: [
          "File upload, server-side conversion, and direct download flow",
          "User authentication and personal conversion dashboard",
          "Administrative management panel for monitoring uploads"
        ],
        challenges: "Validating uploaded file formats safely and delivering clear status feedback during conversion.",
        solutions: "Enforced server-side file type checks and clean response handling for converted downloads.",
        liveUrl: "https://file-conversion-system-2.onrender.com/",
        githubUrl: "https://github.com/Onkarbirangal/File_Conversion_System",
        thumbnailUrl: "",
        screenshots: [],
        featured: false,
        published: true,
        order: 6,
        views: 0,
        createdAt: now,
        updatedAt: now
      },
      {
        id: "proj-video-call",
        slug: "video-call-application",
        name: "Video Call Application",
        shortDescription: "Real-time video calling web application built with React.js and modern browser communication APIs, deployed on Vercel.",
        detailedDescription: "A lightweight browser-based real-time video calling application created with React.js. Designed for instant room joining and responsive video communication across desktop and mobile browsers.",
        category: "React.js",
        status: "Live",
        technologies: ["React.js", "JavaScript", "WebRTC", "CSS3"],
        features: [
          "Instant browser-based room creation and joining",
          "Interactive audio/video call controls",
          "Responsive layout deployed on Vercel"
        ],
        challenges: "Managing media permissions and responsive video streams across screen sizes.",
        solutions: "Built clean React state hooks around media controls and flexible viewport framing.",
        liveUrl: "https://video-call-app-youtube.vercel.app/",
        githubUrl: "https://github.com/Onkarbirangal/Video_Call_App_Youtube",
        thumbnailUrl: "",
        screenshots: [],
        featured: false,
        published: true,
        order: 7,
        views: 0,
        createdAt: now,
        updatedAt: now
      },
      {
        id: "proj-react-cart",
        slug: "react-shopping-cart",
        name: "React Shopping Cart",
        shortDescription: "Responsive React shopping cart application with product listing, dynamic quantity controls, totals calculation, and modern e-commerce UI.",
        detailedDescription: "A focused React.js front-end e-commerce experience demonstrating clean component state management, product browsing, add/remove cart actions, quantity updates, and instant subtotal recalculation.",
        category: "React.js",
        status: "Live",
        technologies: ["React.js", "JavaScript", "CSS3", "HTML5"],
        features: [
          "Responsive product catalog grid",
          "Add, increment, decrement, and remove cart items",
          "Real-time item count and order summary calculation"
        ],
        challenges: "Keeping cart state predictable and snappy without redundant re-renders.",
        solutions: "Centralized cart reducer/state actions with clean derived price calculations.",
        liveUrl: "https://react-shopping-cart-pi-liart.vercel.app/",
        githubUrl: "https://github.com/Onkarbirangal/React_Shopping_Cart",
        thumbnailUrl: "",
        screenshots: [],
        featured: false,
        published: true,
        order: 8,
        views: 0,
        createdAt: now,
        updatedAt: now
      },
      {
        id: "proj-mern-admin",
        slug: "mern-e-commerce-admin-panel",
        name: "MERN E-Commerce Admin Panel",
        shortDescription: "Administrative dashboard for the MERN e-commerce platform with product, user, order, and payment management.",
        detailedDescription: "A dedicated administrative web application accompanying the MERN E-Commerce storefront. Gives store operators streamlined interfaces to create and edit products, review users, update order statuses, and monitor payments.",
        category: "MERN Stack",
        status: "Live",
        technologies: ["React.js", "Node.js", "Express.js", "MongoDB", "JavaScript"],
        features: [
          "Product catalog CRUD management",
          "User directory and order lifecycle tracking",
          "Payment status visibility and operational summaries"
        ],
        challenges: "Presenting dense e-commerce operational tables cleanly across desktop and smaller screens.",
        solutions: "Structured modular admin views connected to protected Express.js REST endpoints.",
        liveUrl: "https://mern-e-commerce-frontend-admin-webs.vercel.app/",
        githubUrl: "https://github.com/Onkarbirangal/Mern-E-Commerce-Frontend-Admin-Website",
        thumbnailUrl: "",
        screenshots: [],
        featured: false,
        published: true,
        order: 9,
        views: 0,
        createdAt: now,
        updatedAt: now
      },
      {
        id: "proj-airline",
        slug: "airline-management-system",
        name: "Airline Management System",
        shortDescription: "Airline management application featuring passenger registration, flight scheduling, ticket booking, and relational database operations.",
        detailedDescription: "A structured PHP and MySQL web application designed to manage airline operations including passenger records, flight schedules, ticket bookings, and administrative record management.",
        category: "Other",
        status: "Completed",
        technologies: ["PHP", "MySQL", "HTML5", "CSS3", "JavaScript", "Bootstrap"],
        features: [
          "Passenger registration and record lookup",
          "Flight management and booking workflow",
          "Relational MySQL database storage and queries"
        ],
        challenges: "Maintaining consistent booking records across passengers and flight schedules.",
        solutions: "Modeled normalized MySQL tables with clear primary/foreign key relationships.",
        liveUrl: "",
        githubUrl: "https://github.com/Onkarbirangal/airline-management-system",
        thumbnailUrl: "",
        screenshots: [],
        featured: false,
        published: true,
        order: 10,
        views: 0,
        createdAt: now,
        updatedAt: now
      },
      {
        id: "proj-employee",
        slug: "employee-management-system",
        name: "Employee Management System",
        shortDescription: "Employee management web application built with Python and Django featuring employee CRUD operations, authentication, and department management.",
        detailedDescription: "A Django-based administrative web application for managing employee records, departments, and authenticated HR workflows using Bootstrap UI and relational database storage.",
        category: "Django",
        status: "Completed",
        technologies: ["Python", "Django", "SQLite", "Bootstrap", "HTML5"],
        features: [
          "Complete employee Create, Read, Update, and Delete workflows",
          "Authenticated administrative access",
          "Department organization and responsive Bootstrap interface"
        ],
        challenges: "Keeping employee directory management fast and straightforward to maintain.",
        solutions: "Leveraged Django ORM forms, server validation, and clean Bootstrap tables.",
        liveUrl: "",
        githubUrl: "https://github.com/Onkarbirangal/Employee-Management-System",
        thumbnailUrl: "",
        screenshots: [],
        featured: false,
        published: true,
        order: 11,
        views: 0,
        createdAt: now,
        updatedAt: now
      },
      {
        id: "proj-nexus-observe",
        slug: "nexus-observe",
        name: "NEXUS OBSERVE",
        shortDescription: "Cloud-based observability and incident management platform concept for service monitoring, alert routing, and incident timeline tracking.",
        detailedDescription: "NEXUS OBSERVE is an in-development cloud observability and incident management platform architecture designed around service health monitoring, event ingestion, alerting rules, and collaborative incident timelines.",
        category: "Full Stack",
        status: "In Development",
        technologies: ["React.js", "FastAPI", "PostgreSQL", "Redis", "Docker", "OpenTelemetry"],
        features: [
          "Planned service telemetry and event ingestion pipeline",
          "Alert rule configuration and incident lifecycle tracking",
          "Timeline view for engineering team postmortems"
        ],
        challenges: "Designing low-latency event ingestion and clean incident workflows in a modular architecture.",
        solutions: "Architecting decoupled frontend dashboards, FastAPI services, PostgreSQL persistence, and Redis caching.",
        liveUrl: "",
        githubUrl: "",
        thumbnailUrl: "",
        screenshots: [],
        featured: false,
        published: true,
        order: 12,
        views: 0,
        createdAt: now,
        updatedAt: now
      }
    ],
    skills: [
      // Programming
      { id: "sk-py", name: "Python (Primary)", category: "Programming", description: "Primary language for Django/DRF web apps, FastAPI services, automation scripting, and data analysis.", order: 1 },
      { id: "sk-js", name: "JavaScript (ES6+)", category: "Programming", description: "Modern asynchronous JavaScript across React interfaces and Node.js APIs.", order: 2 },
      { id: "sk-java", name: "Java", category: "Programming", description: "Object-oriented design, collections, and core data structures.", order: 3 },
      { id: "sk-cpp", name: "C++", category: "Programming", description: "Algorithmic problem solving, memory concepts, and OOP foundations.", order: 4 },
      { id: "sk-php", name: "PHP", category: "Programming", description: "Server-side web workflows paired with MySQL databases.", order: 5 },
      // Frontend
      { id: "sk-react", name: "React.js", category: "Frontend", description: "Component-driven SPAs, hooks, routing, and dynamic API state management.", order: 6 },
      { id: "sk-tailwind", name: "Tailwind CSS", category: "Frontend", description: "Responsive utility-first layouts, dark/light themes, and clean design systems.", order: 7 },
      { id: "sk-bootstrap", name: "Bootstrap 5", category: "Frontend", description: "Rapid responsive grids and clean UI templates for Django and full-stack apps.", order: 8 },
      { id: "sk-html", name: "HTML5", category: "Frontend", description: "Semantic document structure, accessible forms, and SEO-friendly markup.", order: 9 },
      { id: "sk-css", name: "CSS3", category: "Frontend", description: "Flexbox, CSS Grid, responsive breakpoints, and smooth UI transitions.", order: 10 },
      // Backend
      { id: "sk-django", name: "Django & DRF", category: "Backend", description: "Primary full-stack Python framework for ORM modeling, auth, admin systems, and REST APIs.", order: 11 },
      { id: "sk-fastapi", name: "FastAPI", category: "Backend", description: "High-performance async Python APIs, typed schemas, and modern service backends.", order: 12 },
      { id: "sk-node", name: "Node.js", category: "Backend", description: "Event-driven JavaScript runtime for scalable API services.", order: 13 },
      { id: "sk-express", name: "Express.js", category: "Backend", description: "Modular REST routers, middleware pipelines, authentication, and validation.", order: 14 },
      { id: "sk-rest", name: "REST APIs", category: "Backend", description: "Structured JSON endpoints, status codes, pagination, and secure auth flows.", order: 15 },
      // Databases
      { id: "sk-mongo", name: "MongoDB", category: "Databases", description: "Document modeling with Mongoose schemas, indexes, and MongoDB Atlas.", order: 16 },
      { id: "sk-mysql", name: "MySQL", category: "Databases", description: "Relational schema design, joins, and transactional queries.", order: 17 },
      { id: "sk-postgres", name: "PostgreSQL", category: "Databases", description: "Structured relational data storage for modern full-stack services.", order: 18 },
      { id: "sk-sqlite", name: "SQLite", category: "Databases", description: "Lightweight embedded SQL databases for rapid Django prototypes and tools.", order: 19 },
      // Tools
      { id: "sk-git", name: "Git & GitHub", category: "Tools", description: "Branching workflows, version control, and collaborative repository management.", order: 20 },
      { id: "sk-compass", name: "MongoDB Compass", category: "Tools", description: "Visual schema inspection, query testing, and collection management.", order: 21 },
      { id: "sk-postman", name: "Postman", category: "Tools", description: "API endpoint testing, auth header debugging, and request collections.", order: 22 },
      { id: "sk-vscode", name: "VS Code & IntelliJ IDEA", category: "Tools", description: "Daily development environments for JavaScript, Python, and Java.", order: 23 },
      { id: "sk-vite", name: "Vite", category: "Tools", description: "Fast modern React bundling and development server workflows.", order: 24 },
      // Core Concepts
      { id: "sk-oop", name: "Object-Oriented Programming", category: "Core Concepts", description: "Encapsulation, inheritance, modularity, and clean class hierarchies.", order: 25 },
      { id: "sk-dsa", name: "Data Structures & Algorithms", category: "Core Concepts", description: "Foundational problem solving, complexity analysis, and algorithmic thinking.", order: 26 },
      { id: "sk-auth", name: "Authentication & Security", category: "Core Concepts", description: "Password hashing, JWT/session handling, RBAC, and request validation.", order: 27 },
      { id: "sk-crud", name: "Full-Stack CRUD & Integration", category: "Core Concepts", description: "Connecting React interfaces end-to-end with backend APIs and databases.", order: 28 }
    ],
    education: [
      {
        id: "edu-mca",
        degree: "Master of Computer Applications (MCA) \u2014 First Year",
        institution: "Institution editable in Admin Dashboard",
        period: "Current (Editable)",
        score: "In Progress",
        status: "In Progress",
        description: "Advancing computer science fundamentals, software engineering architecture, and full-stack systems development.",
        order: 1
      },
      {
        id: "edu-bba",
        degree: "BBA (Computer Application)",
        institution: "Savitribai Phule Pune University (SPPU)",
        period: "2023 \u2013 2026",
        score: "CGPA: 8.05 / 10",
        grade: "Grade A",
        status: "Completed",
        description: "Focused on programming languages, database management systems, web technologies, software engineering, and computer applications.",
        order: 2
      },
      {
        id: "edu-hsc",
        degree: "Higher Secondary Certificate (HSC)",
        institution: "Maharashtra State Board",
        period: "2022 \u2013 2023",
        score: "59.00%",
        status: "Completed",
        description: "Completed higher secondary education under the Maharashtra State Board.",
        order: 3
      },
      {
        id: "edu-ssc",
        degree: "Secondary School Certificate (SSC)",
        institution: "Maharashtra State Board",
        period: "2020 \u2013 2021",
        score: "76.66%",
        status: "Completed",
        description: "Completed secondary school education under the Maharashtra State Board.",
        order: 4
      }
    ],
    training: [
      {
        id: "trn-it-expert",
        program: "Data Science & Full Stack Python Development",
        organization: "IT Expert Technology",
        location: "Akurdi, PCMC, Pune",
        period: "Editable in Admin Dashboard",
        status: "Completed Training",
        topics: [
          "Python Basics & Scripting",
          "Object-Oriented Programming",
          "SQL & Database Queries",
          "Data Analysis Foundations",
          "Full-Stack Web Development with Django",
          "Practical Project Assignments"
        ],
        description: "Hands-on technical training covering Python programming, object-oriented principles, relational databases with SQL, data analysis fundamentals, and full-stack web development.",
        order: 1
      }
    ],
    experience: [
      {
        id: "exp-mca",
        title: "Postgraduate Studies & Architecture Exploration",
        context: "MCA First Year \xB7 Pune",
        period: "Current",
        type: "Academic",
        summary: "Deepening software architecture knowledge, designing observability concepts like NEXUS OBSERVE, and building production-grade full-stack applications.",
        highlights: [
          "Pursuing Master of Computer Applications (First Year)",
          "Designing modular full-stack systems with strong authentication and database rigor"
        ],
        order: 1
      },
      {
        id: "exp-mern",
        title: "MERN Stack & Real-Time Web Engineering",
        context: "Independent Full-Stack Projects",
        period: "2025 \u2013 Present",
        type: "Project Engineering",
        summary: "Built and deployed end-to-end React.js and MERN applications including an e-commerce storefront, matching admin dashboard, shopping cart, and WebRTC video calling app.",
        highlights: [
          "Integrated Razorpay payment workflows and RESTful Express/MongoDB backends",
          "Deployed frontend web apps on Vercel and full-stack services on Render"
        ],
        order: 2
      },
      {
        id: "exp-python",
        title: "Python, Django & AI Application Development",
        context: "IT Expert Technology & Applied Projects",
        period: "2024 \u2013 2025",
        type: "Training",
        summary: "Completed Data Science and Full Stack Python Development training at IT Expert Technology (Akurdi, PCMC, Pune) and shipped multiple live Django web platforms.",
        highlights: [
          "Built EduSphere LMS Pro, ResumeAI Pro, AgroMaharashtra, CONNECTBOOK, and File Conversion System",
          "Applied Django REST Framework, WebSockets, WebRTC, SQLite, and Bootstrap 5"
        ],
        order: 3
      },
      {
        id: "exp-bba",
        title: "Undergraduate Foundation in Computer Applications",
        context: "Savitribai Phule Pune University",
        period: "2023 \u2013 2026",
        type: "Academic",
        summary: "Built strong fundamentals in Java, C++, PHP, MySQL, OOP, and Data Structures during BBA (Computer Application), graduating with an 8.05 CGPA (Grade A).",
        highlights: [
          "Built Airline Management System (PHP/MySQL) and Employee Management System (Django)",
          "Maintained consistent academic performance (8.05/10 CGPA, Grade A)"
        ],
        order: 4
      }
    ],
    achievements: [
      {
        id: "ach-1",
        title: "8.05 / 10 CGPA (Grade A) in BBA (Computer Application)",
        category: "Academic",
        description: "Maintained strong academic standing throughout undergraduate studies at Savitribai Phule Pune University (2023\u20132026).",
        order: 1
      },
      {
        id: "ach-2",
        title: "Shipped 9+ Live Deployed Full-Stack Web Applications",
        category: "Engineering",
        description: "Built and deployed working web platforms across Render and Vercel spanning EdTech, AI resume generation, agriculture commerce, social networking, and MERN e-commerce.",
        order: 2
      },
      {
        id: "ach-3",
        title: "Built End-to-End MERN E-Commerce & Admin Ecosystem",
        category: "MERN Stack",
        description: "Engineered both customer-facing storefront and administrative control panel with Razorpay payment integration and REST APIs.",
        order: 3
      },
      {
        id: "ach-4",
        title: "Developed AI-Assisted Educational & Career Tools",
        category: "Applied AI",
        description: "Created EduSphere LMS Pro (AI tutoring & Education ERP) and ResumeAI Pro (multi-template live-preview resume builder with PDF export).",
        order: 4
      },
      {
        id: "ach-5",
        title: "Completed Data Science & Full Stack Python Training",
        category: "Training",
        description: "Completed structured technical training at IT Expert Technology, Akurdi, PCMC, Pune covering Python, OOP, SQL, data analysis, and web development.",
        order: 5
      },
      {
        id: "ach-6",
        title: "Integrated Real-Time WebSockets, WebRTC & Payment APIs",
        category: "Backend & APIs",
        description: "Implemented real-time browser communication in CONNECTBOOK and Video Call App, alongside Razorpay payment flows and REST API integrations.",
        order: 6
      }
    ],
    messages: [],
    resume: {
      fileName: "Onkar_Ravindra_Birangal_Resume.pdf",
      fileUrl: "",
      version: "v2026.1",
      updatedAt: now,
      downloads: 0,
      summary: "Structured Python & Full-Stack developer resume covering Python/Django, FastAPI, MERN Stack projects, BBA (CA) 8.05 CGPA, MCA First Year, and IT Expert Technology training. Upload a custom PDF anytime from the Admin Dashboard."
    },
    media: [
      {
        id: "media-1",
        fileName: "project_edusphere_lms_1796886342331.jpg",
        originalName: "EduSphere LMS Pro Preview",
        mimeType: "image/jpeg",
        sizeBytes: 0,
        url: "/assets/images/project_edusphere_lms_1796886342331.jpg",
        category: "project",
        uploadedAt: now
      },
      {
        id: "media-2",
        fileName: "project_resumeai_pro_1796886343405.jpg",
        originalName: "ResumeAI Pro Preview",
        mimeType: "image/jpeg",
        sizeBytes: 0,
        url: "/assets/images/project_resumeai_pro_1796886343405.jpg",
        category: "project",
        uploadedAt: now
      },
      {
        id: "media-3",
        fileName: "project_agromaharashtra_1796886339769.jpg",
        originalName: "AgroMaharashtra Preview",
        mimeType: "image/jpeg",
        sizeBytes: 0,
        url: "/assets/images/project_agromaharashtra_1796886339769.jpg",
        category: "project",
        uploadedAt: now
      },
      {
        id: "media-4",
        fileName: "project_mern_ecommerce_1796886340671.jpg",
        originalName: "MERN E-Commerce Preview",
        mimeType: "image/jpeg",
        sizeBytes: 0,
        url: "/assets/images/project_mern_ecommerce_1796886340671.jpg",
        category: "project",
        uploadedAt: now
      }
    ],
    settings: {
      siteTitle: "Onkar Ravindra Birangal \u2014 Python & Full-Stack Developer Portfolio",
      metaDescription: "Python, Django, FastAPI & MERN full-stack developer portfolio of Onkar Ravindra Birangal from Pune, Maharashtra, India.",
      seoKeywords: "Onkar Ravindra Birangal, Python Developer, Django, FastAPI, Full-Stack Developer, MERN Stack, React, Node.js, MongoDB, Pune",
      brandMark: "OB.",
      defaultTheme: "dark",
      enableAnimations: true,
      footerTagline: "Python-First Full-Stack Engineering \xB7 Crafted with React, TypeScript & Express.",
      maintenanceMode: false,
      aiConfig: {
        enabled: true,
        assistantName: "ONKAR AI",
        greeting: "Hi! I am ONKAR AI. Ask me anything about Onkar Ravindra Birangal\u2019s Python, Django, FastAPI & MERN projects, technical skills, education, or contact information.",
        preferredProvider: "auto",
        maxTurnsPerSession: 12,
        dailyLimit: 120
      },
      updatedAt: now
    },
    analytics: [],
    activityLogs: [],
    aiUsageLogs: []
  };
}
export {
  createInitialSeedState
};
