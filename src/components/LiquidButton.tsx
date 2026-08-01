import { motion, useMotionValue, useSpring } from "framer-motion";
import { useRef, useState, type ReactNode, type MouseEvent, type PointerEvent } from "react";

type Ripple = { id: number; x: number; y: number };

interface Props {
  children: ReactNode;
  onClick?: (e: MouseEvent<HTMLButtonElement>) => void;
  variant?: "primary" | "glass";
  className?: string;
  strength?: number;
  disabled?: boolean;
  ariaLabel?: string;
}

/** Magnetic button with liquid hover fill and click ripple. */
export function LiquidButton({
  children,
  onClick,
  variant = "primary",
  className = "",
  strength = 0.25,
  disabled,
  ariaLabel,
}: Props) {
  const ref = useRef<HTMLButtonElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 18, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 220, damping: 18, mass: 0.4 });
  const [pos, setPos] = useState({ x: 50, y: 50 });
  const [ripples, setRipples] = useState<Ripple[]>([]);

  const onMove = (e: PointerEvent<HTMLButtonElement>) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    x.set((e.clientX - r.left - r.width / 2) * strength);
    y.set((e.clientY - r.top - r.height / 2) * strength * 1.4);
    setPos({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  };

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    const el = ref.current;
    if (el) {
      const r = el.getBoundingClientRect();
      const id = Date.now() + Math.random();
      setRipples((p) => [...p, { id, x: e.clientX - r.left, y: e.clientY - r.top }]);
      window.setTimeout(() => setRipples((p) => p.filter((rp) => rp.id !== id)), 700);
    }
    onClick?.(e);
  };

  const base =
    "group relative isolate overflow-hidden rounded-full inline-flex items-center justify-center gap-2 font-medium uppercase tracking-[0.25em] transition-colors disabled:opacity-60";
  const skin =
    variant === "primary"
      ? "bg-white text-black"
      : "glass text-white border border-white/15 hover:border-white/40";

  return (
    <motion.button
      ref={ref}
      type="button"
      aria-label={ariaLabel}
      disabled={disabled}
      style={{ x: sx, y: sy }}
      onPointerMove={onMove}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
      whileTap={{ scale: 0.97 }}
      onClick={handleClick}
      className={`${base} ${skin} ${className}`}
    >
      <span
        className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            variant === "primary"
              ? `radial-gradient(120px circle at ${pos.x}% ${pos.y}%, color-mix(in oklab, var(--electric) 55%, transparent), transparent 70%)`
              : `radial-gradient(160px circle at ${pos.x}% ${pos.y}%, color-mix(in oklab, var(--electric) 30%, transparent), transparent 70%)`,
        }}
      />
      {ripples.map((r) => (
        <motion.span
          key={r.id}
          initial={{ scale: 0, opacity: 0.5 }}
          animate={{ scale: 6, opacity: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="pointer-events-none absolute -z-10 h-16 w-16 rounded-full bg-[color:var(--electric)]/50"
          style={{ left: r.x - 32, top: r.y - 32 }}
        />
      ))}
      <span className="relative z-10 flex items-center gap-2">{children}</span>
    </motion.button>
  );
}
