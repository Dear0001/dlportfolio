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
      "A Next.js and TypeScript application. Interactive React components handle typing input and live feedback, and PostgreSQL stores progress and statistics.",
    contribution: [
      "Designed the product, the learning flow and the gamification",
      "Built the interactive typing UI and the scoring logic",
      "Designed the data model for progress and statistics",
      "Deployed and maintain the live site",
    ],
    stack: ["Next.js", "TypeScript", "React", "PostgreSQL", "Vercel"],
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
      "Content is modelled as a hierarchy (category, course, module, lesson) in PostgreSQL. An admin area manages that content separately from the learner-facing pages. Built with Next.js, TypeScript and Tailwind CSS.",
    contribution: [
      "Designed the course and content data model",
      "Built the learner experience and the admin content management",
      "Built the exercise and quiz features",
      "Deployed and maintain the live site",
    ],
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "PostgreSQL", "Vercel"],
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
      "Next.js and TypeScript, with Prisma on Neon serverless PostgreSQL for accounts and shared data, deployed on Vercel. The utilities run in the browser.",
    contribution: [
      "Designed and built every tool and the shared UI",
      "Added PWA support, live sharing and Google authentication",
      "Set up the database with Prisma and Neon",
      "Deployed and maintain the live site",
    ],
    stack: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Neon", "Vercel"],
  },
  {
    slug: "dlkroya",
    name: "DLKroya",
    status: "In development",
    context: "Personal product",
    summary:
      "A food-focused commerce platform with a Next.js storefront and a Spring Boot REST API.",
    overview:
      "DLKroya is a food-related digital commerce platform. It covers a full commerce flow, from products to orders and media, across a separate frontend and backend.",
    features: [
      "Product management",
      "Order management",
      "Media uploads through object storage",
      "REST API consumed by the web frontend",
    ],
    architecture:
      "A Next.js and TypeScript frontend calls a Spring Boot REST API. PostgreSQL stores products and orders, MinIO provides S3-compatible object storage for media, and Docker Compose runs the whole stack in development.",
    contribution: [
      "Designed the full-stack architecture",
      "Built the REST API and the product and order domain",
      "Integrated the frontend with the backend",
      "Set up object storage and the containerised dev environment",
    ],
    stack: ["Next.js", "TypeScript", "Spring Boot", "PostgreSQL", "MinIO", "Docker Compose"],
    note: "Not publicly launched yet.",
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
