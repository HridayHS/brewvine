import type { Metadata } from "next";
import { Suspense } from "react";

import { Catalogue } from "@/components/product/catalogue";
import { Container } from "@/components/ui/container";
import { Page } from "@/components/ui/page";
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
        compareAtAmount: product.compareAtPrice?.amount ?? null,
        currencyCode: product.price.currencyCode,
        handle: product.handle,
        id: product.id,
        image: product.featuredImage?.url ?? null,
        priceAmount: product.price.amount,
        title: product.title,
      }))}
    />
  );
}

export default function HomePage() {
  return (
    <Page className="pt-0">
      <Container className="py-4">
        <Suspense fallback={<div aria-busy="true" className="min-h-screen bg-background" />}>
          <CatalogueContent />
        </Suspense>
      </Container>
    </Page>
  );
}
