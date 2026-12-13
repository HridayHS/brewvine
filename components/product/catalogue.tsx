"use client";

import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { ViewTransition } from "react";

import { Link } from "@/components/ui/link";

export interface CatalogueProduct {
  handle: string;
  id: string;
  image: string | null;
  title: string;
}

const TABS = ["ALL", "SACHETS", "JARS"] as const;
type Tab = (typeof TABS)[number];

// Just-the-box shot, matching the jar tiles. Shopify's featured image is a lifestyle scene.
const CUSTOM_IMAGES: Record<string, string> = {
  "assorted-sachet-box-10-flavour": "/images/assorted-box.jpg",
};

// Homepage rows, in order: sachets, then 50g jars together, then 100g jars together.
const ROWS: { handles: string[]; tab: Exclude<Tab, "ALL"> }[] = [
  { handles: ["assorted-sachet-box-10-flavour"], tab: "SACHETS" },
  {
    handles: [
      "cookie-crumble-premium-instant-coffee-50-gms",
      "raspresso-premium-instant-coffee-50-gms",
      "vanillatte-premium-instant-coffee-50-gms",
    ],
    tab: "JARS",
  },
  {
    handles: [
      "cafe-classico-classic-premium-instant-coffee-100-gms",
      "hazelrush-premium-instant-coffee-100-gms",
      "mocha-mood-premium-instant-coffee-100-gms",
    ],
    tab: "JARS",
  },
];

const KNOWN_HANDLES = new Set(ROWS.flatMap((row) => row.handles));

export function Catalogue({ products }: { products: CatalogueProduct[] }) {
  const params = useSearchParams();
  const requested = params.get("tab");
  const tab: Tab = TABS.includes(requested as Tab) ? (requested as Tab) : "ALL";
  const byHandle = new Map(products.map((product) => [product.handle, product]));

  const rows = ROWS.filter((row) => tab === "ALL" || row.tab === tab)
    .map((row) =>
      row.handles
        .map((handle) => byHandle.get(handle))
        .filter((product): product is CatalogueProduct => Boolean(product)),
    )
    .filter((row) => row.length > 0);

  // Anything new in Shopify that is not placed above still shows, in its own row.
  const unplaced = products.filter((product) => !KNOWN_HANDLES.has(product.handle));
  if (tab !== "SACHETS" && unplaced.length > 0) rows.push(unplaced);

  if (rows.length === 0) {
    return (
      <p className="py-20 text-center text-sm tracking-widest text-muted-foreground">
        NOTHING HERE YET
      </p>
    );
  }

  let tileIndex = 0;
  return (
    <div className="grid gap-y-16">
      {rows.map((row, rowIndex) => (
        <div key={rowIndex} className="grid grid-cols-2 gap-x-2 gap-y-10 lg:grid-cols-4">
          {row.map((product) => {
            const index = tileIndex++;
            return (
              <Link
                key={`${tab}-${product.id}`}
                href={`/products/${product.handle}`}
                prefetch={true}
                className="grid gap-3"
              >
                {product.image ? (
                  <ViewTransition name={`product-${product.handle}`} share="morph" default="none">
                    <div className="relative aspect-[5/4] w-full bg-[#f7f3ea]">
                      <Image
                        src={CUSTOM_IMAGES[product.handle] ?? product.image}
                        alt={product.title}
                        fill
                        sizes="100vw"
                        loading={index < 3 ? "eager" : "lazy"}
                        className="object-contain"
                      />
                    </div>
                  </ViewTransition>
                ) : (
                  <div className="aspect-[5/4] w-full bg-[#f7f3ea]" />
                )}
              </Link>
            );
          })}
        </div>
      ))}
    </div>
  );
}
