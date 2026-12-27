import { setLight, useLight } from "@/lib/light";

/** Turns the page's lights on and off. Small in the menu, wall-sized in the lume section. */
export function LightSwitch({ large = false }: { large?: boolean }) {
  const light = useLight();
  const on = light === "day";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label="Lights"
      className={`switch ${large ? "large" : ""}`}
      onClick={() => setLight(on ? "night" : "day")}
    >
      <span />
    </button>
  );
}
