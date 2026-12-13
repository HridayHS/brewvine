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

const COUNT = FLAVOURS.length;

// Position is unbounded so the carousel loops forever; only the
// flavour lookup wraps.
function wrapIndex(value: number) {
  return ((value % COUNT) + COUNT) % COUNT;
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
  const [pos, setPos] = useState(9);
  const [touched, setTouched] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [spacing, setSpacing] = useState(96);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const heroRef = useRef<HTMLElement>(null);
  const fanRef = useRef<HTMLDivElement>(null);
  const pillsRef = useRef<HTMLDivElement>(null);
  const posRef = useRef(9);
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
  const active = wrapIndex(Math.round(pos));
  const flavour = FLAVOURS[active];
  const lower = wrapIndex(Math.floor(pos));
  const upper = wrapIndex(Math.floor(pos) + 1);
  const blend = pos - Math.floor(pos);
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
          moveTo(wrapIndex(target));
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
      const current = Math.round(posRef.current);
      const delta = wrapIndex(wrapIndex(index) - current + COUNT / 2) - COUNT / 2;
      springTo(current + delta);
    },
    [springTo],
  );

  useEffect(() => {
    if (touched) return;
    const id = setInterval(() => {
      springTo(Math.round(posRef.current) + 1);
    }, 3600);
    return () => clearInterval(id);
  }, [springTo, touched]);

  useEffect(() => {
    const row = pillsRef.current;
    const pill = row?.querySelector<HTMLElement>(`[data-pill="${active}"]`);
    if (!row || !pill) return;
    row.scrollTo({
      behavior: "smooth",
      left: pill.offsetLeft - (row.clientWidth - pill.clientWidth) / 2,
    });
  }, [active]);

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
      springTo(Math.round(posRef.current) + direction);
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
  const hasJar = Boolean(flavour.jarHandle && jarByHandle.get(flavour.jarHandle));
  const [jarAnim, setJarAnim] = useState(1);
  const [lastJarHandle, setLastJarHandle] = useState(FLAVOURS[9].jarHandle ?? "");
  const jarAnimRef = useRef(1);
  const jarRafRef = useRef(0);

  if (hasJar && flavour.jarHandle && flavour.jarHandle !== lastJarHandle) {
    setLastJarHandle(flavour.jarHandle);
  }

  useEffect(() => {
    const target = hasJar ? 1 : 0;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      jarRafRef.current = requestAnimationFrame(() => {
        jarAnimRef.current = target;
        setJarAnim(target);
      });
      return () => cancelAnimationFrame(jarRafRef.current);
    }
    cancelAnimationFrame(jarRafRef.current);
    let current = jarAnimRef.current;
    let speed = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.032);
      last = now;
      speed += (target - current) * 190 * dt;
      speed *= Math.exp(-15 * dt);
      current += speed * dt;
      if (Math.abs(target - current) < 0.001 && Math.abs(speed) < 0.01) {
        jarAnimRef.current = target;
        setJarAnim(target);
        return;
      }
      jarAnimRef.current = current;
      setJarAnim(current);
      jarRafRef.current = requestAnimationFrame(step);
    };
    jarRafRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(jarRafRef.current);
  }, [hasJar]);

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

        <h1
          className="pointer-events-none relative z-20 px-5 pt-24 text-center leading-[0.9] font-semibold tracking-[-0.04em] whitespace-nowrap uppercase select-none md:pt-28"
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
            className={`relative z-10 h-[46svh] w-full touch-pan-y select-none md:h-[48svh] ${dragging ? "cursor-grabbing" : "cursor-grab"}`}
            role="tablist"
            aria-label="Swipe to choose a flavour"
            onKeyDown={(event) => {
              if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
              event.preventDefault();
              pick(active + (event.key === "ArrowRight" ? 1 : -1));
            }}
            onPointerCancel={() => {
              dragRef.current = null;
              setDragging(false);
              springTo(Math.round(posRef.current));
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
                startIndex: Math.round(posRef.current),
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
              moveTo(clamp(raw, drag.startIndex - 1.15, drag.startIndex + 1.15));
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
              springTo(drag.startIndex + step, clamp(drag.velocity, -0.8, 0.8), drag.startIndex);
            }}
          >
            {FLAVOURS.map((item, index) => {
              const offset = wrapIndex(index - pos + COUNT / 2) - COUNT / 2;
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
                    priority={index === 9}
                    draggable={false}
                    className="pointer-events-none object-contain"
                  />
                </button>
              );
            })}
          </div>
        </div>

        <div className="relative z-20 grid gap-3 px-5 pb-7 md:px-10">
          <div
            ref={pillsRef}
            aria-label="Choose a flavour"
            className="-mx-5 flex gap-2 overflow-x-auto px-5 py-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:justify-center md:px-0 [&::-webkit-scrollbar]:hidden"
          >
            {FLAVOURS.map((item, index) => (
              <button
                key={item.slug}
                type="button"
                data-pill={index}
                aria-label={`Show ${item.name}`}
                aria-pressed={index === active}
                onClick={() => pick(index)}
                className="h-11 shrink-0 cursor-pointer rounded-full px-4 text-sm whitespace-nowrap transition-all duration-300 hover:scale-105 active:scale-95"
                style={{
                  backgroundColor: item.bg,
                  boxShadow:
                    index === active
                      ? `inset 0 0 0 2px ${item.ink}, 0 8px 20px rgb(0 0 0 / 0.25)`
                      : "inset 0 0 0 1px rgb(0 0 0 / 0.15)",
                  color: item.ink,
                  fontWeight: index === active ? 700 : 500,
                  opacity: index === active ? 1 : 0.72,
                  transform: index === active ? "scale(1.06)" : undefined,
                }}
              >
                {item.name}
              </button>
            ))}
          </div>
          <div
            className="flex w-full items-stretch"
            style={{ gap: `${2 * clamp(jarAnim, 0, 1)}px` }}
          >
            {assorted ? (
              <Link
                href={`/products/${assorted.handle}`}
                prefetch={true}
                className="group flex min-w-0 shrink-0 flex-col items-center justify-center gap-0.5 overflow-hidden px-2 py-3.5 leading-tight transition-[filter] duration-300 hover:brightness-110 active:brightness-95 md:px-6"
                style={{
                  backgroundColor: colours.ink,
                  borderRadius: `2rem ${32 - clamp(jarAnim, 0, 1) * 26}px ${32 - clamp(jarAnim, 0, 1) * 26}px 2rem`,
                  color: colours.bg,
                  width: `calc((100% - ${2 * clamp(jarAnim, 0, 1)}px) * ${1 - clamp(jarAnim, 0, 1) / 2})`,
                }}
              >
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide whitespace-nowrap uppercase md:gap-2 md:text-sm">
                  Get the box · {assorted.price}
                  <span
                    aria-hidden="true"
                    className="transition-transform group-hover:translate-x-1"
                  >
                    →
                  </span>
                </span>
                <span className="text-[11px] font-medium tracking-wide whitespace-nowrap opacity-70">
                  30 sachets · 10 flavours
                </span>
              </Link>
            ) : null}
            {jarAnim > 0.001 && lastJarHandle ? (
              <div
                className="relative shrink-0 overflow-hidden"
                style={{
                  opacity: clamp(jarAnim, 0, 1),
                  transform: `translateX(${(1 - clamp(jarAnim, 0, 1)) * 28}px)`,
                  width: `calc((100% - ${2 * clamp(jarAnim, 0, 1)}px) * ${clamp(jarAnim, 0, 1) / 2})`,
                }}
              >
                <Link
                  href={`/products/${lastJarHandle}`}
                  prefetch={true}
                  aria-hidden={!hasJar}
                  tabIndex={hasJar ? undefined : -1}
                  className="group absolute inset-y-0 right-0 flex w-[calc((100vw-2.5rem-2px)/2)] items-center justify-center gap-1.5 px-2 py-3.5 text-xs font-semibold tracking-wide whitespace-nowrap uppercase transition-[filter] duration-300 hover:brightness-110 active:brightness-95 md:w-[calc((100vw-5rem-2px)/2)] md:gap-2 md:px-6 md:text-sm"
                  style={{
                    backgroundColor: colours.ink,
                    borderRadius: `${32 - clamp(jarAnim, 0, 1) * 26}px 2rem 2rem ${32 - clamp(jarAnim, 0, 1) * 26}px`,
                    color: colours.bg,
                    pointerEvents: hasJar ? "auto" : "none",
                  }}
                >
                  Get {lastJarHandle.includes("50-gms") ? "50g" : "100g"} jar
                  <span
                    aria-hidden="true"
                    className="transition-transform group-hover:translate-x-1"
                  >
                    →
                  </span>
                </Link>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* JARS TEASER */}
      <section className="grid gap-10 px-5 pt-16 pb-16 md:px-10 md:pt-24">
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
