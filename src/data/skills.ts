import type { SkillGroup } from "@/types/common.types";

// Keep every claim here verifiable: no invented metrics, users or features.

// production: used in production banking systems at FTB Bank.
export const skillGroups: SkillGroup[] = [
  {
    title: "Backend development",
    items: [
      { name: "Java", production: true },
      { name: "Spring Boot", production: true },
      { name: "Spring Security" },
      { name: "Spring Data JPA" },
      { name: "MyBatis" },
      { name: "RESTful APIs", production: true },
      { name: "Golang" },
      { name: "Node.js" },
      { name: "Python / FastAPI" },
    ],
  },
  {
    title: "Frontend development",
    items: [
      { name: "Next.js" },
      { name: "React" },
      { name: "TypeScript" },
      { name: "JavaScript" },
      { name: "Tailwind CSS" },
      { name: "Redux Toolkit" },
      { name: "HTML5 / CSS3" },
    ],
  },
  {
    title: "Databases",
    items: [
      { name: "PostgreSQL", production: true },
      { name: "Oracle Database", production: true },
      { name: "MySQL" },
      { name: "MongoDB" },
      { name: "CouchDB" },
    ],
  },
  {
    title: "Blockchain",
    items: [
      { name: "Hyperledger Fabric" },
      { name: "Golang chaincode" },
      { name: "Smart contracts" },
      { name: "Permissioned networks" },
    ],
  },
  {
    title: "DevOps and infrastructure",
    items: [
      { name: "Docker" },
      { name: "Docker Compose" },
      { name: "Linux" },
      { name: "Shell scripting" },
      { name: "Git / GitHub" },
      { name: "GitHub Actions" },
      { name: "CI/CD" },
      { name: "MinIO" },
      { name: "AWS EC2 / S3" },
      { name: "Google Cloud" },
    ],
  },
  {
    title: "Engineering practice",
    items: [
      { name: "REST API design" },
      { name: "System integration", production: true },
      { name: "Database design" },
      { name: "Authentication and authorization" },
      { name: "JWT" },
      { name: "Application security" },
      { name: "Software development lifecycle" },
      { name: "System troubleshooting", production: true },
      { name: "Technical documentation", production: true },
    ],
  },
];
