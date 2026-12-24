import { z } from "zod";

const email = z.string().trim().toLowerCase().max(254).pipe(z.email("Enter a valid email address."));

const whatsapp = z
  .string()
  .trim()
  .min(1, "Please enter your WhatsApp number.")
  .max(24, "Enter a valid WhatsApp number.")
  .refine(
    (v) => {
      if (!/^[+\d][\d\s\-()]*$/.test(v)) return false;
      const digits = v.replace(/\D/g, "");
      return digits.length >= 8 && digits.length <= 15;
    },
    "Enter a valid WhatsApp number (8–15 digits).",
  );

export const contactSchema = z.object({
  name: z.string().trim().min(1, "Please enter your name.").max(100),
  email,
  whatsapp,
  topic: z.string().trim().max(120).optional(),
  message: z.string().trim().min(10, "Please write at least 10 characters.").max(4000, "Message is too long."),
  /** honeypot — must stay empty */
  website: z.string().max(0).optional().default(""),
});
export type ContactInput = z.infer<typeof contactSchema>;

export const newsletterSchema = z.object({ email, company: z.string().max(0).optional().default("") });
export type NewsletterInput = z.infer<typeof newsletterSchema>;

export function fieldErrors(err: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const i of err.issues) { const k = String(i.path[0] ?? "form"); out[k] ??= i.message; }
  return out;
}
