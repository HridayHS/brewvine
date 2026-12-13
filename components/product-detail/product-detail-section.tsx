import { cn } from "cn";
import { MinusIcon, PlusIcon } from "lucide-react";
import Image from "next/image";
import { type CSSProperties, type ReactNode, Suspense } from "react";

import { ProductGallery, type GalleryImage } from "@/components/flavour/product-gallery";
import { ProductBackButton } from "@/components/product-detail/back-button";
import { BundleRelationships } from "@/components/product-detail/bundle-components";
import { BuyButtons, PurchaseOptions } from "@/components/product-detail/buy-buttons";
import { ComplementaryProducts } from "@/components/product-detail/complementary-products";
import { GiftCardPurchaseForm } from "@/components/product-detail/gift-card-purchase-form";
import { ProductOpenGraph } from "@/components/product-detail/open-graph";
import {
  ProductForm,
  ProductFormOptions,
  ProductFormPrice,
} from "@/components/product-detail/product-form";
import { ProductInfoOptions } from "@/components/product-detail/product-info";
import { ProductPrice } from "@/components/product-detail/product-price";
import { ProductSchema } from "@/components/product-detail/schema";
import { BreadcrumbSchema } from "@/components/schema/breadcrumb-schema";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link } from "@/components/ui/link";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { shopConfig } from "@/lib/config";
import { FLAVOURS, JAR_FLAVOUR_IMAGES } from "@/lib/flavours";
import type { ShopProduct } from "@/lib/flavours";
import { getProductPurchaseOptions, toProductFormInput, toStaticOptionGroups } from "@/lib/product";
import type { ProductDetails, ProductVariant } from "@/lib/product/types";

const ASSORTED_HANDLE = "assorted-sachet-box-10-flavour";
const PRICE_CLASS = "font-sans text-4xl font-semibold tracking-tight text-inherit md:text-5xl";

interface Presentation {
  bg: string;
  deep: string;
  images: GalleryImage[];
  ink: string;
  name: string;
  sub: string;
}

function presentation(product: ProductDetails): Presentation {
  if (product.handle === ASSORTED_HANDLE) {
    return {
      bg: "#e8a91c",
      deep: "#8a5a00",
      images: [
        {
          alt: "Brewvine sachet box with sachets and iced coffee",
          src: "/images/product/box-flavour.jpg",
        },
        { alt: "All 10 Brewvine sachet flavours", src: "/images/product/sachet-fan.jpg" },
        { alt: "Brewvine iced coffee", src: "/images/product/iced-coffee-lifestyle.jpg" },
        { alt: "Brewvine hot coffee", src: "/images/product/hot-coffee-lifestyle.jpg" },
      ],
      ink: "#2b1a00",
      name: "Sachet Box",
      sub: "30 sachets · 10 flavours",
    };
  }
  const flavour = FLAVOURS.find((item) => item.jarHandle === product.handle);
  if (flavour) {
    const size = product.handle.includes("50-gms") ? "50g" : "100g";
    return {
      bg: flavour.bg,
      deep: flavour.deep,
      images: [
        {
          alt: `${flavour.name} jar`,
          src: JAR_FLAVOUR_IMAGES[product.handle] ?? flavour.image,
        },
        { alt: `${flavour.name} sachet`, contain: true, src: flavour.image },
      ],
      ink: flavour.ink,
      name: flavour.name,
      sub: `${size} jar`,
    };
  }
  return {
    bg: "#000000",
    deep: "#000000",
    images: product.images.map((image) => ({
      alt: image.altText ?? product.title,
      src: image.url,
    })),
    ink: "#ffffff",
    name: product.title,
    sub: "",
  };
}

