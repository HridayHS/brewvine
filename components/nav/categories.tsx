"use client";

import { ChevronLeftIcon } from "lucide-react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { Suspense } from "react";

import { Link } from "@/components/ui/link";

function CategoriesInner() {
  const pathname = usePathname();
  const router = useRouter();
  const isProduct = pathname?.startsWith("/products/") ?? false;
  const link =
    pathname === "/jars" ? { href: "/", label: "Sachets" } : { href: "/jars", label: "Jars" };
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
      <div className="flex items-center">
        {isProduct ? (
          <button
            type="button"
            aria-label="Back"
            onClick={() => {
              if (window.history.length > 1) {
                router.back();
              } else {
                router.push("/");
              }
            }}
            className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-current/40 transition-colors hover:bg-white/10 active:scale-95"
          >
            <ChevronLeftIcon aria-hidden="true" className="size-5" />
          </button>
        ) : (
          <Link
            href={link.href}
            className="inline-flex h-9 cursor-pointer items-center rounded-full border border-current/40 px-4 text-[10px] font-semibold tracking-[0.14em] uppercase transition-colors hover:bg-white/10 active:scale-95 md:text-[11px] md:tracking-[0.2em]"
          >
            {link.label}
          </Link>
        )}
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
