import type { LabelValue } from "@/types/common.types";

// Keep every claim here verifiable: no invented metrics, users or features.
// The employer is deliberately not named anywhere on the site.

interface Profile {
  name: string;
  role: string;
  headline: string;
  email: string;
  /**
   * Path of a downloadable CV in `public/`, for example "/Phea-Dalen-CV.pdf".
   * Unset hides every download link. Before setting it, make sure the PDF does
   * not name the employer or include a home address or a referee's details.
   */
  cv?: string;
  links: { github: string; linkedin: string };
}

export const profile: Profile = {
  name: "Phea Dalen",
  role: "Backend Engineer",
  headline:
    "Building reliable backend systems and meaningful digital products.",
  email: "dalensophea34@gmail.com",
  links: {
    github: "https://github.com/Dear0001",
    linkedin: "https://www.linkedin.com/in/dalen-phea-390148260/",
  },
};

/** What the visitor reads on reaching the boat. */
export const voyage = {
  line: "Building, learning and exploring beyond the code.",
  story:
    "Every journey begins somewhere. Mine continues through learning, engineering and creating meaningful digital products.",
  /** Above everything he knows, at the last landing. */
  cargo: "What I carry with me",
  cargoIntro: "Everything I've learned on the way here, and where I've used it.",
};

export const about = {
  belief:
    "I believe good software engineering is not just about writing code. It's about building systems that are reliable, understandable, maintainable, and useful to real people.",
  parts: [
    {
      title: "Backend engineering",
      text: "I'm a Backend Developer focused on building reliable, secure, and maintainable backend systems. My professional experience includes developing and maintaining digital financial services, designing RESTful APIs, integrating payment systems and third-party providers, and working with relational databases.",
    },
    {
      title: "Primary technologies",
      text: "My primary technologies include Java, Spring Boot, PostgreSQL, and Oracle Database. I also have experience supporting applications across development, testing, user acceptance testing, and production environments.",
    },
    {
      title: "My own products",
      text: "Beyond my professional work, I independently design, develop, and maintain a collection of digital products under the DL Projects ecosystem. These projects allow me to explore full-stack development, system architecture, database design, deployment, and product engineering.",
    },
  ],
};

export const quickFacts: LabelValue[] = [
  { label: "Education", value: "IT Engineering, Royal University of Phnom Penh" },
  { label: "Training", value: "1,469 hours, HRD Center" },
  { label: "Location", value: "Phnom Penh, Cambodia" },
  { label: "Languages", value: "Khmer, English" },
];
