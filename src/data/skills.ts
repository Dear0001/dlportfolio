import type { SkillGroup } from "@/types/common.types";

// Keep every claim here verifiable: no invented metrics, users or features.

// use: "production" = FTB Bank production systems; "project" = appears in a
// project on this site. Unset = training, coursework or self-study.
export const skillGroups: SkillGroup[] = [
  {
    title: "Backend development",
    items: [
      { name: "Java", use: "production" },
      { name: "Spring Boot", use: "production" },
      { name: "Spring Security" },
      { name: "Spring Data JPA" },
      { name: "MyBatis", use: "project" },
      { name: "RESTful APIs", use: "production" },
      { name: "Golang", use: "project" },
      { name: "Node.js" },
      { name: "Python / FastAPI" },
    ],
  },
  {
    title: "Frontend development",
    items: [
      { name: "Next.js", use: "project" },
      { name: "React", use: "project" },
      { name: "TypeScript", use: "project" },
      { name: "JavaScript" },
      { name: "Tailwind CSS", use: "project" },
      { name: "Redux Toolkit" },
      { name: "HTML5 / CSS3" },
    ],
  },
  {
    title: "Databases",
    items: [
      { name: "PostgreSQL", use: "production" },
      { name: "Oracle Database", use: "production" },
      { name: "MySQL" },
      { name: "MongoDB" },
      { name: "CouchDB", use: "project" },
    ],
  },
  {
    title: "Blockchain",
    items: [
      { name: "Hyperledger Fabric", use: "project" },
      { name: "Golang chaincode", use: "project" },
      { name: "Smart contracts", use: "project" },
      { name: "Permissioned networks", use: "project" },
    ],
  },
  {
    title: "DevOps and infrastructure",
    items: [
      { name: "Docker" },
      { name: "Docker Compose", use: "project" },
      { name: "Linux" },
      { name: "Shell scripting", use: "project" },
      { name: "Git / GitHub" },
      { name: "GitHub Actions" },
      { name: "CI/CD" },
      { name: "MinIO", use: "project" },
      { name: "AWS EC2 / S3" },
      { name: "Google Cloud" },
    ],
  },
  {
    title: "Engineering practice",
    items: [
      { name: "REST API design", use: "project" },
      { name: "System integration", use: "production" },
      { name: "Database design", use: "project" },
      { name: "Authentication and authorization", use: "project" },
      { name: "JWT" },
      { name: "Application security" },
      { name: "Software development lifecycle" },
      { name: "System troubleshooting", use: "production" },
      { name: "Technical documentation", use: "production" },
    ],
  },
];
