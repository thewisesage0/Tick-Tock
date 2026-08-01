import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { ArrowRight, Check, Loader2, ShoppingBag, X, ZoomIn } from "lucide-react";
import { getProduct, productList } from "@/lib/products";
import { useShowcase } from "@/lib/showcase";
import { useCart } from "@/lib/cart";
import { flyToCart } from "@/lib/fly-to-cart";
import { cartToast } from "@/lib/cart-toast";
import { LiquidButton } from "@/components/LiquidButton";

const fade = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.15 + i * 0.07, duration: 0.6, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export function ProductShowcase() {
  const { activeId, closeShowcase, openShowcase } = useShowcase();

  useEffect(() => {
    if (!activeId) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeShowcase();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [activeId, closeShowcase]);

  return (
    <AnimatePresence mode="wait">
      {activeId && (
        <motion.div
          key="showcase"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="fixed inset-0 z-[90] overflow-y-auto bg-black/85 backdrop-blur-2xl"
        >
          <ShowcaseBody
            key={activeId}
            id={activeId}
            onClose={closeShowcase}
            onSwitch={openShowcase}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function ShowcaseBody({
  id,
  onClose,
  onSwitch,
}: {
  id: string;
  onClose: () => void;
  onSwitch: (id: string) => void;
}) {
  const product = getProduct(id);
  const { add } = useCart();
  const [imgIndex, setImgIndex] = useState(0);
  const [variantId, setVariantId] = useState(product?.variants[0]?.id ?? "");
  const [strapId, setStrapId] = useState(product?.straps[0]?.id ?? "");
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const [similar, setSimilar] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const smx = useSpring(mx, { stiffness: 120, damping: 20 });
  const smy = useSpring(my, { stiffness: 120, damping: 20 });
  const tx = useTransform(smx, [0, 1], [-22, 22]);
  const ty = useTransform(smy, [0, 1], [-18, 18]);

  useEffect(() => {
    setImgIndex(0);
    setSimilar(false);
    setVariantId(product?.variants[0]?.id ?? "");
    setStrapId(product?.straps[0]?.id ?? "");
  }, [product]);

  if (!product) return null;

  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
  const strap = product.straps.find((s) => s.id === strapId) ?? product.straps[0];
  const price = product.price + variant.priceDelta;
  const others = productList.filter((p) => p.id !== product.id);
  const spec = (label: string) =>
    product.specs.find((s) => s.label.toLowerCase() === label.toLowerCase())?.value ?? "—";

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const r = stageRef.current?.getBoundingClientRect();
    if (!r) return;
    mx.set((e.clientX - r.left) / r.width);
    my.set((e.clientY - r.top) / r.height);
  };

  const handleAdd = () => {
    if (state !== "idle") return;
    setState("loading");
    const rect = stageRef.current?.getBoundingClientRect();
    window.setTimeout(() => {
      if (rect) flyToCart(product.gallery[imgIndex]?.src ?? product.hero, rect);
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
        unitPrice: price,
      });
      cartToast({ image: product.hero, name: product.name, detail: `${variant.name} · ${strap.name}` });
      setState("done");
      window.setTimeout(() => setState("idle"), 1500);
    }, 700);
  };

  const details: { label: string; value: string }[] = [
    { label: "Materials", value: spec("Case") },
    { label: "Movement", value: spec("Movement") },
    { label: "Water resistance", value: spec("Water Resistance") },
    { label: "Case size", value: spec("Case").split("·")[0].trim() },
    { label: "Crystal", value: spec("Crystal") },
    { label: "Power reserve", value: spec("Power Reserve") },
    { label: "Warranty", value: product.warranty },
    { label: "Delivery", value: product.delivery },
  ];

  return (
    <div className="relative min-h-screen px-4 py-6 md:px-10 md:py-10 text-white">
      <button
        onClick={onClose}
        aria-label="Close showcase"
        className="fixed right-5 top-5 z-20 flex h-11 w-11 items-center justify-center rounded-full glass-strong hover:bg-white hover:text-black transition-colors"
      >
        <X className="h-4 w-4" />
      </button>

      <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-2">
        {/* LEFT — visual */}
        <div className="lg:sticky lg:top-10 lg:h-[calc(100vh-5rem)]">
          <motion.div
            ref={stageRef}
            onPointerMove={onMove}
            onPointerLeave={() => {
              mx.set(0.5);
              my.set(0.5);
            }}
            className="group relative h-[52vh] w-full overflow-hidden rounded-[32px] glass-strong noise lg:h-[calc(100%-104px)]"
          >
            <motion.div
              className="pointer-events-none absolute inset-0"
              animate={{ opacity: [0.5, 0.8, 0.5] }}
              transition={{ duration: 6, repeat: Infinity }}
              style={{
                background: `radial-gradient(circle at 50% 45%, ${variant.accent}45, transparent 65%)`,
              }}
            />
            <AnimatePresence mode="wait">
              <motion.img
                key={imgIndex}
                layoutId={imgIndex === 0 ? `showcase-image-${product.id}` : undefined}
                src={product.gallery[imgIndex]?.src ?? product.hero}
                alt={product.gallery[imgIndex]?.alt ?? product.name}
                initial={{ opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                style={{ x: tx, y: ty }}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1600ms] group-hover:scale-[1.06]"
              />
            </AnimatePresence>
            <div className="pointer-events-none absolute left-5 top-5 flex items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-white/60">
              <ZoomIn className="h-3.5 w-3.5" /> Move to explore
            </div>
          </motion.div>

          <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
            {product.gallery.map((g, i) => (
              <button
                key={g.src + i}
                onClick={() => setImgIndex(i)}
                aria-label={`View ${g.alt}`}
                className={`relative h-20 w-16 flex-shrink-0 overflow-hidden rounded-xl border transition-all ${
                  i === imgIndex
                    ? "border-[color:var(--electric)] opacity-100"
                    : "border-white/10 opacity-50 hover:opacity-90"
                }`}
              >
                <img src={g.src} alt="" loading="lazy" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* RIGHT — information */}
        <div className="pb-16 pt-2">
          <AnimatePresence mode="wait">
            {similar ? (
              <motion.div
                key="similar"
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -40 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-3xl font-semibold">Similar pieces</h3>
                  <button
                    onClick={() => setSimilar(false)}
                    className="text-[10px] uppercase tracking-[0.3em] text-white/50 hover:text-white"
                  >
                    Back
                  </button>
                </div>
                {others.map((p, i) => (
                  <motion.button
                    key={p.id}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.08, duration: 0.5 }}
                    onClick={() => onSwitch(p.id)}
                    className="group flex w-full items-center gap-4 rounded-3xl glass p-3 text-left transition-colors hover:bg-white/10"
                  >
                    <div className="h-24 w-20 flex-shrink-0 overflow-hidden rounded-2xl bg-black">
                      <img
                        src={p.hero}
                        alt={p.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] uppercase tracking-[0.3em] text-white/40">
                        {p.collection}
                      </p>
                      <p className="font-display text-xl font-medium">{p.name}</p>
                      <p className="text-sm text-electric">${p.price.toLocaleString()}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-white/40 transition-transform group-hover:translate-x-1" />
                  </motion.button>
                ))}
              </motion.div>
            ) : (
              <motion.div key="info" exit={{ opacity: 0, x: 40 }} className="space-y-8">
                <div>
                  <motion.p custom={0} variants={fade} initial="hidden" animate="show" className="text-[10px] uppercase tracking-[0.4em] text-white/45">
                    {product.collection} · {product.ref}
                  </motion.p>
                  <motion.h2 custom={1} variants={fade} initial="hidden" animate="show" className="font-display mt-2 text-5xl font-semibold tracking-tighter md:text-6xl">
                    {product.name}
                  </motion.h2>
                  <motion.p custom={2} variants={fade} initial="hidden" animate="show" className="mt-3 max-w-md text-lg font-light italic text-white/70">
                    {product.tagline}
                  </motion.p>
                  <motion.div custom={3} variants={fade} initial="hidden" animate="show" className="mt-4 flex items-center gap-4">
                    <motion.p key={price} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="font-display text-3xl text-electric">
                      ${price.toLocaleString()}
                    </motion.p>
                    <span className="text-[10px] uppercase tracking-[0.25em] text-white/45">
                      {product.availability}
                    </span>
                  </motion.div>
                </div>

                <motion.p custom={4} variants={fade} initial="hidden" animate="show" className="max-w-lg text-sm leading-relaxed text-white/65">
                  {product.description}
                </motion.p>

                <motion.div custom={5} variants={fade} initial="hidden" animate="show">
                  <p className="mb-3 text-[10px] uppercase tracking-[0.3em] text-white/45">Colour</p>
                  <div className="flex flex-wrap gap-3">
                    {product.variants.map((v) => (
                      <button
                        key={v.id}
                        onClick={() => setVariantId(v.id)}
                        className={`flex items-center gap-2 rounded-full border px-3 py-2 text-[11px] transition-all ${
                          v.id === variant.id
                            ? "border-white/60 bg-white/10"
                            : "border-white/10 hover:border-white/30"
                        }`}
                      >
                        <span className="h-4 w-4 rounded-full" style={{ background: v.hex }} />
                        {v.name}
                      </button>
                    ))}
                  </div>
                </motion.div>

                <motion.div custom={6} variants={fade} initial="hidden" animate="show">
                  <p className="mb-3 text-[10px] uppercase tracking-[0.3em] text-white/45">Strap</p>
                  <div className="flex flex-wrap gap-3">
                    {product.straps.map((s) => (
                      <button
                        key={s.id}
                        onClick={() => setStrapId(s.id)}
                        className={`flex items-center gap-2 rounded-full border px-3 py-2 text-[11px] transition-all ${
                          s.id === strap.id
                            ? "border-white/60 bg-white/10"
                            : "border-white/10 hover:border-white/30"
                        }`}
                      >
                        <span className="h-4 w-4 rounded-full" style={{ background: s.swatch }} />
                        {s.name}
                      </button>
                    ))}
                  </div>
                </motion.div>

                <div className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/5">
                  {details.map((d, i) => (
                    <motion.div
                      key={d.label}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.05, duration: 0.5 }}
                      className="bg-black/40 p-4"
                    >
                      <p className="text-[9px] uppercase tracking-[0.3em] text-white/40">{d.label}</p>
                      <p className="mt-1 text-sm text-white/85">{d.value}</p>
                    </motion.div>
                  ))}
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <LiquidButton
                    variant="primary"
                    className="flex-1 px-8 py-5 text-xs shadow-[0_0_50px_-12px_color-mix(in_oklab,var(--electric)_80%,transparent)]"
                    onClick={handleAdd}
                  >
                    {state === "loading" ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : state === "done" ? (
                      <>
                        <Check className="h-4 w-4" /> Added to cart
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="h-4 w-4" /> Add to cart
                      </>
                    )}
                  </LiquidButton>
                  <LiquidButton
                    variant="glass"
                    className="flex-1 px-8 py-5 text-xs"
                    onClick={() => setSimilar(true)}
                  >
                    View similar <ArrowRight className="h-4 w-4" />
                  </LiquidButton>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
