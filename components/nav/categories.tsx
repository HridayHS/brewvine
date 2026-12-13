"use client";

import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { Suspense } from "react";

import { Link } from "@/components/ui/link";

const LINKS = [
  { href: "/", label: "Assorted" },
  { href: "/jars", label: "Jars" },
] as const;

function CategoriesInner() {
  const pathname = usePathname();
  const router = useRouter();
  const isProduct = pathname.startsWith("/products/");
  return (
    <>
      <Link
        className="absolute left-1/2 top-5 flex -translate-x-1/2 items-center shrink-0 md:top-1/2 md:-translate-y-1/2"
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
      {isProduct ? (
        <button
          type="button"
          aria-label="Back"
          onClick={() => router.push("/")}
          className="flex size-8 shrink-0 cursor-pointer items-center justify-center text-xl font-light leading-none"
        >
          <span aria-hidden="true">‹</span>
        </button>
      ) : (
        <div className="flex items-center gap-5 md:gap-8">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`${link.href === "/" ? "hidden sm:inline " : ""}${
                pathname === link.href
                  ? "text-[11px] font-semibold tracking-[0.2em] uppercase"
                  : "text-[11px] tracking-[0.2em] uppercase opacity-60 transition-opacity hover:opacity-100"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}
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
