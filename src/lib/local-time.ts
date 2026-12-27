import { useEffect, useState } from "react";

export type LocalTime = { clock: string; hours: number; minutes: number };

/** Shown on the server, and to visitors whose time zone isn't a place ("UTC", "Etc/GMT+1"). */
export const SOMEWHERE = "your city";

/**
 * Runs in <head> before the first paint and leaves the visitor's city on <html>.
 * "Africa/Lagos" becomes "Lagos". Browsers still report some cities by names they no longer use.
 */
export const CITY_SCRIPT = `(function(){var z;try{z=Intl.DateTimeFormat().resolvedOptions().timeZone}catch(e){}
if(!z||z.indexOf("/")<0||z.indexOf("Etc/")===0)return;
var c=z.split("/").pop().replace(/_/g," "),n={Calcutta:"Kolkata",Dacca:"Dhaka",Godthab:"Nuuk",Katmandu:"Kathmandu",Kiev:"Kyiv",Rangoon:"Yangon",Saigon:"Ho Chi Minh City"};
document.documentElement.dataset.city=n[c]||c})()`;

export const visitorCity = (): string =>
  (typeof document !== "undefined" && document.documentElement.dataset.city) || SOMEWHERE;

/** Length of the longest word plus the full stop, which decides how large the city can be set. */
export const cityLetters = (city: string) => Math.max(...city.split(" ").map((w) => w.length)) + 1;

/** Hours and minutes the way this visitor writes them, without am or pm. */
export function formatClock(hours: number, minutes: number): string {
  const parts = new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  }).formatToParts(new Date(2000, 0, 1, hours, minutes));
  return parts
    .filter((p) => p.type !== "dayPeriod")
    .map((p) => p.value)
    .join("")
    .trim();
}

const read = (): LocalTime => {
  const d = new Date();
  const [hours, minutes] = [d.getHours(), d.getMinutes()];
  return { hours, minutes, clock: formatClock(hours, minutes) };
};

/** The visitor's time, refreshed on the minute. Null on the server, which can't know it. */
export function useLocalTime(): LocalTime | null {
  const [time, setTime] = useState<LocalTime | null>(null);
  useEffect(() => {
    let timer: number;
    const tick = () => {
      setTime(read());
      timer = window.setTimeout(tick, 60_000 - (Date.now() % 60_000) + 20);
    };
    tick();
    // Timers are throttled in background tabs, so catch up on return.
    const onShow = () => {
      if (!document.hidden) {
        window.clearTimeout(timer);
        tick();
      }
    };
    document.addEventListener("visibilitychange", onShow);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onShow);
    };
  }, []);
  return time;
}