export function ProductDetailSection({
  product,
  products,
  variantPromise,
}: {
  product: ProductDetails;
  products: ShopProduct[];
  variantPromise: Promise<ProductVariant | undefined>;
}) {
  return (
    <>
      <ProductSchema
        product={{
          availableForSale: product.availableForSale,
          currencyCode: product.currencyCode,
          description: product.description,
          handle: product.handle,
          images: product.images,
          offerCount:
            product.variantsComplete && product.variants
              ? product.variants.length
              : product.variantsCount,
          priceRange: product.priceRange,
          sku: product.defaultVariantSku,
          title: product.title,
          vendor: product.vendor,
        }}
      />
      <ProductOpenGraph
        availableForSale={product.availableForSale}
        price={product.priceRange.minVariantPrice}
      />
      <BreadcrumbSchema
        items={[
          { name: shopConfig.site.name, path: "/" },
          { name: product.title, path: `/products/${product.handle}` },
        ]}
      />
      <ProductInfoArea product={product} products={products} variantPromise={variantPromise} />
    </>
  );
}

function ProductInfoArea({
  product,
  products,
  variantPromise,
}: {
  product: ProductDetails;
  products: ShopProduct[];
  variantPromise: Promise<ProductVariant | undefined>;
}) {
  const look = presentation(product);
  const singleVariant = product.variantsCount === 1;
  const allInStock = product.defaultVariant?.availableForSale ?? product.availableForSale;
  const hasOptions = product.options.some((option) => option.values.length > 1);
  const isAssorted = product.handle === ASSORTED_HANDLE;

  return (
    <div
      className="w-full overflow-x-clip transition-colors duration-700"
      style={{ backgroundColor: look.bg, color: look.ink }}
    >
      <section className="relative -mt-16 overflow-hidden px-5 pt-24 pb-14 md:px-10 md:pt-32 md:pb-20">
        <div aria-hidden="true" className="grain pointer-events-none absolute inset-0" />
        <div className="relative grid gap-6 lg:grid-cols-2 lg:gap-x-14 lg:gap-y-6">
          <div className="grid content-start gap-6 lg:col-start-1">
            <ProductBackButton />
            <div className="overflow-hidden">
              <h1
                className="animate-flavour-title text-[length:var(--title-size)] leading-[0.85] font-semibold tracking-[-0.04em] whitespace-nowrap uppercase lg:text-[length:calc(var(--title-size)*0.48)]"
                style={
                  {
                    "--title-size": `${Math.min(15, 135 / look.name.length)}vw`,
                  } as CSSProperties
                }
              >
                {look.name}
              </h1>
            </div>
            {look.sub ? (
              <p
                className="animate-flavour-rise text-sm font-semibold tracking-[0.28em] uppercase opacity-70"
                style={{ animationDelay: "120ms" }}
              >
                {look.sub}
              </p>
            ) : null}
          </div>
          <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mx-auto lg:w-full lg:max-w-[600px] lg:self-center">
            <ProductGallery images={look.images} ink={look.ink} />
          </div>
          <div className="grid content-start gap-6 lg:col-start-1">
            <div className="animate-flavour-rise grid gap-5" style={{ animationDelay: "220ms" }}>
              {product.hasUniformPricing ? (
                <ProductPrice
                  amount={product.priceRange.minVariantPrice.amount}
                  badge={false}
                  currencyCode={product.priceRange.minVariantPrice.currencyCode}
                  compareAtAmount={product.compareAtPriceRange?.minVariantPrice.amount}
                  priceClassName={PRICE_CLASS}
                />
              ) : null}
              {singleVariant ? (
                <ProductInfoContent
                  look={look}
                  priceSlot={
                    !product.hasUniformPricing ? (
                      <Suspense fallback={<div className="h-12" aria-hidden />}>
                        <ResolvedProductPrice variantPromise={variantPromise} />
                      </Suspense>
                    ) : undefined
                  }
                  product={product}
                  selectedVariant={product.defaultVariant}
                />
              ) : (
                <Suspense
                  fallback={
                    <ProductInfoFallback
                      allInStock={allInStock}
                      hasOptions={hasOptions}
                      look={look}
                      product={product}
                    />
                  }
                >
                  <ResolvedProductInfo
                    look={look}
                    product={product}
                    variantPromise={variantPromise}
                  />
                </Suspense>
              )}
            </div>
            <div
              className="animate-flavour-rise grid gap-4 text-base font-medium"
              style={{ animationDelay: "320ms" }}
            >
              <p className="opacity-80">
                {isAssorted
                  ? "3 sachets each · No added sugar · 100% Arabica"
                  : "No added sugar · 100% Arabica"}
              </p>
              {isAssorted ? (
                <div className="flex flex-wrap gap-2" aria-label="All 10 flavours">
                  {FLAVOURS.map((item) => {
                    const pill = (
                      <span
                        className="inline-flex h-10 items-center rounded-full px-4 text-sm font-semibold whitespace-nowrap"
                        style={{ backgroundColor: item.bg, color: item.ink }}
                      >
                        {item.name}
                      </span>
                    );
                    return item.jarHandle ? (
                      <Link
                        key={item.slug}
                        href={`/products/${item.jarHandle}`}
                        prefetch={true}
                        className="transition-transform duration-300 hover:scale-105 active:scale-95"
                      >
                        {pill}
                      </Link>
                    ) : (
                      <span key={item.slug}>{pill}</span>
                    );
                  })}
                </div>
              ) : null}
              <ol className="grid gap-1 opacity-80">
                <li>1. Add coffee</li>
                <li>2. Hot or cold water, or milk</li>
                <li>3. Stir</li>
              </ol>
            </div>
            {!product.isGiftCard &&
            shopConfig.pdp.bundles.isEnabled &&
            (product.defaultVariant?.hasBundleComponents ||
              product.defaultVariant?.hasBundleParents) ? (
              <BundleRelationships productId={product.id} variantId={product.defaultVariant.id} />
            ) : null}
            {!product.isGiftCard && shopConfig.pdp.complementaryProducts.isEnabled ? (
              <ComplementaryProducts
                handle={product.handle}
                limit={4}
                productId={product.id}
                title="Pairs Well With"
              />
            ) : null}
          </div>
        </div>
      </section>
      <OtherFlavours currentHandle={product.handle} products={products} />
    </div>
  );
}

