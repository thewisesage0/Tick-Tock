import { motion } from "framer-motion";
import { ArrowUpRight, Check, Instagram, Twitter, Youtube } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { MagneticButton } from "./MagneticButton";

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

export function Footer() {
  const [email, setEmail] = useState("");

  const handleSubscribe = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!isEmail(email)) {
      toast.error("Enter a valid email address.");
      return;
    }
    toast.custom(
      () => (
        <div className="glass-strong noise w-[340px] max-w-[88vw] rounded-2xl border border-white/10 p-3 pr-4 text-white shadow-[0_20px_60px_-20px_rgba(0,0,0,0.9)] flex items-center gap-3">
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-white/10">
            <Check className="h-4 w-4 text-electric" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-display truncate text-base font-medium">You're on the list.</p>
            <p className="truncate text-[11px] text-white/50">Private access to {email}</p>
          </div>
        </div>
      ),
      { duration: 3500 },
    );
    setEmail("");
  };

  return (
    <footer id="contact" className="relative pt-32 pb-10 px-6 overflow-hidden">
      <div
        className="absolute inset-x-0 top-0 h-[1px]"
        style={{ background: "linear-gradient(90deg, transparent, oklch(0.72 0.19 258 / 0.5), transparent)" }}
      />
      <div className="absolute inset-0 -z-10 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[80vw] h-[400px] rounded-full aurora"
          style={{ background: "radial-gradient(ellipse at center, oklch(0.72 0.19 258 / 0.2), transparent 60%)", filter: "blur(60px)" }} />
      </div>

      <div className="max-w-7xl mx-auto">
        {/* Newsletter */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9 }}
          className="text-center mb-24"
        >
          <h2 className="font-display text-5xl md:text-8xl font-semibold tracking-tighter leading-[0.9] mb-8">
            <span className="text-chrome">Own</span> <span className="italic font-light text-electric">time.</span>
          </h2>
          <p className="text-white/60 max-w-md mx-auto mb-8">
            Receive private access to new releases, atelier films, and pieces limited to 100 owners worldwide.
          </p>
          <form
            onSubmit={handleSubscribe}
            className="glass-strong rounded-full flex items-center max-w-md mx-auto p-1.5"
          >
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@address.com"
              required
              className="flex-1 bg-transparent px-4 py-2 text-sm outline-none placeholder:text-white/40"
            />
            <MagneticButton>Subscribe <ArrowUpRight className="w-4 h-4" /></MagneticButton>
          </form>
        </motion.div>

        <div className="grid md:grid-cols-4 gap-10 pb-16 border-b border-white/10">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5 mb-6">
              <div className="w-8 h-8 rounded-full border border-white/30 relative">
                <div className="w-1 h-3 bg-white absolute top-1 left-1/2 -translate-x-1/2 rounded-full" />
                <div className="w-1 h-1.5 bg-[color:var(--electric)] absolute bottom-1.5 left-1/2 -translate-x-1/2 rounded-full" />
              </div>
              <span className="font-display text-lg font-semibold">TICK <span className="text-electric">TOCK</span></span>
            </div>
            <p className="text-white/50 text-sm max-w-sm leading-relaxed mb-6">
              Independent Swiss watchmaker. Vallée de Joux, Switzerland — engineering the next century of horology.
            </p>
            <div className="flex gap-2">
              {[Instagram, Twitter, Youtube].map((Icon, i) => (
                <motion.a
                  key={i}
                  href="#"
                  whileHover={{ y: -4 }}
                  className="glass w-10 h-10 rounded-full flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <Icon className="w-4 h-4" />
                </motion.a>
              ))}
            </div>
          </div>

          <FooterCol title="Collection" links={["Nebula", "Aurum", "Cyphrus", "Limited"]} />
          <FooterCol title="Maison" links={["Atelier", "Journal", "Contact", "Press"]} />
        </div>

        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-[11px] uppercase tracking-widest text-white/40">
          <p>© {new Date().getFullYear()} Tick Tock Genève</p>
          <p>Handmade in Switzerland · Delivered worldwide</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">Terms</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: string[] }) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-[0.4em] text-white/40 mb-4">{title}</p>
      <ul className="space-y-3">
        {links.map((l) => (
          <li key={l}>
            <a href="#" className="text-white/80 hover:text-electric transition-colors text-sm">
              {l}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
