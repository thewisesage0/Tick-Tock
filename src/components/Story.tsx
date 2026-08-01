import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import storyImg from "@/assets/story.jpg";

const timeline = [
  { year: "2019", title: "The First Movement", body: "Two watchmakers begin drafting the caliber that will become TT-01." },
  { year: "2022", title: "Geneva Atelier", body: "A 12-person workshop opens in the Vallée de Joux — every part machined in-house." },
  { year: "2024", title: "Skeleton Tourbillon", body: "The signature open-hearted movement debuts at Watches & Wonders." },
  { year: "2026", title: "Collection MMXXVI", body: "A fully aerospace-grade lineup, engineered for the next 100 years." },
];

export function Story() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-15%", "15%"]);

  return (
    <section id="story" ref={ref} className="relative py-32 md:py-44 px-6 overflow-hidden">
      <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 lg:gap-24 items-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className="relative aspect-[4/5] overflow-hidden rounded-3xl glass-strong"
        >
          <motion.img
            src={storyImg}
            alt="Watchmaker assembling a movement"
            width={1400}
            height={1000}
            loading="lazy"
            style={{ y }}
            className="absolute inset-0 w-full h-[130%] object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/40 pointer-events-none" />
          <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-[0.4em] text-white/60">Atelier</p>
              <p className="font-display text-xl">Vallée de Joux · CH</p>
            </div>
            <p className="font-mono text-[10px] text-white/50">46°37′N 6°14′E</p>
          </div>
        </motion.div>

        <div>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-xs uppercase tracking-[0.4em] text-white/50 mb-6"
          >
            — Our Story
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="font-display text-4xl md:text-6xl font-semibold tracking-tighter leading-[0.95] mb-8"
          >
            Seven years, <br /> <span className="italic font-light text-chrome">one obsession.</span>
          </motion.h2>

          <div className="relative pl-8 space-y-10 before:content-[''] before:absolute before:left-0 before:top-2 before:bottom-2 before:w-px before:bg-gradient-to-b before:from-[color:var(--electric)] before:via-white/20 before:to-transparent">
            {timeline.map((t, i) => (
              <motion.div
                key={t.year}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ delay: i * 0.1, duration: 0.6 }}
                className="relative"
              >
                <span className="absolute -left-[34px] top-2 w-2.5 h-2.5 rounded-full bg-[color:var(--electric)] shadow-[0_0_20px_var(--electric)]" />
                <p className="font-mono text-xs text-white/50 mb-1">{t.year}</p>
                <h3 className="font-display text-2xl md:text-3xl font-medium mb-2">{t.title}</h3>
                <p className="text-white/60 text-sm leading-relaxed max-w-md">{t.body}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
