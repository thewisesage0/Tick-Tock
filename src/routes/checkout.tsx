import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CreditCard,
  Lock,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { CustomCursor } from "@/components/CustomCursor";
import { SmoothScroll } from "@/components/SmoothScroll";
import { Nav } from "@/components/Nav";
import { useCart } from "@/lib/cart";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout — Tick Tock" },
      { name: "description", content: "Complete your Tick Tock order. Insured worldwide delivery, lifetime warranty." },
      { property: "og:title", content: "Checkout — Tick Tock" },
      { property: "og:description", content: "Secure checkout for your Tick Tock timepiece." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CheckoutPage,
});

type Step = 1 | 2 | 3;

type FormState = {
  email: string;
  phone: string;
  first: string;
  last: string;
  address: string;
  city: string;
  zip: string;
  country: string;
  state: string;
  card: string;
  exp: string;
  cvc: string;
  cardname: string;
};

const EMPTY_FORM: FormState = {
  email: "",
  phone: "",
  first: "",
  last: "",
  address: "",
  city: "",
  zip: "",
  country: "Switzerland",
  state: "",
  card: "",
  exp: "",
  cvc: "",
  cardname: "",
};

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
const isCardNumber = (v: string) => /^\d{13,19}$/.test(v.replace(/\s+/g, ""));
const isExpiry = (v: string) => /^(0[1-9]|1[0-2])\s*\/\s*\d{2}$/.test(v.trim());
const isCvc = (v: string) => /^\d{3,4}$/.test(v.trim());

/** Returns the first validation error for a step, or null if it passes. */
function validateStep(step: Step, f: FormState): string | null {
  if (step === 1) {
    if (!f.email.trim() || !isEmail(f.email)) return "Enter a valid email address.";
    if (!f.phone.trim()) return "Enter a phone number.";
  }
  if (step === 2) {
    if (!f.first.trim() || !f.last.trim()) return "Enter your first and last name.";
    if (!f.address.trim()) return "Enter a shipping address.";
    if (!f.city.trim()) return "Enter a city.";
    if (!f.zip.trim()) return "Enter a postal code.";
    if (!f.country.trim()) return "Enter a country.";
  }
  if (step === 3) {
    if (!isCardNumber(f.card)) return "Enter a valid card number.";
    if (!isExpiry(f.exp)) return "Enter expiry as MM / YY.";
    if (!isCvc(f.cvc)) return "Enter a valid CVC.";
    if (!f.cardname.trim()) return "Enter the name on the card.";
  }
  return null;
}

