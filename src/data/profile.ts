import type { LabelValue } from "@/types/common.types";

// Keep every claim here verifiable: no invented metrics, users or features.

export const profile = {
  name: "Phea Dalen",
  roles: ["Backend Engineer", "Full-Stack Developer", "Software Engineer"],
  headline: "Building reliable backend systems and meaningful digital products.",
  intro:
    "I'm a Backend Engineer and Full-Stack Developer with professional experience in digital banking applications and a passion for building scalable software products. I work across backend engineering, system integration, database architecture, and modern web development.",
  email: "dalensophea34@gmail.com",
  cv: "/Phea-Dalen-CV.pdf",
  links: {
    github: "https://github.com/Dear0001",
    linkedin: "https://www.linkedin.com/in/dalen-phea-390148260/",
  },
};

export const about: string[] = [
  "I'm a backend developer at FTB Bank in the Digital Engineering Development department, where I build and maintain the services behind the bank's mobile banking and merchant applications. Most of my work is Java, Spring Boot and relational databases: integrating payment and third-party systems, and keeping services healthy from SIT through production.",
  "I studied Information Technology Engineering at the Royal University of Phnom Penh and completed 1,469 hours of IT expert training at HRD Center, covering Java and Spring, modern web development, cloud and Linux, and Hyperledger Fabric.",
  "Outside work I run DL Projects, a set of products I design, build, deploy and maintain myself. A typing trainer, a programming course platform and a developer toolbox are live today.",
];

export const quickFacts: LabelValue[] = [
  { label: "Current role", value: "Backend Developer, FTB Bank" },
  { label: "Focus", value: "Java, Spring Boot, PostgreSQL, Oracle" },
  { label: "Education", value: "IT Engineering, Royal University of Phnom Penh" },
  { label: "Training", value: "1,469 hours, HRD Center" },
  { label: "Location", value: "Phnom Penh, Cambodia" },
  { label: "Languages", value: "Khmer, English" },
];
