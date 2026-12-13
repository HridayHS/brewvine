"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

import { Link } from "@/components/ui/link";
import { FLAVOURS, JAR_FLAVOUR_IMAGES } from "@/lib/flavours";
import type { ShopProduct } from "@/lib/flavours";

interface JarsClientProps {
  jars: ShopProduct[];
}

export function JarsClient({ jars }: JarsClientProps) {
  const [hovered, setHovered] = useState<string | null>("vanillatte");
  const byHandle = new Map(jars.map((jar) => [jar.handle, jar]));
  const jarFlavours = FLAVOURS.filter((item) => item.jarHandle);
  const active = jarFlavours.find((item) => item.slug === hovered) ?? jarFlavours[0];

  useEffect(() => {
    const nodes = document.querySelectorAll("[data-reveal]");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) entry.target.classList.add("is-revealed");
        }
      },
      { threshold: 0.12 },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  const groups = [
    { label: "50g", size: "50-gms" },
    { label: "100g", size: "100-gms" },
  ];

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
        <section key={group.size} className="scroll-mt-24 px-5 pb-20 md:px-10">
          <h2 className="pb-6 text-sm font-semibold tracking-[0.28em] uppercase opacity-70">
            {group.label}
          </h2>
          <div className="grid gap-3 md:grid-cols-3">
            {jarFlavours
              .filter((item) => item.jarHandle?.includes(group.size))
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
                        sizes="100vw"
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    </span>
                    <span className="flex min-h-[5.5rem] flex-1 items-center justify-between gap-3 px-6 py-5">
                      <span className="min-w-0 text-2xl leading-[1.02] font-semibold tracking-[-0.03em] break-words uppercase md:text-3xl">
                        {item.name}
                      </span>
                      <span className="min-w-0 text-right text-base leading-snug font-semibold break-words md:text-lg">
                        {jar ? jar.price : ""} · {group.label}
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
