"use client";

import { useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";

const never = () => () => {};

/**
 * Shows the requested path on the 404 page. That page is built once for every
 * wrong address, so the path is only known, and only added, in the browser.
 */
export const CurrentPath = ({ className }: { className?: string }) => {
  const pathname = usePathname();
  const inBrowser = useSyncExternalStore(never, () => true, () => false);
  return inBrowser ? <span className={className}>{pathname}</span> : null;
};
