"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

import { Link } from "@/components/ui/link";
import { FLAVOURS, JAR_CUTOUTS } from "@/lib/flavours";
import type { ShopProduct } from "@/lib/flavours";

interface HomeClientProps {
  assorted: ShopProduct | null;
  jars: ShopProduct[];
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function mixHex(from: string, to: string, amount: number) {
  const parse = (hex: string) => [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
  const start = parse(from);
  const end = parse(to);
  const mixed = start.map((channel, index) =>
    Math.round(channel + (end[index] - channel) * amount),
  );
  return `rgb(${mixed[0]} ${mixed[1]} ${mixed[2]})`;
}

export function HomeClient({ assorted, jars }: HomeClientProps) {
  const [pos, setPos] = useState(5);
  const [touched, setTouched] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [spacing, setSpacing] = useState(96);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const heroRef = useRef<HTMLElement>(null);
  const fanRef = useRef<HTMLDivElement>(null);
  const posRef = useRef(5);
  const rafRef = useRef(0);
  const dragRef = useRef<{
    lastTime: number;
    lastX: number;
    moved: number;
    pointerId: number;
    startPos: number;
    startX: number;
    velocity: number;
  } | null>(null);
  const suppressClickRef = useRef(false);
  const active = clamp(Math.round(pos), 0, FLAVOURS.length - 1);
  const flavour = FLAVOURS[active];
  const lower = clamp(Math.floor(pos), 0, FLAVOURS.length - 1);
  const upper = Math.min(lower + 1, FLAVOURS.length - 1);
  const blend = clamp(pos - lower, 0, 1);
  const colours = {
    accent: mixHex(FLAVOURS[lower].accent, FLAVOURS[upper].accent, blend),
    bg: mixHex(FLAVOURS[lower].bg, FLAVOURS[upper].bg, blend),
    deep: mixHex(FLAVOURS[lower].deep, FLAVOURS[upper].deep, blend),
    ink: mixHex(FLAVOURS[lower].ink, FLAVOURS[upper].ink, blend),
  };

  const moveTo = useCallback((value: number) => {
    posRef.current = value;
    setPos(value);
  }, []);

  const springTo = useCallback(
    (target: number, velocity = 0) => {
      cancelAnimationFrame(rafRef.current);
      let current = posRef.current;
      let speed = velocity;
      let last = performance.now();
      const step = (now: number) => {
        const dt = Math.min((now - last) / 1000, 0.032);
        last = now;
        speed += (target - current) * 170 * dt;
        speed *= Math.exp(-13 * dt);
        current += speed * dt;
        if (Math.abs(target - current) < 0.001 && Math.abs(speed) < 0.01) {
          moveTo(target);
          return;
        }
        moveTo(current);
        rafRef.current = requestAnimationFrame(step);
      };
      rafRef.current = requestAnimationFrame(step);
    },
    [moveTo],
  );

  const pick = useCallback(
    (index: number) => {
      setTouched(true);
      springTo(index);
    },
    [springTo],
  );

  useEffect(() => {
    if (touched) return;
    const id = setInterval(() => {
      const current = Math.round(posRef.current);
      springTo(current >= FLAVOURS.length - 1 ? 0 : current + 1);
    }, 3600);
    return () => clearInterval(id);
  }, [springTo, touched]);

  useEffect(() => {
    const node = fanRef.current;
    if (!node) return;
    const observer = new ResizeObserver(() => {
      setSpacing(clamp(node.clientWidth * 0.17, 84, 235));
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const node = fanRef.current;
    if (!node) return;
    let accumulated = 0;
    let lastStep = 0;
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      accumulated += event.deltaX;
      const now = performance.now();
      if (Math.abs(accumulated) < 50 || now - lastStep < 320) return;
      const direction = accumulated > 0 ? 1 : -1;
      accumulated = 0;
      lastStep = now;
      setTouched(true);
      springTo(clamp(Math.round(posRef.current) + direction, 0, FLAVOURS.length - 1));
    };
    node.addEventListener("wheel", onWheel, { passive: false });
    return () => node.removeEventListener("wheel", onWheel);
  }, [springTo]);

  useEffect(() => {
    const raf = rafRef;
    return () => cancelAnimationFrame(raf.current);
  }, []);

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

  const jarByHandle = new Map(jars.map((jar) => [jar.handle, jar]));

  return (
    <div className="w-full overflow-x-clip bg-black text-white">
      {/* HERO — the flavour is the interface */}
      <section
        ref={heroRef}
        aria-label="Assorted sachet box, ten flavours"
        className="relative -mt-16 flex min-h-svh flex-col overflow-hidden"
        onPointerMove={(event) => {
          if (dragRef.current) return;
          const rect = event.currentTarget.getBoundingClientRect();
          setTilt({
            x: (event.clientX - rect.left) / rect.width - 0.5,
            y: (event.clientY - rect.top) / rect.height - 0.5,
          });
        }}
        style={{ backgroundColor: colours.bg, color: colours.ink }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(60% 50% at ${50 + tilt.x * 30}% ${30 + tilt.y * 20}%, color-mix(in srgb, ${colours.accent} 33%, transparent), transparent 70%), radial-gradient(80% 60% at 50% 115%, ${colours.deep}, transparent 75%)`,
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

          {/* Sachet carousel — swipe or drag sideways */}
          <div
            ref={fanRef}
            className={`relative z-10 mt-[20vh] h-[40svh] w-full touch-pan-y select-none md:mt-[8vh] md:h-[46svh] ${dragging ? "cursor-grabbing" : "cursor-grab"}`}
            role="tablist"
            aria-label="Swipe to choose a flavour"
            onKeyDown={(event) => {
              if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
              event.preventDefault();
              pick(clamp(active + (event.key === "ArrowRight" ? 1 : -1), 0, FLAVOURS.length - 1));
            }}
            onPointerCancel={() => {
              dragRef.current = null;
              setDragging(false);
              springTo(active);
            }}
            onPointerDown={(event) => {
              cancelAnimationFrame(rafRef.current);
              setTouched(true);
              setDragging(true);
              suppressClickRef.current = false;
              dragRef.current = {
                lastTime: performance.now(),
                lastX: event.clientX,
                moved: 0,
                pointerId: event.pointerId,
                startPos: posRef.current,
                startX: event.clientX,
                velocity: 0,
              };
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerMove={(event) => {
              const drag = dragRef.current;
              if (!drag || drag.pointerId !== event.pointerId) return;
              const dx = event.clientX - drag.startX;
              drag.moved = Math.max(drag.moved, Math.abs(dx));
              const now = performance.now();
              const dt = Math.max(now - drag.lastTime, 1) / 1000;
              drag.velocity = -((event.clientX - drag.lastX) / clamp(spacing * 2.4, 180, 340)) / dt;
              drag.lastTime = now;
              drag.lastX = event.clientX;
              const raw = drag.startPos - dx / clamp(spacing * 2.4, 180, 340);
              const resisted =
                raw < 0
                  ? raw * 0.35
                  : raw > FLAVOURS.length - 1
                    ? FLAVOURS.length - 1 + (raw - (FLAVOURS.length - 1)) * 0.35
                    : raw;
              moveTo(resisted);
            }}
            onPointerUp={(event) => {
              const drag = dragRef.current;
              if (!drag || drag.pointerId !== event.pointerId) return;
              dragRef.current = null;
              setDragging(false);
              suppressClickRef.current = drag.moved > 6;
              const momentum = clamp(drag.velocity, -5, 5) * 0.07;
              springTo(
                clamp(Math.round(posRef.current + momentum), 0, FLAVOURS.length - 1),
                clamp(drag.velocity, -8, 8),
              );
            }}
          >
            {FLAVOURS.map((item, index) => {
              const offset = index - pos;
              const distance = Math.abs(offset);
              const spread = Math.sign(offset) * Math.pow(distance, 0.85) * spacing;
              const rotate = clamp(offset * 5, -24, 24);
              const scale = 1.14 - Math.min(distance, 3.5) * 0.1;
              return (
                <button
                  key={item.slug}
                  type="button"
                  role="tab"
                  aria-selected={index === active}
                  aria-label={item.name}
                  onClick={() => {
                    if (!suppressClickRef.current) pick(index);
                  }}
                  className="group absolute bottom-0 left-1/2 aspect-[1/2] h-full cursor-grab outline-none active:cursor-grabbing"
                  style={{
                    filter:
                      distance < 0.5
                        ? "drop-shadow(0 40px 50px rgb(0 0 0 / 0.45))"
                        : "drop-shadow(0 18px 24px rgb(0 0 0 / 0.3)) saturate(0.85)",
                    transform: `translateX(calc(-50% + ${spread}px + ${tilt.x * (distance < 0.5 ? 14 : 6)}px)) translateY(${Math.min(distance * 14, 70) - Math.max(0, 1 - distance) * 18}px) rotate(${rotate + tilt.x * 4}deg) scale(${scale})`,
                    transition: "filter 400ms ease",
                    zIndex: Math.round(20 - distance * 2),
                  }}
                >
                  <Image
                    src={item.image}
                    alt={`${item.name} sachet`}
                    fill
                    sizes="100vw"
                    priority={index === 5}
                    draggable={false}
                    className="pointer-events-none object-contain"
                  />
                </button>
              );
            })}
          </div>
        </div>

        <div className="relative z-20 grid gap-5 px-5 pb-8 md:grid-cols-3 md:items-end md:px-10">
          <div>
            <p className="font-mono text-xs tracking-widest">
              {String(active + 1).padStart(2, "0")} / 10{" "}
              <span className="opacity-60">· ← swipe →</span>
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
                    backgroundColor: colours.ink,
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
                style={{ backgroundColor: colours.ink, color: colours.bg }}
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
        className="overflow-hidden py-3"
        style={{ backgroundColor: colours.ink, color: colours.bg }}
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
            style={{ backgroundColor: `color-mix(in srgb, ${colours.bg} 40%, transparent)` }}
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
