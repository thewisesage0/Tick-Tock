import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Watch } from "@/components/Watch";
import { setLight, useLight } from "@/lib/light";
import { cityLetters, formatClock, useLocalTime, visitorCity } from "@/lib/local-time";
import { configure, products } from "@/lib/products";

const nebula = products["nebula-01"];
const WIND_MS = 1500;

/** Puts the visitor's city into the server's headline before it is first painted. */
const NAME_CITY = `(function(){var c=document.documentElement.dataset.city,e=document.querySelector(".say-place");
if(!c||!e)return;e.firstChild.data="in "+c+".";
e.style.setProperty("--letters",Math.max.apply(null,c.split(" ").map(function(w){return w.length}))+1)})()`;

/** Rolls the headline from 10:10 to the real time while the hands do the same. */
function useWoundClock() {
  const time = useLocalTime();
  const [clock, setClock] = useState("10:10");
  const wound = useRef(false);

  useEffect(() => {
    if (!time) return;
    if (wound.current || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      wound.current = true;
      setClock(time.clock);
      return;
    }
    const from = 10 * 60 + 10;
    const target = time.hours * 60 + time.minutes;
    // The shortest way forwards on a 12-hour dial, so digits and hands agree.
    const distance = (((target - from) % 720) + 720) % 720;
    const start = performance.now();
    let frame = requestAnimationFrame(function roll(now) {
      const t = Math.min(1, (now - start) / WIND_MS);
      const eased = 1 - (1 - t) ** 4;
      if (t === 1) {
        wound.current = true;
        setClock(time.clock);
        return;
      }
      const at = target - distance + Math.round(distance * eased);
      const m = ((at % 1440) + 1440) % 1440;
      setClock(formatClock(Math.floor(m / 60), m % 60));
      frame = requestAnimationFrame(roll);
    });
    return () => cancelAnimationFrame(frame);
  }, [time]);
  return clock;
}

export function Opening() {
  const clock = useWoundClock();
  const light = useLight();
  const city = visitorCity();

  return (
    <section className="opening">
      <h1 className="say">
        <span className="say-time">
          It’s <span className="clock">{clock}</span>
        </span>{" "}
        <span
          className="say-place"
          style={{ "--letters": cityLetters(city) } as CSSProperties}
          suppressHydrationWarning
        >
          {`in ${city}.`}
        </span>
      </h1>
      <script dangerouslySetInnerHTML={{ __html: NAME_CITY }} />
      <Watch
        parts={configure(nebula).parts}
        beats={nebula.beatsPerSecond}
        sizes={{ phone: "104vw", wide: "46vw" }}
        priority
      />
      <div className="opening-note">
        {light === "night" ? (
          <p>
            And it’s dark out, so the lights are off.{" "}
            <button type="button" className="text-link" onClick={() => setLight("day")}>
              Turn them on
            </button>
          </p>
        ) : (
          <p>Nebula 01 is running on your time, with its heart open at six o’clock.</p>
        )}
      </div>
      <div className="opening-act">
        <Link to="/product/$id" params={{ id: nebula.id }} className="button">
          See Nebula 01
        </Link>
        <a href="#inside" className="button quiet">
          Take it apart
        </a>
      </div>
    </section>
  );
}
