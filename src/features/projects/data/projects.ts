import type { Project } from "../types/project.types";

// Keep every claim here verifiable: no invented metrics, users or features.

export const projects: Project[] = [
  {
    slug: "dltyping",
    name: "DL Typing",
    status: "Live",
    context: "Personal product, sole developer",
    url: "https://dltyping.vercel.app",
    summary:
      "English and Khmer typing practice with lessons, timed tests, games and progress tracking.",
    overview:
      "Khmer learners have few practice tools that treat Khmer keyboard layouts as seriously as English ones. DL Typing gives both languages the same lessons, timed tests and live speed and accuracy feedback, and uses games and rewards to keep people practising.",
    features: [
      "English and Khmer typing practice",
      "Multiple keyboard layouts",
      "Live speed and accuracy tracking",
      "Time-based typing tests",
      "Typing games",
      "Progression and personal statistics",
      "Pet companion and reward system",
      "Lesson-based learning paths",
    ],
    architecture:
      "An offline-first Next.js and TypeScript app. Progress lives in the browser and works with no account. Optional accounts sync it to Neon PostgreSQL through a merge endpoint where the higher score always wins.",
    contribution: [
      "Designed the product, the learning flow and the gamification",
      "Wrote the Khmer Unicode layer and the typing engine",
      "Designed the sync model, SQL migrations and account system",
      "Deployed and maintain the live site",
    ],
    keyDecision:
      "Progress works offline with no account. When it syncs, the higher score always wins.",
    cover: {
      src: "/images/projects/dltyping/khmer-lesson.png",
      alt: "DL Typing Khmer lesson with live speed and accuracy above a Khmer passage",
      width: 1440,
      height: 900,
    },
    secondScreen: {
      src: "/images/projects/dltyping/games.png",
      alt: "DL Typing games page featuring a typing space shooter",
      width: 1440,
      height: 900,
    },
    world: { surface: "256 42% 11%", accent: "256 92% 82%" },
    stack: ["Next.js", "TypeScript", "React", "PostgreSQL", "Prisma", "Neon", "Vercel"],
  },
  {
    slug: "dlnova",
    name: "DLNova",
    status: "Live",
    context: "Personal product, sole developer",
    url: "https://dlnova.vercel.app/en",
    summary:
      "A programming learning platform with structured courses, interactive exercises and quizzes.",
    overview:
      "Beginners often learn from scattered tutorials with no clear order. DLNova organises programming topics into categories, courses, modules and lessons, so learners always know what comes next and can check their understanding as they go.",
    features: [
      "Structured learning categories",
      "Courses, modules and lessons",
      "Programming exercises and quizzes",
      "Interactive learning experiences",
      "Admin tools for managing content",
    ],
    architecture:
      "A Next.js frontend on Vercel calls a Spring Boot API (Java 21, a modular monolith) on Render server-side. Content is a hierarchy (category, course, module, lesson) in PostgreSQL, with every schema change made through Flyway migrations. Student code goes to a separate sandboxed runner.",
    contribution: [
      "Designed the API, the PostgreSQL schema and all 47 migrations",
      "Built the learner experience and the admin content management",
      "Built the exercise grading and the sandboxed code runner",
      "Set up CI with integration, dependency-scan and end-to-end checks",
    ],
    keyDecision:
      "Student code never runs in the main API. It goes to a separate sandboxed runner.",
    cover: {
      src: "/images/projects/dlnova/home.png",
      alt: "DLNova homepage with a Java code sample and its output",
      width: 1440,
      height: 900,
    },
    secondScreen: {
      src: "/images/projects/dlnova/course.png",
      alt: "DLNova Java Programming course page with its curriculum",
      width: 1440,
      height: 900,
    },
    world: { surface: "216 46% 13%", accent: "212 96% 80%" },
    stack: ["Next.js", "TypeScript", "Spring Boot", "Java", "PostgreSQL", "Flyway", "Docker", "Vercel", "Render"],
  },
  {
    slug: "dltools",
    name: "DLTools",
    status: "Live",
    context: "Personal product, sole developer",
    url: "https://dltools.vercel.app",
    summary:
      "Free browser-based developer tools: formatters, a JWT decoder, QR and KHQR generation and more.",
    overview:
      "Everyday developer tasks such as formatting JSON, decoding a JWT or generating a QR code usually mean jumping between ad-heavy sites. DLTools puts these utilities in one fast, installable app.",
    features: [
      "JSON, SQL and YAML formatters",
      "JWT decoder, Base64 and diff checker",
      "QR and KHQR code generation",
      "QR scanning and extraction",
      "Installable as a PWA",
      "Live sharing",
      "Google sign-in",
    ],
    architecture:
      "The tools run in the browser. Next.js on Vercel serves the pages and the account APIs (Auth.js, Prisma on Neon PostgreSQL). Live Share is a separate Node WebSocket service on Render, because serverless functions cannot hold sockets open.",
    contribution: [
      "Designed and built every tool and the shared UI",
      "Designed the Live Share protocol and built its WebSocket service",
      "Added PWA support and Google authentication",
      "Set up CI and deployment on Vercel and Render",
    ],
    keyDecision:
      "Live Share is its own WebSocket service, because serverless functions cannot hold sockets open.",
    cover: {
      src: "/images/projects/dltools/home.png",
      alt: "DLTools homepage with a tool search and an illustrated toolbox",
      width: 1440,
      height: 900,
    },
    secondScreen: {
      src: "/images/projects/dltools/json-formatter.png",
      alt: "DLTools JSON formatter with input on the left and formatted output on the right",
      width: 1440,
      height: 900,
    },
    world: { surface: "226 62% 9%", accent: "213 96% 76%" },
    stack: ["Next.js", "TypeScript", "WebSocket", "PostgreSQL", "Prisma", "Neon", "Vercel", "Render"],
  },
  {
    slug: "dlkroya",
    name: "DLKroya",
    status: "In development",
    context: "Personal product",
    summary:
      "A Khmer-language home-cooked food marketplace with ABA PayWay payments, seller tools and admin moderation.",
    overview:
      "Home cooks in Cambodia sell through chat apps, with no menu, order tracking or payment record. KROYA lets approved sellers list dishes, buyers order and pay online or in cash, and admins moderate dishes, shops, users and photos.",
    features: [
      "Seller onboarding with admin approval",
      "Cart, checkout and order tracking",
      "ABA PayWay and cash on delivery",
      "Seller dashboard and PDF/Excel reports",
      "Admin moderation, reports and refunds",
      "Automatic photo moderation",
    ],
    architecture:
      "A Next.js frontend and a Spring Boot API behind Caddy. PostgreSQL holds the data, Redis the rate limits and sign-in codes, and S3-compatible storage the images, with a local fallback. Payments are verified with PayWay's API, never trusted from the callback.",
    contribution: [
      "Designed the domain and the full-stack architecture",
      "Built the API, the order state machine and the PayWay integration",
      "Built the role-based frontend for buyers, sellers and admins",
      "Built Docker images, backups with restore rehearsal, and monitoring",
    ],
    keyDecision:
      "Payments are verified with PayWay's API, never trusted from the callback.",
    cover: {
      src: "/images/projects/dlkroya/explore.png",
      alt: "DLKroya menu page in Khmer with food categories, dishes and prices",
      width: 1440,
      height: 900,
    },
    secondScreen: {
      src: "/images/projects/dlkroya/seller-dashboard.png",
      alt: "DLKroya seller dashboard in Khmer with orders and sales figures",
      width: 1440,
      height: 900,
    },
    world: { surface: "14 42% 10%", accent: "40 84% 70%" },
    stack: ["Next.js", "TypeScript", "Spring Boot", "PostgreSQL", "Redis", "MinIO", "Docker", "Caddy"],
    note: "Built and tested; not deployed yet while payment setup with the bank is finalised.",
  },
  {
    slug: "dlworkora",
    name: "DLWorkora",
    status: "In development",
    context: "Started as BugZapper",
    summary:
      "A community platform for recruitment and bug hunting, first built as BugZapper.",
    overview:
      "DLWorkora began as BugZapper, a web platform built around recruitment and a bug-hunting community. It is now being continued as part of DL Projects.",
    features: [
      "Account sign-in and authentication",
      "Recruitment and bug-hunting community features",
      "Push notifications",
    ],
    architecture:
      "A Spring Boot REST API uses MyBatis for SQL mapping on PostgreSQL. The Next.js frontend handles sign-in with NextAuth, and OneSignal delivers notifications.",
    contribution: [
      "Built backend API endpoints in Spring Boot and MyBatis",
      "Implemented authentication with NextAuth",
      "Designed the PostgreSQL schema",
      "Integrated OneSignal notifications",
    ],
    world: { surface: "170 34% 8%", accent: "162 52% 68%" },
    stack: ["Spring Boot", "MyBatis", "PostgreSQL", "Next.js", "NextAuth", "OneSignal"],
  },
  {
    slug: "ownership-web",
    name: "Ownership Web",
    status: "Completed",
    context: "Team project, group leader",
    summary:
      "A permissioned blockchain platform for recording and transferring ownership.",
    overview:
      "Ownership records kept in one central database depend on trusting whoever controls it. Ownership Web records ownership on a permissioned Hyperledger Fabric ledger, so every participating organisation shares the same tamper-evident history.",
    features: [
      "Ownership records on a permissioned ledger",
      "Chaincode for ownership rules and transfers",
      "Web application connected to the network",
    ],
    architecture:
      "A Hyperledger Fabric network runs chaincode written in Go, with CouchDB as the state database. A Spring Boot backend connects the Next.js web app to the network, PostgreSQL holds application data, and shell scripts with Docker Compose bring the network up.",
    contribution: [
      "Led the team and coordinated tasks and timelines",
      "Developed chaincode and smart contracts in Go",
      "Integrated the Spring Boot backend with the Fabric network",
      "Scripted network deployment with Shell and Docker Compose",
    ],
    stack: [
      "Hyperledger Fabric",
      "Golang",
      "Shell",
      "Spring Boot",
      "Next.js",
      "PostgreSQL",
      "CouchDB",
      "Docker Compose",
    ],
  },
  {
    slug: "e-library",
    name: "E-Library",
    status: "Completed",
    context: "Team project, backend developer",
    summary: "A mobile digital library app. I built the backend API.",
    overview:
      "E-Library is a mobile application for a digital library. I was responsible for the backend that the Android app talks to.",
    contribution: [
      "Built the backend API in Python with Flask",
      "Managed data storage with SQLite",
    ],
    stack: ["Python (Flask)", "Java (Android, XML)", "SQLite"],
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
