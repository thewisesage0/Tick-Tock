import { useEffect, useRef, useState, type CSSProperties } from "react";
import { render } from "@/lib/renders";

/** The colours polished steel passes through as its oxide skin thickens. */
const STAGES = [
  { at: 20, name: "Bare steel", back: [226, 229, 234] },
  { at: 225, name: "Straw", back: [233, 216, 164] },
  { at: 250, name: "Bronze", back: [205, 138, 48] },
  { at: 270, name: "Red-brown", back: [107, 36, 38] },
  { at: 283, name: "Purple", back: [59, 21, 79] },
  { at: 300, name: "Blue", back: [9, 30, 98] },
  { at: 330, name: "Too far", back: [160, 183, 201] },
] as const;
const MIN = STAGES[0].at;
const MAX = STAGES[STAGES.length - 1].at;
const PERFECT = 300;

function readSteel(temp: number) {
  const next = STAGES.findIndex((s) => s.at >= temp);
  const i = Math.max(1, next);
  const [a, b] = [STAGES[i - 1], STAGES[i]];
  const mix = Math.min(1, Math.max(0, (temp - a.at) / (b.at - a.at)));
  const back = a.back.map((c, k) => Math.round(c + (b.back[k] - c) * mix));
  // Relative luminance, as WCAG defines it: above 0.179, black reads better than white.
  const [r, g, bl] = back.map((c) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  return {
    name: mix > 0.6 ? b.name : a.name,
    back: `rgb(${back.join(" ")})`,
    ink: luminance > 0.179 ? "#000" : "#fff",
    // Each render fades in over the one before it, so the hand never turns see-through.
    opacity: STAGES.map((_, k) => (k < i ? 1 : k === i ? mix : 0)),
  };
}

/** The slider runs on a curve: nothing happens to steel until about 200 degrees. */
const toTemp = (v: number) => Math.round(MIN + (MAX - MIN) * v ** 0.42);
const toValue = (temp: number) => ((temp - MIN) / (MAX - MIN)) ** (1 / 0.42);

export function Heat() {
  const [value, setValue] = useState(0);
  const section = useRef<HTMLElement>(null);
  const touched = useRef(false);
  const temp = toTemp(value);
  const steel = readSteel(temp);

  // Warm it up once by itself, so nobody has to find the slider to get the point.
  useEffect(() => {
    let frame = 0;
    const goal = toValue(PERFECT);
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        if (touched.current) return;
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setValue(goal);
        const start = performance.now() + 350;
        frame = requestAnimationFrame(function warm(now) {
          if (touched.current) return;
          const t = Math.min(1, Math.max(0, (now - start) / 3200));
          setValue(goal * t * t * (3 - 2 * t));
          if (t < 1) frame = requestAnimationFrame(warm);
        });
      },
      { threshold: 0.55 },
    );
    seen.observe(section.current!);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section
      className="heat"
      id="blue"
      ref={section}
      style={{ "--back": steel.back, "--on": steel.ink } as CSSProperties}
    >
      <div className="heat-say">
        <h2>The blue is heat.</h2>
        <p>
          Warm a steel hand and a thin skin of oxide grows on it, which bends the light. Straw comes
          first, then bronze, then purple. At 300° it turns our blue. A few degrees more and you
          start again.
        </p>
      </div>
      <div className="heat-hand" aria-hidden="true">
        {STAGES.map((stage, i) => (
          <img
            key={stage.at}
            src={render(`heat-${stage.at}`)}
            style={{ opacity: steel.opacity[i] }}
            alt=""
            loading="lazy"
            draggable={false}
          />
        ))}
      </div>
      <div className="heat-dial">
        <output htmlFor="heat-range">
          <span className="heat-temp">{temp}°</span>
          <span className="heat-name">{steel.name}</span>
        </output>
        <input
          id="heat-range"
          type="range"
          min={0}
          max={1}
          step={0.001}
          value={value}
          aria-label="Heat the hand"
          aria-valuetext={`${temp} degrees, ${steel.name}`}
          onPointerDown={() => (touched.current = true)}
          onChange={(e) => {
            touched.current = true;
            setValue(Number(e.target.value));
          }}
        />
      </div>
    </section>
  );
}
