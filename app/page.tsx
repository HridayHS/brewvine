import type { Metadata } from "next";
import { Suspense } from "react";

import { HomeClient } from "@/components/flavour/home-client";
import { ASSORTED_HANDLE, SHOP_PRODUCT_COUNT, toShopProduct } from "@/lib/flavours";
import { getSearchIndexProducts } from "@/lib/product/server";
import { buildAlternates, buildOpenGraph } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const title = "BREWVINE — 10 flavours. One box.";
  const description =
    "Brewvine flavoured instant coffee. 30 assorted sachets, 10 flavours, no added sugar, 100% Arabica.";
  return {
    alternates: buildAlternates({ pathname: "/" }),
    description,
    openGraph: buildOpenGraph({
      description,
      title,
      type: "website",
      url: "/",
    }),
    title: { absolute: title },
  };
}

async function HomeContent() {
  const { products } = await getSearchIndexProducts({ limit: SHOP_PRODUCT_COUNT });
  const mapped = products.map(toShopProduct);
  const assorted = mapped.find((product) => product.handle === ASSORTED_HANDLE) ?? null;
  const jars = mapped.filter((product) => product.handle !== assorted?.handle);
  return <HomeClient assorted={assorted} jars={jars} />;
}

export default function HomePage() {
  return (
    <Suspense fallback={<div aria-busy="true" className="min-h-svh bg-[#0d4a30]" />}>
      <HomeContent />
    </Suspense>
  );
}
