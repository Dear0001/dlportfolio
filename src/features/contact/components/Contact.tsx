import { Download, Github, Linkedin } from "lucide-react";
import { Section } from "@/components/shared/Section";
import { profile } from "@/data/profile";
import { ContactForm } from "./ContactForm";

export const Contact = () => (
  <Section
    id="contact"
    title="Contact"
    intro="For roles, collaboration or questions about my work, email is the fastest way to reach me."
  >
    <a
      href={`mailto:${profile.email}`}
      className="break-all font-display text-3xl font-semibold text-primary underline decoration-primary/30 underline-offset-[6px] hover:decoration-primary sm:text-4xl"
    >
      {profile.email}
    </a>

    <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-3 text-[15px]">
      <li>
        <a href={profile.links.github} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground">
          <Github className="h-4 w-4" aria-hidden="true" />
          github.com/Dear0001
        </a>
      </li>
      <li>
        <a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground">
          <Linkedin className="h-4 w-4" aria-hidden="true" />
          LinkedIn
        </a>
      </li>
      <li>
        <a href={profile.cv} download="Phea-Dalen-CV.pdf" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground">
          <Download className="h-4 w-4" aria-hidden="true" />
          Download CV (PDF)
        </a>
      </li>
    </ul>

    <ContactForm />
  </Section>
);
