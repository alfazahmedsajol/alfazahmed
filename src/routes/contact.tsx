import { ArrowUpRight } from "lucide-react";
import { resolvePlatform, socialHandle } from "@/components/site/social";
import { createFileRoute } from "@tanstack/react-router";
import { Mail, Phone, Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Reveal } from "@/components/site/reveal";
import { Container, PageHeader } from "@/components/site/section";
import { site } from "@/data/site";
import { useQuery } from "@tanstack/react-query";
import { settingsQuery } from "@/lib/cms";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact Alfaz Ahmed — Networking & Automation Projects" },
      {
        name: "description",
        content:
          "Get in touch about MikroTik, ISP/FTTH, Linux infrastructure or automation work. Email alfazahmedsajol@gmail.com or call +8801324844564.",
      },
      { property: "og:title", content: "Contact Alfaz Ahmed" },
      {
        property: "og:description",
        content: "Discuss a networking, infrastructure or automation project.",
      },
    ],
    links: [{ rel: "canonical", href: "https://alfazahmedsajol.lovable.app/contact" }],
  }),
  component: Contact,
});

type Fields = { name: string; email: string; subject: string; message: string };
type Errors = Partial<Record<keyof Fields, string>>;

function validate(values: Fields): Errors {
  const errors: Errors = {};
  if (values.name.trim().length < 2) errors.name = "Please enter your name (at least 2 characters).";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim()))
    errors.email = "Please enter a valid email address.";
  if (values.subject.trim().length < 3) errors.subject = "Please add a short subject.";
  if (values.message.trim().length < 20)
    errors.message = "Please describe your project in at least 20 characters.";
  return errors;
}

