import { Footer } from "@/components/layout/Footer";
import { Navigation } from "@/components/layout/Navigation";
import { PageTransition } from "@/components/motion/PageTransition";
import { siteConfig } from "@/config/site";
import { experience } from "@/data/experience";
import { profile } from "@/data/profile";
import { AboutMe } from "@/features/about/components/AboutMe";
import { Contact } from "@/features/contact/components/Contact";
import { EducationArchive } from "@/features/education/components/EducationArchive";
import { EngineeringApproach } from "@/features/engineering/components/EngineeringApproach";
import { Experience } from "@/features/experience/components/Experience";
import { HeroSection } from "@/features/hero/components/HeroSection";
import { FeaturedProjects } from "@/features/projects/components/FeaturedProjects";
import { TechnicalSkills } from "@/features/skills/components/TechnicalSkills";

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: experience.title,
  url: `${siteConfig.url}/`,
  alumniOf: { "@type": "CollegeOrUniversity", name: "Royal University of Phnom Penh" },
  sameAs: [profile.links.github, profile.links.linkedin],
};

export default function HomePage() {
  return (
    <PageTransition>
      <div className="min-h-screen">
        <script
          type="application/ld+json"
          // Escape "<" so the payload can never close the script tag.
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <Navigation />
        <main id="main">
          <HeroSection />
          <AboutMe />
          <Experience />
          <FeaturedProjects />
          <TechnicalSkills />
          <EducationArchive />
          <EngineeringApproach />
          <Contact />
        </main>
        <Footer />
      </div>
    </PageTransition>
  );
}
