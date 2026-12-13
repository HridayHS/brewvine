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
    startIndex: number;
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
    (target: number, velocity = 0, origin?: number) => {
      cancelAnimationFrame(rafRef.current);
      let current = posRef.current;
      let speed = clamp(velocity, -0.8, 0.8);
      let last = performance.now();
      const step = (now: number) => {
        const dt = Math.min((now - last) / 1000, 0.032);
        last = now;
        speed += (target - current) * 170 * dt;
        speed *= Math.exp(-13 * dt);
        current += speed * dt;
        if (origin !== undefined) {
          const bounded = clamp(current, origin - 1.15, origin + 1.15);
          if (bounded !== current) {
            current = bounded;
            speed = 0;
          }
        }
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

        <div className="relative z-10 flex items-start justify-end px-5 pt-20 text-[11px] font-semibold tracking-[0.28em] uppercase md:px-10 md:pt-24">
          <p className="text-right">
            10 flavours
            <br />
            30 sachets
          </p>
        </div>

        <h1
          className="pointer-events-none relative z-20 px-5 pt-4 text-center leading-[0.9] font-semibold tracking-[-0.04em] whitespace-nowrap uppercase select-none"
          style={{
            fontSize: `clamp(2.25rem, ${Math.min(10.5, 148 / flavour.name.length)}vw, 9.5rem)`,
          }}
        >
          {flavour.name}
        </h1>

        <div className="relative z-10 grid flex-1 place-items-center px-5">
          {/* Sachet carousel — swipe or drag sideways */}
          <div
            ref={fanRef}
            className={`relative z-10 h-[42svh] w-full touch-pan-y select-none md:h-[48svh] ${dragging ? "cursor-grabbing" : "cursor-grab"}`}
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
                startIndex: clamp(Math.round(posRef.current), 0, FLAVOURS.length - 1),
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
              const bounded = clamp(raw, drag.startIndex - 1.15, drag.startIndex + 1.15);
              const resisted =
                bounded < 0
                  ? bounded * 0.35
                  : bounded > FLAVOURS.length - 1
                    ? FLAVOURS.length - 1 + (bounded - (FLAVOURS.length - 1)) * 0.35
                    : bounded;
              moveTo(resisted);
            }}
            onPointerUp={(event) => {
              const drag = dragRef.current;
              if (!drag || drag.pointerId !== event.pointerId) return;
              dragRef.current = null;
              setDragging(false);
              suppressClickRef.current = drag.moved > 6;
              const step =
                Math.abs(posRef.current - drag.startIndex) > 0.18 || Math.abs(drag.velocity) > 0.6
                  ? Math.sign(posRef.current - drag.startIndex || drag.velocity)
                  : 0;
              springTo(
                clamp(drag.startIndex + step, 0, FLAVOURS.length - 1),
                clamp(drag.velocity, -0.8, 0.8),
                drag.startIndex,
              );
            }}
          >
            {FLAVOURS.map((item, index) => {
              const offset =
                ((index - pos + FLAVOURS.length * 1.5) % FLAVOURS.length) - FLAVOURS.length / 2;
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
                    opacity: clamp(1 - (distance - 2.3) / 1.2, 0, 1),
                    pointerEvents: distance > 2.5 ? "none" : "auto",
                    transform: `translateX(calc(-50% + ${spread}px + ${tilt.x * (distance < 0.5 ? 14 : 6)}px)) translateY(${Math.min(distance * 14, 70) - Math.max(0, 1 - distance) * 18}px) rotate(${rotate + tilt.x * 4}deg) scale(${scale})`,
                    transition: "filter 400ms ease, opacity 300ms ease",
                    visibility: distance > 3.6 ? "hidden" : "visible",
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
            <div className="flex gap-1.5">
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
          <p className="text-[11px] font-semibold tracking-[0.28em] uppercase md:text-center">
            No added sugar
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

      {/* THE BOX */}
      <section className="px-5 py-24 md:px-10 md:py-36">
        <div
          data-reveal
          className="reveal relative mx-auto w-[min(72rem,93svh)] max-w-full overflow-hidden rounded-3xl bg-[#17100b]"
        >
          <Image
            src="/images/assorted-box.jpg"
            alt="Brewvine assorted sachet box, 30 sachets"
            width={1390}
            height={1270}
            sizes="100vw"
            className="h-auto w-full object-contain"
          />
          {assorted ? (
            <Link
              href={`/products/${assorted.handle}`}
              prefetch={true}
              className="absolute bottom-5 left-5 inline-flex items-center gap-3 rounded-full bg-white px-7 py-4 text-sm font-semibold tracking-wide text-black uppercase transition-transform duration-300 hover:scale-105 active:scale-95 md:bottom-8 md:left-8"
            >
              Get the box · {assorted.price} →
            </Link>
          ) : null}
        </div>
      </section>

      {/* FLAVOUR INDEX */}
      <section aria-label="All ten flavours" className="pb-16 md:pb-24">
        <div>
          {FLAVOURS.map((item, index) => (
            <button
              key={item.slug}
              type="button"
              onClick={() => {
                pick(index);
                heroRef.current?.scrollIntoView({ behavior: "smooth" });
              }}
              className="group relative grid w-full cursor-pointer grid-cols-[1fr_auto_1fr] items-center gap-4 overflow-hidden px-5 py-3 text-left md:gap-10 md:px-10 md:py-4"
              style={{ backgroundColor: item.bg, color: item.ink }}
            >
              <span className="text-[1.35rem] leading-[0.95] font-semibold tracking-[-0.03em] uppercase transition-transform duration-500 group-hover:translate-x-3 sm:text-4xl md:text-6xl">
                {item.name}
              </span>
              <span className="relative block h-24 w-12 shrink-0 rotate-3 transition-transform duration-500 group-hover:-rotate-3 group-hover:scale-110 md:h-36 md:w-[4.5rem]">
                <Image
                  src={item.image}
                  alt=""
                  fill
                  sizes="100vw"
                  className="object-contain drop-shadow-[0_16px_20px_rgb(0_0_0/0.35)]"
                />
              </span>
              <span
                aria-hidden="true"
                className="justify-self-end text-2xl opacity-50 transition-all duration-500 group-hover:translate-x-1 group-hover:opacity-100 md:text-4xl"
              >
                →
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* JARS TEASER */}
      <section className="grid gap-10 px-5 pb-16 md:px-10">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          {FLAVOURS.filter((item) => item.jarHandle).map((item) => {
            const jar = jarByHandle.get(item.jarHandle ?? "");
            return (
              <Link
                key={item.slug}
                href={jar ? `/products/${jar.handle}` : "/jars"}
                prefetch={true}
                data-reveal
                className="reveal group relative grid min-w-0 gap-2 overflow-hidden rounded-3xl p-6"
                style={{ backgroundColor: item.bg, color: item.ink }}
              >
                <span className="min-h-[2.1em] text-2xl leading-[1.02] font-semibold tracking-tight uppercase md:text-4xl">
                  {item.name}
                </span>
                <span className="text-sm opacity-80">
                  {jar ? jar.price : ""} {item.jarHandle?.includes("50-gms") ? "· 50g" : "· 100g"}
                </span>
                <span className="relative mx-auto flex h-52 w-full items-end justify-center overflow-hidden md:h-72">
                  <Image
                    src={JAR_CUTOUTS[item.jarHandle ?? ""] ?? item.image}
                    alt={`${item.name} jar`}
                    width={900}
                    height={900}
                    sizes="100vw"
                    className="h-full w-auto max-w-none flex-none object-contain object-bottom transition-transform duration-700 ease-out group-hover:-translate-y-3 group-hover:rotate-[-3deg] group-hover:scale-105"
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
