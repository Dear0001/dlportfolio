import type { Viewport } from "next";
import { Footer } from "@/components/layout/Footer";
import { Navigation } from "@/components/layout/Navigation";
import { PageTransition } from "@/components/motion/PageTransition";
import { CinematicScene } from "@/components/scene/CinematicScene";
import { HorizonStage } from "@/components/scene/HorizonStage";
import { SceneTransition } from "@/components/scene/SceneTransition";
import { scenes } from "@/components/scene/scenes";
import { siteConfig } from "@/config/site";
import { experience } from "@/data/experience";
import { profile } from "@/data/profile";
import { AboutMe } from "@/features/about/components/AboutMe";
import { ClosingScene } from "@/features/contact/components/ClosingScene";
import { Contact } from "@/features/contact/components/Contact";
import { EducationArchive } from "@/features/education/components/EducationArchive";
import { EngineeringApproach } from "@/features/engineering/components/EngineeringApproach";
import { Experience } from "@/features/experience/components/Experience";
import { HeroSection } from "@/features/hero/components/HeroSection";
import { PersonalJourney } from "@/features/journey/components/PersonalJourney";
import { FeaturedProjects } from "@/features/projects/components/FeaturedProjects";
import { TechnicalSkills } from "@/features/skills/components/TechnicalSkills";

// Match the browser chrome to the sky the page opens on.
export const viewport: Viewport = { themeColor: scenes["first-light"].zenith };

// Without scripts the sky cannot follow the page, so each scene paints its own.
const noScriptStyles = ["overcast", "dusk", "new-day"]
  .map((name) => {
    const look = scenes[name as keyof typeof scenes];
    return `[data-scene="${name}"]{background:linear-gradient(${look.zenith},${look.horizon})}`;
  })
  // The header cannot change colour either, so it stays at the top.
  .concat("header.fixed{position:absolute}")
  .join("");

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
        <noscript>
          <style>{noScriptStyles}</style>
        </noscript>
        <HorizonStage />
        <Navigation startsDark />
        <main id="main">
          <CinematicScene scene="first-light" tone="dark">
            <HeroSection />
          </CinematicScene>
          <SceneTransition long />
          <CinematicScene scene="overcast" tone="light">
            <PersonalJourney />
          </CinematicScene>
          <CinematicScene scene="clear" tone="light" surface="solid">
            <AboutMe />
            <Experience />
          </CinematicScene>
          <SceneTransition />
          <CinematicScene scene="dusk" tone="dark" surface="mixed">
            <FeaturedProjects />
          </CinematicScene>
          <SceneTransition />
          <CinematicScene scene="night" tone="dark" surface="solid">
            <TechnicalSkills />
            <EducationArchive />
            <EngineeringApproach />
          </CinematicScene>
          <SceneTransition />
          <CinematicScene scene="new-day" tone="light">
            <ClosingScene />
          </CinematicScene>
          <Contact />
        </main>
        <Footer />
      </div>
    </PageTransition>
  );
}
