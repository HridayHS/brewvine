"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";

interface NavShellProps {
  children: ReactNode;
}

export function NavShell({ children }: NavShellProps) {
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > window.innerHeight * 0.72);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      className={`sticky top-0 z-30 w-full pt-[env(safe-area-inset-top,0px)] text-white transition-colors duration-500 ${
        solid ? "bg-black" : "bg-black/25 backdrop-blur-md"
      }`}
      id="nav-outer"
    >
      {children}
    </nav>
  );
}
