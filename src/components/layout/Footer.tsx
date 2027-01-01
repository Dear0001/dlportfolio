import { profile } from "@/data/profile";

export const Footer = () => (
  <footer data-tone="dark" className="dusk border-t bg-background text-foreground">
    <div className="shell flex flex-col gap-2 py-8 text-sm text-muted-foreground sm:flex-row sm:justify-between">
      <p>
        © {new Date().getFullYear()} {profile.name}
      </p>
      <p>Built with Next.js, TypeScript and Three.js.</p>
    </div>
  </footer>
);
