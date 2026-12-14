import type { Metadata } from "next";
import { Suspense } from "react";

import { JarsClient } from "@/components/flavour/jars-client";
import { ASSORTED_HANDLE, SHOP_PRODUCT_COUNT, toShopProduct } from "@/lib/flavours";
import { getSearchIndexProducts } from "@/lib/product/server";
import { buildAlternates, buildOpenGraph } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const title = "The jars";
  const description =
    "Brewvine flavoured instant coffee jars. Six flavours in 50g and 100g, no added sugar, 100% Arabica.";
  return {
    alternates: buildAlternates({ pathname: "/jars" }),
    description,
    openGraph: buildOpenGraph({
      description,
      title,
      type: "website",
      url: "/jars",
    }),
    title,
  };
}

async function JarsContent() {
  const { products } = await getSearchIndexProducts({ limit: SHOP_PRODUCT_COUNT });
  const jars = products.filter((product) => product.handle !== ASSORTED_HANDLE).map(toShopProduct);
  return <JarsClient jars={jars} />;
}

export default function JarsPage() {
  return (
    <Suspense fallback={<div aria-busy="true" className="min-h-svh bg-[#ead9b4]" />}>
      <JarsContent />
    </Suspense>
  );
}
