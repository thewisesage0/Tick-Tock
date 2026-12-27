import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { render, renderSet } from "@/lib/renders";
import { startTicking } from "@/lib/ticking";

export function Beat() {
  const [playing, setPlaying] = useState(false);
  const section = useRef<HTMLElement>(null);

  // Sound belongs to this section: scrolling away or switching tabs ends it.
  useEffect(() => {
    if (!playing) return;
    const stop = startTicking(6);
    const gone = new IntersectionObserver(([e]) => !e.isIntersecting && setPlaying(false));
    gone.observe(section.current!);
    const onHide = () => document.hidden && setPlaying(false);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      stop();
      gone.disconnect();
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [playing]);

  return (
    <section className="beat" ref={section}>
      <img
        src={render("macro-aurum")}
        srcSet={renderSet("macro-aurum", 2000)}
        sizes="(max-width: 767px) 200vw, 100vw"
        alt="The open gears, rubies and balance wheel of Aurum Skeleton"
        loading="lazy"
      />
      <div className="beat-say">
        <h2>Six beats a second.</h2>
        <p>That’s half a million a day. Aurum Skeleton leaves the dial out so you can watch.</p>
        <div className="row">
          <button
            type="button"
            className="button light"
            aria-pressed={playing}
            onClick={() => setPlaying((p) => !p)}
          >
            {playing ? "Stop" : "Hear it run"}
          </button>
          <Link
            to="/product/$id"
            params={{ id: "aurum-skeleton" }}
            className="button quiet on-photo"
          >
            See Aurum
          </Link>
        </div>
      </div>
    </section>
  );
}
