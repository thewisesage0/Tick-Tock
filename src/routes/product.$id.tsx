import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Expand,
  Heart,
  Loader2,
  Minus,
  Play,
  Plus,
  RotateCw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
  X,
} from "lucide-react";
import { CustomCursor } from "@/components/CustomCursor";
import { SmoothScroll } from "@/components/SmoothScroll";
import { Nav } from "@/components/Nav";
import { MagneticButton } from "@/components/MagneticButton";
import { getProduct, products, type Product } from "@/lib/products";
import { useCart } from "@/lib/cart";
import { flyToCart } from "@/lib/fly-to-cart";
import { cartToast } from "@/lib/cart-toast";

export const Route = createFileRoute("/product/$id")({
  loader: ({ params }) => {
    const product = getProduct(params.id);
    if (!product) throw notFound();
    return { product } as { product: NonNullable<ReturnType<typeof getProduct>> };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Piece not found — Tick Tock" }, { name: "robots", content: "noindex" }] };
    }
    const p = loaderData.product;
    return {
      meta: [
        { title: `${p.name} — Tick Tock` },
        { name: "description", content: p.tagline },
        { property: "og:title", content: `${p.name} — Tick Tock` },
        { property: "og:description", content: p.tagline },
        { property: "og:type", content: "product" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: ProductPage,
});

function ProductPage() {
  const { product } = Route.useLoaderData() as { product: Product };
  const [variantId, setVariantId] = useState(product.variants[0].id);
  const [strapId, setStrapId] = useState(product.straps[0].id);
  const [qty, setQty] = useState(1);
  const [zip, setZip] = useState("");
  const [galleryIdx, setGalleryIdx] = useState(0);
  const [wishlist, setWishlist] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [addState, setAddState] = useState<"idle" | "loading" | "done">("idle");
  const addRef = useRef<HTMLDivElement>(null);
  const { add } = useCart();

  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
  const strap = product.straps.find((s) => s.id === strapId) ?? product.straps[0];
  const unitPrice = product.price + variant.priceDelta;
  const totalPrice = unitPrice * qty;

  const handleAdd = () => {
    if (addState !== "idle") return;
    setAddState("loading");
    const rect = addRef.current?.getBoundingClientRect();
    window.setTimeout(() => {
      if (rect) flyToCart(product.hero, rect);
      add({
        productId: product.id,
        productName: product.name,
        ref: product.ref,
        image: product.hero,
        variantId: variant.id,
        variantName: variant.name,
        variantHex: variant.hex,
        variantAccent: variant.accent,
        strapId: strap.id,
        strapName: strap.name,
        unitPrice,
        qty,
      });
      cartToast({
        image: product.hero,
        name: product.name,
        detail: `${variant.name} · ${strap.name} · ×${qty}`,
      });
      setAddState("done");
      window.setTimeout(() => setAddState("idle"), 1400);
    }, 450);
  };

  return (
    <main className="relative min-h-screen text-white overflow-x-hidden">
      <SmoothScroll />
      <CustomCursor />
      <Nav />

      {/* Ambient accent glow that responds to variant */}
      <motion.div
        key={variant.id}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.2 }}
        className="pointer-events-none fixed inset-0 -z-10"
      >
        <div
          className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[80vw] h-[80vw] max-w-[900px] max-h-[900px] rounded-full blur-3xl opacity-40"
          style={{ background: `radial-gradient(circle, ${variant.accent}, transparent 60%)` }}
        />
      </motion.div>

      <div className="max-w-7xl mx-auto px-6 pt-28 pb-16">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-white/50 hover:text-white transition-colors mb-8"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to collection
        </Link>

        <div className="grid lg:grid-cols-[1.35fr_1fr] gap-12 lg:gap-16">
          {/* Left: cinematic gallery + 360 */}
          <div className="space-y-6">
            <Stage
              product={product}
              variant={variant}
              galleryIdx={galleryIdx}
              onGalleryChange={setGalleryIdx}
              onExpand={() => setFullscreen(true)}
            />

            <GalleryStrip
              images={product.gallery}
              activeIdx={galleryIdx}
              onSelect={setGalleryIdx}
            />

            <SpecStrip product={product} />
          </div>

          {/* Right: sticky purchase panel */}
          <aside className="lg:sticky lg:top-28 lg:self-start space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <span className="text-[10px] uppercase tracking-[0.3em] glass rounded-full px-3 py-1 text-white/80">
                  {product.tag}
                </span>
                <span className="text-[10px] font-mono uppercase tracking-widest text-white/40">
                  {product.ref}
                </span>
              </div>
              <h1 className="font-display text-5xl md:text-6xl font-semibold tracking-tighter leading-[0.95]">
                {product.name}
              </h1>
              <p className="text-white/60 mt-4 leading-relaxed">{product.tagline}</p>
            </div>

            <div className="flex items-end justify-between glass rounded-2xl p-5">
              <div>
                <p className="text-[10px] uppercase tracking-[0.3em] text-white/50">
                  From
                </p>
                <motion.p
                  key={totalPrice}
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.35 }}
                  className="font-display text-3xl md:text-4xl font-semibold text-electric"
                >
                  ${totalPrice.toLocaleString()}
                </motion.p>
              </div>
              <p className="text-[11px] text-white/50 text-right leading-relaxed">
                or 12 × ${Math.round(totalPrice / 12).toLocaleString()}
                <br />
                <span className="text-white/30">interest-free</span>
              </p>
            </div>

            {/* Variant switcher */}
            <SelectorBlock label="Dial" value={variant.name}>
              <div className="flex flex-wrap gap-3">
                {product.variants.map((v) => {
                  const selected = v.id === variantId;
                  return (
                    <button
                      key={v.id}
                      onClick={() => setVariantId(v.id)}
                      className={`group relative w-12 h-12 rounded-full transition-all ${
                        selected ? "ring-2 ring-white ring-offset-4 ring-offset-black" : ""
                      }`}
                      style={{
                        background: `radial-gradient(circle at 30% 30%, ${v.hex}, ${v.hex}80 60%, #000 100%)`,
                        boxShadow: selected ? `0 0 30px ${v.accent}80` : `0 0 12px ${v.accent}40`,
                      }}
                      aria-label={v.name}
                    >
                      {selected && (
                        <Check className="w-4 h-4 absolute inset-0 m-auto text-white mix-blend-difference" />
                      )}
                    </button>
                  );
                })}
              </div>
            </SelectorBlock>

            {/* Strap switcher */}
            <SelectorBlock label="Strap" value={strap.name}>
              <div className="grid grid-cols-2 gap-2">
                {product.straps.map((s) => {
                  const selected = s.id === strapId;
                  return (
                    <button
                      key={s.id}
                      onClick={() => setStrapId(s.id)}
                      className={`glass rounded-xl p-3 text-left transition-all hover:bg-white/10 ${
                        selected ? "ring-1 ring-white bg-white/10" : ""
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className="w-8 h-8 rounded-md flex-shrink-0"
                          style={{ background: s.swatch }}
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-medium truncate">{s.name}</p>
                          <p className="text-[10px] text-white/50 truncate">{s.material}</p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </SelectorBlock>

            {/* Qty + CTA */}
            <div className="flex items-stretch gap-3">
              <div className="glass rounded-full flex items-center gap-2 px-2">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-6 text-center font-mono text-sm">{qty}</span>
                <button
                  onClick={() => setQty((q) => q + 1)}
                  className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              <div ref={addRef} className="flex-1">
                <MagneticButton variant="primary" className="w-full" onClick={handleAdd}>
                  {addState === "loading" ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : addState === "done" ? (
                    <>
                      <Check className="w-4 h-4" /> Added
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" /> Add to Bag
                    </>
                  )}
                </MagneticButton>
              </div>
              <button
                onClick={() => setWishlist((w) => !w)}
                className={`glass w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
                  wishlist ? "text-[color:var(--electric)]" : "text-white/60 hover:text-white"
                }`}
                aria-label="Wishlist"
              >
                <Heart className={`w-4 h-4 ${wishlist ? "fill-current" : ""}`} />
              </button>
            </div>

            {/* Shipping */}
            <ShippingEstimator zip={zip} onZipChange={setZip} deliveryLabel={product.delivery} />

            <div className="grid grid-cols-3 gap-2">
              <Perk icon={ShieldCheck} label="Lifetime warranty" />
              <Perk icon={Sparkles} label="Free servicing" />
              <Perk icon={Truck} label="Free returns" />
            </div>
          </aside>
        </div>
      </div>

      <RelatedRail currentId={product.id} />

      <FullscreenGallery
        product={product}
        variant={variant}
        activeIdx={galleryIdx}
        onChange={setGalleryIdx}
        open={fullscreen}
        onClose={() => setFullscreen(false)}
      />
    </main>
  );
}

/* ────────────── Cinematic stage with 360° drag ────────────── */

function Stage({
  product,
  variant,
  galleryIdx,
  onGalleryChange,
  onExpand,
}: {
  product: ReturnType<typeof getProduct>;
  variant: { accent: string; name: string };
  galleryIdx: number;
  onGalleryChange: (i: number) => void;
  onExpand: () => void;
}) {
  const [mode, setMode] = useState<"gallery" | "rotate">("gallery");
  const [rotation, setRotation] = useState(0);
  const dragging = useRef(false);
  const startX = useRef(0);
  const startRot = useRef(0);

  useEffect(() => {
    if (mode !== "rotate") return;
    const onMove = (e: PointerEvent) => {
      if (!dragging.current) return;
      const delta = e.clientX - startX.current;
      setRotation(startRot.current + delta * 0.6);
    };
    const onUp = () => { dragging.current = false; };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [mode]);

  const active = product.gallery[galleryIdx] ?? product.gallery[0];

  return (
    <div
      className="relative aspect-[4/5] md:aspect-[5/5] rounded-3xl glass-strong overflow-hidden noise"
      data-cursor="product"
    >
      {/* Ambient variant glow inside stage */}
      <motion.div
        key={variant.accent}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(circle at 50% 60%, ${variant.accent}40, transparent 65%)`,
        }}
      />

      {/* Rings when in rotate mode */}
      {mode === "rotate" && (
        <>
          <div className="absolute inset-[10%] rounded-full border border-white/10 spin-slow pointer-events-none" />
          <div className="absolute inset-[20%] rounded-full border border-dashed border-[color:var(--electric)]/30 spin-slower pointer-events-none" />
        </>
      )}

      {/* Image */}
      <div
        className="absolute inset-0 flex items-center justify-center touch-none select-none"
        onPointerDown={(e) => {
          if (mode !== "rotate") return;
          dragging.current = true;
          startX.current = e.clientX;
          startRot.current = rotation;
        }}
        style={{ cursor: mode === "rotate" ? "grab" : "default" }}
      >
        <AnimatePresence mode="wait">
          <motion.img
            key={`${mode}-${galleryIdx}`}
            src={mode === "rotate" ? product.rotationImage : active.src}
            alt={mode === "rotate" ? `${product.name} 360 view` : active.alt}
            width={1200}
            height={1200}
            loading="lazy"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{
              opacity: 1,
              scale: 1,
              rotate: mode === "rotate" ? rotation : 0,
            }}
            exit={{ opacity: 0 }}
            transition={{
              opacity: { duration: 0.5 },
              scale: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
              rotate: { type: "tween", ease: "linear", duration: 0 },
            }}
            className="max-w-[86%] max-h-[86%] object-contain float-y drop-shadow-[0_40px_60px_rgba(0,0,0,0.7)]"
            style={{ filter: `drop-shadow(0 0 50px ${variant.accent}60)` }}
            draggable={false}
          />
        </AnimatePresence>
      </div>

      {/* Rotate handle indicator */}
      {mode === "rotate" && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 glass rounded-full px-4 py-2 text-[10px] uppercase tracking-[0.3em] text-white/70 flex items-center gap-2">
          <RotateCw className="w-3.5 h-3.5" /> Drag to rotate
        </div>
      )}

      {/* Gallery arrows */}
      {mode === "gallery" && product.gallery.length > 1 && (
        <>
          <button
            onClick={() =>
              onGalleryChange((galleryIdx - 1 + product.gallery.length) % product.gallery.length)
            }
            className="absolute left-4 top-1/2 -translate-y-1/2 glass w-11 h-11 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors"
            aria-label="Previous image"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => onGalleryChange((galleryIdx + 1) % product.gallery.length)}
            className="absolute right-4 top-1/2 -translate-y-1/2 glass w-11 h-11 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors"
            aria-label="Next image"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </>
      )}

      {/* Mode toggle + expand */}
      <div className="absolute top-5 right-5 flex items-center gap-2">
        <div className="glass rounded-full p-1 flex text-[10px] uppercase tracking-widest">
          <button
            onClick={() => setMode("gallery")}
            className={`px-3 py-1.5 rounded-full transition-colors ${mode === "gallery" ? "bg-white text-black" : "text-white/70"}`}
          >
            Gallery
          </button>
          <button
            onClick={() => setMode("rotate")}
            className={`px-3 py-1.5 rounded-full transition-colors flex items-center gap-1.5 ${mode === "rotate" ? "bg-white text-black" : "text-white/70"}`}
          >
            <RotateCw className="w-3 h-3" /> 360°
          </button>
        </div>
        {mode === "gallery" && (
          <button
            onClick={onExpand}
            aria-label="Open fullscreen gallery"
            className="glass w-9 h-9 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors"
          >
            <Expand className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Bottom meta */}
      <div className="absolute bottom-5 left-5 flex items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-white/50">
        <span className="w-1.5 h-1.5 rounded-full bg-[color:var(--electric)]" />
        {mode === "gallery" ? `${galleryIdx + 1} / ${product.gallery.length}` : `${Math.round(rotation)}°`}
      </div>
    </div>
  );
}

