"use client";

import useEmblaCarousel from "embla-carousel-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";

import { Link } from "@/components/ui/link";
import { FLAVOURS } from "@/lib/flavours";
import type { ShopProduct } from "@/lib/flavours";

interface EmblaDemoClientProps {
  assorted: ShopProduct | null;
  jars: ShopProduct[];
}

const COUNT = FLAVOURS.length;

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

export function EmblaDemoClient({ assorted, jars }: EmblaDemoClientProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "center",
    containScroll: false,
    loop: true,
    skipSnaps: false,
  });
  const [active, setActive] = useState(0);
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
    const pos = progress * COUNT;
    const lower = ((Math.floor(pos) % COUNT) + COUNT) % COUNT;
    const upper = (lower + 1) % COUNT;
    const blend = pos - Math.floor(pos);
    const section = sectionRef.current;
    if (section) {
      const bg = mixHex(FLAVOURS[lower].bg, FLAVOURS[upper].bg, blend);
      const ink = mixHex(FLAVOURS[lower].ink, FLAVOURS[upper].ink, blend);
      section.style.backgroundColor = bg;
      section.style.color = ink;
      section.style.setProperty("--demo-bg", bg);
      section.style.setProperty("--demo-ink", ink);
      section.style.setProperty(
        "--demo-accent",
        mixHex(FLAVOURS[lower].accent, FLAVOURS[upper].accent, blend),
      );
      section.style.setProperty(
        "--demo-deep",
        mixHex(FLAVOURS[lower].deep, FLAVOURS[upper].deep, blend),
      );
    }
    const basis = engine.slideRects[0]?.width ?? 96;
    const spacing = clamp(engine.containerRect.width * 0.17, 84, 235);
    emblaApi.scrollSnapList().forEach((scrollSnap, snapIndex) => {
      let diffToTarget = scrollSnap - progress;
      const slidesInSnap = engine.slideRegistry[snapIndex];
      slidesInSnap.forEach((slideIndex) => {
        if (engine.options.loop) {
          engine.slideLooper.loopPoints.forEach((loopItem) => {
            const target = loopItem.target();
            if (slideIndex === loopItem.index && target !== 0) {
              const sign = Math.sign(target);
              if (sign === -1) diffToTarget = scrollSnap - (1 + progress);
              if (sign === 1) diffToTarget = scrollSnap + (1 - progress);
            }
          });
        }
        const node = slideRefs.current[slideIndex];
        if (!node) return;
        const offset = diffToTarget * COUNT;
        const distance = Math.abs(offset);
        const scale = 1.14 - Math.min(distance, 3.5) * 0.1;
        const rotate = clamp(offset * 5, -24, 24);
        const lift = Math.min(distance * 14, 70) - Math.max(0, 1 - distance) * 18;
        // Slide width matches home drag distance; pull sachets to home fan spacing.
        const spread = Math.sign(offset) * (Math.pow(distance, 0.85) * spacing - distance * basis);
        node.style.transform = `translate3d(${spread}px, ${lift}px, 0) rotate(${rotate}deg) scale(${scale})`;
        node.style.opacity = `${clamp(1 - (distance - 2.3) / 1.2, 0, 1)}`;
        node.style.filter =
          distance < 0.5
            ? "drop-shadow(0 40px 50px rgb(0 0 0 / 0.45))"
            : "drop-shadow(0 18px 24px rgb(0 0 0 / 0.3)) saturate(0.85)";
        node.style.visibility = distance > 3.6 ? "hidden" : "visible";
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
      if (!touchedRef.current) emblaApi?.scrollNext();
    }, 3600);
    return () => clearInterval(id);
  }, [emblaApi]);

  useEffect(() => {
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

  const [jarAnim, setJarAnim] = useState(0);
  const [lastJarHandle, setLastJarHandle] = useState("");
  const jarAnimRef = useRef(0);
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
    <section
      ref={sectionRef}
      aria-label="Embla demo, assorted sachet box, ten flavours"
      className="relative -mt-16 flex min-h-svh flex-col overflow-hidden"
      style={
        {
          "--demo-accent": flavour.accent,
          "--demo-bg": flavour.bg,
          "--demo-deep": flavour.deep,
          "--demo-ink": flavour.ink,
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
            "radial-gradient(60% 50% at 50% 30%, color-mix(in srgb, var(--demo-accent, transparent) 33%, transparent), transparent 70%), radial-gradient(80% 60% at 50% 115%, var(--demo-deep, transparent), transparent 75%)",
        }}
      />
      <div aria-hidden="true" className="grain pointer-events-none absolute inset-0" />
      <p className="absolute top-[4.25rem] right-5 z-30 text-[10px] font-semibold tracking-[0.2em] uppercase opacity-50 md:right-10">
        Embla demo
      </p>
      <h1
        className="pointer-events-none relative z-20 px-5 pt-24 text-center leading-[0.9] font-semibold tracking-[-0.04em] whitespace-nowrap uppercase select-none md:pt-28"
        style={{
          fontSize: `clamp(2.25rem, ${Math.min(10.5, 148 / flavour.name.length)}vw, 9.5rem)`,
        }}
      >
        {flavour.name}
      </h1>

      <div className="relative z-10 grid flex-1 place-items-center">
        <div
          ref={emblaRef}
          className="-my-[14svh] h-[74svh] w-full cursor-grab overflow-hidden active:cursor-grabbing md:-my-[15svh] md:h-[78svh]"
        >
          <div className="flex h-full touch-pan-y items-center">
            {FLAVOURS.map((item, index) => (
              <div
                key={item.slug}
                className="relative flex min-w-0 items-center justify-center flex-[0_0_clamp(201px,40.8%,340px)]"
              >
                <div
                  ref={(node) => {
                    slideRefs.current[index] = node;
                  }}
                  className="relative aspect-[1/2] h-[46svh] will-change-transform md:h-[48svh]"
                >
                  <Image
                    src={item.image}
                    alt={`${item.name} sachet`}
                    fill
                    sizes="100vw"
                    priority={index === 0}
                    draggable={false}
                    className="pointer-events-none object-contain select-none"
                  />
                </div>
              </div>
            ))}
          </div>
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
        <div className="flex w-full items-stretch gap-[2px]">
          {assorted ? (
            <Link
              href={`/products/${assorted.handle}`}
              prefetch={true}
              className="group flex min-w-0 flex-1 basis-0 flex-col items-center justify-center gap-0.5 overflow-hidden rounded-l-[2rem] rounded-r-md px-2 py-3.5 leading-tight transition-[filter] duration-300 hover:brightness-110 active:brightness-95 md:px-6"
              style={{ backgroundColor: "var(--demo-ink)", color: "var(--demo-bg)" }}
            >
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide whitespace-nowrap uppercase md:gap-2 md:text-sm">
                Get the box · {assorted.price}
                <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
                  →
                </span>
              </span>
              <span className="text-[11px] font-medium tracking-wide whitespace-nowrap opacity-70">
                30 sachets · 10 flavours
              </span>
            </Link>
          ) : null}
          <Link
            href={hasJar && flavour.jarHandle ? `/products/${flavour.jarHandle}` : "/jars"}
            prefetch={true}
            className="group relative flex min-w-0 flex-1 basis-0 items-center justify-center overflow-hidden rounded-l-md rounded-r-[2rem] px-2 py-3.5 text-xs font-semibold tracking-wide whitespace-nowrap uppercase transition-[filter] duration-300 hover:brightness-110 active:brightness-95 md:px-6 md:text-sm"
            style={{ backgroundColor: "var(--demo-ink)", color: "var(--demo-bg)" }}
          >
            <span
              aria-hidden={!hasJar}
              className="absolute inline-flex items-center gap-1.5 md:gap-2"
              style={{
                opacity: clamp(jarAnim, 0, 1),
                transform: `translateX(${(1 - clamp(jarAnim, 0, 1)) * 24}px)`,
              }}
            >
              Get {lastJarHandle.includes("50-gms") ? "50g" : "100g"} jar
              <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
                →
              </span>
            </span>
            <span
              aria-hidden={hasJar}
              className="absolute inline-flex items-center gap-1.5 md:gap-2"
              style={{
                opacity: 1 - clamp(jarAnim, 0, 1),
                transform: `translateX(${clamp(jarAnim, 0, 1) * -24}px)`,
              }}
            >
              See jars
              <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
                →
              </span>
            </span>
            <span className="invisible inline-flex items-center gap-1.5 md:gap-2">
              Get 100g jar →
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
