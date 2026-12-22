"use client";

import { usePathname } from "next/navigation";

/** Shows the requested path on the 404 page. */
export const CurrentPath = ({ className }: { className?: string }) => (
  <span className={className}>{usePathname()}</span>
);
