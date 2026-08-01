import { toast } from "sonner";
import { Check } from "lucide-react";

export function cartToast({
  image,
  name,
  detail,
}: {
  image: string;
  name: string;
  detail: string;
}) {
  toast.custom(
    () => (
      <div className="glass-strong noise w-[340px] max-w-[88vw] rounded-2xl border border-white/10 p-3 pr-4 text-white shadow-[0_20px_60px_-20px_rgba(0,0,0,0.9)] flex items-center gap-3">
        <div className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-xl bg-black">
          <img src={image} alt="" className="h-full w-full object-cover" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.3em] text-electric">
            <Check className="h-3 w-3" /> Added to cart
          </p>
          <p className="font-display truncate text-base font-medium">{name}</p>
          <p className="truncate text-[11px] text-white/50">{detail}</p>
        </div>
      </div>
    ),
    { duration: 3500 }
  );
}
