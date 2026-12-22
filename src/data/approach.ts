import type { TitledText } from "@/types/common.types";

export const approach: TitledText[] = [
  {
    title: "Maintainable backend architecture",
    text: "Clear module boundaries, services with one job, and code the next developer can change with confidence.",
  },
  {
    title: "Reliable REST APIs",
    text: "Predictable resource naming, consistent error responses, validation at the edge, and no breaking changes without a version.",
  },
  {
    title: "Secure authentication and authorization",
    text: "JWT and session flows with Spring Security and NextAuth, least-privilege roles, and secrets kept out of source code.",
  },
  {
    title: "Database design and optimisation",
    text: "Schemas modelled around the domain, indexes chosen from real query patterns, and migrations that are safe to run in production.",
  },
  {
    title: "Third-party integration",
    text: "Timeouts and clear failure handling on external calls, with logs detailed enough to trace a request across systems.",
  },
  {
    title: "Scalable full-stack applications",
    text: "Typed contracts between frontend and backend, so a breaking change fails at build time rather than in front of users.",
  },
  {
    title: "Containers and deployment",
    text: "Docker Compose environments that mirror production, and repeatable deployments through CI/CD.",
  },
  {
    title: "Continuous improvement",
    text: "Documentation written while building, careful review, and fixing the root cause of an issue rather than only the symptom.",
  },
];
