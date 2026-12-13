# Brewvine

Ivory-grid storefront for Brewvine flavoured instant coffee. Direct products, nothing else.

## Stack

- Next.js 16 (App Router) + React 19, hosted on Vercel
- Shopify as backend via the Headless sales channel and `@shopify/hydrogen` SDK: catalog, inventory, cart, checkout, payments and orders all live in the existing Shopify store
- Based on the Vercel Shop template (2026.12.0)

Homepage categories (ALL / SACHETS / JARS) filter the grid client-side; category is derived from the product handle. Prices appear on product pages, not the homepage.

## Environment variables

Copy `.env.example` to `.env.local` for local dev, and set the same values in Vercel project settings. Required:

- `NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN` — the store's `*.myshopify.com` domain
- `NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN` — public Storefront API token from Shopify admin → Headless → Brewvine Headless → Storefront API
- `NEXT_PUBLIC_SHOPIFY_SHOP_ID` — numeric shop ID

Optional variables are documented in `.env.example`. Never commit a real token.

## Homepage images

Homepage and product page photos are the Shopify featured images for each product.

## Develop

```sh
pnpm install
pnpm dev
pnpm check
pnpm build
```

Requires Node 26 and pnpm 12 (see `package.json`).
