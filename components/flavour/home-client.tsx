"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { Link } from "@/components/ui/link";
import { FLAVOURS, JAR_CUTOUTS } from "@/lib/flavours";
import type { ShopProduct } from "@/lib/flavours";

interface HomeClientProps {
  assorted: ShopProduct | null;
  jars: ShopProduct[];
}

export function HomeClient({ assorted, jars }: HomeClientProps) {
  const [active, setActive] = useState(5);
  const [touched, setTouched] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const heroRef = useRef<HTMLElement>(null);
  const flavour = FLAVOURS[active];

  useEffect(() => {
    if (touched) return;
    const id = setInterval(() => setActive((value) => (value + 1) % FLAVOURS.length), 3600);
    return () => clearInterval(id);
  }, [touched]);

  useEffect(() => {
    const nodes = document.querySelectorAll("[data-reveal]");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) entry.target.classList.add("is-revealed");
        }
      },
      { threshold: 0.15 },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  function pick(index: number) {
    setTouched(true);
    setActive(index);
  }

  const jarByHandle = new Map(jars.map((jar) => [jar.handle, jar]));

  return (
    <div className="w-full overflow-x-clip bg-black text-white">
      {/* HERO — the flavour is the interface */}
      <section
        ref={heroRef}
        aria-label="Assorted sachet box, ten flavours"
        className="relative -mt-16 flex min-h-svh flex-col overflow-hidden transition-colors duration-700 ease-out"
        onPointerMove={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          setTilt({
            x: (event.clientX - rect.left) / rect.width - 0.5,
            y: (event.clientY - rect.top) / rect.height - 0.5,
          });
        }}
        style={{ backgroundColor: flavour.bg, color: flavour.ink }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-all duration-700"
          style={{
            background: `radial-gradient(60% 50% at ${50 + tilt.x * 30}% ${30 + tilt.y * 20}%, ${flavour.accent}55, transparent 70%), radial-gradient(80% 60% at 50% 115%, ${flavour.deep}, transparent 75%)`,
          }}
        />
        <div aria-hidden="true" className="grain pointer-events-none absolute inset-0" />

        <div className="relative z-10 flex items-start justify-between px-5 pt-20 md:pt-24 text-[11px] font-semibold tracking-[0.28em] uppercase md:px-10">
          <p>
            Flavoured
            <br />
            instant coffee
          </p>
          <p className="text-right">
            10 flavours
            <br />
            30 sachets
          </p>
        </div>

        <div className="relative z-10 grid flex-1 place-items-center px-5">
          <h1 className="pointer-events-none absolute inset-x-0 top-[13%] md:top-[15%] z-0 text-[14vw] leading-[0.82] font-semibold tracking-[-0.04em] uppercase select-none md:text-[10vw]">
            {flavour.name.split(" ").map((word, wordIndex) => (
              <span
                key={word}
                className={
                  wordIndex % 2 === 0 ? "block text-left pl-[5vw]" : "block pr-[5vw] text-right"
                }
              >
                {word}
              </span>
            ))}
          </h1>

          {/* Sachet fan */}
          <div
            className="relative z-10 mt-[20vh] h-[40svh] w-full md:mt-[8vh] md:h-[46svh]"
            role="tablist"
            aria-label="Choose a flavour"
          >
            {FLAVOURS.map((item, index) => {
              const offset = index - active;
              const distance = Math.abs(offset);
              const spread = Math.sign(offset) * Math.pow(distance, 0.78) * 6.4;
              const rotate = Math.sign(offset) * Math.min(distance * 4.5, 24);
              return (
                <button
                  key={item.slug}
                  type="button"
                  role="tab"
                  aria-selected={index === active}
                  aria-label={item.name}
                  onClick={() => pick(index)}
                  onFocus={() => pick(index)}
                  onPointerEnter={() => pick(index)}
                  className="group absolute bottom-0 left-1/2 aspect-[1/2] h-full cursor-pointer outline-none"
                  style={{
                    filter:
                      index === active
                        ? "drop-shadow(0 40px 50px rgb(0 0 0 / 0.45))"
                        : "drop-shadow(0 18px 24px rgb(0 0 0 / 0.3)) saturate(0.85)",
                    transform: `translateX(calc(-50% + ${spread}vw + ${tilt.x * (index === active ? 14 : 6)}px)) translateY(${Math.min(distance * 12, 64) + (index === active ? -18 : 0)}px) rotate(${rotate + tilt.x * 4}deg) scale(${index === active ? 1.14 : Math.max(1 - distance * 0.03, 0.72)})`,
                    transition:
                      "transform 650ms cubic-bezier(0.22, 1.4, 0.36, 1), filter 400ms ease",
                    zIndex: 20 - distance,
                  }}
                >
                  <Image
                    src={item.image}
                    alt={`${item.name} sachet`}
                    fill
                    sizes="100vw"
                    priority={index === 5}
                    className="object-contain"
                  />
                </button>
              );
            })}
          </div>
        </div>

        <div className="relative z-20 grid gap-5 px-5 pb-8 md:grid-cols-3 md:items-end md:px-10">
          <div>
            <p className="font-mono text-xs tracking-widest">
              {String(active + 1).padStart(2, "0")} / 10
            </p>
            <p key={flavour.slug} className="animate-roll-in mt-1 text-lg font-medium">
              {flavour.notes}
            </p>
            <div className="mt-4 flex gap-1.5">
              {FLAVOURS.map((item, index) => (
                <button
                  key={item.slug}
                  type="button"
                  aria-label={`Show ${item.name}`}
                  onClick={() => pick(index)}
                  className="h-1 cursor-pointer rounded-full transition-all duration-500"
                  style={{
                    backgroundColor: flavour.ink,
                    opacity: index === active ? 1 : 0.3,
                    width: index === active ? 32 : 12,
                  }}
                />
              ))}
            </div>
          </div>
          <p className="hidden text-center text-[11px] font-semibold tracking-[0.28em] uppercase md:block">
            No added sugar · 100% Arabica
          </p>
          <div className="flex md:justify-end">
            {assorted ? (
              <Link
                href={`/products/${assorted.handle}`}
                prefetch={true}
                className="group inline-flex items-center gap-3 rounded-full px-7 py-4 text-sm font-semibold tracking-wide uppercase transition-transform duration-300 hover:scale-105 active:scale-95"
                style={{ backgroundColor: flavour.ink, color: flavour.bg }}
              >
                Get the box · {assorted.price}
                <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
                  →
                </span>
              </Link>
            ) : null}
          </div>
        </div>
      </section>

      {/* MARQUEE */}
      <div
        aria-hidden="true"
        className="overflow-hidden py-3 transition-colors duration-700"
        style={{ backgroundColor: flavour.ink, color: flavour.bg }}
      >
        <div className="marquee flex w-max gap-0 text-sm font-semibold tracking-[0.3em] whitespace-nowrap uppercase">
          {[0, 1].map((copy) => (
            <span key={copy} className="flex">
              {FLAVOURS.map((item) => (
                <span key={item.slug} className="px-6">
                  {item.name} ✦
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      {/* THE BOX */}
      <section className="grid gap-10 px-5 py-24 md:grid-cols-2 md:items-center md:px-10 md:py-36">
        <div data-reveal className="reveal relative">
          <div
            aria-hidden="true"
            className="absolute -inset-8 rounded-full blur-3xl transition-colors duration-700"
            style={{ backgroundColor: `${flavour.bg}66` }}
          />
          <Image
            src="/images/assorted-box.jpg"
            alt="Brewvine assorted sachet box, 30 sachets"
            width={1390}
            height={1270}
            sizes="100vw"
            className="relative w-full rounded-3xl object-cover"
          />
        </div>
        <div data-reveal className="reveal grid gap-8">
          <h2 className="text-6xl leading-[0.9] font-semibold tracking-[-0.03em] uppercase md:text-8xl">
            One box.
            <br />
            Ten moods.
          </h2>
          <p className="max-w-md text-lg text-white/70">
            Thirty sachets, three of every flavour. Tear one open, stir into hot or cold milk or
            water, and find the one that is yours.
          </p>
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-white/15 sm:grid-cols-4">
            {[
              ["30", "sachets"],
              ["10", "flavours"],
              ["0", "added sugar"],
              ["100%", "Arabica"],
            ].map(([value, label]) => (
              <div key={label} className="grid gap-1 bg-black p-5">
                <dt className="order-2 text-[11px] tracking-[0.2em] text-white/50 uppercase">
                  {label}
                </dt>
                <dd className="order-1 text-3xl font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
          {assorted ? (
            <div>
              <Link
                href={`/products/${assorted.handle}`}
                prefetch={true}
                className="inline-flex items-center gap-3 rounded-full bg-white px-7 py-4 text-sm font-semibold tracking-wide text-black uppercase transition-transform duration-300 hover:scale-105 active:scale-95"
              >
                Get the box · {assorted.price} →
              </Link>
            </div>
          ) : null}
        </div>
      </section>

      {/* FLAVOUR INDEX */}
      <section aria-label="All ten flavours" className="pb-24 md:pb-36">
        <h2 className="px-5 pb-10 text-[11px] font-semibold tracking-[0.28em] text-white/50 uppercase md:px-10">
          Pick your flavour
        </h2>
        <div>
          {FLAVOURS.map((item, index) => (
            <button
              key={item.slug}
              type="button"
              onClick={() => {
                pick(index);
                heroRef.current?.scrollIntoView({ behavior: "smooth" });
              }}
              className="group relative flex w-full cursor-pointer items-center gap-5 overflow-hidden px-5 py-4 text-left transition-[padding] duration-500 hover:py-7 md:gap-10 md:px-10"
              style={{ backgroundColor: item.bg, color: item.ink }}
            >
              <span className="font-mono text-xs">{String(index + 1).padStart(2, "0")}</span>
              <span className="flex-1 text-4xl font-semibold tracking-[-0.03em] uppercase transition-transform duration-500 group-hover:translate-x-3 md:text-7xl">
                {item.name}
              </span>
              <span className="hidden max-w-44 text-sm md:block">{item.notes}</span>
              <span className="relative hidden h-24 w-12 shrink-0 rotate-6 transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-125 sm:block md:h-32 md:w-16">
                <Image
                  src={item.image}
                  alt=""
                  fill
                  sizes="100vw"
                  className="object-contain drop-shadow-[0_16px_20px_rgb(0_0_0/0.35)]"
                />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* JARS TEASER */}
      <section className="grid gap-10 px-5 pb-28 md:px-10">
        <div data-reveal className="reveal flex flex-wrap items-end justify-between gap-6">
          <h2 className="text-6xl leading-[0.9] font-semibold tracking-[-0.03em] uppercase md:text-8xl">
            Found yours?
            <br />
            Get the jar.
          </h2>
          <Link
            href="/jars"
            prefetch={true}
            className="inline-flex items-center gap-3 rounded-full border border-white/30 px-7 py-4 text-sm font-semibold tracking-wide uppercase transition-all duration-300 hover:scale-105 hover:bg-white hover:text-black"
          >
            All jars →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          {FLAVOURS.filter((item) => item.jarHandle).map((item) => {
            const jar = jarByHandle.get(item.jarHandle ?? "");
            return (
              <Link
                key={item.slug}
                href={jar ? `/products/${jar.handle}` : "/jars"}
                prefetch={true}
                data-reveal
                className="reveal group relative grid gap-2 overflow-hidden rounded-3xl p-6"
                style={{ backgroundColor: item.bg, color: item.ink }}
              >
                <span className="text-2xl font-semibold tracking-tight uppercase md:text-4xl">
                  {item.name}
                </span>
                <span className="text-sm opacity-80">
                  {jar ? jar.price : ""} {item.jarHandle?.includes("50-gms") ? "· 50g" : "· 100g"}
                </span>
                <span className="relative mx-auto aspect-square w-full max-w-72">
                  <Image
                    src={JAR_CUTOUTS[item.jarHandle ?? ""] ?? item.image}
                    alt={`${item.name} jar`}
                    fill
                    sizes="100vw"
                    className="object-contain transition-transform duration-700 ease-out group-hover:-translate-y-3 group-hover:rotate-[-3deg] group-hover:scale-105"
                  />
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
