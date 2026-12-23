"use client";

import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { siteConfig } from "@/config/site";
import { trackEvent } from "@/lib/analytics";

export function WhatsAppButton() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  const cleanNumber = siteConfig.contact.whatsappNumber.replace(/[^\d]/g, "");
  if (!cleanNumber) return null;

  const href = `https://wa.me/${cleanNumber}?text=${encodeURIComponent(
    siteConfig.contact.whatsappDefaultMessage
  )}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Campus Guide.india on WhatsApp"
      onClick={() => trackEvent("whatsapp_click", { pathname })}
      className="fixed bottom-[76px] right-3 z-30 inline-flex h-11 w-11 items-center justify-center rounded-full bg-emerald-700 text-white shadow-lg transition-transform hover:-translate-y-0.5 hover:bg-emerald-800 sm:w-auto sm:gap-2 sm:px-4 lg:bottom-6 lg:right-6"
    >
      <MessageCircle className="h-5 w-5" aria-hidden="true" />
      <span className="hidden text-sm font-semibold sm:inline">WhatsApp Us</span>
    </a>
  );
}
