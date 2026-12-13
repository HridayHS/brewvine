import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ProductViewedTracker } from "@/components/analytics/trackers";
import {
  ProductDetailSection,
  ProductDetailSkeleton,
} from "@/components/product-detail/product-detail-section";
import { RecentlyViewedRecorder } from "@/components/product-detail/recently-viewed";
import { formatPrice } from "@/lib/money";
const PRODUCT_HANDLES = [
  "assorted-sachet-box-10-flavour",
  "cafe-classico-classic-premium-instant-coffee-100-gms",
  "hazelrush-premium-instant-coffee-100-gms",
  "mocha-mood-premium-instant-coffee-100-gms",
  "cookie-crumble-premium-instant-coffee-50-gms",
  "raspresso-premium-instant-coffee-50-gms",
  "vanillatte-premium-instant-coffee-50-gms",
];
import {
  buildProductUrl,
  defaultSelectedOptions,
  findListedVariant,
  findLoadedVariant,
  getSelectedColor,
  hasColorImagePartitioning,
  parseSelectedOptions,
  toSelectedOptionList,
} from "@/lib/product";
import { getProduct, getSearchIndexProducts } from "@/lib/product/server";
import type { ProductVariant } from "@/lib/product/types";
import { buildAlternates, buildOpenGraph } from "@/lib/seo";
import { fetchProductVariant } from "@/lib/shopify/operations/products/server";

async function buildProductMetadata(
  handle: string,
  searchParams: Record<string, string | string[] | undefined>,
): Promise<Metadata> {
  const product = await getProduct({
    handle,
  });
  if (!product) notFound();
  const canonicalPath = `/products/${handle}`;
  const color = getSelectedColor(product, parseSelectedOptions(product.options, searchParams));
  const image = color?.image ?? product.featuredImage;
  const images = image
    ? [
        {
          alt: image.altText,
          url: image.url,
          ...(image.width > 0 && image.height > 0
            ? { height: image.height, width: image.width }
            : {}),
        },
      ]
    : ["/og-default.png"];
  return {
    alternates: buildAlternates({
      pathname: canonicalPath,
    }),
    description: product.seo.description,
    openGraph: buildOpenGraph({
      description: product.seo.description,
      images,
      title: product.seo.title,
      url: color ? buildProductUrl(handle, [color.option]) : canonicalPath,
    }),
    title: product.seo.title,
    twitter: {
      card: "summary_large_image",
      description: product.seo.description,
      images,
      title: product.seo.title,
    },
  };
}

export function generateStaticParams() {
  return PRODUCT_HANDLES.map((handle) => ({ handle }));
}

export async function generateMetadata({
  params,
  searchParams,
}: PageProps<"/products/[handle]">): Promise<Metadata> {
  const { handle } = await params;
  return buildProductMetadata(handle, (await searchParams) ?? {});
}

export default function ProductPage({ params, searchParams }: PageProps<"/products/[handle]">) {
  return (
    <Suspense fallback={<ProductDetailSkeleton />}>
      <ProductPageContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function ProductPageContent({
  params,
  searchParams,
}: Pick<PageProps<"/products/[handle]">, "params" | "searchParams">) {
  const { handle } = await params;
  const [product, { products }] = await Promise.all([
    getProduct({ handle }),
    getSearchIndexProducts({ limit: 250 }),
  ]);
  if (!product) notFound();
  const mapped = products.map((item) => ({
    handle: item.handle,
    price: formatPrice(item.price),
    title: item.title,
  }));

  const variantPromise: Promise<ProductVariant | undefined> = searchParams.then(
    async (resolvedSearchParams) => {
      const urlOptions = parseSelectedOptions(product.options, resolvedSearchParams ?? {});
      if (Object.keys(urlOptions).length === 0) return product.defaultVariant;
      const selectedOptions = { ...defaultSelectedOptions(product), ...urlOptions };
      // A complete variant list answers any combination the product has, as fresh as the cached product.
      const listedVariant = findListedVariant(product, selectedOptions);
      if (listedVariant) return listedVariant;
      // With no variant for sale and one gallery for every variant, the cached product answers the selection; a restock shows once that cache refreshes.
      if (!product.availableForSale && !hasColorImagePartitioning(product.options)) {
        const loadedVariant = findLoadedVariant(product, selectedOptions);
        if (loadedVariant) return loadedVariant;
      }
      // Uncached: past 250 variants the list is partial, and Shopify picks the variant for a combination the product lacks.
      return fetchProductVariant({
        handle,
        selectedOptions: toSelectedOptionList(selectedOptions),
      });
    },
  );
  return (
    <>
      <Suspense fallback={null}>
        <ProductViewedTracker
          product={{
            handle: product.handle,
            id: product.id,
            title: product.title,
            vendor: product.vendor,
          }}
          variantPromise={variantPromise}
        />
      </Suspense>
      <RecentlyViewedRecorder
        product={{
          featuredImage: product.featuredImage,
          handle: product.handle,
          id: product.id,
          price: product.price,
          title: product.title,
        }}
      />
      <ProductDetailSection product={product} products={mapped} variantPromise={variantPromise} />
    </>
  );
}
