export const CART_BOUNCE_EVENT = "ticktock:cart-bounce";

/** Flies a product thumbnail from a source rect toward the cart icon. */
export function flyToCart(src: string, from: DOMRect) {
  if (typeof document === "undefined") return;
  const target = document.getElementById("cart-icon-anchor");
  const bounce = () => window.dispatchEvent(new CustomEvent(CART_BOUNCE_EVENT));
  if (!target || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    bounce();
    return;
  }
  const to = target.getBoundingClientRect();

  const el = document.createElement("img");
  el.src = src;
  el.setAttribute("aria-hidden", "true");
  Object.assign(el.style, {
    position: "fixed",
    left: `${from.left}px`,
    top: `${from.top}px`,
    width: `${from.width}px`,
    height: `${from.height}px`,
    objectFit: "cover",
    borderRadius: "16px",
    zIndex: "200",
    pointerEvents: "none",
    willChange: "transform, opacity",
    boxShadow: "0 20px 60px -10px rgba(63,130,255,0.5)",
  } as CSSStyleDeclaration);
  document.body.appendChild(el);

  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.top + to.height / 2 - (from.top + from.height / 2);
  const scale = Math.max(0.08, to.width / Math.max(from.width, 1));

  const anim = el.animate(
    [
      { transform: "translate(0,0) scale(1)", opacity: 1 },
      { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 120}px) scale(${(1 + scale) / 2})`, opacity: 0.95, offset: 0.55 },
      { transform: `translate(${dx}px, ${dy}px) scale(${scale})`, opacity: 0 },
    ],
    { duration: 900, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
  );
  anim.onfinish = () => {
    el.remove();
    bounce();
  };
}
