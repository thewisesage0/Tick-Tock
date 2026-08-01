import { motion } from "framer-motion";
import { Cog, Diamond, Gauge, Layers, Shield, Zap } from "lucide-react";

const items = [
  { icon: Cog, title: "Caliber TT-72", body: "Automatic movement, 72h reserve, 4Hz frequency.", span: "md:col-span-2 md:row-span-2" },
  { icon: Diamond, title: "Sapphire", body: "Domed, AR-coated, scratch-proof both sides." },
  { icon: Shield, title: "300m WR", body: "Rated for professional diving depth." },
  { icon: Layers, title: "Grade-5 Titanium", body: "Aerospace alloy — 40% lighter than steel." },
  { icon: Gauge, title: "COSC Certified", body: "Chronometer-grade precision. -4/+6 sec/day." },
  { icon: Zap, title: "Lume X3", body: "Photoluminescent indexes visible for 8+ hours." },
];

export function TechGrid() {
  return (
    <section id="technology" className="relative py-32 md:py-44 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <motion.p initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
            className="text-xs uppercase tracking-[0.4em] text-white/50 mb-4">— Engineered</motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="font-display text-4xl md:text-6xl font-semibold tracking-tighter"
          >
            Six technologies. <span className="italic font-light text-electric">One heartbeat.</span>
          </motion.h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 md:auto-rows-[220px] gap-4">
          {items.map((it, i) => (
            <motion.div
              key={it.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.7, delay: i * 0.08 }}
              className={`group relative glass-strong rounded-3xl p-8 overflow-hidden noise ${it.span ?? ""}`}
            >
              <div
                className="absolute -inset-px rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                style={{
                  background:
                    "conic-gradient(from 180deg at 50% 50%, oklch(0.72 0.19 258 / 0.6), transparent 30%, oklch(0.65 0.22 300 / 0.5), transparent 70%, oklch(0.72 0.19 258 / 0.6))",
                  WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
                  WebkitMaskComposite: "xor",
                  maskComposite: "exclude",
                  padding: 1,
                }}
              />
              <div
                className="absolute -bottom-24 -right-24 w-64 h-64 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-700"
                style={{ background: "radial-gradient(circle, oklch(0.72 0.19 258 / 0.35), transparent 65%)" }}
              />

              <div className="relative h-full flex flex-col justify-between">
                <motion.div
                  whileHover={{ rotate: 90 }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  className="w-12 h-12 rounded-2xl glass flex items-center justify-center text-[color:var(--electric)]"
                >
                  <it.icon className="w-5 h-5" />
                </motion.div>
                <div>
                  <h3 className="font-display text-2xl md:text-3xl font-medium mb-2">{it.title}</h3>
                  <p className="text-white/60 text-sm max-w-xs">{it.body}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
