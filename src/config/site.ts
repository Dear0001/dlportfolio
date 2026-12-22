import { profile } from "@/data/profile";

/** Site-wide metadata. `url` is the deployed production domain. */
export const siteConfig = {
  name: profile.name,
  url: "https://web-porfolio-five.vercel.app",
  title: "Phea Dalen | Backend Engineer and Full-Stack Developer",
  description:
    "Phea Dalen is a backend engineer at FTB Bank building digital banking services with Java, Spring Boot, PostgreSQL and Oracle, and an independent full-stack product builder.",
  ogDescription:
    "Backend engineer with digital banking experience. Java, Spring Boot, PostgreSQL, Oracle, Next.js and Hyperledger Fabric.",
  ogImage: { url: "/og-image.jpg", width: 1200, height: 630, alt: "Portrait of Phea Dalen" },
  themeColor: "#F2F4F1",
} as const;
