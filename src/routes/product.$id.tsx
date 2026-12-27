import { createFileRoute, notFound } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";
import { Tile } from "@/components/home/Range";
import { Watch } from "@/components/Watch";
import { useCart } from "@/lib/cart";
import { configure, getProduct, money, productList } from "@/lib/products";
import { render, renderSet } from "@/lib/renders";

export const Route = createFileRoute("/product/$id")({
  loader: ({ params }) => {
    if (!getProduct(params.id)) throw notFound();
    return { id: params.id };
  },
  head: ({ params }) => {
    const p = getProduct(params.id);
    if (!p) return { meta: [{ title: "Watch not found | Tick Tock" }] };
    return {
      meta: [
        { title: `${p.name} | Tick Tock` },
        { name: "description", content: p.tagline },
        { property: "og:title", content: `${p.name} by Tick Tock` },
        { property: "og:description", content: p.tagline },
      ],
    };
  },
  // A fresh page per watch, so options never carry over from the last one.
  remountDeps: ({ params }) => params,
  component: ProductPage,
});

function ProductPage() {
  const { id } = Route.useParams();
  const product = getProduct(id)!;
  const [variantId, setVariant] = useState(product.variants[0].id);
  const [strapId, setStrap] = useState(product.straps[0].id);
  const { variant, strap, parts, price } = configure(product, variantId, strapId);

  return (
    <>
      <Nav />
      <main className="product">
        <div className={`product-stage ${product.tint}`}>
          <Watch
            parts={parts}
            beats={product.beatsPerSecond}
            sizes={{ phone: "100vw", wide: "52vw" }}
            label={`${product.name}, ${variant.name}, ${strap.name}`}
            priority
          />
        </div>

        <div className="product-buy">
          <h1>{product.name}</h1>
          <p className="lead">{product.description}</p>

          <Options
            legend={product.id === "aurum-skeleton" ? "Metal" : "Dial"}
            name="variant"
            value={variant.id}
            onChange={setVariant}
            options={product.variants.map((v) => ({
              id: v.id,
              name: v.name,
              hex: v.hex,
              note: v.priceDelta ? `+${money(v.priceDelta)}` : "",
            }))}
          />
          <Options
            legend="Strap"
            name="strap"
            value={strap.id}
            onChange={setStrap}
            options={product.straps.map((s) => ({
              id: s.id,
              name: s.name,
              hex: s.render === strap.render || typeof s.render === "string" ? s.hex : variant.hex,
              note: s.material,
            }))}
          />

          <div className="buy">
            <div>
              <strong>{money(price)}</strong>
              <span>Arrives in {product.delivery}</span>
            </div>
            <AddButton line={{ productId: product.id, variantId: variant.id, strapId: strap.id }} />
          </div>
        </div>
      </main>

      <section className="photos">
        {[product.photo, product.closeUp].map((p, i) => (
          <img
            key={p.src}
            className={i === 0 ? product.tint : undefined}
            src={render(p.src)}
            srcSet={renderSet(p.src, p.src === "macro-aurum" ? 2000 : 1800)}
            sizes="(max-width: 767px) 100vw, 50vw"
            alt={p.alt}
            loading="lazy"
          />
        ))}
      </section>

      <section className="specs">
        <h2>The details</h2>
        <dl>
          {[
            ...product.specs,
            { label: "Warranty", value: product.warranty },
            { label: "Reference", value: product.ref },
          ].map((s) => (
            <div key={s.label}>
              <dt>{s.label}</dt>
              <dd>{s.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="range">
        <h2>The other two</h2>
        <div className="tiles two">
          {productList
            .filter((p) => p.id !== product.id)
            .map((p) => (
              <Tile key={p.id} product={p} />
            ))}
        </div>
      </section>
      <Footer />
    </>
  );
}

type Option = { id: string; name: string; hex: string; note: string };

/** Real radio buttons underneath, so arrow keys and screen readers work as expected. */
function Options({
  legend,
  name,
  value,
  onChange,
  options,
}: {
  legend: string;
  name: string;
  value: string;
  onChange: (id: string) => void;
  options: Option[];
}) {
  return (
    <fieldset className="options">
      <legend>{legend}</legend>
      <div>
        {options.map((o) => (
          <label key={o.id} className="option">
            <input
              type="radio"
              name={name}
              value={o.id}
              checked={o.id === value}
              onChange={() => onChange(o.id)}
            />
            <i style={{ background: o.hex }} />
            <span>
              {o.name}
              {o.note && <small>{o.note}</small>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function AddButton({ line }: { line: Parameters<ReturnType<typeof useCart>["add"]>[0] }) {
  const { add, open } = useCart();
  const [added, setAdded] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return (
    <button
      type="button"
      className="button"
      onClick={() => {
        add(line);
        setAdded(true);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => {
          setAdded(false);
          open();
        }, 550);
      }}
    >
      {added ? "Added" : "Add to bag"}
    </button>
  );
}
