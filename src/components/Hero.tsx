import { motion, useMotionValue, useSpring, useTransform, useScroll } from "framer-motion";
import { useEffect, useRef } from "react";
import { ArrowUpRight, Play } from "lucide-react";
import heroWatch from "@/assets/hero-watch.png";
import { MagneticButton } from "./MagneticButton";

export function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smx = useSpring(mx, { stiffness: 60, damping: 15 });
  const smy = useSpring(my, { stiffness: 60, damping: 15 });

  const rotY = useTransform(smx, [-1, 1], [-14, 14]);
  const rotX = useTransform(smy, [-1, 1], [10, -10]);
  const tx = useTransform(smx, [-1, 1], [-30, 30]);
  const ty = useTransform(smy, [-1, 1], [-20, 20]);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.7]);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const yShift = useTransform(scrollYProgress, [0, 1], [0, 200]);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      mx.set((e.clientX / w) * 2 - 1);
      my.set((e.clientY / h) * 2 - 1);
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, [mx, my]);

  return (
    <section
      ref={ref}
      id="top"
      className="relative min-h-[100svh] w-full overflow-hidden isolate flex items-center justify-center pt-24"
    >
      {/* Grid lines */}
      <div className="absolute inset-0 grid-lines opacity-30 [mask-image:radial-gradient(circle_at_center,black,transparent_70%)]" />

      {/* Aurora */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] h-[80vw] max-w-[900px] max-h-[900px] rounded-full aurora"
          style={{ background: "radial-gradient(circle, oklch(0.72 0.19 258 / 0.3), transparent 60%)", filter: "blur(60px)" }} />
        <div className="absolute top-1/4 right-1/4 w-[40vw] h-[40vw] rounded-full aurora"
          style={{ background: "radial-gradient(circle, oklch(0.65 0.22 300 / 0.28), transparent 60%)", filter: "blur(80px)", animationDelay: "-4s" }} />
      </div>

      {/* Particles */}
      <Particles />

      {/* Rings behind watch */}
      <motion.div
        style={{ scale, opacity, y: yShift }}
        className="absolute inset-0 flex items-center justify-center pointer-events-none"
      >
        <div className="relative w-[92vmin] h-[92vmin] max-w-[820px] max-h-[820px]">
          <div className="absolute inset-0 rounded-full border border-white/10 spin-slow" />
          <div className="absolute inset-[6%] rounded-full border border-white/[0.07] spin-slower" />
          <div className="absolute inset-[14%] rounded-full border border-dashed border-[color:var(--electric)]/30 spin-slow" />
          <div className="absolute inset-[22%] rounded-full border border-white/5" />
          <div className="absolute inset-[30%] rounded-full glow-blue border border-[color:var(--electric)]/20" />
        </div>
      </motion.div>

      {/* Text */}
      <div className="relative z-10 w-full max-w-7xl px-6 grid gap-10 place-items-center text-center">
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-xs md:text-sm uppercase tracking-[0.5em] text-white/50"
        >
          — Collection MMXXVI —
        </motion.p>

        <h1 className="font-display font-semibold leading-[0.85] tracking-tighter">
          <RevealLine delay={0.3}>
            <span className="block text-[clamp(3.2rem,12vw,11rem)] text-chrome">TIME</span>
          </RevealLine>
          <RevealLine delay={0.5}>
            <span className="block text-[clamp(3.2rem,12vw,11rem)] italic font-light text-electric">
              redefined.
            </span>
          </RevealLine>
        </h1>

        {/* Watch */}
        <motion.div
          style={{ scale, opacity, y: yShift }}
          className="relative w-[min(560px,88vw)] aspect-square my-[-8vh] z-20 pointer-events-none"
        >
          <motion.div
            style={{
              rotateY: rotY,
              rotateX: rotX,
              x: tx,
              y: ty,
              transformStyle: "preserve-3d",
              perspective: 1200,
            }}
            className="w-full h-full"
          >
            <motion.img
              src={heroWatch}
              alt="Signature Tick Tock watch floating in a volumetric light chamber"
              width={1200}
              height={1200}
              fetchPriority="high"
              className="w-full h-full object-contain float-y drop-shadow-[0_50px_80px_rgba(0,0,0,0.7)]"
              style={{ filter: "drop-shadow(0 0 60px oklch(0.72 0.19 258 / 0.45))" }}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1], delay: 0.4 }}
            />
          </motion.div>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.9 }}
          className="max-w-xl text-base md:text-lg text-white/60 leading-relaxed"
        >
          Luxury engineered for the next generation. Skeleton tourbillons, aerospace alloys,
          and a movement designed to outlive its owner.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.1 }}
          className="flex flex-col sm:flex-row items-center gap-4"
        >
          <MagneticButton
            variant="primary"
            onClick={() => document.getElementById("collection")?.scrollIntoView({ behavior: "smooth" })}
          >
            Explore Collection <ArrowUpRight className="w-4 h-4" />
          </MagneticButton>
          <MagneticButton
            variant="ghost"
            onClick={() => document.getElementById("story")?.scrollIntoView({ behavior: "smooth" })}
          >
            <Play className="w-3.5 h-3.5" /> Watch the film
          </MagneticButton>
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6, duration: 1 }}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-[10px] uppercase tracking-[0.4em] text-white/40"
      >
        <span>Scroll</span>
        <motion.span
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          className="block w-px h-8 bg-gradient-to-b from-white/60 to-transparent"
        />
      </motion.div>
    </section>
  );
}

function RevealLine({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  return (
    <span className="block overflow-hidden">
      <motion.span
        initial={{ y: "110%" }}
        animate={{ y: "0%" }}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay }}
        className="block"
      >
        {children}
      </motion.span>
    </span>
  );
}

function Particles() {
  const dots = Array.from({ length: 40 });
  return (
    <div className="absolute inset-0 pointer-events-none">
      {dots.map((_, i) => {
        const size = 1 + (i % 4);
        const left = (i * 37) % 100;
        const top = (i * 53) % 100;
        const dur = 8 + (i % 7);
        return (
          <motion.span
            key={i}
            className="absolute rounded-full bg-white/60"
            style={{
              width: size,
              height: size,
              left: `${left}%`,
              top: `${top}%`,
              boxShadow: "0 0 8px rgba(255,255,255,0.6)",
            }}
            animate={{ y: [0, -30, 0], opacity: [0.15, 0.9, 0.15] }}
            transition={{ duration: dur, repeat: Infinity, ease: "easeInOut", delay: (i % 5) * 0.4 }}
          />
        );
      })}
    </div>
  );
}
