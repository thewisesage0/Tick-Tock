import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

export function CustomCursor() {
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 500, damping: 40, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 500, damping: 40, mass: 0.4 });
  const [variant, setVariant] = useState<"default" | "hover" | "product">("default");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    setVisible(true);

    const onMove = (e: MouseEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      const el = e.target as HTMLElement;
      if (el.closest("[data-cursor='product']")) setVariant("product");
      else if (el.closest("a, button, [data-cursor='hover']")) setVariant("hover");
      else setVariant("default");
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, [x, y]);

  if (!visible) return null;

  const size = variant === "product" ? 96 : variant === "hover" ? 56 : 18;

  return (
    <>
      <motion.div
        style={{ x: sx, y: sy }}
        className="pointer-events-none fixed left-0 top-0 z-[9999] mix-blend-difference"
      >
        <motion.div
          animate={{ width: size, height: size, opacity: variant === "default" ? 1 : 0.9 }}
          transition={{ type: "spring", stiffness: 300, damping: 25 }}
          className="-translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            background:
              variant === "default"
                ? "white"
                : "radial-gradient(circle, oklch(0.9 0.05 258 / 0.7), oklch(0.72 0.19 258 / 0.15))",
            border: variant !== "default" ? "1px solid rgba(255,255,255,0.6)" : "none",
          }}
        />
      </motion.div>
      <motion.div
        style={{ x: sx, y: sy }}
        className="pointer-events-none fixed left-0 top-0 z-[9998]"
      >
        <div
          className="-translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            width: 260,
            height: 260,
            background:
              "radial-gradient(circle, oklch(0.72 0.19 258 / 0.15), transparent 65%)",
            filter: "blur(10px)",
          }}
        />
      </motion.div>
    </>
  );
}
