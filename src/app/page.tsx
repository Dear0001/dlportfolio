import type { Viewport } from "next";
import { Footer } from "@/components/layout/Footer";
import { LoadingScreen } from "@/components/layout/LoadingScreen";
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
import { HeroSkeleton } from "@/features/hero/components/HeroSkeleton";
import { BoatJourney } from "@/features/journey/components/BoatJourney";
import { PersonalJourney } from "@/features/journey/components/PersonalJourney";
import { FeaturedProjects } from "@/features/projects/components/FeaturedProjects";
import { TechnicalSkills } from "@/features/skills/components/TechnicalSkills";

// Match the browser chrome to the sky the page opens on.
export const viewport: Viewport = { themeColor: scenes.entrance.zenith };

// Without scripts the sky cannot follow the page, so each scene paints its own.
const noScriptStyles = ["journey", "engineering", "projects", "destination"]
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
        <LoadingScreen>
          <HeroSkeleton />
        </LoadingScreen>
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
        <main id="main" className="overflow-x-clip">
          <div data-chapter="entrance">
            <CinematicScene scene="entrance" tone="dark">
              <HeroSection />
            </CinematicScene>
          </div>
          <SceneTransition long />
          <div id="journey" data-chapter="journey">
            <CinematicScene scene="journey" tone="light">
              <PersonalJourney />
              <AboutMe />
            </CinematicScene>
          </div>
          <SceneTransition tone="dark" />
          <div data-chapter="engineering">
            <CinematicScene scene="engineering" tone="dark">
              {/* Room to sail in under the cliff before the words begin. */}
              <div aria-hidden="true" className="hidden h-[60svh] live:block lg:block motion-reduce:lg:hidden" />
              <Experience />
              {/* The mist closes in again for the parts that are mostly reading. */}
              <div className="bg-[linear-gradient(transparent,hsl(var(--background)/0.72)_30svh,hsl(var(--background)/0.72)_calc(100%-30svh),transparent)]">
                <div data-stop="quiet" />
                <TechnicalSkills />
                <EducationArchive />
                <EngineeringApproach />
                <div data-stop="quiet-end" />
              </div>
            </CinematicScene>
          </div>
          <SceneTransition long />
          <div data-chapter="projects">
            <CinematicScene scene="projects" tone="dark">
              <FeaturedProjects />
            </CinematicScene>
          </div>
          <SceneTransition tone="light" />
          <div data-chapter="destination">
            <CinematicScene scene="destination" tone="light">
              <ClosingScene />
              <Contact />
            </CinematicScene>
          </div>
        </main>
        <Footer />
        <BoatJourney />
      </div>
    </PageTransition>
  );
}
