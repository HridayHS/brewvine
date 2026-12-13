"use client";

import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { ViewTransition } from "react";

import { Price } from "@/components/product/price";
import { Link } from "@/components/ui/link";

export interface CatalogueProduct {
  compareAtAmount: string | null;
  currencyCode: string;
  handle: string;
  id: string;
  image: string | null;
  priceAmount: string;
  title: string;
}

const TABS = ["ALL", "SACHETS", "JARS"] as const;
type Tab = (typeof TABS)[number];

const SACHET_HANDLES = new Set(["assorted-sachet-box-10-flavour"]);

const SHORT_NAMES: Record<string, string> = {
  "assorted-sachet-box-10-flavour": "Assorted Sachet Box",
  "cafe-classico-classic-premium-instant-coffee-100-gms": "Cafe Classico — 100g",
  "cookie-crumble-premium-instant-coffee-50-gms": "Cookie Crumble — 50g",
  "hazelrush-premium-instant-coffee-100-gms": "Hazelrush — 100g",
  "mocha-mood-premium-instant-coffee-100-gms": "Mocha Mood — 100g",
  "raspresso-premium-instant-coffee-50-gms": "Raspresso — 50g",
  "vanillatte-premium-instant-coffee-50-gms": "Vanillatte — 50g",
};

function categoryOf(product: CatalogueProduct): Exclude<Tab, "ALL"> {
  return SACHET_HANDLES.has(product.handle) ? "SACHETS" : "JARS";
}

export function Catalogue({ products }: { products: CatalogueProduct[] }) {
  const params = useSearchParams();
  const requested = params.get("tab");
  const tab: Tab = TABS.includes(requested as Tab) ? (requested as Tab) : "ALL";
  const visible = products
    .filter((product) => tab === "ALL" || categoryOf(product) === tab)
    .sort((a, b) => {
      const rank = (product: CatalogueProduct) => (categoryOf(product) === "SACHETS" ? 0 : 1);
      return rank(a) - rank(b);
    });
  return (
    <div className="grid gap-6">
      {visible.length === 0 ? (
        <p className="py-20 text-center text-sm tracking-widest text-muted-foreground">
          NOTHING HERE YET
        </p>
      ) : (
        <div className="grid grid-cols-2 border-l border-t border-border lg:grid-cols-4">
          {visible.map((product, index) => (
            <Link
              key={`${tab}-${product.id}`}
              href={`/products/${product.handle}`}
              prefetch={true}
              className="animate-rise-in grid gap-3 border-b border-r border-border bg-background p-3"
              style={{ animationDelay: `${index * 60}ms` }}
            >
              <ViewTransition name={`product-${product.handle}`} share="morph" default="none">
                <div className="relative aspect-square w-full bg-secondary">
                  {product.image ? (
                    <Image
                      src={product.image}
                      alt={product.title}
                      fill
                      sizes="100vw"
                      loading={index < 4 ? "eager" : "lazy"}
                      className="object-cover"
                    />
                  ) : null}
                </div>
              </ViewTransition>
              <div className="flex items-start justify-between gap-3 px-1 pb-1">
                <span className="text-[11px] font-medium uppercase leading-4 tracking-[0.12em] text-foreground">
                  {SHORT_NAMES[product.handle] ?? product.title}
                </span>
                <span className="flex shrink-0 items-baseline gap-1.5">
                  <Price
                    amount={product.priceAmount}
                    currencyCode={product.currencyCode}
                    className="text-xs"
                  />
                  {product.compareAtAmount ? (
                    <Price
                      amount={product.compareAtAmount}
                      currencyCode={product.currencyCode}
                      className="text-xs text-muted-foreground line-through"
                    />
                  ) : null}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
