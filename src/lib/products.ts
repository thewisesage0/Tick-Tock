import type { WatchParts } from "@/components/Watch";

export type Variant = {
  id: string;
  name: string;
  /** Flat colour for the picker. */
  hex: string;
  priceDelta: number;
  parts: Omit<WatchParts, "strap">;
};

export type Strap = {
  id: string;
  name: string;
  material: string;
  hex: string;
  /** Render name, or one per variant when the bracelet has to match the case. */
  render: string | Record<string, string>;
};

export type Product = {
  id: string;
  ref: string;
  name: string;
  tagline: string;
  description: string;
  price: number;
  tint: "silver" | "sand" | "sea";
  beatsPerSecond: 6 | 8;
  delivery: string;
  warranty: string;
  photo: { src: string; alt: string };
  closeUp: { src: string; alt: string };
  specs: { label: string; value: string }[];
  variants: Variant[];
  straps: Strap[];
};

const STEEL = "#b9bdc4";

export const products: Record<string, Product> = {
  "nebula-01": {
    id: "nebula-01",
    ref: "TT-N01",
    name: "Nebula 01",
    tagline: "Rings spread across the dial from the wheel that keeps the time.",
    description:
      "The balance wheel swings in the open at six o'clock. Every ring on the dial starts there, cut half a millimetre apart, so the watch looks the way a tick sounds.",
    price: 18400,
    tint: "silver",
    beatsPerSecond: 8,
    delivery: "3 to 5 weeks",
    warranty: "5 years, worldwide",
    photo: { src: "beauty-nebula", alt: "Nebula 01 with a blue dial, seen at an angle" },
    closeUp: { src: "macro-nebula", alt: "Close-up of the blued hands and open balance wheel" },
    specs: [
      { label: "Case", value: "40 mm steel" },
      { label: "Movement", value: "Caliber TT-72, automatic" },
      { label: "Power reserve", value: "72 hours" },
      { label: "Frequency", value: "4 Hz, eight beats a second" },
      { label: "Water resistance", value: "100 m" },
      { label: "Crystal", value: "Domed sapphire" },
    ],
    variants: [
      {
        id: "chrome",
        name: "Silver, blued hands",
        hex: "#c9cdd4",
        priceDelta: 0,
        parts: { dial: "chrome", case: "steel", cock: "steel", hands: "blued" },
      },
      {
        id: "electric",
        name: "Electric blue",
        hex: "#17459f",
        priceDelta: 0,
        parts: { dial: "electric", case: "steel", cock: "steel", hands: "rh" },
      },
      {
        id: "aurora",
        name: "Aurora purple",
        hex: "#5b359c",
        priceDelta: 1200,
        parts: { dial: "aurora", case: "steel", cock: "steel", hands: "rh" },
      },
    ],
    straps: [
      {
        id: "calf-black",
        name: "Black calfskin",
        material: "Pale stitching",
        hex: "#16181c",
        render: "calf-black",
      },
      {
        id: "bracelet",
        name: "Steel bracelet",
        material: "Three-row links",
        hex: STEEL,
        render: "bracelet-steel",
      },
      {
        id: "textile-navy",
        name: "Navy textile",
        material: "Tight weave",
        hex: "#1d2c4d",
        render: "textile-navy",
      },
      {
        id: "rubber",
        name: "Black rubber",
        material: "Waterproof",
        hex: "#0f1012",
        render: "rubber-black",
      },
    ],
  },
  "aurum-skeleton": {
    id: "aurum-skeleton",
    ref: "TT-AS02",
    name: "Aurum Skeleton",
    tagline: "We left the dial out, so you can watch the gears do the work.",
    description:
      "Six wheels hand the power down from the mainspring to the balance. On Aurum nothing covers them. The case is solid gold or platinum, and the hands match it.",
    price: 46900,
    tint: "sand",
    beatsPerSecond: 6,
    delivery: "8 to 10 weeks, made to order",
    warranty: "Lifetime, and it passes to the next owner",
    photo: { src: "beauty-aurum", alt: "Aurum Skeleton in rose gold on a cognac strap" },
    closeUp: { src: "macro-aurum", alt: "Close-up of the open gears, rubies and balance wheel" },
    specs: [
      { label: "Case", value: "40 mm, 18k gold or platinum" },
      { label: "Movement", value: "Caliber TT-01, hand-wound" },
      { label: "Power reserve", value: "96 hours" },
      { label: "Frequency", value: "3 Hz, six beats a second" },
      { label: "Water resistance", value: "50 m" },
      { label: "Crystal", value: "Domed sapphire" },
    ],
    variants: [
      {
        id: "rose",
        name: "Rose gold",
        hex: "#d79a7c",
        priceDelta: 0,
        parts: { dial: "sk-rose", case: "rose", cock: "rose", hands: "rose" },
      },
      {
        id: "yellow",
        name: "Yellow gold",
        hex: "#d8ae5c",
        priceDelta: 0,
        parts: { dial: "sk-yellow", case: "yellow", cock: "yellow", hands: "yellow" },
      },
      {
        id: "platinum",
        name: "Platinum",
        hex: "#c4c5c7",
        priceDelta: 8400,
        parts: { dial: "sk-plat", case: "plat", cock: "plat", hands: "plat" },
      },
    ],
    straps: [
      {
        id: "calf-cognac",
        name: "Cognac calfskin",
        material: "Cream stitching",
        hex: "#8a4a22",
        render: "calf-cognac",
      },
      {
        id: "calf-black",
        name: "Black calfskin",
        material: "Pale stitching",
        hex: "#16181c",
        render: "calf-black",
      },
      {
        id: "bracelet",
        name: "Matching bracelet",
        material: "Same metal as the case",
        hex: "#d79a7c",
        render: { rose: "bracelet-rose", yellow: "bracelet-yellow", platinum: "bracelet-plat" },
      },
    ],
  },
  "cyphrus-titan": {
    id: "cyphrus-titan",
    ref: "TT-CT03",
    name: "Cyphrus Titan",
    tagline: "Built to be read at the bottom of the sea, or at three in the morning.",
    description:
      "A titanium case, a ceramic timing bezel, and thick blocks of lume on every hour. Give it ten minutes of daylight and it glows until morning.",
    price: 12750,
    tint: "sea",
    beatsPerSecond: 8,
    delivery: "5 to 7 days",
    warranty: "5 years, worldwide",
    photo: { src: "beauty-cyphrus", alt: "Cyphrus Titan with a teal dial and ceramic bezel" },
    closeUp: { src: "macro-cyphrus", alt: "Cyphrus Titan glowing in the dark" },
    specs: [
      { label: "Case", value: "41 mm titanium, ceramic bezel" },
      { label: "Movement", value: "Caliber TT-72, automatic" },
      { label: "Power reserve", value: "72 hours" },
      { label: "Frequency", value: "4 Hz, eight beats a second" },
      { label: "Water resistance", value: "300 m" },
      { label: "Crystal", value: "Domed sapphire" },
    ],
    variants: [
      {
        id: "cyan",
        name: "Deep teal",
        hex: "#0f5a5e",
        priceDelta: 0,
        parts: { dial: "cyan", case: "ti", cock: "steel", hands: "field" },
      },
      {
        id: "night",
        name: "Nightfall",
        hex: "#24262b",
        priceDelta: 0,
        parts: { dial: "night", case: "ti", cock: "steel", hands: "field" },
      },
      {
        id: "ember",
        name: "Ember red",
        hex: "#9c2a1b",
        priceDelta: 900,
        parts: { dial: "ember", case: "ti", cock: "steel", hands: "field" },
      },
    ],
    straps: [
      {
        id: "rubber",
        name: "Black rubber",
        material: "Waterproof",
        hex: "#0f1012",
        render: "rubber-black",
      },
      {
        id: "bracelet",
        name: "Titanium bracelet",
        material: "Three-row links",
        hex: "#7d8087",
        render: "bracelet-ti",
      },
      {
        id: "textile-black",
        name: "Black textile",
        material: "Tight weave",
        hex: "#191a1d",
        render: "textile-black",
      },
    ],
  },
};

export const productList = Object.values(products);

export const getProduct = (id: string): Product | undefined => products[id];

/** The exact watch someone chose, falling back to the first option for anything unknown. */
export function configure(product: Product, variantId?: string, strapId?: string) {
  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
  const strap = product.straps.find((s) => s.id === strapId) ?? product.straps[0];
  const render = typeof strap.render === "string" ? strap.render : strap.render[variant.id];
  const parts: WatchParts = { ...variant.parts, strap: render };
  return { variant, strap, parts, price: product.price + variant.priceDelta };
}

export const money = (n: number) => `$${n.toLocaleString("en-US")}`;
