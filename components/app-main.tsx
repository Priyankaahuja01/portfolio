"use client";

import { usePathname } from "next/navigation";
import { isImmersiveRoute } from "@/lib/immersive";

/**
 * Wraps the page content. On immersive routes it drops the lg:pl-72 gutter
 * the global rail normally occupies, so the case study fills the screen.
 */
export function AppMain({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const immersive = isImmersiveRoute(pathname);
  return (
    <main
      id="main"
      className={immersive ? "min-h-screen" : "min-h-screen lg:pl-72"}
    >
      {children}
    </main>
  );
}
