import { useEffect, useRef, type CSSProperties } from "react";
import { useLight } from "@/lib/light";
import { render, renderSet } from "@/lib/renders";

export type WatchParts = {
  strap: string;
  dial: string;
  case: string;
  cock: string;
  hands: string;
};

/**
 * A watch built from separate renders, stacked in the order a watchmaker fits them.
 *
 * Every render was shot straight on at the same scale, so each part only needs its
 * centre and size in units of 10 mm. The whole frame is 5 units (50 mm) square. The hands and
 * balance wheel are the only parts that move, and they only ever rotate, which the
 * browser can do without repainting anything.
 */
const FRAME = 5;
type Box = [x: number, y: number, w: number, h: number];
const BOX = {
  strap: [0, 0, 2.24, 10],
  dial: [0, 0, 3.5, 3.5],
  balance: [0, -0.8, 0.84, 0.84],
  cock: [-0.31, -0.8, 1, 0.4],
  case: [0, 0, 5, 5],
  hand: [0, 0, 0.9, 3.3],
} satisfies Record<string, Box>;

const place = ([x, y, w, h]: Box): CSSProperties => ({
  left: `${50 + ((x - w / 2) / FRAME) * 100}%`,
  top: `${50 - ((y + h / 2) / FRAME) * 100}%`,
  width: `${(w / FRAME) * 100}%`,
  height: `${(h / FRAME) * 100}%`,
});

type Sizes = { phone: string; wide: string };

/** One part, in daylight and in the dark. Only the one on show is ever downloaded. */
function Part({
  name,
  box,
  sizes,
  priority,
}: {
  name: string;
  box: Box;
  sizes?: Sizes;
  priority?: boolean;
}) {
  const share = box[2] / FRAME;
  return (["day", "night"] as const).map((light) => (
    <img
      key={light}
      data-for={light}
      src={render(`${name}-${light}`)}
      srcSet={sizes && renderSet(`${name}-${light}`, Math.round(box[2] * 340))}
      sizes={
        sizes &&
        `(max-width: 767px) calc(${sizes.phone} * ${share}), calc(${sizes.wide} * ${share})`
      }
      alt=""
      loading="lazy"
      fetchPriority={priority ? "high" : undefined}
      draggable={false}
    />
  ));
}

const HANDS = ["hour", "minute", "second"] as const;
/** How the hands sit before we know the visitor's time: 10:10, the way watches are photographed. */
const REST = { hour: 305, minute: 60, second: 212 };

/** The next time `to` comes round after `from`, so hands always wind forwards. */
const forwards = (from: number, to: number) => {
  while (to < from) to += 360;
  return to;
};

export function Watch({
  parts,
  label,
  beats = 8,
  sizes = { phone: "100vw", wide: "640px" },
  priority,
  className = "",
}: {
  parts: WatchParts;
  /** Describes the watch for screen readers. Leave out when nearby text already does. */
  label?: string;
  beats?: 6 | 8;
  sizes?: Sizes;
  priority?: boolean;
  className?: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const light = useLight();

  // Once in the browser, wind the hands to the real time and let them run from there.
  useEffect(() => {
    const el = root.current!;
    const start = Date.now();
    const d = new Date(start);
    const s = d.getSeconds() + d.getMilliseconds() / 1000;
    const m = d.getMinutes() + s / 60;
    const h = (d.getHours() % 12) + m / 60;
    el.style.setProperty("--hour", `${forwards(REST.hour, h * 30)}deg`);
    el.style.setProperty("--minute", `${forwards(REST.minute, m * 6)}deg`);
    el.style.setProperty("--second", `${forwards(REST.second, s * 6)}deg`);
    el.dataset.running = "";

    // Animations can pause while a phone or laptop sleeps. Put the hands right on return.
    const catchUp = () => {
      if (document.hidden) return;
      for (const a of el.getAnimations({ subtree: true })) {
        if ((a as CSSAnimation).animationName === "turn") a.currentTime = Date.now() - start;
      }
    };
    document.addEventListener("visibilitychange", catchUp);
    return () => document.removeEventListener("visibilitychange", catchUp);
  }, []);

  // Appear once every part on show has arrived. Parts for the other light never load, so skip
  // them, and start again if the light changes first.
  useEffect(() => {
    const el = root.current!;
    let live = true;
    const onShow = [...el.querySelectorAll("img")].filter((img) => img.getClientRects().length > 0);
    Promise.allSettled(onShow.map((img) => img.decode())).then(() => {
      if (live) delete el.dataset.waiting;
    });
    return () => {
      live = false;
    };
  }, [light]);

  const shade = parts.hands === "field" ? "field" : "rh";
  return (
    <div
      ref={root}
      className={`watch ${className}`}
      data-waiting={priority ? undefined : ""}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      style={
        {
          "--hour": `${REST.hour}deg`,
          "--minute": `${REST.minute}deg`,
          "--second": `${REST.second}deg`,
          "--steps": beats * 60,
        } as CSSProperties
      }
    >
      <div className="part strap" style={place(BOX.strap)}>
        <Part name={`strap-${parts.strap}`} box={BOX.strap} sizes={sizes} priority={priority} />
      </div>
      <div className="part" style={place(BOX.dial)}>
        <Part name={`dial-${parts.dial}`} box={BOX.dial} sizes={sizes} priority={priority} />
      </div>
      <div className="part swing" style={place(BOX.balance)}>
        <Part name="balance" box={BOX.balance} />
      </div>
      <div className="part" style={place(BOX.cock)}>
        <Part name={`cock-${parts.cock}`} box={BOX.cock} />
      </div>
      <div className="part" style={place(BOX.case)}>
        <Part name={`case-${parts.case}`} box={BOX.case} sizes={sizes} priority={priority} />
      </div>
      {HANDS.map((hand) => (
        <div key={hand} className={`hand ${hand}`} style={place(BOX.hand)}>
          <div className="shade">
            <div className="set">
              <img className="run" src={render(`shade-${hand}-${shade}`)} alt="" loading="lazy" />
            </div>
          </div>
          <div className="set">
            <div className="run">
              <Part name={`${hand}-${parts.hands}`} box={BOX.hand} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
