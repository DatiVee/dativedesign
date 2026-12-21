import { CheckCircle, Mail, Phone, Send } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Link } from "wouter";
import { useLocale } from "@/contexts/LocaleContext";
import { track } from "@/lib/analytics";
import { polishDeep } from "@/lib/typography";
import { SectionHeading } from "./SectionHeading";

export function ContactSection({ agency = false }: { agency?: boolean }) {
  const { locale, getStaticPath } = useLocale();
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  /* Wstępne wypełnienie wiadomości z innych miejsc strony (np. "Zapytaj o ten projekt"
     w koncepcie strony głównej): window.dispatchEvent(new CustomEvent("dative:contact-prefill", { detail: { message } })). */
  useEffect(() => {
    const onPrefill = (event: Event) => {
      const message = (event as CustomEvent<{ message?: string }>).detail?.message;
      if (!message) return;
      setSent(false);
      setFormData((current) => {
        if (current.message.includes(message.trim())) return current;
        return { ...current, message: message + current.message };
      });
    };
    window.addEventListener("dative:contact-prefill", onPrefill);
    return () => window.removeEventListener("dative:contact-prefill", onPrefill);
  }, []);

  const baseCopy = polishDeep(
    locale === "en"
      ? {
          eyebrow: "Contact",
          title: "Get in touch",
          description:
            "Have an idea, a brief or just a quick question? Send a message and I will help you choose the right direction, scope and next steps.",
          validation: "Fill in all fields.",
          success: "Message sent.",
          error: "The message could not be sent.",
          sentTitle: "Message sent",
          sentDescription: "I will get back to you as soon as possible.",
          nameLabel: "Full name",
          namePlaceholder: "John Smith",
          emailLabel: "Email address",
          emailPlaceholder: "john@company.com",
          messageLabel: "Message",
          messagePlaceholder: "Tell me what you need and what deadline you have.",
          submit: "Send message",
          submitting: "Sending...",
        }
      : {
          eyebrow: "Kontakt",
          title: "Napisz do mnie",
          description:
            "Masz pomysł, brief albo tylko luźne pytanie? Napisz. Pomogę dobrać kierunek, zakres i kolejne kroki.",
          validation: "Uzupełnij wszystkie pola.",
          success: "Wiadomość wysłana.",
          error: "Nie udało się wysłać wiadomości.",
          sentTitle: "Wiadomość wysłana",
          sentDescription: "Odezwę się najszybciej, jak się da.",
          nameLabel: "Imię i nazwisko",
          namePlaceholder: "Jan Kowalski",
          emailLabel: "Adres e-mail",
          emailPlaceholder: "jan@firma.pl",
          messageLabel: "Wiadomość",
          messagePlaceholder: "Napisz, czego potrzebujesz i jaki masz termin.",
          submit: "Wyślij wiadomość",
          submitting: "Wysyłanie...",
        },
  );

  const copy = agency ? { ...baseCopy, ...(locale === "en" ? {
    title: "Tell us about your project",
    description: "What do you need and when? We reply within 24 hours on business days.",
    sentDescription: "We’ll be in touch soon."
  } : {
    title: "Co zaprojektujemy dla Ciebie?",
    description: "Opisz krótko projekt i podaj termin. Odpowiadamy w ciągu 24 godzin w dni robocze.",
    sentDescription: "Wkrótce się odezwiemy."
  }) } : baseCopy;
  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (isSubmitting) return;
    const name = formData.name.trim();
    const email = formData.email.trim();
    const message = formData.message.trim();
    if (!name || !email || !message) {
      document.getElementById(!name ? "contact-name" : !email ? "contact-email" : "contact-message")?.focus();
      toast.error(copy.validation);
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: "447b562f-6ef2-4c83-bf42-36a6655fa08f",
          subject: "DatiVe Design contact form",
          from_name: "DatiVe Design",
          name,
          email,
          message,
        }),
      });

      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error("send failed");
      }

      setSent(true);
      /* konwersja główna Google Ads "Formularz kontaktowy" (etykieta w src/lib/analytics.ts) */
      track("generate_lead", { form_id: "contact" });
      setFormData({ name: "", email: "", message: "" });
      toast.success(copy.success);
    } catch {
      toast.error(copy.error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="kontakt" className="py-24">
      <div className="container grid gap-10 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <SectionHeading eyebrow={copy.eyebrow} title={copy.title} description={copy.description} />
          <div className="mt-8 grid gap-4 text-sm text-white/70">
            <a href="mailto:kontakt@dativedesign.com" className="inline-flex items-center gap-3 hover:text-gold">
              <Mail size={18} className="text-gold" />
              kontakt@dativedesign.com
            </a>
            <a href="tel:+48796106675" className="inline-flex items-center gap-3 hover:text-gold">
              <Phone size={18} className="text-gold" />
              +48 796 106 675
            </a>
          </div>
        </div>

        <div className="rounded-sm border border-white/5 bg-card p-6 sm:p-8">
          {sent ? (
            <div role="status" className="py-10 text-center">
              <CheckCircle size={44} className="mx-auto mb-4 text-gold" />
              <h3 className="font-display text-2xl font-bold text-white">{copy.sentTitle}</h3>
              <p className="mt-3 text-sm text-white/60">{copy.sentDescription}</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="contact-name" className="mb-2 block text-xs font-bold uppercase tracking-wider text-white/35">
                  {copy.nameLabel}
                </label>
                <input
                  id="contact-name" name="name" autoComplete="name" required readOnly={isSubmitting}
                  value={formData.name}
                  onChange={(event) => setFormData({ ...formData, name: event.target.value })}
                  className="h-12 w-full rounded-sm border border-white/10 bg-background px-4 text-white outline-none transition-colors placeholder:text-white/30 focus:border-gold/40"
                  placeholder={copy.namePlaceholder}
                />
              </div>
              <div>
                <label htmlFor="contact-email" className="mb-2 block text-xs font-bold uppercase tracking-wider text-white/35">
                  {copy.emailLabel}
                </label>
                <input
                  id="contact-email" name="email" autoComplete="email" required readOnly={isSubmitting}
                  type="email"
                  value={formData.email}
                  onChange={(event) => setFormData({ ...formData, email: event.target.value })}
                  className="h-12 w-full rounded-sm border border-white/10 bg-background px-4 text-white outline-none transition-colors placeholder:text-white/30 focus:border-gold/40"
                  placeholder={copy.emailPlaceholder}
                />
              </div>
              <div>
                <label htmlFor="contact-message" className="mb-2 block text-xs font-bold uppercase tracking-wider text-white/35">
                  {copy.messageLabel}
                </label>
                <textarea
                  id="contact-message" name="message" required readOnly={isSubmitting}
                  value={formData.message}
                  onChange={(event) => setFormData({ ...formData, message: event.target.value })}
                  className="min-h-36 w-full rounded-sm border border-white/10 bg-background px-4 py-3 text-white outline-none transition-colors placeholder:text-white/30 focus:border-gold/40"
                  placeholder={copy.messagePlaceholder}
                />
              </div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="gold-button-shimmer inline-flex h-12 w-full items-center justify-center gap-2 rounded-sm text-sm font-black uppercase tracking-wider text-background disabled:opacity-70"
              >
                <Send size={16} />
                {isSubmitting ? copy.submitting : copy.submit}
              </button>
              <p className="text-[11px] leading-relaxed text-white/40">
                {locale === "en"
                  ? "We use your data only to reply to this message. Details: "
                  : "Dane z formularza wykorzystamy tylko do odpowiedzi na wiadomość. Szczegóły: "}
                <Link href={getStaticPath("privacy")} className="text-white/60 underline underline-offset-2 hover:text-gold">
                  {locale === "en" ? "privacy policy" : "polityka prywatności"}
                </Link>
                .
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
