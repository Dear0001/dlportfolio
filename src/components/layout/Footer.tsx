import { profile } from "@/data/profile";

export const Footer = () => (
  <footer className="dusk border-t bg-background text-foreground">
    <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-8 text-sm text-muted-foreground sm:flex-row sm:justify-between sm:px-8">
      <p>
        © {new Date().getFullYear()} {profile.name}
      </p>
      <p>Built with Next.js, TypeScript and Tailwind CSS.</p>
    </div>
  </footer>
);
