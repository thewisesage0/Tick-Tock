import { Link } from "@tanstack/react-router";
import { LightSwitch } from "@/components/LightSwitch";
import { Watch } from "@/components/Watch";
import { useLight } from "@/lib/light";
import { configure, products } from "@/lib/products";

const cyphrus = products["cyphrus-titan"];

export function LightsOff() {
  const dark = useLight() === "night";
  return (
    <section className="dark" id="lume">
      <div className="dark-say">
        <h2>{dark ? "There it is." : "Turn the lights off."}</h2>
        <LightSwitch large />
        <p>
          {dark
            ? "Cyphrus stores daylight in its markers and hands, then gives it back for eight hours."
            : "The best part of Cyphrus is the part you can’t see yet."}
        </p>
        <Link to="/product/$id" params={{ id: cyphrus.id }} className="button quiet">
          See Cyphrus
        </Link>
      </div>
      <Watch
        parts={configure(cyphrus).parts}
        beats={cyphrus.beatsPerSecond}
        sizes={{ phone: "120vw", wide: "62vw" }}
      />
    </section>
  );
}
