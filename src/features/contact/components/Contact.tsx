import { Download, Github, Linkedin } from "lucide-react";
import { profile } from "@/data/profile";
import { ContactForm } from "./ContactForm";

const linkClass =
  "inline-flex items-center gap-2 py-1.5 text-muted-foreground transition-colors hover:text-foreground";

/** Every way to get in touch, directly under the closing photograph. */
export const Contact = () => (
  <section
    id="contact"
    aria-labelledby="contact-title"
    data-tone="dark"
    className="dusk scroll-mt-16 bg-background text-foreground"
  >
    <div className="shell grid gap-14 py-20 md:py-28 lg:grid-cols-12 lg:gap-10">
      <div data-reveal className="min-w-0 lg:col-span-7">
        <h2
          id="contact-title"
          className="display text-4xl md:text-6xl"
        >
          Let&apos;s build something reliable.
        </h2>
        <p className="mt-6 max-w-[46ch] text-lg leading-relaxed text-muted-foreground">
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

      <div data-reveal className="min-w-0 lg:col-span-5">
        <ContactForm />
      </div>
    </div>
  </section>
);