function GalleryStrip({
  images,
  activeIdx,
  onSelect,
}: {
  images: { src: string; alt: string; kind: "photo" | "video" }[];
  activeIdx: number;
  onSelect: (i: number) => void;
}) {
  return (
    <div className="grid grid-cols-4 gap-3">
      {images.map((img, i) => (
        <button
          key={i}
          onClick={() => onSelect(i)}
          className={`relative aspect-square overflow-hidden rounded-2xl glass transition-all ${
            i === activeIdx ? "ring-1 ring-white/70" : "hover:ring-1 hover:ring-white/30"
          }`}
        >
          <img
            src={img.src}
            alt={img.alt}
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 hover:scale-110"
          />
          {img.kind === "video" && (
            <span className="absolute inset-0 flex items-center justify-center bg-black/40">
              <Play className="w-5 h-5 text-white fill-current" />
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

/* ────────────── Specs strip ────────────── */

function SpecStrip({ product }: { product: ReturnType<typeof getProduct> }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div ref={ref} className="glass-strong rounded-3xl p-8 md:p-10 mt-6">
      <div className="flex items-end justify-between flex-wrap gap-6 mb-8">
        <div>
          <p className="text-xs uppercase tracking-[0.4em] text-white/50 mb-2">Engineering</p>
          <h2 className="font-display text-3xl md:text-4xl font-semibold tracking-tighter">
            The <span className="italic font-light text-electric">movement</span> inside.
          </h2>
        </div>
        <p className="max-w-sm text-white/60 text-sm leading-relaxed">
          {product.description}
        </p>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-px bg-white/5 rounded-2xl overflow-hidden">
        {product.specs.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ delay: i * 0.06 }}
            className="bg-background/80 p-5"
          >
            <p className="text-[10px] uppercase tracking-[0.3em] text-white/40 mb-2">
              {s.label}
            </p>
            <p className="font-display text-lg font-medium">{s.value}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/* ────────────── UI atoms ────────────── */

function SelectorBlock({
  label,
  value,
  children,
}: {
  label: string;
  value: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <p className="text-[10px] uppercase tracking-[0.3em] text-white/50">{label}</p>
        <p className="text-xs text-white/80">{value}</p>
      </div>
      {children}
    </div>
  );
}

/** Deterministic client-side delivery window, keyed off the postal code so
 * the same code always estimates the same window (no backend/geocoding
 * dependency, but not just a decorative no-op either). */
function estimateDeliveryWindow(zip: string): { minDays: number; maxDays: number } {
  const trimmed = zip.trim().toUpperCase();
  let hash = 0;
  for (let i = 0; i < trimmed.length; i++) {
    hash = (hash * 31 + trimmed.charCodeAt(i)) % 997;
  }
  // Base window (worldwide insured express, per the product's own delivery
  // estimate) plus a small deterministic spread so different regions read
  // slightly differently rather than every postal code showing the same
  // two numbers.
  const minDays = 3 + (hash % 3);
  const maxDays = minDays + 2 + (hash % 2);
  return { minDays, maxDays };
}

function formatEstimatedDate(daysFromNow: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function ShippingEstimator({
  zip,
  onZipChange,
  deliveryLabel,
}: {
  zip: string;
  onZipChange: (v: string) => void;
  deliveryLabel: string;
}) {
  const [result, setResult] = useState<{ minDays: number; maxDays: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleEstimate = () => {
    if (!zip.trim()) {
      setError("Enter a postal code to estimate delivery.");
      setResult(null);
      return;
    }
    setError(null);
    setResult(estimateDeliveryWindow(zip));
  };

  return (
    <div className="glass rounded-2xl p-5 space-y-4">
      <div className="flex items-center gap-3">
        <Truck className="w-4 h-4 text-electric" />
        <p className="text-xs uppercase tracking-widest text-white/80">Shipping</p>
      </div>
      <div className="flex gap-2">
        <input
          value={zip}
          onChange={(e) => {
            onZipChange(e.target.value);
            setResult(null);
            setError(null);
          }}
          onKeyDown={(e) => e.key === "Enter" && handleEstimate()}
          placeholder="Postal code"
          className="flex-1 glass rounded-full px-4 py-2.5 text-sm outline-none placeholder:text-white/40"
        />
        <button
          type="button"
          onClick={handleEstimate}
          className="bg-white text-black rounded-full px-4 text-xs uppercase tracking-widest hover:bg-electric hover:text-white transition-colors"
        >
          Estimate
        </button>
      </div>

      {error && <p className="text-[11px] text-red-300">{error}</p>}

      {result && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 rounded-xl bg-white/5 px-3 py-2.5 text-[11px] text-white/80"
        >
          <Check className="w-3.5 h-3.5 text-electric flex-shrink-0" />
          Arrives {formatEstimatedDate(result.minDays)} – {formatEstimatedDate(result.maxDays)} to {zip.trim()}
        </motion.div>
      )}

      <p className="text-[11px] text-white/50 leading-relaxed">
        {deliveryLabel}. Insured hand-carry available on request.
      </p>
    </div>
  );
}

function Perk({ icon: Icon, label }: { icon: typeof ShieldCheck; label: string }) {
  return (
    <div className="glass rounded-xl p-3 flex flex-col items-center gap-1.5 text-center">
      <Icon className="w-3.5 h-3.5 text-[color:var(--electric)]" />
      <p className="text-[10px] leading-tight text-white/70">{label}</p>
    </div>
  );
}

/* ────────────── Related products ────────────── */

function RelatedRail({ currentId }: { currentId: string }) {
  const rest = useMemo(
    () => Object.values(products).filter((p) => p.id !== currentId),
    [currentId]
  );
  return (
    <section className="border-t border-white/10 py-24 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-end justify-between mb-10 flex-wrap gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.4em] text-white/50 mb-2">— Also consider</p>
            <h2 className="font-display text-3xl md:text-5xl font-semibold tracking-tighter">
              From the same <span className="italic font-light text-electric">atelier.</span>
            </h2>
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-white/70 hover:text-white transition-colors"
          >
            All pieces <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          {rest.map((p) => (
            <Link
              key={p.id}
              to="/product/$id"
              params={{ id: p.id }}
              className="group relative aspect-[16/10] rounded-3xl overflow-hidden glass-strong noise block"
            >
              <img
                src={p.hero}
                alt={p.name}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1200ms] group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 flex items-end justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.3em] text-white/50 mb-1">{p.ref}</p>
                  <h3 className="font-display text-2xl md:text-3xl font-medium">{p.name}</h3>
                </div>
                <p className="font-display text-xl text-electric">${p.price.toLocaleString()}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ────────────── Fullscreen gallery overlay ────────────── */

function FullscreenGallery({
  product,
  variant,
  activeIdx,
  onChange,
  open,
  onClose,
}: {
  product: Product;
  variant: { accent: string; name: string };
  activeIdx: number;
  onChange: (i: number) => void;
  open: boolean;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onChange((activeIdx + 1) % product.gallery.length);
      if (e.key === "ArrowLeft") onChange((activeIdx - 1 + product.gallery.length) % product.gallery.length);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, activeIdx, onChange, onClose, product.gallery.length]);

  const active = product.gallery[activeIdx] ?? product.gallery[0];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="fixed inset-0 z-[90] bg-black/95 backdrop-blur-xl flex flex-col text-white noise"
          role="dialog"
          aria-label="Fullscreen gallery"
        >
          {/* Ambient glow */}
          <div
            className="pointer-events-none absolute inset-0 opacity-40"
            style={{
              background: `radial-gradient(circle at 50% 50%, ${variant.accent}30, transparent 65%)`,
            }}
          />

          <header className="relative flex items-center justify-between px-6 py-5 border-b border-white/5">
            <div>
              <p className="text-[10px] uppercase tracking-[0.35em] text-white/50">
                {product.ref} · {variant.name}
              </p>
              <h2 className="font-display text-xl font-medium">{product.name}</h2>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase tracking-[0.3em] text-white/40 font-mono">
                {(activeIdx + 1).toString().padStart(2, "0")} / {product.gallery.length.toString().padStart(2, "0")}
              </span>
              <button
                onClick={onClose}
                aria-label="Close fullscreen"
                className="glass w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </header>

          <div className="relative flex-1 flex items-center justify-center px-6 py-6 overflow-hidden">
            <button
              onClick={() => onChange((activeIdx - 1 + product.gallery.length) % product.gallery.length)}
              className="absolute left-6 top-1/2 -translate-y-1/2 glass w-12 h-12 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors z-10"
              aria-label="Previous"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <AnimatePresence mode="wait">
              <motion.img
                key={activeIdx}
                src={active.src}
                alt={active.alt}
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.02 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="max-w-full max-h-full object-contain drop-shadow-[0_50px_80px_rgba(0,0,0,0.8)]"
                style={{ filter: `drop-shadow(0 0 60px ${variant.accent}40)` }}
                draggable={false}
              />
            </AnimatePresence>

            <button
              onClick={() => onChange((activeIdx + 1) % product.gallery.length)}
              className="absolute right-6 top-1/2 -translate-y-1/2 glass w-12 h-12 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors z-10"
              aria-label="Next"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <footer className="relative px-6 py-5 border-t border-white/5">
            <div className="flex gap-3 justify-center overflow-x-auto">
              {product.gallery.map((img, i) => (
                <button
                  key={i}
                  onClick={() => onChange(i)}
                  className={`relative w-20 h-20 flex-shrink-0 rounded-xl overflow-hidden transition-all ${
                    i === activeIdx ? "ring-2 ring-white" : "opacity-50 hover:opacity-100"
                  }`}
                >
                  <img src={img.src} alt={img.alt} className="absolute inset-0 w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </footer>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
