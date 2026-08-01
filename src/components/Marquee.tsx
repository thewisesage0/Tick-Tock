import { motion } from "framer-motion";

const items = [
  "Swiss Movement",
  "Sapphire Crystal",
  "Grade 5 Titanium",
  "72h Power Reserve",
  "Skeleton Tourbillon",
  "Lifetime Warranty",
  "Handcrafted in Geneva",
];

export function Marquee() {
  return (
    <div className="relative border-y border-white/10 py-8 overflow-hidden bg-black/40">
      <motion.div
        className="flex gap-16 whitespace-nowrap"
        animate={{ x: ["0%", "-33.3333%"] }}
        transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
      >
        {[...items, ...items, ...items].map((it, i) => (
          <span
            key={i}
            className="flex items-center gap-16 text-2xl md:text-4xl font-display font-light text-white/40"
          >
            {it}
            <span className="w-2 h-2 rounded-full bg-[color:var(--electric)] shadow-[0_0_20px_var(--electric)]" />
          </span>
        ))}
      </motion.div>
    </div>
  );
}
