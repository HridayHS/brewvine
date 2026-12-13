"use client";

import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

import { Link } from "@/components/ui/link";

const CATEGORIES = ["ALL", "SACHETS", "JARS"] as const;

function CategoriesInner() {
  const pathname = usePathname();
  const params = useSearchParams();
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const isProduct = pathname.startsWith("/products/");
  const active = pathname === "/" ? (params.get("tab") ?? "ALL") : null;
  return (
    <>
      <Link
        className={`absolute left-1/2 top-5 flex -translate-x-1/2 items-center shrink-0 transition-opacity duration-300 md:top-1/2 md:-translate-y-1/2 ${
          open
            ? "pointer-events-none opacity-0 md:pointer-events-auto md:opacity-100"
            : "opacity-100"
        }`}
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
        <button
          type="button"
          aria-label={open ? "Close categories" : "Open categories"}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className="flex size-8 shrink-0 items-center justify-center text-2xl font-light leading-none"
        >
          <span
            className={`inline-block transition-transform duration-300 ${open ? "rotate-45" : ""}`}
          >
            +
          </span>
        </button>
      )}
      <div
        className={`flex items-center justify-start gap-3 overflow-hidden transition-all duration-300 md:gap-8 ${
          open
            ? "max-w-[300px] opacity-100 md:max-w-[420px]"
            : "pointer-events-none max-w-0 opacity-0"
        }`}
      >
        {CATEGORIES.map((name) => (
          <Link
            key={name}
            href={`/?tab=${name}`}
            className={
              active === name
                ? "whitespace-nowrap text-[10px] font-semibold tracking-[0.12em] md:tracking-[0.2em] text-foreground md:text-xs"
                : "whitespace-nowrap text-[10px] tracking-[0.12em] md:tracking-[0.2em] text-muted-foreground transition-colors hover:text-foreground md:text-xs"
            }
          >
            {name}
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
