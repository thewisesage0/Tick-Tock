import { Link } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { BagLine } from "@/components/BagLine";
import { lineKey, useCart } from "@/lib/cart";
import { money } from "@/lib/products";

/** A native dialog, so focus, Escape and the backdrop are handled by the browser. */
export function Bag() {
  const { lines, subtotal, isOpen, close } = useCart();
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = dialog.current!;
    if (isOpen && !el.open) el.showModal();
    if (!isOpen && el.open) el.close();
  }, [isOpen]);

  return (
    <dialog
      ref={dialog}
      className="sheet"
      aria-labelledby="bag-title"
      onClose={close}
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <div className="sheet-in">
        <header>
          <h2 id="bag-title">Your bag</h2>
          <button type="button" className="text-link" onClick={close}>
            Close
          </button>
        </header>
        {lines.length === 0 ? (
          <div className="empty">
            <p>Nothing in here yet.</p>
            <Link to="/" hash="watches" className="button" onClick={close}>
              See the watches
            </Link>
          </div>
        ) : (
          <>
            <ul className="lines">
              {lines.map((l) => (
                <BagLine key={lineKey(l)} line={l} editable />
              ))}
            </ul>
            <footer>
              <div className="total">
                <span>Total, delivery included</span>
                <strong>{money(subtotal)}</strong>
              </div>
              <Link to="/checkout" className="button wide" onClick={close}>
                Check out
              </Link>
            </footer>
          </>
        )}
      </div>
    </dialog>
  );
}
