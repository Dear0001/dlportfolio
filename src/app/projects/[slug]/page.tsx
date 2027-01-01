import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Footer } from "@/components/layout/Footer";
import { LoadingScreen } from "@/components/layout/LoadingScreen";
import { Navigation } from "@/components/layout/Navigation";
import { PageTransition } from "@/components/motion/PageTransition";
import { siteConfig } from "@/config/site";
import { profile } from "@/data/profile";
import { CaseStudySkeleton } from "@/features/projects/components/CaseStudySkeleton";
import { ProjectCaseStudy } from "@/features/projects/components/ProjectCaseStudy";
import { getCaseStudy } from "@/features/projects/data/caseStudies";
import { getProject, projects } from "@/features/projects/data/projects";

// Only the projects in the data file exist; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};

  const title = `${project.name} case study | ${profile.name}`;
  const path = `/projects/${project.slug}`;
  // Share the product's own screenshot when there is one.
  const hero = getCaseStudy(slug)?.hero;
  const image = hero
    ? { url: hero.src, width: hero.width, height: hero.height, alt: hero.alt }
    : siteConfig.ogImage;
  return {
    title,
    description: project.summary,
    alternates: { canonical: path },
    openGraph: {
      type: "article",
      url: path,
      title,
      description: project.summary,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: project.summary,
      images: [image.url],
    },
  };
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const index = projects.findIndex((p) => p.slug === slug);
  if (index === -1) notFound();
  const project = projects[index];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.name,
    description: project.summary,
    url: `${siteConfig.url}/projects/${project.slug}`,
    ...(project.url && { sameAs: project.url }),
    keywords: project.stack.join(", "),
    author: { "@type": "Person", name: profile.name, url: `${siteConfig.url}/` },
  };

  return (
    <PageTransition key={project.slug}>
      <div className="min-h-screen">
        <LoadingScreen>
          <CaseStudySkeleton project={project} study={getCaseStudy(project.slug)} />
        </LoadingScreen>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
        <Navigation />
        <main id="main">
          <ProjectCaseStudy
            project={project}
            study={getCaseStudy(project.slug)}
            previous={projects[index - 1]}
            next={projects[index + 1]}
          />
        </main>
        <Footer />
      </div>
    </PageTransition>
  );
}
