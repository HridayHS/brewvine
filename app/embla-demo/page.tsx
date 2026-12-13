import type { Metadata } from "next";
import { Suspense } from "react";

import { EmblaDemoClient } from "@/components/flavour/embla-demo-client";
import { formatPrice } from "@/lib/money";
import { getSearchIndexProducts } from "@/lib/product/server";

export const metadata: Metadata = {
  robots: { follow: false, index: false },
  title: "Embla demo — BREWVINE",
};

async function EmblaDemoContent() {
  const { products } = await getSearchIndexProducts({ limit: 250 });
  const mapped = products.map((product) => ({
    handle: product.handle,
    price: formatPrice(product.price),
    title: product.title,
  }));
  const assorted =
    mapped.find((product) => product.handle === "assorted-sachet-box-10-flavour") ?? null;
  const jars = mapped.filter((product) => product.handle !== assorted?.handle);
  return <EmblaDemoClient assorted={assorted} jars={jars} />;
}

export default function EmblaDemoPage() {
  return (
    <Suspense fallback={<div aria-busy="true" className="min-h-svh bg-[#e8a91c]" />}>
      <EmblaDemoContent />
    </Suspense>
  );
}
