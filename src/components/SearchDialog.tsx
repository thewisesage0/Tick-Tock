import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Search, X } from "lucide-react";
import { productList } from "@/lib/products";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";

export function SearchDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onOpenChange]);

  const goToProduct = (id: string) => {
    onOpenChange(false);
    navigate({ to: "/product/$id", params: { id } });
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[95] flex items-start justify-center bg-black/80 backdrop-blur-xl px-4 pt-[14vh]"
          onClick={() => onOpenChange(false)}
        >
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="glass-strong noise w-full max-w-lg overflow-hidden rounded-3xl border border-white/10 shadow-[0_40px_120px_-20px_rgba(0,0,0,0.9)]"
            role="dialog"
            aria-label="Search"
          >
            <Command shouldFilter className="bg-transparent text-white">
              <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4">
                <Search className="h-4 w-4 flex-shrink-0 text-white/50" />
                <CommandInput
                  autoFocus
                  placeholder="Search the collection…"
                  className="h-auto flex-1 border-0 bg-transparent p-0 text-sm text-white placeholder:text-white/40 focus:ring-0 outline-none"
                />
                <button
                  type="button"
                  onClick={() => onOpenChange(false)}
                  aria-label="Close search"
                  className="glass flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full text-white/60 hover:text-white transition-colors"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <CommandList className="max-h-[50vh] px-2 py-3">
                <CommandEmpty className="py-8 text-center text-xs uppercase tracking-widest text-white/40">
                  No pieces match your search.
                </CommandEmpty>
                <CommandGroup heading="Collection" className="text-white/50 [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pb-2 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.3em]">
                  {productList.map((p) => (
                    <CommandItem
                      key={p.id}
                      value={`${p.name} ${p.ref} ${p.collection} ${p.tag}`}
                      onSelect={() => goToProduct(p.id)}
                      className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-white data-[selected=true]:bg-white/10 data-[selected=true]:text-white"
                    >
                      <div
                        className="h-10 w-10 flex-shrink-0 overflow-hidden rounded-lg bg-black"
                        style={{
                          background: `radial-gradient(circle at 40% 30%, ${p.variants[0]?.accent ?? "var(--electric)"}40, transparent 70%), #0a0a0d`,
                        }}
                      >
                        <img src={p.hero} alt="" className="h-full w-full object-cover" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{p.name}</p>
                        <p className="truncate text-[11px] text-white/40">
                          {p.collection} · {p.ref}
                        </p>
                      </div>
                      <p className="flex-shrink-0 font-display text-sm text-electric">
                        ${p.price.toLocaleString()}
                      </p>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
              <div className="flex items-center justify-between border-t border-white/10 px-5 py-3 text-[10px] uppercase tracking-widest text-white/30">
                <span>{productList.length} pieces</span>
                <span className="flex items-center gap-1">
                  <kbd className="rounded border border-white/15 px-1.5 py-0.5 font-mono">Esc</kbd>
                  to close
                </span>
              </div>
            </Command>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