function CheckoutPage() {
  const { items, subtotal, clear } = useCart();
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>(1);
  const [placed, setPlaced] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [error, setError] = useState<string | null>(null);
  const shipping = 0;
  const tax = Math.round(subtotal * 0.08);
  const total = subtotal + shipping + tax;

  const updateField = (name: keyof FormState, value: string) => {
    setForm((f) => ({ ...f, [name]: value }));
  };

  const goToStep = (target: Step) => {
    // Only block forward navigation past an invalid step — always allow
    // going back to edit an earlier one.
    if (target > step) {
      const problem = validateStep(step, form);
      if (problem) {
        setError(problem);
        return;
      }
    }
    setError(null);
    setStep(target);
  };

  const onPlace = (e: React.FormEvent) => {
    e.preventDefault();
    const problem = validateStep(3, form);
    if (problem) {
      setError(problem);
      return;
    }
    setError(null);
    setPlaced(true);
    clear();
  };

  return (
    <main className="relative min-h-screen text-white overflow-x-hidden">
      <SmoothScroll />
      <CustomCursor />
      <Nav />

      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[70vw] h-[70vw] max-w-[800px] max-h-[800px] rounded-full blur-3xl opacity-30 bg-[radial-gradient(circle,var(--electric),transparent_60%)]" />
      </div>

      <div className="max-w-6xl mx-auto px-6 pt-28 pb-24">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-white/50 hover:text-white transition-colors mb-8"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Continue browsing
        </Link>

        <div className="mb-10">
          <p className="text-xs uppercase tracking-[0.4em] text-white/50 mb-3">— Checkout</p>
          <h1 className="font-display text-5xl md:text-6xl font-semibold tracking-tighter">
            Complete your <span className="italic font-light text-electric">order.</span>
          </h1>
        </div>

        {placed ? (
          <SuccessCard onHome={() => navigate({ to: "/" })} />
        ) : items.length === 0 ? (
          <EmptyCheckout />
        ) : (
          <div className="grid lg:grid-cols-[1.35fr_1fr] gap-10">
            {/* Left: stepper + form */}
            <div className="space-y-6">
              <Stepper step={step} />

              <AnimatePresence mode="popLayout">
                {error && (
                  <motion.div
                    key={error}
                    initial={{ opacity: 0, y: -8, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.25 }}
                    className="flex items-center gap-2 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-200"
                  >
                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                    {error}
                  </motion.div>
                )}
              </AnimatePresence>

              <form onSubmit={onPlace} className="space-y-6">
                <StepPanel
                  active={step === 1}
                  index={1}
                  title="Contact"
                  onEdit={() => goToStep(1)}
                  summary={form.email || form.phone ? `${form.email} · ${form.phone}` : "Not filled in yet"}
                >
                  <div className="grid sm:grid-cols-2 gap-3">
                    <Field
                      label="Email"
                      name="email"
                      type="email"
                      required
                      value={form.email}
                      onChange={(v) => updateField("email", v)}
                    />
                    <Field
                      label="Phone"
                      name="phone"
                      type="tel"
                      required
                      value={form.phone}
                      onChange={(v) => updateField("phone", v)}
                    />
                  </div>
                  <NextButton onClick={() => goToStep(2)}>Continue to shipping</NextButton>
                </StepPanel>

                <StepPanel
                  active={step === 2}
                  index={2}
                  title="Shipping"
                  onEdit={() => goToStep(2)}
                  summary={form.address ? `${form.address}, ${form.city}` : "Insured express — worldwide"}
                >
                  <div className="grid sm:grid-cols-2 gap-3">
                    <Field label="First name" name="first" required value={form.first} onChange={(v) => updateField("first", v)} />
                    <Field label="Last name" name="last" required value={form.last} onChange={(v) => updateField("last", v)} />
                    <Field
                      label="Address"
                      name="address"
                      required
                      value={form.address}
                      onChange={(v) => updateField("address", v)}
                      className="sm:col-span-2"
                    />
                    <Field label="City" name="city" required value={form.city} onChange={(v) => updateField("city", v)} />
                    <Field label="Postal code" name="zip" required value={form.zip} onChange={(v) => updateField("zip", v)} />
                    <Field label="Country" name="country" required value={form.country} onChange={(v) => updateField("country", v)} />
                    <Field label="State / Region" name="state" value={form.state} onChange={(v) => updateField("state", v)} />
                  </div>

                  <div className="glass rounded-2xl p-4 flex items-start gap-3 mt-4">
                    <Truck className="w-4 h-4 text-electric mt-0.5" />
                    <div>
                      <p className="text-xs uppercase tracking-widest">Complimentary insured delivery</p>
                      <p className="text-[11px] text-white/50 mt-1">
                        Arrives in 3–5 business days. Signature required. Hand-carry available upon request.
                      </p>
                    </div>
                  </div>

                  <NextButton onClick={() => goToStep(3)}>Continue to payment</NextButton>
                </StepPanel>

                <StepPanel
                  active={step === 3}
                  index={3}
                  title="Payment"
                  onEdit={() => goToStep(3)}
                  summary={form.card ? `•••• ${form.card.replace(/\s+/g, "").slice(-4)}` : "Not filled in yet"}
                >
                  <div className="glass rounded-2xl p-4 flex items-center gap-3 mb-4">
                    <Lock className="w-4 h-4 text-electric" />
                    <p className="text-[11px] text-white/60">
                      All transactions are secured with end-to-end encryption.
                    </p>
                  </div>

                  <div className="space-y-3">
                    <Field
                      label="Card number"
                      name="card"
                      placeholder="4242 4242 4242 4242"
                      required
                      value={form.card}
                      onChange={(v) => updateField("card", v)}
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <Field
                        label="Expiry"
                        name="exp"
                        placeholder="MM / YY"
                        required
                        value={form.exp}
                        onChange={(v) => updateField("exp", v)}
                      />
                      <Field
                        label="CVC"
                        name="cvc"
                        placeholder="•••"
                        required
                        value={form.cvc}
                        onChange={(v) => updateField("cvc", v)}
                      />
                    </div>
                    <Field
                      label="Name on card"
                      name="cardname"
                      required
                      value={form.cardname}
                      onChange={(v) => updateField("cardname", v)}
                    />
                  </div>

                  <button
                    type="submit"
                    className="mt-6 group relative w-full flex items-center justify-center gap-3 rounded-full bg-white text-black py-5 text-xs uppercase tracking-[0.3em] font-medium hover:bg-electric hover:text-white transition-colors"
                  >
                    <CreditCard className="w-4 h-4" />
                    Place order — ${total.toLocaleString()}
                  </button>
                </StepPanel>
              </form>
            </div>

            {/* Right: order summary */}
            <aside className="lg:sticky lg:top-28 lg:self-start space-y-4">
              <div className="glass-strong rounded-3xl p-6 noise">
                <p className="text-[10px] uppercase tracking-[0.35em] text-white/50 mb-5">Order summary</p>
                <div className="space-y-4 max-h-[400px] overflow-y-auto pr-1">
                  {items.map((item) => (
                    <div key={item.key} className="flex gap-3">
                      <div
                        className="relative w-16 h-20 rounded-lg overflow-hidden flex-shrink-0"
                        style={{
                          background: `radial-gradient(circle at 40% 30%, ${item.variantAccent}40, transparent 70%), #0a0a0d`,
                        }}
                      >
                        <img src={item.image} alt={item.productName} className="absolute inset-0 w-full h-full object-cover" />
                        <span className="absolute top-1 right-1 bg-white text-black text-[9px] font-mono w-4 h-4 rounded-full flex items-center justify-center">
                          {item.qty}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] font-mono uppercase tracking-widest text-white/40">{item.ref}</p>
                        <p className="font-display text-sm truncate">{item.productName}</p>
                        <p className="text-[10px] text-white/50 truncate">{item.variantName} · {item.strapName}</p>
                      </div>
                      <p className="font-display text-sm text-electric flex-shrink-0">
                        ${(item.unitPrice * item.qty).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="border-t border-white/10 mt-5 pt-5 space-y-2 text-sm">
                  <Row label="Subtotal" value={`$${subtotal.toLocaleString()}`} />
                  <Row label="Shipping" value={shipping === 0 ? "Free" : `$${shipping}`} accent={shipping === 0} />
                  <Row label="Tax (est.)" value={`$${tax.toLocaleString()}`} />
                </div>
                <div className="border-t border-white/10 mt-4 pt-4 flex items-end justify-between">
                  <p className="text-[10px] uppercase tracking-[0.3em] text-white/50">Total</p>
                  <p className="font-display text-3xl font-semibold text-electric">
                    ${total.toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <Perk icon={ShieldCheck} label="Lifetime warranty" />
                <Perk icon={Sparkles} label="Free servicing" />
                <Perk icon={Truck} label="Free returns" />
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}

/* ────────────── UI atoms ────────────── */

function Stepper({ step }: { step: Step }) {
  const labels = ["Contact", "Shipping", "Payment"];
  return (
    <div className="glass rounded-full p-2 flex items-center gap-2">
      {labels.map((l, i) => {
        const idx = (i + 1) as Step;
        const active = step === idx;
        const done = step > idx;
        return (
          <div key={l} className="flex items-center gap-2 flex-1">
            <div
              className={`flex items-center gap-2 rounded-full px-3 py-1.5 flex-1 transition-colors ${
                active ? "bg-white text-black" : done ? "text-white/80" : "text-white/40"
              }`}
            >
              <span
                className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono ${
                  active ? "bg-black text-white" : done ? "bg-[color:var(--electric)] text-white" : "border border-white/30"
                }`}
              >
                {done ? <Check className="w-3 h-3" /> : idx}
              </span>
              <span className="text-[10px] uppercase tracking-[0.3em]">{l}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function StepPanel({
  active,
  index,
  title,
  summary,
  onEdit,
  children,
}: {
  active: boolean;
  index: number;
  title: string;
  summary: string;
  onEdit: () => void;
  children: React.ReactNode;
}) {
  return (
    <motion.section
      layout
      className={`glass-strong rounded-3xl overflow-hidden ${active ? "" : "opacity-70"}`}
    >
      <header className="flex items-center justify-between px-6 py-4 border-b border-white/5">
        <div className="flex items-center gap-3">
          <span className="w-6 h-6 rounded-full border border-white/20 flex items-center justify-center font-mono text-[10px]">
            {index}
          </span>
          <p className="text-xs uppercase tracking-[0.3em]">{title}</p>
        </div>
        {!active && (
          <button
            type="button"
            onClick={onEdit}
            className="text-[10px] uppercase tracking-[0.3em] text-white/50 hover:text-white transition-colors"
          >
            Edit
          </button>
        )}
      </header>
      {/* Fields stay mounted (just visually hidden) across steps so their
          values — and the browser's native validation — survive moving
          back and forth between steps. */}
      <div className={active ? "p-6 space-y-4" : "hidden"} aria-hidden={!active}>
        {children}
      </div>
      {!active && <div className="px-6 py-3 text-[11px] text-white/50">{summary}</div>}
    </motion.section>
  );
}

function Field({
  label,
  name,
  type = "text",
  required,
  placeholder,
  value,
  onChange,
  className = "",
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="block text-[10px] uppercase tracking-[0.3em] text-white/50 mb-1.5">{label}</span>
      <input
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full glass rounded-xl px-4 py-3 text-sm outline-none placeholder:text-white/30 focus:ring-1 focus:ring-white/40"
      />
    </label>
  );
}

function NextButton({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-2 rounded-full bg-white text-black px-6 py-3 text-[10px] uppercase tracking-[0.3em] font-medium hover:bg-electric hover:text-white transition-colors"
    >
      {children}
    </button>
  );
}

function Row({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-white/60">{label}</span>
      <span className={accent ? "text-electric" : "text-white"}>{value}</span>
    </div>
  );
}

function Perk({ icon: Icon, label }: { icon: typeof ShieldCheck; label: string }) {
  return (
    <div className="glass rounded-xl p-3 flex flex-col items-center gap-1.5 text-center">
      <Icon className="w-3.5 h-3.5 text-[color:var(--electric)]" />
      <p className="text-[10px] leading-tight text-white/70">{label}</p>
    </div>
  );
}

function EmptyCheckout() {
  return (
    <div className="glass-strong rounded-3xl p-16 text-center noise">
      <p className="text-[10px] uppercase tracking-[0.4em] text-white/50 mb-3">Nothing to check out</p>
      <h2 className="font-display text-3xl md:text-4xl font-semibold tracking-tighter mb-4">
        Your bag is empty.
      </h2>
      <p className="text-white/60 max-w-md mx-auto mb-8">
        Add a piece to your bag to continue. Every timepiece is made-to-order in the Vallée de Joux.
      </p>
      <Link
        to="/"
        className="inline-flex items-center gap-2 rounded-full bg-white text-black px-6 py-3 text-xs uppercase tracking-[0.3em] hover:bg-electric hover:text-white transition-colors"
      >
        Explore the collection
      </Link>
    </div>
  );
}

function SuccessCard({ onHome }: { onHome: () => void }) {
  const orderNo = `TT-${Math.floor(100000 + Math.random() * 900000)}`;
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="glass-strong rounded-3xl p-12 md:p-16 text-center noise relative overflow-hidden"
    >
      <div className="pointer-events-none absolute inset-0 opacity-40 bg-[radial-gradient(circle_at_50%_20%,var(--electric),transparent_60%)]" />
      <div className="relative">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.2 }}
          className="mx-auto w-20 h-20 rounded-full bg-white flex items-center justify-center mb-6"
        >
          <Check className="w-8 h-8 text-black" strokeWidth={3} />
        </motion.div>
        <p className="text-[10px] uppercase tracking-[0.4em] text-white/50 mb-3">— Order confirmed</p>
        <h2 className="font-display text-4xl md:text-5xl font-semibold tracking-tighter mb-4">
          Time is <span className="italic font-light text-electric">on its way.</span>
        </h2>
        <p className="text-white/60 max-w-lg mx-auto mb-6">
          A confirmation has been sent to your email. Your piece is entering assembly. Expect a hand-signed tracking note within 48 hours.
        </p>
        <p className="text-[11px] font-mono uppercase tracking-widest text-white/50 mb-8">
          Order · {orderNo}
        </p>
        <button
          onClick={onHome}
          className="inline-flex items-center gap-2 rounded-full bg-white text-black px-8 py-4 text-xs uppercase tracking-[0.3em] hover:bg-electric hover:text-white transition-colors"
        >
          Back to the collection
        </button>
      </div>
    </motion.div>
  );
}
