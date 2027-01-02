import { Download, Github, Linkedin } from "lucide-react";
import { profile } from "@/data/profile";
import { ContactForm } from "./ContactForm";

const linkClass =
  "inline-flex items-center gap-2 py-1.5 font-medium underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-foreground";

/** Every way to get in touch, at the end of the terrace with the sea beyond. */
export const Contact = () => (
  <section
    id="contact"
    aria-labelledby="contact-title"
    data-stop="farewell"
    className="room scroll-mt-16 overflow-x-clip bg-[linear-gradient(transparent,hsl(var(--background))_9rem)] text-foreground lg:flex lg:min-h-[100svh] lg:scroll-mt-0 lg:items-center"
  >
    <div className="shell grid gap-14 pb-20 pt-40 md:pb-28 lg:grid-cols-12 lg:items-center lg:gap-10">
      <div data-reveal-stagger className="shaded sunlit min-w-0 lg:col-span-6">
        <h2
          id="contact-title"
          className="display text-4xl md:text-6xl lg:text-[clamp(3rem,4.5vw,4.25rem)]"
        >
          Let&apos;s build something reliable.
        </h2>
        <p className="mt-6 max-w-[46ch] text-lg leading-relaxed">
          For roles, collaboration or questions about my work, email is the fastest way to reach me.
        </p>
        <a
          href={`mailto:${profile.email}`}
          className="mt-8 inline-block break-all text-xl font-semibold text-primary underline decoration-primary/40 underline-offset-[6px] transition-colors hover:decoration-primary sm:text-2xl"
        >
          {profile.email}
        </a>

        <ul className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-[15px]">
          <li>
            <a href={profile.links.github} target="_blank" rel="noopener noreferrer" className={linkClass}>
              <Github className="h-4 w-4" aria-hidden="true" />
              GitHub
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </li>
          <li>
            <a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer" className={linkClass}>
              <Linkedin className="h-4 w-4" aria-hidden="true" />
              LinkedIn
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </li>
          {profile.cv && (
            <li>
              <a href={profile.cv} download className={linkClass}>
                <Download className="h-4 w-4" aria-hidden="true" />
                Download CV (PDF)
              </a>
            </li>
          )}
        </ul>
      </div>

      <div data-reveal className="min-w-0 rounded-md border bg-card p-6 sm:p-8 lg:col-span-5 lg:col-start-8">
        <ContactForm />
      </div>
    </div>
  </section>
);
