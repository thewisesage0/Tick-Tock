import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useRef, useState, type PointerEvent } from "react";
import { Eye, Loader2, Check, ShoppingBag } from "lucide-react";
import type { Product } from "@/lib/products";
import { useCart } from "@/lib/cart";
import { useShowcase } from "@/lib/showcase";
import { flyToCart } from "@/lib/fly-to-cart";
import { cartToast } from "@/lib/cart-toast";
import { LiquidButton } from "@/components/LiquidButton";

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const imgWrapRef = useRef<HTMLDivElement>(null);
  const { add } = useCart();
  const { openShowcase } = useShowcase();
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");

  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const spx = useSpring(px, { stiffness: 150, damping: 20 });
  const spy = useSpring(py, { stiffness: 150, damping: 20 });
  const rotateY = useTransform(spx, [0, 1], [-9, 9]);
  const rotateX = useTransform(spy, [0, 1], [7, -7]);
  const lightX = useTransform(spx, (v) => `${v * 100}%`);
  const lightY = useTransform(spy, (v) => `${v * 100}%`);
  const accent = product.variants[0]?.accent ?? "var(--electric)";
  const light = useMotionTemplate`radial-gradient(420px circle at ${lightX} ${lightY}, color-mix(in oklab, ${accent} 34%, transparent), transparent 62%)`;

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  };
  const reset = () => {
    px.set(0.5);
    py.set(0.5);
  };

  const handleAdd = () => {
    if (state !== "idle") return;
    setState("loading");
    const rect = imgWrapRef.current?.getBoundingClientRect();
    const variant = product.variants[0];
    const strap = product.straps[0];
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
        unitPrice: product.price + variant.priceDelta,
      });
      cartToast({
        image: product.hero,
        name: product.name,
        detail: `${variant.name} · ${strap.name}`,
      });
      setState("done");
      window.setTimeout(() => setState("idle"), 1400);
    }, 650);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.9, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
      style={{ perspective: 1400 }}
      className="group relative"
    >
      <motion.article
        ref={cardRef}
        data-cursor="product"
        onPointerMove={onMove}
        onPointerLeave={reset}
        whileHover={{ y: -14 }}
        transition={{ type: "spring", stiffness: 180, damping: 20 }}
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="relative overflow-hidden rounded-[28px] glass-strong noise p-3 shadow-[0_30px_80px_-40px_rgba(0,0,0,0.95)] transition-shadow duration-500 group-hover:shadow-[0_50px_120px_-40px_color-mix(in_oklab,var(--electric)_35%,transparent)]"
      >
        {/* Animated metallic border */}
        <div
          className="pointer-events-none absolute inset-0 rounded-[28px] opacity-50 transition-opacity duration-500 group-hover:opacity-100"
          style={{
            padding: 1,
            background: `conic-gradient(from var(--metal-angle,0deg), transparent 0%, ${accent} 12%, rgba(255,255,255,0.85) 22%, transparent 38%, transparent 62%, ${accent} 76%, rgba(255,255,255,0.6) 86%, transparent 100%)`,
            WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
            WebkitMaskComposite: "xor",
            maskComposite: "exclude",
            animation: "metal-spin 6s linear infinite",
          }}
        />

        {/* Mouse-follow light */}
        <motion.div
          style={{ background: light }}
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        />

        <div
          ref={imgWrapRef}
          className="relative aspect-[4/5] overflow-hidden rounded-[22px] bg-[#08080b]"
        >
          <motion.img
            layoutId={`showcase-image-${product.id}`}
            src={product.hero}
            alt={product.name}
            loading="lazy"
            decoding="async"
            width={900}
            height={1100}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-[1.12]"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black via-black/25 to-transparent" />

          <div className="absolute left-4 top-4 flex items-center gap-2" style={{ transform: "translateZ(40px)" }}>
            <span className="glass rounded-full px-3 py-1 text-[10px] uppercase tracking-[0.3em] text-white/80">
              {product.tag}
            </span>
          </div>

          <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.3em] text-white/45">
                {product.collection}
              </p>
              <h3 className="font-display truncate text-2xl font-semibold text-white">
                {product.name}
              </h3>
            </div>
            <p className="font-display text-xl text-electric">
              ${product.price.toLocaleString()}
            </p>
          </div>
        </div>

        <div className="relative flex items-center justify-between gap-3 px-2 pb-1 pt-4">
          <p className="flex items-center gap-2 text-[10px] uppercase tracking-[0.25em] text-white/50">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[color:var(--electric)] opacity-70" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[color:var(--electric)]" />
            </span>
            {product.availability}
          </p>
        </div>

        <div className="relative grid grid-cols-2 gap-2 p-2 pt-2">
          <LiquidButton
            variant="glass"
            className="px-4 py-3 text-[10px]"
            onClick={() => openShowcase(product.id)}
          >
            <Eye className="h-3.5 w-3.5" /> View
          </LiquidButton>
          <LiquidButton variant="primary" className="px-4 py-3 text-[10px]" onClick={handleAdd}>
            {state === "loading" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : state === "done" ? (
              <>
                <Check className="h-3.5 w-3.5" /> Added
              </>
            ) : (
              <>
                <ShoppingBag className="h-3.5 w-3.5" /> Add to Cart
              </>
            )}
          </LiquidButton>
        </div>
      </motion.article>
    </motion.div>
  );
}
