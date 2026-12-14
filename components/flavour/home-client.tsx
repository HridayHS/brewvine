"use client";

import useEmblaCarousel from "embla-carousel-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";

import { Link } from "@/components/ui/link";
import { ASSORTED_SUB, FLAVOURS, JAR_FLAVOUR_IMAGES, JAR_FLAVOURS, jarSize } from "@/lib/flavours";
import type { ShopProduct } from "@/lib/flavours";
import { useReveal } from "@/lib/flavours/client";

interface HomeClientProps {
  assorted: ShopProduct | null;
  jars: ShopProduct[];
}

const COUNT = FLAVOURS.length;
const DEFAULT_INDEX = FLAVOURS.findIndex((item) => item.slug === "irish-aura");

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
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "center",
    containScroll: false,
    loop: false,
    skipSnaps: false,
    startIndex: DEFAULT_INDEX,
  });
  const [active, setActive] = useState(DEFAULT_INDEX);
  const sectionRef = useRef<HTMLElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const pillsRef = useRef<HTMLDivElement>(null);
  const touchedRef = useRef(false);
  const flavour = FLAVOURS[active];
  const jarByHandle = new Map(jars.map((jar) => [jar.handle, jar]));
  const hasJar = Boolean(flavour.jarHandle && jarByHandle.get(flavour.jarHandle));

  // Coverflow + colour blend run on scroll progress, writing transform,
  // opacity and background directly to the DOM. No React state per frame.
  const tween = useCallback(() => {
    if (!emblaApi) return;
    const engine = emblaApi.internalEngine();
    const progress = emblaApi.scrollProgress();
    const pos = clamp(progress, 0, 1) * (COUNT - 1);
    const lower = Math.min(Math.floor(pos), COUNT - 1);
    const upper = Math.min(lower + 1, COUNT - 1);
    const blend = lower === upper ? 0 : pos - lower;
    const section = sectionRef.current;
    if (section) {
      const bg = mixHex(FLAVOURS[lower].bg, FLAVOURS[upper].bg, blend);
      const ink = mixHex(FLAVOURS[lower].ink, FLAVOURS[upper].ink, blend);
      section.style.backgroundColor = bg;
      section.style.color = ink;
      section.style.setProperty("--hero-bg", bg);
      section.style.setProperty("--hero-ink", ink);
      section.style.setProperty(
        "--hero-accent",
        mixHex(FLAVOURS[lower].accent, FLAVOURS[upper].accent, blend),
      );
      section.style.setProperty(
        "--hero-deep",
        mixHex(FLAVOURS[lower].deep, FLAVOURS[upper].deep, blend),
      );
    }
    const basis = engine.slideRects[0]?.width ?? 96;
    const spacing = clamp(
      Math.min(engine.containerRect.width * 0.19, engine.containerRect.height * 0.55),
      84,
      275,
    );
    emblaApi.scrollSnapList().forEach((scrollSnap, snapIndex) => {
      const diffToTarget = scrollSnap - progress;
      const slidesInSnap = engine.slideRegistry[snapIndex];
      slidesInSnap.forEach((slideIndex) => {
        const node = slideRefs.current[slideIndex];
        if (!node) return;
        const offset = diffToTarget * (COUNT - 1);
        const distance = Math.abs(offset);
        const scale = 1.14 - Math.min(distance, 3.5) * 0.1;
        const rotate = clamp(offset * 5, -24, 24);
        const lift = Math.min(distance * 14, 70) - Math.max(0, 1 - distance) * 18;
        // Slide width matches home drag distance; pull sachets to home fan spacing.
        const spread = Math.sign(offset) * (Math.pow(distance, 0.85) * spacing - distance * basis);
        node.style.transform = `translate3d(${spread}px, ${lift}px, 0) rotate(${rotate}deg) scale(${scale})`;
        node.style.opacity = `${clamp(1 - (distance - 2.6) / 1.2, 0, 1)}`;
        node.style.filter =
          distance < 0.5
            ? "drop-shadow(0 40px 50px rgb(0 0 0 / 0.45))"
            : "drop-shadow(0 18px 24px rgb(0 0 0 / 0.3)) saturate(0.85)";
        node.style.visibility = distance > 3.9 ? "hidden" : "visible";
        if (node.parentElement) {
          node.parentElement.style.zIndex = `${Math.round(20 - distance * 2)}`;
        }
      });
    });
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => setActive(emblaApi.selectedScrollSnap());
    const onPointerDown = () => {
      touchedRef.current = true;
    };
    tween();
    emblaApi.on("scroll", tween).on("reInit", tween).on("select", onSelect);
    emblaApi.on("pointerDown", onPointerDown);
    return () => {
      emblaApi.off("scroll", tween).off("reInit", tween).off("select", onSelect);
      emblaApi.off("pointerDown", onPointerDown);
    };
  }, [emblaApi, tween]);

  useEffect(() => {
    const id = setInterval(() => {
      if (!touchedRef.current && emblaApi?.canScrollNext()) emblaApi.scrollNext();
    }, 3600);
    return () => clearInterval(id);
  }, [emblaApi]);

  useEffect(() => {
    if (window.innerWidth >= 768) return;
    const row = pillsRef.current;
    const pill = row?.querySelector<HTMLElement>(`[data-pill="${active}"]`);
    if (!row || !pill) return;
    row.scrollTo({
      behavior: "smooth",
      left: pill.offsetLeft - (row.clientWidth - pill.clientWidth) / 2,
    });
  }, [active]);

  const pick = useCallback(
    (index: number) => {
      touchedRef.current = true;
      emblaApi?.scrollTo(index);
    },
    [emblaApi],
  );

  useReveal(0.15);

  const [lastJarHandle, setLastJarHandle] = useState(FLAVOURS[DEFAULT_INDEX].jarHandle ?? "");
  const [lastJarName, setLastJarName] = useState(FLAVOURS[DEFAULT_INDEX].name);
  const jarAnimRef = useRef(0);
  const jarRafRef = useRef(0);
  const jarLabelRef = useRef<HTMLSpanElement>(null);
  const seeJarsRef = useRef<HTMLSpanElement>(null);
  const paintJarAnim = useCallback((value: number) => {
    const amount = clamp(value, 0, 1);
    if (jarLabelRef.current) {
      jarLabelRef.current.style.opacity = `${amount}`;
      jarLabelRef.current.style.transform = `translateX(${(1 - amount) * 24}px)`;
    }
    if (seeJarsRef.current) {
      seeJarsRef.current.style.opacity = `${1 - amount}`;
      seeJarsRef.current.style.transform = `translateX(${amount * -24}px)`;
    }
  }, []);

  if (hasJar && flavour.jarHandle && flavour.jarHandle !== lastJarHandle) {
    setLastJarHandle(flavour.jarHandle);
    setLastJarName(flavour.name);
  }

  useEffect(() => {
    const target = hasJar ? 1 : 0;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      jarRafRef.current = requestAnimationFrame(() => {
        jarAnimRef.current = target;
        paintJarAnim(target);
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
        paintJarAnim(target);
        return;
      }
      jarAnimRef.current = current;
      paintJarAnim(current);
      jarRafRef.current = requestAnimationFrame(step);
    };
    jarRafRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(jarRafRef.current);
  }, [hasJar, paintJarAnim]);

  const spacer = JAR_FLAVOURS.map((item) => ({
    name: item.name,
    text: `Get ${jarSize(item.jarHandle)} jar · ${jarByHandle.get(item.jarHandle ?? "")?.price ?? ""}`,
  })).sort((a, b) => b.text.length - a.text.length)[0];

  return (
    <div className="w-full overflow-x-clip bg-black text-white">
      <section
        ref={sectionRef}
        aria-label="Assorted sachet box, ten flavours"
        className="relative -mt-16 flex h-svh flex-col overflow-hidden"
        style={
          {
            "--hero-accent": flavour.accent,
            "--hero-bg": flavour.bg,
            "--hero-deep": flavour.deep,
            "--hero-ink": flavour.ink,
            backgroundColor: flavour.bg,
            color: flavour.ink,
          } as CSSProperties
        }
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(60% 50% at 50% 30%, color-mix(in srgb, var(--hero-accent, transparent) 33%, transparent), transparent 70%), radial-gradient(80% 60% at 50% 115%, var(--hero-deep, transparent), transparent 75%)",
          }}
        />
        <div aria-hidden="true" className="grain pointer-events-none absolute inset-0" />
        <h1
          className="pointer-events-none relative z-20 shrink-0 px-5 text-center leading-[0.9] font-semibold tracking-[-0.04em] whitespace-nowrap uppercase select-none"
          style={{
            fontSize: `clamp(2.25rem, min(${Math.min(10.5, 148 / flavour.name.length)}vw, 14svh), 9.5rem)`,
            paddingTop: "clamp(5rem, 12svh, 7rem)",
          }}
        >
          {flavour.name}
        </h1>

        <div className="relative z-10 grid min-h-0 flex-1 place-items-center">
          <div
            ref={emblaRef}
            className="h-full w-full cursor-grab overflow-hidden active:cursor-grabbing"
          >
            <div className="flex h-full touch-pan-y items-center">
              {FLAVOURS.map((item, index) => (
                <div
                  key={item.slug}
                  className="relative flex h-full min-w-0 items-center justify-center flex-[0_0_clamp(201px,40.8%,340px)]"
                >
                  <div
                    ref={(node) => {
                      slideRefs.current[index] = node;
                    }}
                    className="relative aspect-[1/2] h-[min(46svh,calc((100%-3rem)/1.14))] will-change-transform md:h-[min(48svh,calc((100%-3rem)/1.14))]"
                  >
                    <Image
                      src={item.image}
                      alt={`${item.name} sachet`}
                      fill
                      sizes="(max-width: 768px) 50vw, 340px"
                      priority={index === DEFAULT_INDEX}
                      draggable={false}
                      className="pointer-events-none object-contain select-none"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="relative z-20 grid shrink-0 gap-3 px-5 pb-5 md:px-10">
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
                className="h-11 shrink-0 cursor-pointer rounded-full px-4 text-sm whitespace-nowrap transition-all duration-300 hover:scale-105 active:scale-95 md:h-10 md:px-3 md:text-[13px] min-[1440px]:px-4 min-[1440px]:text-sm"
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
          <div className="flex w-full items-stretch gap-[2px] md:mx-auto md:max-w-[720px] md:justify-self-center">
            {assorted ? (
              <Link
                href={`/products/${assorted.handle}`}
                prefetch={true}
                className="group flex min-w-0 flex-1 basis-0 flex-col items-center justify-center gap-0.5 overflow-hidden rounded-l-[2rem] rounded-r-md px-2 py-3.5 leading-tight transition-[filter] duration-300 hover:brightness-110 active:brightness-95 md:px-6"
                style={{ backgroundColor: "var(--hero-ink)", color: "var(--hero-bg)" }}
              >
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide whitespace-nowrap uppercase md:gap-2 md:text-sm">
                  Get the box · {assorted.price}
                </span>
                <span className="text-[11px] font-medium tracking-wide whitespace-nowrap opacity-70">
                  {ASSORTED_SUB}
                </span>
              </Link>
            ) : null}
            <Link
              href={hasJar && flavour.jarHandle ? `/products/${flavour.jarHandle}` : "/jars"}
              prefetch={true}
              className="group relative flex min-w-0 flex-1 basis-0 items-center justify-center overflow-hidden rounded-l-md rounded-r-[2rem] px-2 py-3.5 text-xs font-semibold tracking-wide whitespace-nowrap uppercase transition-[filter] duration-300 hover:brightness-110 active:brightness-95 md:px-6 md:text-sm"
              style={{ backgroundColor: "var(--hero-ink)", color: "var(--hero-bg)" }}
            >
              <span
                ref={jarLabelRef}
                aria-hidden={!hasJar}
                className="absolute flex flex-col items-center gap-0.5 leading-tight"
                style={{ opacity: 0, transform: "translateX(24px)" }}
              >
                <span>
                  Get {jarSize(lastJarHandle)} jar · {jarByHandle.get(lastJarHandle)?.price}
                </span>
                <span className="text-[11px] font-medium tracking-wide normal-case opacity-70">
                  {lastJarName}
                </span>
              </span>
              <span
                ref={seeJarsRef}
                aria-hidden={hasJar}
                className="absolute flex flex-col items-center gap-0.5 leading-tight"
                style={{ opacity: 1, transform: "translateX(0px)" }}
              >
                <span>See jars</span>
                <span className="text-[11px] font-medium tracking-wide normal-case opacity-70">
                  {JAR_FLAVOURS.length} flavours
                </span>
              </span>
              <span className="invisible flex flex-col items-center gap-0.5 leading-tight">
                <span>{spacer?.text}</span>
                <span className="text-[11px]">{spacer?.name}</span>
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* JARS TEASER */}
      <section className="grid gap-10 px-5 pt-16 pb-16 md:px-10 md:pt-24">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          {JAR_FLAVOURS.map((item) => {
            const jar = jarByHandle.get(item.jarHandle ?? "");
            return (
              <Link
                key={item.slug}
                href={jar ? `/products/${jar.handle}` : "/jars"}
                prefetch={true}
                data-reveal
                className="reveal group relative flex min-w-0 flex-col overflow-hidden rounded-3xl"
                style={{ backgroundColor: item.bg, color: item.ink }}
              >
                <span className="relative block aspect-square w-full shrink-0 overflow-hidden">
                  <Image
                    src={JAR_FLAVOUR_IMAGES[item.jarHandle ?? ""] ?? item.image}
                    alt={`${item.name} jar`}
                    width={1000}
                    height={1000}
                    sizes="(max-width: 768px) 50vw, 33vw"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </span>
                <span className="flex min-h-[6.75rem] flex-1 flex-col justify-center gap-1 px-4 py-4 md:min-h-[5.5rem] md:px-5 md:flex-row md:items-center md:justify-between md:gap-3">
                  <span className="min-w-0 text-lg leading-[1.05] font-semibold tracking-tight break-words uppercase md:text-2xl">
                    {item.name}
                  </span>
                  <span className="min-w-0 text-[13px] leading-snug font-semibold break-words opacity-80 md:text-right md:text-sm">
                    {jar ? jar.price : ""} · {jarSize(item.jarHandle)}
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
