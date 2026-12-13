"use client";

import useEmblaCarousel from "embla-carousel-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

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
      section.style.backgroundColor = mixHex(FLAVOURS[lower].bg, FLAVOURS[upper].bg, blend);
      section.style.color = mixHex(FLAVOURS[lower].ink, FLAVOURS[upper].ink, blend);
    }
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
        const distance = Math.abs(diffToTarget * COUNT);
        const scale = clamp(1.14 - distance * 0.16, 0.62, 1.14);
        const rotate = clamp(-diffToTarget * COUNT * 5, -24, 24);
        const lift = Math.min(distance * 14, 70) - Math.max(0, 1 - distance) * 18;
        node.style.transform = `translate3d(0, ${lift}px, 0) rotate(${rotate}deg) scale(${scale})`;
        node.style.opacity = `${clamp(1 - (distance - 2.3) / 1.2, 0, 1)}`;
        node.style.zIndex = `${Math.round(20 - distance * 2)}`;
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

  return (
    <section
      ref={sectionRef}
      aria-label="Embla demo, assorted sachet box, ten flavours"
      className="relative -mt-16 flex min-h-svh flex-col overflow-hidden"
      style={{ backgroundColor: flavour.bg, color: flavour.ink }}
    >
      <p className="absolute top-20 left-5 z-30 text-[11px] font-semibold tracking-[0.2em] uppercase opacity-60 md:left-10">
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
        <div ref={emblaRef} className="w-full cursor-grab overflow-hidden active:cursor-grabbing">
          <div className="flex touch-pan-y">
            {FLAVOURS.map((item, index) => (
              <div
                key={item.slug}
                className="grid min-w-0 flex-[0_0_40%] place-items-center md:flex-[0_0_20%]"
              >
                <div
                  ref={(node) => {
                    slideRefs.current[index] = node;
                  }}
                  className="relative aspect-[1/2] h-[42svh] will-change-transform md:h-[46svh]"
                >
                  <Image
                    src={item.image}
                    alt={`${item.name} sachet`}
                    fill
                    sizes="100vw"
                    priority={index === 0}
                    draggable={false}
                    className="pointer-events-none object-contain drop-shadow-[0_30px_40px_rgb(0_0_0/0.4)] select-none"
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
              style={{ backgroundColor: flavour.ink, color: flavour.bg }}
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
            className="group flex min-w-0 flex-1 basis-0 items-center justify-center overflow-hidden rounded-l-md rounded-r-[2rem] px-2 py-3.5 text-xs font-semibold tracking-wide whitespace-nowrap uppercase transition-[filter] duration-300 hover:brightness-110 active:brightness-95 md:px-6 md:text-sm"
            style={{ backgroundColor: flavour.ink, color: flavour.bg }}
          >
            <span className="inline-flex items-center gap-1.5 md:gap-2">
              {hasJar
                ? `Get ${flavour.jarHandle?.includes("50-gms") ? "50g" : "100g"} jar`
                : "See jars"}
              <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
                →
              </span>
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
