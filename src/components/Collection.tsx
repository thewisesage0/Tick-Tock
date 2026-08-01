import { motion } from "framer-motion";
import { productList } from "@/lib/products";
import { ProductCard } from "@/components/ProductCard";

export function Collection() {
  return (
    <section id="collection" className="relative py-32 md:py-44 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-end justify-between gap-8 flex-wrap mb-16">
          <div>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-xs uppercase tracking-[0.4em] text-white/50 mb-4"
            >
              — Featured Pieces
            </motion.p>
            <motion.h2
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="font-display text-5xl md:text-7xl font-semibold tracking-tighter leading-[0.95]"
            >
              A collection <br />{" "}
              <span className="italic font-light text-electric">without compromise.</span>
            </motion.h2>
          </div>
          <p className="max-w-sm text-white/60 text-sm leading-relaxed">
            Three references. Each hand-assembled from over 380 components across 240 hours of Swiss
            craftsmanship.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {productList.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
