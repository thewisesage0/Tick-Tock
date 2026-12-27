import { Link } from "@tanstack/react-router";
import { LightSwitch } from "@/components/LightSwitch";
import { useCart } from "@/lib/cart";

const LINKS = [
  { hash: "inside", label: "Inside" },
  { hash: "blue", label: "The blue" },
  { hash: "lume", label: "Lume" },
  { hash: "watches", label: "Watches" },
];

export function Nav() {
  const { count, open } = useCart();
  return (
    <header className="nav">
      <Link to="/" className="mark">
        Tick Tock
      </Link>
      <nav aria-label="Main">
        {LINKS.map((l) => (
          <Link key={l.hash} to="/" hash={l.hash}>
            {l.label}
          </Link>
        ))}
      </nav>
      <div className="nav-end">
        <LightSwitch />
        <button type="button" className="bag" onClick={open}>
          Bag{count > 0 && <span aria-label={`, ${count} items`}>{count}</span>}
        </button>
      </div>
    </header>
  );
}
