"use client";

import Image from "next/image";
import { useState } from "react";

import { Link } from "@/components/ui/link";
import { JAR_FLAVOUR_IMAGES, JAR_FLAVOURS, jarSize } from "@/lib/flavours";
import type { ShopProduct } from "@/lib/flavours";
import { useReveal } from "@/lib/flavours/client";

interface JarsClientProps {
  jars: ShopProduct[];
}

export function JarsClient({ jars }: JarsClientProps) {
  const [hovered, setHovered] = useState<string | null>(JAR_FLAVOURS[0]?.slug ?? null);
  const byHandle = new Map(jars.map((jar) => [jar.handle, jar]));
  const jarFlavours = JAR_FLAVOURS;
  const active = jarFlavours.find((item) => item.slug === hovered) ?? jarFlavours[0];

  useReveal(0.12);

  const groups = ["50g", "100g"] as const;

  return (
    <div
      className="w-full overflow-x-clip transition-colors duration-700"
      style={{ backgroundColor: active.bg, color: active.ink }}
    >
      <section className="relative -mt-16 overflow-hidden px-5 pt-28 pb-8 md:px-10 md:pt-40 md:pb-16">
        <div aria-hidden="true" className="grain pointer-events-none absolute inset-0" />
        <h1 className="relative font-semibold uppercase">
          <span className="text-sm tracking-[0.28em] opacity-70 md:hidden">Jars</span>
          <span
            key={active.slug}
            className="animate-roll-in hidden text-[11vw] leading-[0.82] tracking-[-0.04em] md:block"
          >
            {active.name}
          </span>
        </h1>
      </section>

      {groups.map((group) => (
        <section key={group} className="scroll-mt-24 px-5 pb-20 md:px-10">
          <h2 className="pb-6 text-sm font-semibold tracking-[0.28em] uppercase opacity-70">
            {group}
          </h2>
          <div className="grid gap-3 md:grid-cols-3">
            {jarFlavours
              .filter((item) => jarSize(item.jarHandle) === group)
              .map((item) => {
                const jar = byHandle.get(item.jarHandle ?? "");
                return (
                  <Link
                    key={item.slug}
                    href={jar ? `/products/${jar.handle}` : "/jars"}
                    prefetch={true}
                    data-reveal
                    onPointerEnter={() => setHovered(item.slug)}
                    onFocus={() => setHovered(item.slug)}
                    className="reveal group relative flex min-w-0 flex-col overflow-hidden rounded-3xl transition-transform duration-500 hover:-translate-y-2"
                    style={{ backgroundColor: item.deep, color: item.ink }}
                  >
                    <span className="relative block aspect-square w-full shrink-0 overflow-hidden">
                      <Image
                        src={JAR_FLAVOUR_IMAGES[item.jarHandle ?? ""] ?? item.image}
                        alt={`${item.name} jar`}
                        width={1000}
                        height={1000}
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    </span>
                    <span className="flex min-h-[5.5rem] flex-1 items-center justify-between gap-3 px-6 py-5">
                      <span className="min-w-0 text-2xl leading-[1.02] font-semibold tracking-[-0.03em] break-words uppercase md:text-3xl">
                        {item.name}
                      </span>
                      <span className="min-w-0 text-right text-base leading-snug font-semibold break-words md:text-lg">
                        {jar ? jar.price : ""} · {group}
                      </span>
                    </span>
                  </Link>
                );
              })}
          </div>
        </section>
      ))}
    </div>
  );
}
