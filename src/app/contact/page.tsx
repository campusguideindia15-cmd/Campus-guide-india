import type { Metadata } from "next";
import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { siteConfig } from "@/config/site";
import { buildPageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { ContactForm } from "@/components/forms/ContactForm";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact Campus Guide.india",
  description:
    "Reach the Campus Guide.india admissions counselling desk by phone, WhatsApp, or email.",
  path: "/contact",
});

export default function ContactPage() {
  const cleanNumber = siteConfig.contact.whatsappNumber.replace(/[^\d]/g, "");
  const waHref = `https://wa.me/${cleanNumber}?text=${encodeURIComponent(
    siteConfig.contact.whatsappDefaultMessage
  )}`;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Contact" }]} />

      <div className="max-w-2xl">
        <h1 className="font-heading text-3xl font-bold text-slate-900 sm:text-4xl">
          Contact Our Counselling Desk
        </h1>
        <p className="mt-2.5 text-base text-slate-600">
          Have a question about Class 12 admissions, fee structures, or
          university partnerships? Reach out below.
        </p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-5 w-5 text-brand-orange-600" aria-hidden="true" />
              <div>
                <p className="text-xs font-bold uppercase text-slate-500">
                  Phone Support
                </p>
                <p className="text-sm font-semibold text-slate-900">
                  {siteConfig.contact.phoneDisplay}
                </p>
                <p className="text-xs text-slate-500">
                  Mon – Sat, 10:00 AM to 7:00 PM IST
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-5 w-5 text-brand-orange-600" aria-hidden="true" />
              <div>
                <p className="text-xs font-bold uppercase text-slate-500">
                  Email
                </p>
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="text-sm font-semibold text-brand-blue-800 hover:underline"
                >
                  {siteConfig.contact.email}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 text-brand-orange-600" aria-hidden="true" />
              <div>
                <p className="text-xs font-bold uppercase text-slate-500">
                  Counselling Hubs
                </p>
                <p className="text-sm font-semibold text-slate-900">
                  {siteConfig.contact.city}
                </p>
              </div>
            </div>

            <div className="pt-2 flex flex-col gap-2.5">
              <a href={waHref} target="_blank" rel="noopener noreferrer">
                <Button
                  variant="outline"
                  fullWidth
                  className="border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Chat on WhatsApp
                </Button>
              </a>
              <Link href="/counselling?sourcePage=/contact">
                <Button variant="accent" fullWidth>
                  Open Student Counselling Form
                </Button>
              </Link>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