function Contact() {
  const { data: settings } = useQuery(settingsQuery);
  const socialLinks = settings?.socials ?? [];
  const contactEmail = settings?.general?.["email"]?.trim() || site.email;
  const contactPhone = settings?.general?.["phone"]?.trim() || site.phone;
  const [values, setValues] = useState<Fields>({ name: "", email: "", subject: "", message: "" });
  const [errors, setErrors] = useState<Errors>({});

  const update = (key: keyof Fields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setValues((v) => ({ ...v, [key]: e.target.value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const [sending, setSending] = useState(false);
  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      toast.error("Please fix the highlighted fields.");
      return;
    }
    setSending(true);
    const { error } = await supabase.from("messages").insert({
      name: values.name.trim(), email: values.email.trim(), subject: values.subject.trim(), body: values.message.trim(),
    });
    setSending(false);
    if (error) {
      toast.error("Your message couldn't be sent. Please try again or email us directly.");
      return;
    }
    toast.success("Thanks — your message was sent. We'll reply by email.");
    setValues({ name: "", email: "", subject: "", message: "" });
  };

  const fieldError = (key: keyof Fields) =>
    errors[key] ? (
      <p id={`${key}-error`} role="alert" className="mt-1.5 text-xs text-destructive">
        {errors[key]}
      </p>
    ) : null;

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Let's talk about your network"
        description="Describe what you're building or what's breaking. We'll reply with how we'd approach it and what it would take."
      />

      <section className="py-14 sm:py-20">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
            <Reveal className="h-full">
              <form onSubmit={onSubmit} noValidate className="panel flex h-full flex-col p-7 sm:p-9">
                <h2 className="text-lg font-semibold text-foreground">Send a message</h2>
                <div className="mt-3">
                </div>

                <div className="mt-8 grid flex-1 gap-5 sm:grid-cols-2 sm:grid-rows-[auto_auto_1fr]">
                  <div>
                    <Label htmlFor="name">Name</Label>
                    <Input
                      id="name"
                      name="name"
                      autoComplete="name"
                      value={values.name}
                      onChange={update("name")}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? "name-error" : undefined}
                      className="mt-2"
                    />
                    {fieldError("name")}
                  </div>
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={values.email}
                      onChange={update("email")}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? "email-error" : undefined}
                      className="mt-2"
                    />
                    {fieldError("email")}
                  </div>
                  <div className="sm:col-span-2">
                    <Label htmlFor="subject">Subject</Label>
                    <Input
                      id="subject"
                      name="subject"
                      value={values.subject}
                      onChange={update("subject")}
                      aria-invalid={Boolean(errors.subject)}
                      aria-describedby={errors.subject ? "subject-error" : undefined}
                      className="mt-2"
                    />
                    {fieldError("subject")}
                  </div>
                  <div className="flex flex-col sm:col-span-2">
                    <Label htmlFor="message">Message</Label>
                    <Textarea
                      id="message"
                      name="message"
                      rows={6}
                      value={values.message}
                      onChange={update("message")}
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={errors.message ? "message-error" : undefined}
                      className="mt-2 min-h-36 flex-1 resize-none"
                    />
                    {fieldError("message")}
                  </div>
                </div>

                <Button type="submit" size="lg" className="mt-8" disabled={sending}>
                  <Send className="mr-2 h-4 w-4" aria-hidden="true" />
                  {sending ? "Sending…" : "Send message"}
                </Button>
              </form>
            </Reveal>

            <Reveal delay={100} className="space-y-6">
              <div className="panel p-7">
                <h2 className="text-lg font-semibold text-foreground">Direct contact</h2>
                <ul className="mt-5 space-y-4">
                  <li>
                    <a
                      href={`mailto:${contactEmail}`}
                      className="flex items-center gap-3 text-sm text-muted-foreground transition-colors hover:text-primary"
                    >
                      <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-background/60 text-primary">
                        <Mail className="h-4.5 w-4.5" aria-hidden="true" />
                      </span>
                      <span>
                        <span className="block font-mono text-[0.68rem] uppercase tracking-[0.18em] text-muted-foreground">
                          Email
                        </span>
                        <span className="block text-foreground">{contactEmail}</span>
                      </span>
                    </a>
                  </li>
                  <li>
                    <a
                      href={`tel:${contactPhone.replace(/\s/g, "")}`}
                      className="flex items-center gap-3 text-sm text-muted-foreground transition-colors hover:text-primary"
                    >
                      <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-background/60 text-primary">
                        <Phone className="h-4.5 w-4.5" aria-hidden="true" />
                      </span>
                      <span>
                        <span className="block font-mono text-[0.68rem] uppercase tracking-[0.18em] text-muted-foreground">
                          Phone
                        </span>
                        <span className="block text-foreground">{contactPhone}</span>
                      </span>
                    </a>
                  </li>
                </ul>
              </div>

              {socialLinks.length > 0 && (
                <div className="panel p-7">
                  <h2 className="text-lg font-semibold text-foreground">Social</h2>
                  <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                    {socialLinks.map((s) => {
                      const p = resolvePlatform(s.platform, s.url);
                      const Icon = p.icon;
                      return (
                        <li key={s.url}>
                          <a
                            href={s.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group relative flex items-center gap-3 rounded-lg border border-border bg-background/60 px-3 py-3 transition-all hover:-translate-y-0.5 hover:border-primary/50 hover:bg-primary/5 hover:shadow-[0_0_20px_-6px_var(--color-primary)]"
                          >
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-primary/30 bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                              <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block text-sm font-medium text-foreground">{s.platform || p.label}</span>
                              <span className="block truncate font-mono text-[0.68rem] text-muted-foreground">{socialHandle(s.url)}</span>
                            </span>
                            <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:text-primary group-hover:opacity-100" aria-hidden="true" />
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}


              <div className="panel p-7">
                <h2 className="text-lg font-semibold text-foreground">What to include</h2>
                <ul className="mt-4 space-y-2 text-sm leading-relaxed text-muted-foreground">
                  <li>The equipment involved (router, OLT, servers)</li>
                  <li>Roughly how many users or subscribers</li>
                  <li>What currently happens versus what should happen</li>
                </ul>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>
    </>
  );
}
