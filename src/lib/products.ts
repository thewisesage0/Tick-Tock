import w1 from "@/assets/watch-1.jpg";
import w2 from "@/assets/watch-2.jpg";
import w3 from "@/assets/watch-3.jpg";
import hero from "@/assets/hero-watch.png";
import story from "@/assets/story.jpg";

export type Strap = {
  id: string;
  name: string;
  material: string;
  swatch: string;
};

export type Variant = {
  id: string;
  name: string;
  accent: string;
  hex: string;
  priceDelta: number;
};

export type Product = {
  id: string;
  ref: string;
  name: string;
  tagline: string;
  price: number;
  currency: string;
  tag: string;
  collection: string;
  availability: string;
  warranty: string;
  delivery: string;
  hero: string;
  gallery: { src: string; alt: string; kind: "photo" | "video" }[];
  rotationImage: string;
  description: string;
  specs: { label: string; value: string }[];
  variants: Variant[];
  straps: Strap[];
};

export const products: Record<string, Product> = {
  "nebula-01": {
    collection: "Nebula Series",
    availability: "In stock — 4 remaining",
    warranty: "5-year international",
    delivery: "Ships in 3–5 weeks",
    id: "nebula-01",
    ref: "TT-N01",
    name: "Nebula 01",
    tagline: "The signature skeleton tourbillon, reimagined for the next century.",
    price: 18400,
    currency: "USD",
    tag: "New",
    hero,
    rotationImage: hero,
    gallery: [
      { src: hero, alt: "Nebula 01 front view", kind: "photo" },
      { src: w1, alt: "Nebula 01 on midnight background", kind: "photo" },
      { src: story, alt: "Master watchmaker assembling the caliber", kind: "photo" },
      { src: w3, alt: "Nebula 01 lume detail", kind: "photo" },
    ],
    description:
      "Nebula 01 is our first fully in-house skeleton tourbillon. 380 components. 240 hours of assembly. Sapphire on both sides so you can watch time being made.",
    specs: [
      { label: "Case", value: "42mm · Grade-5 Titanium" },
      { label: "Movement", value: "Caliber TT-72 · Automatic" },
      { label: "Power Reserve", value: "72 hours" },
      { label: "Frequency", value: "28,800 vph (4Hz)" },
      { label: "Water Resistance", value: "100m" },
      { label: "Crystal", value: "Domed sapphire, AR-coated" },
    ],
    variants: [
      { id: "electric", name: "Electric Blue", accent: "oklch(0.72 0.19 258)", hex: "#3F82FF", priceDelta: 0 },
      { id: "chrome", name: "Chrome Silver", accent: "oklch(0.88 0.008 260)", hex: "#D8DCE3", priceDelta: 0 },
      { id: "aurora", name: "Aurora Purple", accent: "oklch(0.65 0.22 300)", hex: "#B455F0", priceDelta: 1200 },
    ],
    straps: [
      { id: "alligator", name: "Black Alligator", material: "Handmade in Milan", swatch: "#0d0d10" },
      { id: "rubber", name: "Vulcanized Rubber", material: "FKM, waterproof", swatch: "#1a1a1e" },
      { id: "titanium", name: "Titanium Bracelet", material: "Grade-5, brushed", swatch: "#8c8f97" },
      { id: "nato", name: "Deep Sea NATO", material: "Ballistic weave", swatch: "#1e2a44" },
    ],
  },
  "aurum-skeleton": {
    collection: "Aurum Haute Horlogerie",
    availability: "Made to order — 100 pieces",
    warranty: "Lifetime, transferable",
    delivery: "Ships in 8–10 weeks",
    id: "aurum-skeleton",
    ref: "TT-AS02",
    name: "Aurum Skeleton",
    tagline: "Rose gold. Open heart. Limited to 100 owners worldwide.",
    price: 46900,
    currency: "USD",
    tag: "Limited",
    hero: w2,
    rotationImage: w2,
    gallery: [
      { src: w2, alt: "Aurum Skeleton", kind: "photo" },
      { src: hero, alt: "Aurum Skeleton profile", kind: "photo" },
      { src: story, alt: "Aurum Skeleton assembly", kind: "photo" },
    ],
    description:
      "A single tourbillon suspended in rose gold, framed by three purple sapphires. Every movement is signed by its watchmaker.",
    specs: [
      { label: "Case", value: "40mm · 18K Rose Gold" },
      { label: "Movement", value: "Caliber TT-01T · Manual Tourbillon" },
      { label: "Power Reserve", value: "96 hours" },
      { label: "Frequency", value: "21,600 vph (3Hz)" },
      { label: "Water Resistance", value: "50m" },
      { label: "Crystal", value: "Double-domed sapphire" },
    ],
    variants: [
      { id: "rose", name: "Rose Gold", accent: "oklch(0.75 0.13 40)", hex: "#E8A88B", priceDelta: 0 },
      { id: "yellow", name: "Yellow Gold", accent: "oklch(0.82 0.15 90)", hex: "#F0C86A", priceDelta: 0 },
      { id: "platinum", name: "Platinum", accent: "oklch(0.9 0.005 260)", hex: "#DDE0E6", priceDelta: 8400 },
    ],
    straps: [
      { id: "alligator-brown", name: "Cognac Alligator", material: "Handmade in Milan", swatch: "#3a2216" },
      { id: "alligator-black", name: "Black Alligator", material: "Handmade in Milan", swatch: "#0d0d10" },
      { id: "gold-bracelet", name: "Solid Gold Bracelet", material: "18K, hand-finished", swatch: "#c9a170" },
    ],
  },
  "cyphrus-titan": {
    collection: "Cyphrus Field Series",
    availability: "In stock — ready to ship",
    warranty: "5-year international",
    delivery: "Ships in 5–7 days",
    id: "cyphrus-titan",
    ref: "TT-CT03",
    name: "Cyphrus Titan",
    tagline: "Titanium. Ceramic. Cyan lume that burns for eight hours.",
    price: 12750,
    currency: "USD",
    tag: "Signature",
    hero: w3,
    rotationImage: w3,
    gallery: [
      { src: w3, alt: "Cyphrus Titan", kind: "photo" },
      { src: w1, alt: "Cyphrus in ambient light", kind: "photo" },
      { src: story, alt: "Cyphrus caliber assembly", kind: "photo" },
    ],
    description:
      "Built for the field, dressed for the boardroom. 300m water resistance, magnetic-shielded escapement, cyan Lume X3 indexes.",
    specs: [
      { label: "Case", value: "44mm · Titanium & Ceramic" },
      { label: "Movement", value: "Caliber TT-72 GMT · Automatic" },
      { label: "Power Reserve", value: "72 hours" },
      { label: "Frequency", value: "28,800 vph (4Hz)" },
      { label: "Water Resistance", value: "300m" },
      { label: "Crystal", value: "Sapphire, box-domed, AR-coated" },
    ],
    variants: [
      { id: "cyan", name: "Cyan Lume", accent: "oklch(0.78 0.15 195)", hex: "#3EDCE0", priceDelta: 0 },
      { id: "night", name: "Nightfall", accent: "oklch(0.5 0.05 260)", hex: "#3C4256", priceDelta: 0 },
      { id: "ember", name: "Ember Red", accent: "oklch(0.65 0.22 25)", hex: "#F04D3B", priceDelta: 900 },
    ],
    straps: [
      { id: "rubber", name: "Vulcanized Rubber", material: "FKM, waterproof", swatch: "#111114" },
      { id: "titanium", name: "Titanium Bracelet", material: "Grade-5, brushed", swatch: "#8c8f97" },
      { id: "nato-black", name: "Tactical NATO", material: "Ballistic weave", swatch: "#191a1e" },
    ],
  },
};

export function getProduct(id: string) {
  return products[id];
}

export const productList = Object.values(products);
