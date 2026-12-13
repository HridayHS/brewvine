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

const SACHET_HANDLES = new Set(["assorted-sachet-box-10-flavour"]);

const JAR_ORDER = [
  "cafe-classico-classic-premium-instant-coffee-100-gms",
  "hazelrush-premium-instant-coffee-100-gms",
  "mocha-mood-premium-instant-coffee-100-gms",
  "cookie-crumble-premium-instant-coffee-50-gms",
  "raspresso-premium-instant-coffee-50-gms",
  "vanillatte-premium-instant-coffee-50-gms",
];

function categoryOf(product: CatalogueProduct): Exclude<Tab, "ALL"> {
  return SACHET_HANDLES.has(product.handle) ? "SACHETS" : "JARS";
}

function rankOf(product: CatalogueProduct): number {
  if (categoryOf(product) === "SACHETS") return 0;
  const jarIndex = JAR_ORDER.indexOf(product.handle);
  return jarIndex === -1 ? JAR_ORDER.length + 1 : jarIndex + 1;
}

export function Catalogue({ products }: { products: CatalogueProduct[] }) {
  const params = useSearchParams();
  const requested = params.get("tab");
  const tab: Tab = TABS.includes(requested as Tab) ? (requested as Tab) : "ALL";
  const visible = products
    .filter((product) => tab === "ALL" || categoryOf(product) === tab)
    .sort((a, b) => rankOf(a) - rankOf(b));
  return (
    <div className="grid gap-6">
      {visible.length === 0 ? (
        <p className="py-20 text-center text-sm tracking-widest text-muted-foreground">
          NOTHING HERE YET
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-x-2 gap-y-10 lg:grid-cols-4">
          {visible.map((product, index) => {
            const isSachet = categoryOf(product) === "SACHETS";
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
                        src={product.image}
                        alt={product.title}
                        fill
                        sizes="100vw"
                        loading={index < 3 ? "eager" : "lazy"}
                        className={isSachet ? "object-cover" : "object-contain"}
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
      )}
    </div>
  );
}
