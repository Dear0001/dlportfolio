import type { SkillGroup, SkillItem } from "@/types/common.types";

// Keep every claim here verifiable: no invented metrics, users or features.

// use: "professional" = used in my day job; "project" = appears in a
// project on this site, in its stack or case study. Unset = training, coursework or self-study.

// Ordered by how central each group is to my work, most central first.
export const skillGroups: SkillGroup[] = [
  {
    title: "Backend Engineering",
    items: [
      { name: "Java", use: "professional" },
      { name: "Spring Boot", use: "professional" },
      { name: "Spring Security", use: "professional" },
    ],
  },
  {
    title: "Database Engineering",
    items: [
      { name: "PostgreSQL", use: "professional" },
      { name: "Oracle Database", use: "professional" },
    ],
  },
  {
    title: "API and Integration",
    items: [
      { name: "RESTful APIs", use: "professional" },
      { name: "Third-party API integration", use: "professional" },
    ],
  },
  {
    title: "Frontend Development",
    items: [
      { name: "Next.js", use: "project" },
      { name: "React", use: "project" },
      { name: "TypeScript", use: "project" },
    ],
  },
  {
    title: "Infrastructure and Deployment",
    items: [
      { name: "Docker", use: "professional" },
      { name: "Linux" },
      // GitHub Actions workflows in DLNova, DLTools and DLKroya.
      { name: "CI/CD", use: "project" },
    ],
  },
  {
    title: "Additional Technologies",
    items: [
      { name: "Golang", use: "project" },
      { name: "Hyperledger Fabric", use: "project" },
      // Flask backend for E-Library.
      { name: "Python", use: "project" },
    ],
  },
];

// Shown in one quieter row after the groups above.
export const secondarySkills: SkillItem[] = [
  // DLNova and DLKroya APIs.
  { name: "Spring Data JPA", use: "project" },
  { name: "MyBatis", use: "project" },
  { name: "Prisma", use: "project" },
  { name: "Tailwind CSS", use: "project" },
  { name: "CouchDB", use: "project" },
  { name: "MinIO", use: "project" },
  { name: "Shell scripting", use: "project" },
  { name: "MySQL" },
  { name: "MongoDB" },
  // DLTools Live Share WebSocket service.
  { name: "Node.js", use: "project" },
  { name: "JWT" },
  { name: "GitHub Actions", use: "project" },
  { name: "AWS EC2 / S3" },
  { name: "Google Cloud" },
];
