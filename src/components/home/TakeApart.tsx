import { useEffect, useRef, type CSSProperties } from "react";
import { render, renderSet } from "@/lib/renders";

/**
 * The watch, pulled apart along its own axis.
 *
 * All parts were rendered through one camera with no perspective, so moving a part along the
 * watch's axis in 3D is the same as sliding its picture up or down. `lift` is that
 * distance in units of 10 mm. Listed from the back of the watch to the front.
 */
const PARTS: { id: string; lift: number; name?: string; note?: string }[] = [
  { id: "back", lift: -4.15 },
  { id: "case", lift: -2.75, name: "Case", note: "40 mm of steel, brushed and polished." },
  { id: "rotor", lift: -1.3, name: "Rotor", note: "Winds the watch each time you move." },
  { id: "movement", lift: 0, name: "Movement", note: "Runs for 72 hours off the wrist." },
  { id: "dial", lift: 1.3, name: "Dial", note: "Rings cut outward from the balance." },
  { id: "front", lift: -2.75 },
  { id: "hands", lift: 2.35, name: "Hands", note: "Steel, heated until it turns blue." },
  { id: "bezel", lift: 3.35, name: "Bezel", note: "Polished by hand, last of all." },
  { id: "crystal", lift: 4.3, name: "Crystal", note: "Domed sapphire." },
];

/** Drives `--open` by hand in browsers without scroll-driven animations. */
function useOpenFallback() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (CSS.supports("animation-timeline", "view()")) return;
    const el = ref.current!;
    let queued = false;
    const update = () => {
      queued = false;
      const box = el.getBoundingClientRect();
      const travelled = -box.top / Math.max(1, box.height - window.innerHeight);
      el.style.setProperty("--open", String(Math.min(1, Math.max(0, (travelled - 0.04) / 0.62))));
    };
    const onScroll = () => {
      if (!queued) requestAnimationFrame(update);
      queued = true;
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);
  return ref;
}

export function TakeApart() {
  const ref = useOpenFallback();
  return (
    <section className="apart" id="inside" ref={ref}>
      <div className="apart-stage">
        <div className="apart-say">
          <h2>Take it apart.</h2>
          <p>Eight parts, laid out in the order a watchmaker would lift them.</p>
        </div>
        <div className="stack">
          <div className="pieces">
            {PARTS.map((part) => (
              <img
                key={part.id}
                className="piece"
                style={{ "--lift": part.lift } as CSSProperties}
                src={render(`ex-${part.id}`)}
                srcSet={renderSet(`ex-${part.id}`, 1400)}
                sizes="(max-width: 767px) 62vw, 34vw"
                alt=""
                loading="lazy"
                draggable={false}
              />
            ))}
          </div>
          <ul className="names">
            {PARTS.filter((p) => p.name)
              .reverse()
              .map((part, i) => (
                <li key={part.id} style={{ "--lift": part.lift, "--i": i } as CSSProperties}>
                  <strong>{part.name}</strong>
                  <span>{part.note}</span>
                </li>
              ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
