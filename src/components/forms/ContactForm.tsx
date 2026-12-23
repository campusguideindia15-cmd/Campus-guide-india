
"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface ContactApiResponse {
  ok?: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
  persisted?: boolean;
}

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [persisted, setPersisted] = useState<boolean | null>(null);
  const [honeypot, setHoneypot] = useState("");

  const startedAt = useRef<number | null>(null);

useEffect(() => {
  startedAt.current = Date.now();
}, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isSubmitting) return;

    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          leadType: "contact",
          name,
          email,
          phone,
          message,
          honeypot,
          startedAt: startedAt.current ?? Date.now(),
          sourcePage: "/contact",
        }),
      });

      const data = (await response.json()) as ContactApiResponse;

      if (!response.ok || !data.ok) {
        const firstFieldError = data.fieldErrors
          ? Object.values(data.fieldErrors)[0]
          : undefined;

        throw new Error(
          firstFieldError || data.error || "Unable to send your message. Please try again."
        );
      }

      setPersisted(data.persisted !== false);
      setSubmitted(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div
        className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-emerald-950"
        role="status"
      >
        <div className="flex items-center gap-2 font-heading text-lg font-bold">
          <CheckCircle2
            className="h-5 w-5 text-emerald-700"
            aria-hidden="true"
          />
          {persisted ? "Message Received" : "Message Validated"}
        </div>

        <p className="mt-2 text-sm text-emerald-900">
          Thank you, {name}.{" "}
          {persisted
            ? "Your message has been successfully saved. Our team will review your enquiry."
            : "Your message passed validation, but it was not saved because the database is not configured in this development environment."}
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
    >
      <h2 className="font-heading text-xl font-bold text-slate-900">
        Send Us a Message
      </h2>

      {/* Honeypot field: hidden from genuine visitors. */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="contact-website">Leave this blank</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-name"
            className="block text-sm font-semibold text-slate-800"
          >
            Full Name *
          </label>
          <input
            id="contact-name"
            type="text"
            required
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label
            htmlFor="contact-phone"
            className="block text-sm font-semibold text-slate-800"
          >
            Phone Number
          </label>
          <input
            id="contact-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="10-digit mobile number"
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-email"
          className="block text-sm font-semibold text-slate-800"
        >
          Email Address *
        </label>
        <input
          id="contact-email"
          type="email"
          required
          maxLength={120}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
        />
      </div>

      <div>
        <label
          htmlFor="contact-msg"
          className="block text-sm font-semibold text-slate-800"
        >
          How can we help? *
        </label>
        <textarea
          id="contact-msg"
          rows={4}
          required
          minLength={10}
          maxLength={3000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about your Class 12 stream, target city, or query..."
          className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
        />
      </div>

      {error && (
        <p
          className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
          role="alert"
        >
          {error}
        </p>
      )}

      <Button
        type="submit"
        variant="primary"
        disabled={isSubmitting}
      >
        <Send className="h-4 w-4" aria-hidden="true" />
        {isSubmitting ? "Sending..." : "Send Message"}
      </Button>
    </form>
  );
}
