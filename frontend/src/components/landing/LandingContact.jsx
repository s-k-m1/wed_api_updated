import { useState } from "react";
import { toast } from "sonner";
import { Send, CheckCircle2 } from "lucide-react";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";
import { Card } from "../ui/card";
import { FormField } from "../common/FormField";
import { Input } from "../common/Input";
import { Textarea } from "../common/Textarea";
import { Btn } from "../common/Btn";
import api from "../../services/api";
import { CONTACT_INFO } from "../../data/landingContent";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LandingContact() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const update = (key) => (e) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = "Please enter your name";
    if (!form.email.trim()) next.email = "Please enter your email";
    else if (!EMAIL_PATTERN.test(form.email)) next.email = "Please enter a valid email address";
    if (!form.subject.trim()) next.subject = "Please enter a subject";
    if (!form.message.trim()) next.message = "Please enter your message";
    else if (form.message.trim().length < 10) next.message = "Message should be at least 10 characters";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await api.post("/booking-requests/public", {
        clientName: form.name.trim(),
        email: form.email.trim(),
        message: [form.subject.trim(), form.message.trim()].filter(Boolean).join("\n"),
      });
      toast.success("Message sent successfully! We'll get back to you soon.");
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch {
      toast.error("Failed to send your message. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="contact" className="py-20 lg:py-28 scroll-mt-24" aria-label="Contact">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Contact Us"
          title="Let's Plan Your Special Day"
          description="Reach out to us — our team will respond within 24 hours."
        />

        <div className="mt-14 grid lg:grid-cols-5 gap-8">
          <Reveal variant="left" className="lg:col-span-2">
            <div className="h-full rounded-3xl p-8 text-white shadow-xl border border-border relative overflow-hidden"
              style={{ background: "linear-gradient(135deg, #B76E79 0%, #D4A5AD 50%, #E8B4BC 100%)" }}>
              <div
                className="absolute inset-0 opacity-10"
                style={{ backgroundImage: "radial-gradient(circle at 20% 50%, white 1.5px, transparent 1.5px)", backgroundSize: "36px 36px" }}
                aria-hidden="true"
              />
              <div className="relative">
                <h3 className="text-2xl font-bold" style={{ fontFamily: "Playfair Display, serif" }}>
                  Get In Touch
                </h3>
                <p className="mt-2 text-white/85 text-sm leading-relaxed">
                  Whether it's a full wedding plan or a simple consultation, we'd love to hear from you.
                </p>

                <ul className="mt-8 space-y-5">
                  {CONTACT_INFO.map((item) => (
                    <li key={item.label} className="flex items-start gap-4">
                      <span className="size-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center flex-shrink-0">
                        <item.icon size={19} />
                      </span>
                      <div>
                        <p className="text-xs text-white/70 font-medium uppercase tracking-wide">{item.label}</p>
                        {item.href ? (
                          <a href={item.href} className="text-white font-medium hover:underline text-sm break-all">
                            {item.value}
                          </a>
                        ) : (
                          <p className="text-white font-medium text-sm">{item.value}</p>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>

                <div className="mt-8 pt-6 border-t border-white/20">
                  <p className="text-xs text-white/75 leading-relaxed">
                    Office hours: Sun – Fri, 9:00 AM – 6:00 PM (NPT)
                  </p>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal variant="right" delay={120} className="lg:col-span-3">
            <Card className="p-6 sm:p-8 bg-card rounded-3xl border border-border shadow-xl">
              <form onSubmit={handleSubmit} noValidate className="grid sm:grid-cols-2 gap-5">
                <div>
                  <FormField label="Name">
                    <Input
                      type="text"
                      placeholder="Your full name"
                      value={form.name}
                      onChange={update("name")}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? "contact-name-error" : undefined}
                    />
                  </FormField>
                  {errors.name && (
                    <p id="contact-name-error" className="mt-1.5 text-sm text-destructive">{errors.name}</p>
                  )}
                </div>

                <div>
                  <FormField label="Email">
                    <Input
                      type="email"
                      placeholder="you@example.com"
                      value={form.email}
                      onChange={update("email")}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? "contact-email-error" : undefined}
                    />
                  </FormField>
                  {errors.email && (
                    <p id="contact-email-error" className="mt-1.5 text-sm text-destructive">{errors.email}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <FormField label="Subject">
                    <Input
                      type="text"
                      placeholder="Wedding planning inquiry"
                      value={form.subject}
                      onChange={update("subject")}
                      aria-invalid={Boolean(errors.subject)}
                      aria-describedby={errors.subject ? "contact-subject-error" : undefined}
                    />
                  </FormField>
                  {errors.subject && (
                    <p id="contact-subject-error" className="mt-1.5 text-sm text-destructive">{errors.subject}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <FormField label="Message">
                    <Textarea
                      rows={5}
                      placeholder="Tell us about your event..."
                      value={form.message}
                      onChange={update("message")}
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={errors.message ? "contact-message-error" : undefined}
                    />
                  </FormField>
                  {errors.message && (
                    <p id="contact-message-error" className="mt-1.5 text-sm text-destructive">{errors.message}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <Btn type="submit" disabled={loading} className="w-full sm:w-auto justify-center px-8 py-2.5">
                    {loading ? (
                      <>
                        <span className="size-4 border-2 border-white/40 border-t-white rounded-full animate-spin" aria-hidden="true" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send size={16} /> Send Message
                      </>
                    )}
                  </Btn>
                </div>
              </form>

              <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
                <CheckCircle2 size={15} className="text-emerald-500" />
                We typically respond within one business day.
              </p>
            </Card>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
