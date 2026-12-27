import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { configure, getProduct } from "@/lib/products";

/** Only choices are stored. Names, prices and pictures always come from the product data. */
export type CartLine = { productId: string; variantId: string; strapId: string; qty: number };

type CartContextValue = {
  lines: CartLine[];
  /** False until the stored bag has been read, which only the browser can do. */
  loaded: boolean;
  count: number;
  subtotal: number;
  isOpen: boolean;
  open: () => void;
  close: () => void;
  add: (line: Omit<CartLine, "qty">) => void;
  setQty: (key: string, qty: number) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "ticktock.cart.v2";

export const lineKey = (l: Omit<CartLine, "qty">) => `${l.productId}/${l.variantId}/${l.strapId}`;

/** Product, options and price for a line, or null if that product no longer exists. */
export function readLine(line: CartLine) {
  const product = getProduct(line.productId);
  if (!product) return null;
  return { ...configure(product, line.variantId, line.strapId), product, qty: line.qty };
}

function readStored(): CartLine[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    if (!Array.isArray(stored)) return [];
    return stored.filter(
      (l) => l && getProduct(l.productId) && Number.isInteger(l.qty) && l.qty > 0,
    );
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [isOpen, setOpen] = useState(false);

  useEffect(() => {
    setLines(readStored());
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // Private mode: the bag lasts until the tab closes.
    }
  }, [lines, loaded]);

  const add = useCallback((line: Omit<CartLine, "qty">) => {
    const key = lineKey(line);
    setLines((prev) =>
      prev.some((l) => lineKey(l) === key)
        ? prev.map((l) => (lineKey(l) === key ? { ...l, qty: l.qty + 1 } : l))
        : [...prev, { ...line, qty: 1 }],
    );
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setLines((prev) =>
      prev.map((l) => (lineKey(l) === key ? { ...l, qty } : l)).filter((l) => l.qty > 0),
    );
  }, []);

  const clear = useCallback(() => setLines([]), []);
  const open = useCallback(() => setOpen(true), []);
  const close = useCallback(() => setOpen(false), []);

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      loaded,
      count: lines.reduce((n, l) => n + l.qty, 0),
      subtotal: lines.reduce((n, l) => n + (readLine(l)?.price ?? 0) * l.qty, 0),
      isOpen,
      open,
      close,
      add,
      setQty,
      clear,
    }),
    [lines, loaded, isOpen, open, close, add, setQty, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
