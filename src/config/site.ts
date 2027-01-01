import { profile } from "@/data/profile";

/** Site-wide metadata. `url` is the deployed production domain. */
export const siteConfig = {
  name: profile.name,
  url: "https://dlportfolio.onrender.com",
  title: "Phea Dalen | Backend Engineer | Java & Spring Boot",
  description:
    "Phea Dalen is a backend engineer who builds digital financial services with Java, Spring Boot, PostgreSQL and Oracle, and full-stack web products independently.",
  ogDescription:
    "Backend engineer working on digital financial services. Java, Spring Boot, PostgreSQL, Oracle, Next.js and Hyperledger Fabric.",
  ogImage: { url: "/og-image.jpg", width: 1200, height: 630, alt: "Cartoon portrait of Phea Dalen by the sea" },
  themeColor: "#F2F4F1",
} as const;
