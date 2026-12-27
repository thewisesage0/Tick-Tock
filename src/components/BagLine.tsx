import { Watch } from "@/components/Watch";
import { lineKey, readLine, useCart, type CartLine } from "@/lib/cart";
import { money } from "@/lib/products";

/** One watch in the bag, drawn live in the exact dial, metal and strap that was chosen. */
export function BagLine({ line, editable = false }: { line: CartLine; editable?: boolean }) {
  const { setQty } = useCart();
  const item = readLine(line);
  if (!item) return null;
  const key = lineKey(line);
  return (
    <li className="line">
      <div className="line-watch">
        <Watch
          parts={item.parts}
          beats={item.product.beatsPerSecond}
          sizes={{ phone: "110px", wide: "110px" }}
        />
      </div>
      <div className="line-say">
        <strong>{item.product.name}</strong>
        <span>
          {item.variant.name}, {item.strap.name.toLowerCase()}
        </span>
        {editable ? (
          <div className="stepper">
            <button
              type="button"
              aria-label={`One fewer ${item.product.name}`}
              onClick={() => setQty(key, line.qty - 1)}
            >
              −
            </button>
            <span>{line.qty}</span>
            <button
              type="button"
              aria-label={`One more ${item.product.name}`}
              onClick={() => setQty(key, line.qty + 1)}
            >
              +
            </button>
          </div>
        ) : (
          line.qty > 1 && <span>Quantity {line.qty}</span>
        )}
      </div>
      <span className="line-price">{money(item.price * line.qty)}</span>
    </li>
  );
}
