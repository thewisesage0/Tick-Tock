import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

type ShowcaseContextValue = {
  activeId: string | null;
  openShowcase: (id: string) => void;
  closeShowcase: () => void;
};

const ShowcaseContext = createContext<ShowcaseContextValue | null>(null);

export function ShowcaseProvider({ children }: { children: ReactNode }) {
  const [activeId, setActiveId] = useState<string | null>(null);

  const openShowcase = useCallback((id: string) => setActiveId(id), []);
  const closeShowcase = useCallback(() => setActiveId(null), []);

  const value = useMemo(
    () => ({ activeId, openShowcase, closeShowcase }),
    [activeId, openShowcase, closeShowcase]
  );

  return <ShowcaseContext.Provider value={value}>{children}</ShowcaseContext.Provider>;
}

export function useShowcase() {
  const ctx = useContext(ShowcaseContext);
  if (!ctx) throw new Error("useShowcase must be used within ShowcaseProvider");
  return ctx;
}
