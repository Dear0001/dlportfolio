import { profile } from "@/data/profile";

/** Site-wide metadata. `url` is the deployed production domain. */
export const siteConfig = {
  name: profile.name,
  url: "https://dlporfolio.vercel.app",
  title: "Phea Dalen | Backend Engineer | Java & Spring Boot | Digital Banking",
  description:
    "Phea Dalen is a backend engineer who builds digital banking services at FTB Bank with Java, Spring Boot, PostgreSQL and Oracle, and full-stack web products independently.",
  ogDescription:
    "Backend engineer with digital banking experience. Java, Spring Boot, PostgreSQL, Oracle, Next.js and Hyperledger Fabric.",
  ogImage: { url: "/og-image.jpg", width: 1200, height: 630, alt: "Portrait of Phea Dalen" },
  themeColor: "#F2F4F1",
} as const;
