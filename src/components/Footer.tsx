import { Link } from "@tanstack/react-router";
import { productList } from "@/lib/products";

export function Footer() {
  return (
    <footer className="foot">
      <div className="foot-row">
        <nav aria-label="Watches">
          {productList.map((p) => (
            <Link key={p.id} to="/product/$id" params={{ id: p.id }}>
              {p.name}
            </Link>
          ))}
        </nav>
        <p>
          Tick Tock is a concept store designed and built by{" "}
          <a href="https://ascendify-rose.vercel.app">Ascendify</a>. Every watch was modelled and
          rendered for this site, and none of them are for sale.
        </p>
      </div>
      <p className="foot-mark" aria-hidden="true">
        Tick Tock
      </p>
    </footer>
  );
}
