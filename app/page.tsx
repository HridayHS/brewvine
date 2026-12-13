import type { Metadata } from "next";
import { Suspense } from "react";

import { HomeClient } from "@/components/flavour/home-client";
import { formatPrice } from "@/lib/money";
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
  const { products } = await getSearchIndexProducts({ limit: 250 });
  const mapped = products.map((product) => ({
    handle: product.handle,
    price: formatPrice(product.price),
    title: product.title,
  }));
  const assorted =
    mapped.find((product) => product.handle === "assorted-sachet-box-10-flavour") ?? null;
  const jars = mapped.filter((product) => product.handle !== assorted?.handle);
  return <HomeClient assorted={assorted} jars={jars} />;
}

export default function HomePage() {
  return (
    <Suspense fallback={<div aria-busy="true" className="min-h-svh bg-[#6e3818]" />}>
      <HomeContent />
    </Suspense>
  );
}
