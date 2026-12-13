import type { Metadata } from "next";
import { Suspense } from "react";

import { Catalogue } from "@/components/product/catalogue";
import { Page } from "@/components/ui/page";
import { shopConfig } from "@/lib/config";
import { getSearchIndexProducts } from "@/lib/product/server";
import { buildAlternates, buildOpenGraph } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const title = "BREWVINE";
  const description = "Brewvine flavoured instant coffee. Direct products, nothing else.";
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

async function CatalogueContent() {
  const { products } = await getSearchIndexProducts({ limit: 250 });
  return (
    <Catalogue
      products={products.map((product) => ({
        handle: product.handle,
        id: product.id,
        image: product.featuredImage?.url ?? null,
        title: product.title,
      }))}
    />
  );
}

export default function HomePage() {
  return (
    <Page className="pt-0">
      <div className="w-full px-2 py-4 lg:px-3">
        <Suspense fallback={<div aria-busy="true" className="min-h-screen bg-background" />}>
          <CatalogueContent />
        </Suspense>
      </div>
    </Page>
  );
}
