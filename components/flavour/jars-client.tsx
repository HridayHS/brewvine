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
    { label: "50g jars", size: "50-gms" },
    { label: "100g jars", size: "100-gms" },
  ];

  return (
    <div
      className="w-full overflow-x-clip transition-colors duration-700"
      style={{ backgroundColor: active.bg, color: active.ink }}
    >
      <section className="relative -mt-16 overflow-hidden px-5 pt-32 pb-16 md:px-10 md:pt-40">
        <div aria-hidden="true" className="grain pointer-events-none absolute inset-0" />
        <p className="relative text-[11px] font-semibold tracking-[0.28em] uppercase">
          Six flavours · two sizes
        </p>
        <h1 className="relative mt-4 text-[18vw] leading-[0.82] font-semibold tracking-[-0.04em] uppercase md:text-[13vw]">
          The jars
        </h1>
        <p key={active.slug} className="animate-roll-in relative mt-6 max-w-md text-xl font-medium">
          {active.name} — {active.notes}
        </p>
      </section>

      {groups.map((group) => (
        <section key={group.size} className="px-5 pb-20 md:px-10">
          <h2 className="pb-6 text-[11px] font-semibold tracking-[0.28em] uppercase opacity-70">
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
                    <span className="relative text-4xl font-semibold tracking-[-0.03em] uppercase">
                      {item.name}
                    </span>
                    <span className="relative text-sm opacity-80">{item.notes}</span>
                    <span className="relative mx-auto aspect-square w-full max-w-80">
                      <Image
                        src={JAR_CUTOUTS[item.jarHandle ?? ""] ?? item.image}
                        alt={`${item.name} jar`}
                        fill
                        sizes="100vw"
                        className="object-contain drop-shadow-[0_30px_35px_rgb(0_0_0/0.4)] transition-transform duration-700 ease-out group-hover:-translate-y-4 group-hover:rotate-[-3deg] group-hover:scale-105"
                      />
                    </span>
                    <span className="relative flex items-center justify-between">
                      <span className="text-lg font-semibold">{jar ? jar.price : ""}</span>
                      <span
                        className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold tracking-wide uppercase transition-transform duration-300 group-hover:scale-105"
                        style={{ backgroundColor: item.ink, color: item.deep }}
                      >
                        Get it →
                      </span>
                    </span>
                  </Link>
                );
              })}
          </div>
        </section>
      ))}

      <section className="px-5 pb-28 md:px-10">
        <Link
          href="/"
          prefetch={true}
          className="group relative grid gap-8 overflow-hidden rounded-3xl p-8 transition-colors duration-700 md:grid-cols-2 md:items-center md:p-12"
          style={{ backgroundColor: active.deep, color: active.ink }}
        >
          <span aria-hidden="true" className="grain pointer-events-none absolute inset-0" />
          <span className="relative grid gap-5">
            <span className="text-5xl leading-[0.9] font-semibold tracking-[-0.03em] uppercase md:text-7xl">
              Not sure yet?
              <br />
              Taste all ten.
            </span>
            <span className="text-base opacity-80">
              30 sachets · 3 of every flavour · no added sugar
            </span>
            <span
              className="inline-flex w-fit items-center gap-3 rounded-full px-7 py-4 text-sm font-semibold tracking-wide uppercase transition-transform duration-300 group-hover:scale-105"
              style={{ backgroundColor: active.ink, color: active.deep }}
            >
              Get the box →
            </span>
          </span>
          <span className="relative block h-56 w-full md:h-80" aria-hidden="true">
            {FLAVOURS.map((item, index) => {
              const offset = index - (FLAVOURS.length - 1) / 2;
              return (
                <span
                  key={item.slug}
                  className="absolute bottom-0 aspect-[1/2] h-full"
                  style={{
                    left: `calc(50% + ${offset * 8.5}%)`,
                    transform: `translateX(-50%) translateY(${Math.abs(offset) * 6}px) rotate(${offset * 4}deg)`,
                    zIndex: 10 - Math.round(Math.abs(offset)),
                  }}
                >
                  <Image
                    src={item.image}
                    alt=""
                    fill
                    sizes="100vw"
                    className="object-contain drop-shadow-[0_24px_28px_rgb(0_0_0/0.45)] transition-transform duration-500 ease-out group-hover:-translate-y-3"
                  />
                </span>
              );
            })}
          </span>
        </Link>
      </section>
    </div>
  );
}
