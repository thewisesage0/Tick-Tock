import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cart";
import { CART_BOUNCE_EVENT } from "@/lib/fly-to-cart";
import { SearchDialog } from "@/components/SearchDialog";

// "Journal" doesn't have a dedicated section (no blog/journal content exists
// yet) — point it at the atelier story section, which is the closest thing
// to editorial content on the page, rather than linking to a dead anchor.
const links = [
  { label: "Collection", href: "/#collection" },
  { label: "Technology", href: "/#technology" },
  { label: "Story", href: "/#story" },
  { label: "Journal", href: "/#story" },
  { label: "Contact", href: "/#contact" },
];

export function Nav() {
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const { count, open } = useCart();
  const [bounce, setBounce] = useState(0);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onBounce = () => setBounce((b) => b + 1);
    window.addEventListener(CART_BOUNCE_EVENT, onBounce);
    return () => window.removeEventListener(CART_BOUNCE_EVENT, onBounce);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setHidden(y > 120 && y > prev);
  });

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: hidden ? -100 : 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="fixed top-4 left-1/2 z-50 -translate-x-1/2 w-[min(1200px,calc(100%-2rem))]"
    >
      <div className="glass-strong rounded-full flex items-center justify-between px-6 py-3">
        <Link to="/" className="flex items-center gap-2.5 group">
          <motion.div
            whileHover={{ rotate: 180 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-8 h-8 rounded-full border border-white/30 flex items-center justify-center"
          >
            <div className="w-1 h-3 bg-white absolute top-1 left-1/2 -translate-x-1/2 rounded-full" />
            <div className="w-1 h-1.5 bg-[color:var(--electric)] absolute bottom-1.5 left-1/2 -translate-x-1/2 rounded-full" />
          </motion.div>
          <span className="font-display text-lg font-semibold tracking-tight">
            TICK <span className="text-electric">TOCK</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          {links.map((l) => (
            <a
              key={l.label}
              href={l.href}
              className="relative text-xs uppercase tracking-widest text-white/70 hover:text-white transition-colors"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="text-xs uppercase tracking-widest text-white/70 hover:text-white transition-colors hidden sm:block px-3"
          >
            Search
          </button>
          <motion.button
            id="cart-icon-anchor"
            onClick={open}
            key="cart-button"
            animate={bounce ? { scale: [1, 1.18, 0.95, 1] } : {}}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="relative glass rounded-full px-5 py-2 text-xs uppercase tracking-widest text-white hover:bg-white hover:text-black transition-colors flex items-center gap-2"
            aria-label={`Open cart, ${count} items`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Bag</span>
            <span className="font-mono overflow-hidden inline-flex">
              (
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={count}
                  initial={{ y: 12, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -12, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="inline-block"
                >
                  {count.toString().padStart(2, "0")}
                </motion.span>
              </AnimatePresence>
              )
            </span>
            {count > 0 && (
              <motion.span
                key={count}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 500, damping: 15 }}
                className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[color:var(--electric)] shadow-[0_0_10px_var(--electric)]"
              />
            )}
          </motion.button>
        </div>
      </div>

      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
    </motion.header>
  );
}
