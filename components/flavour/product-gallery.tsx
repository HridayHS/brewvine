"use client";

import Image from "next/image";
import { useState } from "react";

export interface GalleryImage {
  alt: string;
  contain?: boolean;
  src: string;
}

interface ProductGalleryProps {
  images: GalleryImage[];
  ink: string;
}

export function ProductGallery({ images, ink }: ProductGalleryProps) {
  const [active, setActive] = useState(0);
  const image = images[active] ?? images[0];
  if (!image) return null;
  return (
    <div className="grid gap-3">
      <div className="animate-flavour-image relative aspect-square w-full overflow-hidden rounded-[2rem]">
        <Image
          key={image.src}
          src={image.src}
          alt={image.alt}
          fill
          sizes="(max-width: 1024px) 100vw, 600px"
          priority={active === 0}
          className={`animate-flavour-image ${image.contain ? "object-contain p-8 md:p-12" : "object-cover"}`}
        />
      </div>
      {images.length > 1 ? (
        <div className="flex gap-2" aria-label="Product images">
          {images.map((item, index) => (
            <button
              key={item.src}
              type="button"
              aria-label={`Show image ${index + 1}: ${item.alt}`}
              aria-pressed={index === active}
              onClick={() => setActive(index)}
              className="relative aspect-square w-16 shrink-0 cursor-pointer overflow-hidden rounded-2xl transition-all duration-300 hover:scale-105 active:scale-95 md:w-20"
              style={{
                boxShadow:
                  index === active ? `inset 0 0 0 3px ${ink}` : "inset 0 0 0 1px rgb(0 0 0 / 0.15)",
                opacity: index === active ? 1 : 0.65,
              }}
            >
              <Image
                src={item.src}
                alt=""
                fill
                sizes="80px"
                className={item.contain ? "object-contain p-2" : "object-cover"}
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
