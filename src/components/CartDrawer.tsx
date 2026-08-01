import { AnimatePresence, motion } from "framer-motion";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useEffect } from "react";
import { useCart } from "@/lib/cart";

export function CartDrawer() {
  const { isOpen, close, items, subtotal, setQty, remove, count } = useCart();
  const shipping = subtotal > 0 && subtotal < 15000 ? 250 : 0;
  const total = subtotal + shipping;

  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, close]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            style={{ position: "fixed" }}
            className="fixed inset-0 z-[80] bg-black/70 backdrop-blur-md"
            onClick={close}
          />
          <motion.aside
            key="drawer"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            style={{ position: "fixed" }}
            className="fixed top-0 right-0 z-[81] h-full w-full sm:w-[460px] glass-strong border-l border-white/10 flex flex-col text-white noise"
            role="dialog"
            aria-label="Shopping bag"
          >
            {/* Ambient glow */}
            <div className="pointer-events-none absolute -top-40 -right-40 w-[500px] h-[500px] rounded-full opacity-30 blur-3xl bg-[radial-gradient(circle,_var(--electric),_transparent_60%)]" />

            <header className="relative flex items-center justify-between px-6 py-5 border-b border-white/10">
              <div className="flex items-center gap-3">
                <ShoppingBag className="w-4 h-4 text-electric" />
                <p className="text-[10px] uppercase tracking-[0.35em] text-white/60">Your Bag</p>
                <span className="font-mono text-xs text-white/50">/ {count.toString().padStart(2, "0")}</span>
              </div>
              <button
                onClick={close}
                aria-label="Close cart"
                className="w-9 h-9 rounded-full glass flex items-center justify-center hover:bg-white/10 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </header>

            <div className="relative flex-1 overflow-y-auto px-6 py-6 space-y-4">
              {items.length === 0 ? (
                <EmptyState onClose={close} />
              ) : (
                items.map((item, i) => (
                  <motion.article
                    key={item.key}
                    layout
                    initial={{ opacity: 0, x: 40 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 40 }}
                    transition={{ delay: i * 0.04, duration: 0.4 }}
                    className="glass rounded-2xl p-4 flex gap-4"
                  >
                    <div
                      className="relative w-20 h-24 rounded-xl flex-shrink-0 overflow-hidden"
                      style={{
                        background: `radial-gradient(circle at 40% 30%, ${item.variantAccent}40, transparent 70%), #0a0a0d`,
                      }}
                    >
                      <img
                        src={item.image}
                        alt={item.productName}
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[10px] font-mono uppercase tracking-widest text-white/40">
                            {item.ref}
                          </p>
                          <h3 className="font-display text-base font-medium truncate">
                            {item.productName}
                          </h3>
                        </div>
                        <button
                          onClick={() => remove(item.key)}
                          aria-label="Remove"
                          className="text-white/40 hover:text-white transition-colors p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-[11px] text-white/50 mt-0.5">
                        {item.variantName} · {item.strapName}
                      </p>
                      <div className="mt-3 flex items-center justify-between">
                        <div className="glass rounded-full flex items-center gap-1 px-1">
                          <button
                            onClick={() => setQty(item.key, item.qty - 1)}
                            className="w-6 h-6 rounded-full hover:bg-white/10 flex items-center justify-center"
                            aria-label="Decrease"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-5 text-center font-mono text-xs">{item.qty}</span>
                          <button
                            onClick={() => setQty(item.key, item.qty + 1)}
                            className="w-6 h-6 rounded-full hover:bg-white/10 flex items-center justify-center"
                            aria-label="Increase"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <p className="font-display text-sm text-electric">
                          ${(item.unitPrice * item.qty).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </motion.article>
                ))
              )}
            </div>

            {items.length > 0 && (
              <footer className="relative border-t border-white/10 p-6 space-y-4">
                <div className="space-y-2 text-sm">
                  <Row label="Subtotal" value={`$${subtotal.toLocaleString()}`} />
                  <Row
                    label="Estimated shipping"
                    value={shipping === 0 ? "Complimentary" : `$${shipping.toLocaleString()}`}
                  />
                  <div className="flex items-end justify-between pt-3 border-t border-white/10">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.3em] text-white/50">Total</p>
                      <p className="text-[11px] text-white/40">Taxes calculated at checkout</p>
                    </div>
                    <motion.p
                      key={total}
                      initial={{ y: 10, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      className="font-display text-3xl font-semibold text-electric"
                    >
                      ${total.toLocaleString()}
                    </motion.p>
                  </div>
                </div>
                <Link
                  to="/checkout"
                  onClick={close}
                  className="group relative flex items-center justify-center gap-2 w-full overflow-hidden rounded-full py-4 text-xs uppercase tracking-[0.3em] font-medium text-black shadow-[0_0_45px_-10px_color-mix(in_oklab,var(--electric)_85%,transparent)] transition-transform active:scale-[0.98]"
                >
                  <span className="absolute inset-0 -z-0 bg-[linear-gradient(110deg,#ffffff,color-mix(in_oklab,var(--electric)_60%,#ffffff),#ffffff)] bg-[length:250%_100%] animate-[gradient-pan_4s_linear_infinite]" />
                  <span className="relative z-10 flex items-center gap-2">
                    Checkout
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
                <button
                  onClick={close}
                  className="w-full text-[11px] uppercase tracking-[0.3em] text-white/50 hover:text-white transition-colors py-1"
                >
                  Continue browsing
                </button>
              </footer>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-white/60">
      <span className="text-[11px] uppercase tracking-[0.25em]">{label}</span>
      <motion.span
        key={value}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        className="font-mono text-sm text-white/85"
      >
        {value}
      </motion.span>
    </div>
  );
}

function EmptyState({ onClose }: { onClose: () => void }) {
  return (
    <div className="h-full min-h-[400px] flex flex-col items-center justify-center text-center px-6">
      <div className="relative w-24 h-24 mb-6">
        <div className="absolute inset-0 rounded-full border border-white/10 spin-slow" />
        <div className="absolute inset-3 rounded-full border border-dashed border-[color:var(--electric)]/40 spin-slower" />
        <motion.div
          animate={{ y: [-6, 6, -6] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-0 flex items-center justify-center"
        >
          <ShoppingBag className="w-7 h-7 text-white/60" />
        </motion.div>
      </div>
      <p className="text-[10px] uppercase tracking-[0.4em] text-white/50 mb-2">Your bag is empty</p>
      <h3 className="font-display text-3xl font-medium mb-4">Your collection awaits.</h3>
      <p className="text-sm text-white/60 max-w-xs mb-6">
        Every piece is made-to-order. Choose your dial, choose your strap, choose your time.
      </p>
      <Link
        to="/"
        onClick={onClose}
        className="glass rounded-full px-6 py-3 text-xs uppercase tracking-[0.3em] hover:bg-white hover:text-black transition-colors"
      >
        Continue shopping
      </Link>
    </div>
  );
}
