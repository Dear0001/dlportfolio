import type { SkillGroup, SkillItem } from "@/types/common.types";

// Keep every claim here verifiable: no invented metrics, users or features.

// use: "production" = FTB Bank production systems; "project" = appears in a
// project on this site. Unset = training, coursework or self-study.

// Ordered by how central each group is to my work, most central first.
export const skillGroups: SkillGroup[] = [
  {
    title: "Core",
    items: [
      { name: "Java", use: "production" },
      { name: "Spring Boot", use: "production" },
    ],
  },
  {
    title: "Database",
    items: [
      { name: "PostgreSQL", use: "production" },
      { name: "Oracle Database", use: "production" },
    ],
  },
  {
    title: "API",
    items: [
      { name: "RESTful APIs", use: "production" },
      { name: "Third-party API integration", use: "production" },
      { name: "Spring Security", use: "production" },
    ],
  },
  {
    title: "Full-stack",
    items: [
      { name: "Next.js", use: "project" },
      { name: "React", use: "project" },
      { name: "TypeScript", use: "project" },
    ],
  },
  {
    title: "Infrastructure",
    items: [
      { name: "Docker", use: "production" },
      { name: "Linux" },
      { name: "CI/CD" },
    ],
  },
  {
    title: "Additional",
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
  { name: "Spring Data JPA" },
  { name: "MyBatis", use: "project" },
  { name: "Prisma", use: "project" },
  { name: "Tailwind CSS", use: "project" },
  { name: "CouchDB", use: "project" },
  { name: "MinIO", use: "project" },
  { name: "Shell scripting", use: "project" },
  { name: "MySQL" },
  { name: "MongoDB" },
  { name: "Node.js" },
  { name: "JWT" },
  { name: "GitHub Actions" },
  { name: "AWS EC2 / S3" },
  { name: "Google Cloud" },
];
