import Link from "next/link";
import { CurrentPath } from "@/components/layout/CurrentPath";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="max-w-md">
        <p className="font-mono text-sm text-muted-foreground">404 Not Found</p>
        <h1 className="mt-3 font-display text-4xl font-semibold">
          This page doesn&apos;t exist.
        </h1>
        <p className="mt-3 text-muted-foreground">
          The address <CurrentPath className="font-mono text-foreground" /> isn&apos;t part of this site.
        </p>
        <Link href="/" className="text-link mt-6 inline-block">
          Go to the homepage
        </Link>
      </div>
    </main>
  );
}
