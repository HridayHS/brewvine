"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

import { Link } from "@/components/ui/link";
import { FLAVOURS, JAR_CUTOUTS } from "@/lib/flavours";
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
      <section className="relative -mt-16 overflow-hidden px-5 pt-32 pb-16 md:px-10 md:pt-40">
        <div aria-hidden="true" className="grain pointer-events-none absolute inset-0" />
        <h1
          key={active.slug}
          className="animate-roll-in relative text-[16vw] leading-[0.82] font-semibold tracking-[-0.04em] uppercase md:text-[11vw]"
        >
          {active.name}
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
                    className="reveal group relative grid gap-3 overflow-hidden rounded-3xl p-7 transition-transform duration-500 hover:-translate-y-2"
                    style={{ backgroundColor: item.deep, color: item.ink }}
                  >
                    <span
                      aria-hidden="true"
                      className="absolute -top-16 -right-16 size-56 rounded-full blur-3xl transition-transform duration-700 group-hover:scale-150"
                      style={{ backgroundColor: `${item.accent}44` }}
                    />
                    <span className="relative min-h-[2.1em] text-4xl leading-[1.02] font-semibold tracking-[-0.03em] uppercase">
                      {item.name}
                    </span>
                    <span className="relative mx-auto flex h-72 w-full items-end justify-center overflow-hidden md:h-80">
                      <Image
                        src={JAR_CUTOUTS[item.jarHandle ?? ""] ?? item.image}
                        alt={`${item.name} jar`}
                        width={900}
                        height={900}
                        sizes="100vw"
                        className="h-full w-auto max-w-none flex-none object-contain object-bottom drop-shadow-[0_30px_35px_rgb(0_0_0/0.4)] transition-transform duration-700 ease-out group-hover:-translate-y-4 group-hover:rotate-[-3deg] group-hover:scale-105"
                      />
                    </span>
                    <span className="relative text-lg font-semibold">
                      {jar ? jar.price : ""} · {group.label}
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
