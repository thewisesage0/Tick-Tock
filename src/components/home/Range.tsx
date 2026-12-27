import { Link } from "@tanstack/react-router";
import { Watch } from "@/components/Watch";
import { configure, money, productList, type Product } from "@/lib/products";

export function Tile({ product, variant }: { product: Product; variant?: string }) {
  return (
    <Link to="/product/$id" params={{ id: product.id }} className={`tile ${product.tint}`}>
      <div className="tile-watch">
        <Watch
          parts={configure(product, variant).parts}
          beats={product.beatsPerSecond}
          sizes={{ phone: "88vw", wide: "36vw" }}
        />
      </div>
      <div className="tile-say">
        <h3>{product.name}</h3>
        <p>{product.tagline}</p>
        <span>From {money(product.price)}</span>
      </div>
    </Link>
  );
}

export function Range() {
  return (
    <section className="range" id="watches">
      <h2>Three watches, all on your time.</h2>
      <div className="tiles">
        {productList.map((p) => (
          <Tile key={p.id} product={p} variant={p.id === "nebula-01" ? "electric" : undefined} />
        ))}
      </div>
    </section>
  );
}
