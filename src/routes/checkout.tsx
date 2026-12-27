import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { BagLine } from "@/components/BagLine";
import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";
import { lineKey, useCart } from "@/lib/cart";
import { money } from "@/lib/products";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [{ title: "Checkout | Tick Tock" }, { name: "robots", content: "noindex" }],
  }),
  component: CheckoutPage,
});

const FIELDS = [
  { name: "email", label: "Email", type: "email", auto: "email", wide: true },
  { name: "name", label: "Full name", type: "text", auto: "name", wide: true },
  { name: "address", label: "Address", type: "text", auto: "street-address", wide: true },
  { name: "city", label: "City", type: "text", auto: "address-level2", wide: false },
  { name: "postcode", label: "Postal code", type: "text", auto: "postal-code", wide: false },
  { name: "country", label: "Country", type: "text", auto: "country-name", wide: true },
];

const problem = (field: HTMLInputElement, label: string) => {
  if (field.validity.valueMissing) return `Add your ${label.toLowerCase()}.`;
  if (field.validity.typeMismatch) return "That doesn’t look like an email address.";
  return "";
};

function CheckoutPage() {
  const { lines, loaded, subtotal, clear } = useCart();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [placedFor, setPlacedFor] = useState<string | null>(null);

  const place = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const found: Record<string, string> = {};
    for (const f of FIELDS) {
      const message = problem(form.elements.namedItem(f.name) as HTMLInputElement, f.label);
      if (message) found[f.name] = message;
    }
    setErrors(found);
    const first = FIELDS.find((f) => found[f.name]);
    if (first) return (form.elements.namedItem(first.name) as HTMLInputElement).focus();
    setPlacedFor(new FormData(form).get("name") as string);
    clear();
    window.scrollTo(0, 0);
  };

  return (
    <>
      <Nav />
      <main className="checkout">
        {placedFor ? (
          <div className="empty tall">
            <h1>That’s the whole journey, {placedFor.trim().split(/\s+/)[0]}.</h1>
            <p>
              Tick Tock is a concept store, so nothing was charged, sent or saved. Thanks for trying
              it on.
            </p>
            <Link to="/" className="button">
              Back to the watch
            </Link>
          </div>
        ) : lines.length === 0 ? (
          <div className="empty tall" hidden={!loaded}>
            <h1>Your bag is empty.</h1>
            <p>Pick a watch and it will be waiting here.</p>
            <Link to="/" hash="watches" className="button">
              See the watches
            </Link>
          </div>
        ) : (
          <>
            <form onSubmit={place} noValidate>
              <h1>Where should it go?</h1>
              <div className="fields">
                {FIELDS.map((f) => (
                  <label key={f.name} className={f.wide ? "field wide" : "field"}>
                    <span>{f.label}</span>
                    <input
                      name={f.name}
                      type={f.type}
                      autoComplete={f.auto}
                      required
                      aria-invalid={errors[f.name] ? true : undefined}
                      aria-describedby={errors[f.name] ? `${f.name}-error` : undefined}
                      onInput={() =>
                        errors[f.name] && setErrors(({ [f.name]: _, ...rest }) => rest)
                      }
                    />
                    {errors[f.name] && <em id={`${f.name}-error`}>{errors[f.name]}</em>}
                  </label>
                ))}
              </div>
              <p className="demo">
                This is a concept store, so there’s no payment step. Nothing you type leaves this
                page.
              </p>
              <button type="submit" className="button">
                Place demo order
              </button>
            </form>
            <aside aria-label="Your order">
              <ul className="lines">
                {lines.map((l) => (
                  <BagLine key={lineKey(l)} line={l} />
                ))}
              </ul>
              <div className="total">
                <span>Total, delivery included</span>
                <strong>{money(subtotal)}</strong>
              </div>
            </aside>
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