function OtherFlavours({
  currentHandle,
  products,
}: {
  currentHandle: string;
  products: ShopProduct[];
}) {
  const byHandle = new Map(products.map((item) => [item.handle, item]));
  const tiles = [
    ...(currentHandle !== ASSORTED_HANDLE
      ? [
          {
            bg: "#e8a91c",
            handle: ASSORTED_HANDLE,
            image: "/images/product/box-flavour.jpg",
            ink: "#2b1a00",
            name: "Sachet Box",
            sub: "30 sachets · 10 flavours",
          },
        ]
      : []),
    ...FLAVOURS.filter((item) => item.jarHandle && item.jarHandle !== currentHandle).map(
      (item) => ({
        bg: item.bg,
        handle: item.jarHandle ?? "",
        image: JAR_FLAVOUR_IMAGES[item.jarHandle ?? ""] ?? item.image,
        ink: item.ink,
        name: item.name,
        sub: item.jarHandle?.includes("50-gms") ? "50g" : "100g",
      }),
    ),
  ];
  return (
    <section className="grid gap-6 px-5 pb-20 md:px-10">
      <h2 className="text-sm font-semibold tracking-[0.28em] uppercase opacity-70">
        Other flavours
      </h2>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {tiles.map((tile, index) => {
          const item = byHandle.get(tile.handle);
          return (
            <Link
              key={tile.handle}
              href={`/products/${tile.handle}`}
              prefetch={true}
              className="animate-flavour-rise group relative flex min-w-0 flex-col overflow-hidden rounded-3xl"
              style={{
                animationDelay: `${Math.min(index, 5) * 90}ms`,
                backgroundColor: tile.bg,
                color: tile.ink,
              }}
            >
              <span className="relative block aspect-square w-full shrink-0 overflow-hidden">
                <Image
                  src={tile.image}
                  alt={`${tile.name} coffee`}
                  width={1000}
                  height={1000}
                  sizes="100vw"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </span>
              <span className="flex min-h-[6.75rem] flex-1 flex-col justify-center gap-1 px-4 py-4 md:min-h-[5.5rem] md:px-5 md:flex-row md:items-center md:justify-between md:gap-3">
                <span className="min-w-0 text-lg leading-[1.05] font-semibold tracking-tight break-words uppercase md:text-2xl">
                  {tile.name}
                </span>
                <span className="min-w-0 text-[13px] leading-snug font-semibold break-words opacity-80 md:text-right md:text-sm">
                  {item ? `${item.price} · ` : ""}
                  {tile.sub}
                </span>
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

async function ResolvedProductPrice({
  variantPromise,
}: {
  variantPromise: Promise<ProductVariant | undefined>;
}) {
  const variant = await variantPromise;
  return (
    <ProductFormPrice
      badge={false}
      fallbackVariant={
        variant ? { compareAtPrice: variant.compareAtPrice, price: variant.price } : undefined
      }
      priceClassName={PRICE_CLASS}
    />
  );
}

async function ResolvedProductInfo({
  look,
  product,
  variantPromise,
}: {
  look: Presentation;
  product: ProductDetails;
  variantPromise: Promise<ProductVariant | undefined>;
}) {
  return (
    <ProductInfoContent look={look} product={product} selectedVariant={await variantPromise} />
  );
}

function ProductInfoContent({
  look,
  priceSlot,
  product,
  selectedVariant,
}: {
  look: Presentation;
  priceSlot?: ReactNode;
  product: ProductDetails;
  selectedVariant: ProductVariant | undefined;
}) {
  const formProduct = toProductFormInput(product, selectedVariant);
  const fallbackVariant = formProduct.selectedOrFirstAvailableVariant ?? undefined;
  const hasOptions = product.options.some((option) => option.values.length > 1);

  return (
    <ProductForm product={formProduct}>
      <div className="grid gap-5">
        {!product.hasUniformPricing ? (
          <div data-slot="product-info-price">
            {priceSlot ?? (
              <ProductFormPrice
                badge={false}
                fallbackVariant={fallbackVariant}
                priceClassName={PRICE_CLASS}
              />
            )}
          </div>
        ) : null}
        {hasOptions ? <ProductFormOptions handle={product.handle} /> : null}
        {product.isGiftCard ? (
          <GiftCardPurchaseForm />
        ) : (
          <BuyButtons
            bg={look.bg}
            fallbackVariant={fallbackVariant}
            ink={look.ink}
            availableForSale={product.availableForSale}
            buyWithShop={shopConfig.pdp.buyWithShop.isEnabled}
            quantityPicker={shopConfig.pdp.quantityPicker.isEnabled}
          />
        )}
      </div>
    </ProductForm>
  );
}

function ProductInfoFallback({
  allInStock,
  hasOptions,
  look,
  product,
}: {
  allInStock: boolean;
  hasOptions: boolean;
  look: Presentation;
  product: ProductDetails;
}) {
  return (
    <div className="grid gap-5">
      {!product.hasUniformPricing ? <div className="h-12" aria-hidden /> : null}
      {hasOptions ? (
        <ProductInfoOptions options={toStaticOptionGroups(product)} hideImages />
      ) : null}
      {product.isGiftCard ? (
        <GiftCardPurchaseFormFallback />
      ) : (
        <BuyButtonsFallback allInStock={allInStock} look={look} variant={product.defaultVariant} />
      )}
    </div>
  );
}

function GiftCardPurchaseFormFallback() {
  return (
    <div className="grid gap-5">
      <div className="grid gap-2.5">
        <div className="grid gap-2.5">
          <Label>Recipient email</Label>
          <Input type="email" disabled placeholder="friend@example.com" />
        </div>
        <div className="grid gap-2.5">
          <Label>Recipient name</Label>
          <Input type="text" disabled placeholder="Friend's name (optional)" />
        </div>
        <div className="grid gap-2.5">
          <Label>Message</Label>
          <Textarea rows={3} disabled placeholder="Write a personal note (optional)" />
        </div>
        <div className="grid gap-3 rounded-lg border p-3">
          <div className="flex items-center justify-between gap-2.5">
            <Label>Schedule for later</Label>
            <span className="inline-flex h-[1.15rem] w-8 items-center rounded-full bg-input opacity-50" />
          </div>
        </div>
      </div>
      <div className="flex min-h-14 w-full cursor-not-allowed items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground opacity-50">
        Add to Cart
      </div>
    </div>
  );
}

function QuantityPickerFallback() {
  return (
    <div
      aria-hidden="true"
      className="grid min-h-14 w-32 shrink-0 grid-cols-[3rem_2rem_3rem] rounded-l-[2rem] rounded-r-md ring-1 ring-current/30 ring-inset"
    >
      <span className="flex size-12 items-center justify-center opacity-50">
        <MinusIcon className="size-4 shrink-0" />
      </span>
      <span className="flex h-12 w-8 items-center justify-center text-sm font-medium tabular-nums">
        1
      </span>
      <span className="flex size-12 items-center justify-center">
        <PlusIcon className="size-4 shrink-0" />
      </span>
    </div>
  );
}

function BuyButtonsFallback({
  allInStock,
  look,
  variant,
}: {
  allInStock: boolean;
  look: Presentation;
  variant: ProductVariant | undefined;
}) {
  const { plans, selectedPlan } = getProductPurchaseOptions(variant);
  const showBuyNow =
    shopConfig.pdp.buyWithShop.isEnabled && !selectedPlan && !variant?.requiresSellingPlan;
  return (
    <div className="grid w-full gap-3">
      {variant ? (
        <PurchaseOptions
          disabled
          plans={plans}
          price={variant.price}
          requiresSellingPlan={variant.requiresSellingPlan}
          selectedPlan={selectedPlan}
        />
      ) : null}
      <div className="flex w-full items-stretch gap-[2px]">
        {shopConfig.pdp.quantityPicker.isEnabled ? <QuantityPickerFallback /> : null}
        {showBuyNow ? (
          <div
            className={cn(
              "flex min-h-14 min-w-0 flex-1 basis-0 items-center justify-center rounded-r-md px-2 text-xs font-semibold tracking-wide uppercase md:text-sm",
              shopConfig.pdp.quantityPicker.isEnabled ? "rounded-l-md" : "rounded-l-[2rem]",
              !allInStock && "invisible",
            )}
            style={{ backgroundColor: look.ink, color: look.bg }}
          >
            Buy Now
          </div>
        ) : null}
        <div
          className={cn(
            "flex min-h-14 min-w-0 flex-1 basis-0 items-center justify-center px-2 text-xs font-semibold tracking-wide uppercase md:text-sm",
            showBuyNow || shopConfig.pdp.quantityPicker.isEnabled
              ? "rounded-l-md rounded-r-[2rem]"
              : "rounded-[2rem]",
          )}
          style={{ backgroundColor: look.ink, color: look.bg }}
        >
          {allInStock ? "Add to Cart" : "Out of Stock"}
        </div>
      </div>
    </div>
  );
}

export function ProductDetailSkeleton() {
  return (
    <div aria-busy="true" className="-mt-16 min-h-svh bg-black px-5 pt-24 md:px-10 md:pt-32">
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
        <div className="grid content-start gap-6">
          <Skeleton className="h-24 w-4/5 rounded-3xl md:h-36" />
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-12 w-48" />
          <Skeleton className="min-h-14 w-full rounded-full" />
        </div>
        <Skeleton className="order-first aspect-square w-full rounded-[2rem] lg:order-last" />
      </div>
    </div>
  );
}
