"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

import { Link } from "@/components/ui/link";

const LINKS = [
  { href: "/", label: "Assorted" },
  { href: "/jars", label: "Jars" },
] as const;

function CategoriesInner() {
  const pathname = usePathname();
  return (
    <>
      <Link
        className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center shrink-0"
        href="/"
        aria-label="Brewvine home"
      >
        <Image
          src="/brewvine-logo-white.svg"
          alt="Brewvine"
          width={106}
          height={20}
          sizes="100vw"
          className="h-5 w-auto"
          priority
        />
      </Link>
      <div className="flex items-center gap-3 md:gap-8">
        {LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={
              pathname === link.href
                ? "text-[10px] font-semibold tracking-[0.14em] uppercase md:text-[11px] md:tracking-[0.2em]"
                : "text-[10px] tracking-[0.14em] uppercase opacity-60 transition-opacity hover:opacity-100 md:text-[11px] md:tracking-[0.2em]"
            }
          >
            {link.label}
          </Link>
        ))}
      </div>
    </>
  );
}

export function NavCategories() {
  return (
    <Suspense fallback={null}>
      <CategoriesInner />
    </Suspense>
  );
}
