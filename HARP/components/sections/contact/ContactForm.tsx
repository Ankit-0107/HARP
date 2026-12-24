"use client";
import { useState } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { PixelButton } from "@/components/ui/PixelButton";
import { contactSchema, fieldErrors } from "@/lib/validators";
import { cn } from "@/lib/cn";

export interface ProductPreviewItem {
  slug?: string;
  title: string;
  tag?: string;
  src?: string;
  mediaFit?: "cover" | "contain";
  mediaTone?: "light" | "dark";
}

type Labels = { name: string; email: string; message: string; submit: string; success: string; error?: string };
type State = "idle" | "loading" | "success" | "error";

const TOPICS = [
  { id: "general", label: "General", placeholder: "How can we help with your robotics or manufacturing needs?" },
  { id: "products", label: "Products & Robotics", placeholder: "Share your target application, payload, tolerances, or production goals..." },
  { id: "3d-printing", label: "3D Printing", placeholder: "Describe part dimensions, preferred materials, quantity, and timeline..." },
  { id: "workshop", label: "Workshops & Training", placeholder: "Share your participant count, institution/team, or preferred dates..." },
  { id: "custom-workshop", label: "Custom Workshop", placeholder: "Tell us about your team/campus goals and desired robotics topics..." },
  { id: "careers", label: "Careers", placeholder: "Share a brief note, portfolio link, or experience relevant to this role..." },
] as const;

type TopicId = (typeof TOPICS)[number]["id"];

function normalizeTopic(raw: string | null): TopicId | null {
  if (!raw) return null;
  const k = raw.trim().toLowerCase();
  if (k === "workshops") return "workshop";
  if (k === "3dprinting" || k === "3d") return "3d-printing";
  const found = TOPICS.find((t) => t.id === k);
  return found ? found.id : null;
}

export function matchProductPreview(
  rawItem: string | null,
  products: ProductPreviewItem[],
): ProductPreviewItem | null {
  if (!rawItem) return null;
  const norm = rawItem.trim().toLowerCase();
  if (!norm) return null;
  return (
    products.find(
      (p) =>
        p.title.toLowerCase() === norm ||
        (p.slug && p.slug.toLowerCase() === norm),
    ) ?? null
  );
}

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block font-mono text-[11px] uppercase text-soft">{label}</label>
      {children}
      <p id={`${id}-err`} role="alert" className="mt-1.5 min-h-4 text-[12px] text-red-700">{error}</p>
    </div>
  );
}

const input = "w-full border-b border-black/25 bg-transparent py-2.5 text-[16px] text-ink outline-none transition-colors placeholder:text-soft/75 focus:border-black aria-[invalid=true]:border-red-700";

