import type { TitledText } from "@/types/common.types";

/** The path a request takes through a service, and what I check at each step. */
export const requestPath: TitledText[] = [
  { title: "Edge", text: "Validate input" },
  { title: "Access", text: "Check identity and role" },
  { title: "Service", text: "One job per module" },
  { title: "Database", text: "Indexes from real queries" },
  { title: "Providers", text: "Timeouts and traceable logs" },
];

export const approach: TitledText[] = [
  {
    title: "Maintainable architecture",
    text: "Clear module boundaries, and code the next developer can change with confidence.",
  },
  {
    title: "Predictable REST APIs",
    text: "Consistent naming and error responses, and no breaking changes without a version.",
  },
  {
    title: "Security by default",
    text: "Least-privilege roles, and secrets kept out of source code.",
  },
  {
    title: "Careful database changes",
    text: "Schemas modelled around the domain, with migrations that are safe to run in production.",
  },
  {
    title: "Failures planned for",
    text: "External calls fail clearly, and logs can trace a request across systems.",
  },
  {
    title: "Repeatable delivery",
    text: "Environments that mirror production, CI/CD deployments, and documentation written while building.",
  },
];
