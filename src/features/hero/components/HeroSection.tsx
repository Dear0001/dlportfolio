import type { ReactNode } from "react";
import { Download, Github, Linkedin, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { profile } from "@/data/profile";

// The response body is real profile data, shown the way a backend engineer
// would read it.
const responseBody = {
  name: profile.name,
  role: "Backend Engineer",
  company: "FTB Bank",
  team: "Digital Engineering Development",
  stack: ["Java", "Spring Boot", "PostgreSQL", "Oracle"],
  alsoBuilds: ["Next.js", "TypeScript", "Hyperledger Fabric"],
  liveProducts: ["DL Typing", "DLNova", "DLTools"],
};

// Colour JSON keys and strings without pulling in a highlighter.
const JsonLine = ({ line }: { line: string }) => {
  const parts = line.split(/("(?:[^"\\]|\\.)*")(\s*:)?/g);
  const out: ReactNode[] = [];
  for (let i = 0; i < parts.length; i += 3) {
    const plain = parts[i];
    const quoted = parts[i + 1];
    const colon = parts[i + 2];
    if (plain) out.push(<span key={`p${i}`} className="text-panel-muted">{plain}</span>);
    if (quoted) {
      out.push(
        <span key={`q${i}`} className={colon ? "text-panel-key" : "text-panel-string"}>
          {quoted}
        </span>
      );
    }
    if (colon) out.push(<span key={`c${i}`} className="text-panel-muted">{colon}</span>);
  }
  return <>{out}</>;
};

const ApiPanel = () => {
  // Keep arrays of plain values on one line, like a compact API client.
  const lines = JSON.stringify(responseBody, null, 2)
    .replace(/\[\s+([^[\]{}]*?)\s+\]/g, (_, items: string) =>
      `[${items.split(/,\s+/).join(", ")}]`
    )
    .split("\n");

  return (
    <figure className="overflow-hidden rounded-lg bg-panel text-panel-foreground shadow-[0_24px_48px_-24px_hsl(var(--panel)/0.55)]">
      <figcaption className="sr-only">
        Profile summary shown as an API response: {profile.name}, Backend
        Engineer at FTB Bank, working with Java, Spring Boot, PostgreSQL and
        Oracle.
      </figcaption>
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 font-mono text-[13px]">
        <span>
          <span className="text-panel-key">GET</span>{" "}
          <span>/engineers/phea-dalen</span>
        </span>
        <span className="text-panel-muted">
          <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-status-live align-middle" />
          200 OK
        </span>
      </div>
      <pre
        aria-hidden="true"
        className="whitespace-pre-wrap break-words px-4 py-4 font-mono text-[12.5px] leading-6 sm:text-[13px]"
      >
        {lines.map((line, i) => {
          // Wrapped lines hang under the value, not at the left edge.
          const indent = line.length - line.trimStart().length;
          return (
            <div
              key={i}
              className="print-line"
              style={{
                animationDelay: `${300 + i * 45}ms`,
                paddingLeft: `${indent + 2}ch`,
                textIndent: "-2ch",
              }}
            >
              <JsonLine line={line.trimStart()} />
            </div>
          );
        })}
      </pre>
    </figure>
  );
};

export const HeroSection = () => (
  <section
    id="top"
    aria-labelledby="hero-title"
    className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 pt-28 sm:px-8 md:grid-cols-12 md:pb-28 md:pt-40"
  >
    <div className="min-w-0 md:col-span-7">
      <p className="text-muted-foreground">
        {profile.name}, {profile.roles.join(", ")}
      </p>
      <h1
        id="hero-title"
        className="mt-4 font-display text-[clamp(2.6rem,6.2vw,4.75rem)] font-semibold leading-[0.98] tracking-[-0.015em]"
      >
        {profile.headline}
      </h1>
      <p className="mt-6 max-w-[58ch] text-lg leading-relaxed text-muted-foreground">
        {profile.intro}
      </p>

      <div className="mt-8 flex flex-wrap gap-3">
        <Button asChild size="lg" className="px-6">
          <a href="#projects">Explore my work</a>
        </Button>
        <Button asChild size="lg" variant="outline" className="bg-transparent px-6">
          <a href="#contact">Contact me</a>
        </Button>
        <Button asChild size="lg" variant="ghost" className="px-4">
          <a href={profile.cv} download="Phea-Dalen-CV.pdf">
            <Download aria-hidden="true" />
            Download CV
            <span className="sr-only">(PDF)</span>
          </a>
        </Button>
      </div>

      <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm">
        <li>
          <a href={profile.links.github} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground">
            <Github className="h-4 w-4" aria-hidden="true" />
            GitHub
          </a>
        </li>
        <li>
          <a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground">
            <Linkedin className="h-4 w-4" aria-hidden="true" />
            LinkedIn
          </a>
        </li>
        <li>
          <a href={`mailto:${profile.email}`} className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground">
            <Mail className="h-4 w-4" aria-hidden="true" />
            {profile.email}
          </a>
        </li>
      </ul>
    </div>

    <div className="min-w-0 md:col-span-5">
      <ApiPanel />
    </div>
  </section>
);
