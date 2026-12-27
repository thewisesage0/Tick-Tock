import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";

export type Light = "day" | "night";

/**
 * Runs in <head> before the first paint. After dark where the visitor is, the page
 * opens with the lights off, unless they have already chosen in this tab.
 */
export const LIGHT_SCRIPT = `(function(){var l;try{l=sessionStorage.getItem("light")}catch(e){}
if(l!=="day"&&l!=="night"){var h=new Date().getHours();l=h>=19||h<6?"night":"day"}
document.documentElement.dataset.light=l})()`;

const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
const read = (): Light => (document.documentElement.dataset.light === "night" ? "night" : "day");

export const useLight = (): Light => useSyncExternalStore(subscribe, read, () => "day");

/** Loads the other set of renders for whatever is near the viewport, so nothing pops in. */
async function warm(light: Light) {
  const near = [...document.querySelectorAll<HTMLImageElement>(`img[data-for="${light}"]`)].filter(
    (img) => {
      const box = img.parentElement!.getBoundingClientRect();
      return box.bottom > -200 && box.top < window.innerHeight + 200;
    },
  );
  const ready = near.map((img) => {
    img.loading = "eager";
    return img.decode().catch(() => undefined);
  });
  await Promise.race([Promise.all(ready), new Promise((done) => setTimeout(done, 1500))]);
}

export async function setLight(light: Light) {
  if (read() === light) return;
  await warm(light);
  const apply = () => {
    document.documentElement.dataset.light = light;
    try {
      sessionStorage.setItem("light", light);
    } catch {
      // Private mode: the choice just lasts until reload.
    }
    listeners.forEach((fn) => fn());
  };
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still || !document.startViewTransition) apply();
  else document.startViewTransition(() => flushSync(apply));
}