export function ContactForm({
  labels,
  products = [],
  onClearProduct,
  dismissedItem: externalDismissed,
}: {
  labels: Labels;
  products?: ProductPreviewItem[];
  onClearProduct?: () => void;
  dismissedItem?: boolean;
}) {
  const searchParams = useSearchParams();
  const [manualTopic, setManualTopic] = useState<TopicId | null>(null);
  const [localDismissed, setLocalDismissed] = useState(false);
  const [state, setState] = useState<State>("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");

  const dismissedItem = externalDismissed ?? localDismissed;
  const handleClearItem = () => {
    setLocalDismissed(true);
    onClearProduct?.();
  };

  const urlTopic = normalizeTopic(searchParams.get("topic"));
  const activeTopic: TopicId = manualTopic ?? urlTopic ?? "general";
  const topicMeta = TOPICS.find((t) => t.id === activeTopic) ?? TOPICS[0];
  const rawItem = searchParams.get("item")?.trim() || null;
  const referenceItem = !dismissedItem && rawItem ? rawItem.slice(0, 80) : null;
  const matchedProduct = !dismissedItem ? matchProductPreview(rawItem, products) : null;
  const composedTopic = referenceItem ? `${topicMeta.label} (${referenceItem})` : topicMeta.label;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    const parsed = contactSchema.safeParse(data);
    if (!parsed.success) { setErrors(fieldErrors(parsed.error)); setState("idle"); setMsg(""); return; }
    setErrors({}); setState("loading"); setMsg("");
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data) });
      const json = (await res.json().catch(() => ({}))) as { error?: string; fields?: Record<string, string> };
      if (!res.ok) { if (json.fields) setErrors(json.fields); throw new Error(json.error ?? "Something went wrong."); }
      setState("success"); setMsg(labels.success); form.reset();
    } catch (err) { setState("error"); setMsg(err instanceof Error && err.message !== "Something went wrong." ? err.message : (labels.error ?? "Something went wrong.")); }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4" aria-label="Contact form">
      <div>
        <span id="cf-topic-label" className="mb-2.5 block font-mono text-[11px] uppercase text-soft">Enquiry Type</span>
        <div role="radiogroup" aria-labelledby="cf-topic-label" className="flex flex-wrap gap-1.5">
          {TOPICS.map((t) => {
            const selected = activeTopic === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setManualTopic(t.id)}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.04em] transition-colors",
                  selected
                    ? "border-ink bg-ink text-white"
                    : "border-black/20 bg-white/60 text-ink hover:border-black"
                )}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {referenceItem && matchedProduct?.src ? (
          <div className="mt-4 flex items-center gap-4 rounded-sm border border-black/15 bg-white p-3">
            <div
              className={cn(
                "relative size-20 shrink-0 overflow-hidden rounded-sm",
                matchedProduct.mediaTone === "dark" ? "bg-[#0d0e10]" : "border border-black/10 bg-white",
              )}
            >
              <Image
                src={matchedProduct.src}
                alt={matchedProduct.title}
                fill
                sizes="80px"
                className={cn(
                  matchedProduct.mediaFit === "contain"
                    ? "object-contain p-1.5"
                    : "object-cover",
                )}
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-mono text-[10px] uppercase tracking-[0.06em] text-soft">
                Enquiring About
              </p>
              <p className="mt-1 truncate text-[16px] font-medium tracking-[-0.02em] text-ink">
                {matchedProduct.title}
              </p>
              {matchedProduct.tag && (
                <p className="mt-0.5 truncate font-mono text-[10px] uppercase tracking-[0.04em] text-mute">
                  {matchedProduct.tag}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={handleClearItem}
              aria-label={`Remove ${matchedProduct.title} from enquiry`}
              className="grid size-9 shrink-0 place-items-center rounded-full border border-black/15 text-[16px] leading-none text-ink transition-colors hover:border-ink hover:bg-surface"
            >
              ×
            </button>
          </div>
        ) : (
          referenceItem && (
            <div className="mt-3 inline-flex items-center gap-2 rounded-sm bg-accent/30 px-2.5 py-1 font-mono text-[11px] uppercase text-ink">
              <span>Selected: {referenceItem}</span>
              <button
                type="button"
                onClick={handleClearItem}
                aria-label="Clear selected reference item"
                className="ml-1 rounded-full px-1 font-bold hover:bg-black/10"
              >
                ×
              </button>
            </div>
          )
        )}
        <input type="hidden" name="topic" value={composedTopic} />
      </div>

      <Field id="cf-name" label={labels.name} error={errors.name}>
        <input id="cf-name" name="name" autoComplete="name" placeholder="Your full name" required aria-invalid={!!errors.name} aria-describedby="cf-name-err" className={input} />
      </Field>
      <Field id="cf-email" label={labels.email} error={errors.email}>
        <input id="cf-email" name="email" type="email" autoComplete="email" placeholder="you@company.com" required aria-invalid={!!errors.email} aria-describedby="cf-email-err" className={input} />
      </Field>
      <Field id="cf-whatsapp" label="WhatsApp Number" error={errors.whatsapp}>
        <input id="cf-whatsapp" name="whatsapp" type="tel" autoComplete="tel" inputMode="tel" placeholder="+91 98765 43210" required aria-invalid={!!errors.whatsapp} aria-describedby="cf-whatsapp-err" className={input} />
      </Field>
      <Field id="cf-message" label={labels.message} error={errors.message}>
        <textarea id="cf-message" name="message" rows={5} placeholder={topicMeta.placeholder} required aria-invalid={!!errors.message} aria-describedby="cf-message-err" className={cn(input, "resize-none")} />
      </Field>
      {/* honeypot — hidden from people and assistive tech */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-0 w-0 opacity-0" />
      <div className="flex flex-wrap items-center gap-4 pt-2">
        <PixelButton type="submit" disabled={state === "loading"}>{state === "loading" ? "Sending…" : labels.submit}</PixelButton>
        <p role="status" aria-live="polite" className={cn("text-[14px]", state === "error" ? "text-red-700" : "text-soft")}>{msg}</p>
      </div>
    </form>
  );
}
