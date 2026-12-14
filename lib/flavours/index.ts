import { formatPrice } from "@/lib/money";
import type { Money } from "@/lib/money/types";

export interface Flavour {
  accent: string;
  bg: string;
  deep: string;
  image: string;
  ink: string;
  jarHandle?: string;
  name: string;
  notes: string;
  slug: string;
}

// The flavour is the interface: every colour on the site comes from a pack.
export const FLAVOURS: Flavour[] = [
  {
    accent: "#fff3c4",
    bg: "#e8a91c",
    deep: "#8a5a00",
    image: "/images/sachets/saffron-sip.webp",
    ink: "#2b1a00",
    name: "Saffron Sip",
    notes: "Golden. Aromatic. Majestic.",
    slug: "saffron-sip",
  },
  {
    accent: "#b98a3e",
    bg: "#ead9b4",
    deep: "#c8a869",
    image: "/images/sachets/vanillatte.webp",
    ink: "#3a2a12",
    jarHandle: "vanillatte-premium-instant-coffee-50-gms",
    name: "Vanillatte",
    notes: "Soft. Smooth. Subtle.",
    slug: "vanillatte",
  },
  {
    accent: "#ff9db4",
    bg: "#7e0f2c",
    deep: "#45061a",
    image: "/images/sachets/raspresso.webp",
    ink: "#ffe9ee",
    jarHandle: "raspresso-premium-instant-coffee-50-gms",
    name: "Raspresso",
    notes: "Silky. Sweet. Radiant.",
    slug: "raspresso",
  },
  {
    accent: "#f0c08a",
    bg: "#6e3818",
    deep: "#3c1c08",
    image: "/images/sachets/cookie-crumble.webp",
    ink: "#fbeed9",
    jarHandle: "cookie-crumble-premium-instant-coffee-50-gms",
    name: "Cookie Crumble",
    notes: "Crunchy. Creamy. Irresistible.",
    slug: "cookie-crumble",
  },
  {
    accent: "#d9b45b",
    bg: "#0d4a30",
    deep: "#052e1d",
    image: "/images/sachets/irish-aura.webp",
    ink: "#eaf5ec",
    name: "Irish Aura",
    notes: "Bold. Smooth. Spirited.",
    slug: "irish-aura",
  },
  {
    accent: "#e08a4c",
    bg: "#381a0e",
    deep: "#1c0b04",
    image: "/images/sachets/mocha-mood.webp",
    ink: "#f7e3d0",
    jarHandle: "mocha-mood-premium-instant-coffee-100-gms",
    name: "Mocha Mood",
    notes: "Smooth. Deep. Indulgent.",
    slug: "mocha-mood",
  },
  {
    accent: "#7a4a1e",
    bg: "#c99e67",
    deep: "#8f6535",
    image: "/images/sachets/hazelrush.webp",
    ink: "#2e1c08",
    jarHandle: "hazelrush-premium-instant-coffee-100-gms",
    name: "HazelRush",
    notes: "Nutty. Smooth. Comforting.",
    slug: "hazelrush",
  },
  {
    accent: "#d9a441",
    bg: "#17100b",
    deep: "#000000",
    image: "/images/sachets/caffe-classico.webp",
    ink: "#f5e9d3",
    jarHandle: "cafe-classico-classic-premium-instant-coffee-100-gms",
    name: "Caffè Classico",
    notes: "The classic roast. Nothing to hide behind.",
    slug: "caffe-classico",
  },
  {
    accent: "#ffffff",
    bg: "#ef6f9c",
    deep: "#b81f57",
    image: "/images/sachets/cheesecake-berry.webp",
    ink: "#3d0a1e",
    name: "Cheesecake Berry",
    notes: "Sweet. Creamy. Craveable.",
    slug: "cheesecake-berry",
  },
  {
    accent: "#c98a4b",
    bg: "#2a140d",
    deep: "#120604",
    image: "/images/sachets/belgian-bliss.webp",
    ink: "#f3e2cf",
    name: "Belgian Bliss",
    notes: "Dark. Deep. Divine.",
    slug: "belgian-bliss",
  },
];

export const JAR_FLAVOUR_IMAGES: Record<string, string> = {
  "cafe-classico-classic-premium-instant-coffee-100-gms": "/images/jars/caffe-classico-flavour.jpg",
  "cookie-crumble-premium-instant-coffee-50-gms": "/images/jars/cookie-crumble-flavour.jpg",
  "hazelrush-premium-instant-coffee-100-gms": "/images/jars/hazelrush-flavour.jpg",
  "mocha-mood-premium-instant-coffee-100-gms": "/images/jars/mocha-mood-flavour.jpg",
  "raspresso-premium-instant-coffee-50-gms": "/images/jars/raspresso-flavour.jpg",
  "vanillatte-premium-instant-coffee-50-gms": "/images/jars/vanillatte-flavour.jpg",
};

export const JAR_WHITE_IMAGES: Record<string, string> = {
  "cafe-classico-classic-premium-instant-coffee-100-gms": "/images/jars/caffe-classico-white.jpg",
  "cookie-crumble-premium-instant-coffee-50-gms": "/images/jars/cookie-crumble-white.jpg",
  "hazelrush-premium-instant-coffee-100-gms": "/images/jars/hazelrush-white.jpg",
  "mocha-mood-premium-instant-coffee-100-gms": "/images/jars/mocha-mood-white.jpg",
  "raspresso-premium-instant-coffee-50-gms": "/images/jars/raspresso-white.jpg",
  "vanillatte-premium-instant-coffee-50-gms": "/images/jars/vanillatte-white.jpg",
};

export interface ShopProduct {
  handle: string;
  price: string;
  title: string;
}

export const ASSORTED_HANDLE = "assorted-sachet-box-10-flavour";
export const JAR_FLAVOURS = FLAVOURS.filter((item) => item.jarHandle);
export const SHOP_PRODUCT_COUNT = JAR_FLAVOURS.length + 1;
export const SACHETS_PER_FLAVOUR = 3;
export const ASSORTED_SUB = `${SACHETS_PER_FLAVOUR * FLAVOURS.length} sachets · ${FLAVOURS.length} flavours`;

export function jarSize(handle: string | undefined): "50g" | "100g" {
  return handle?.includes("50-gms") ? "50g" : "100g";
}

export function toShopProduct(product: {
  handle: string;
  price: Money;
  title: string;
}): ShopProduct {
  return { handle: product.handle, price: formatPrice(product.price), title: product.title };
}
