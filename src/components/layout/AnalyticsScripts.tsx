"use client";

import Script from "next/script";
import { useSyncExternalStore } from "react";
import { siteConfig } from "@/config/site";
import { getStoredCookieConsent } from "@/lib/analytics";

function subscribe(callback: () => void): () => void {
  window.addEventListener("cgi-consent-updated", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("cgi-consent-updated", callback);
    window.removeEventListener("storage", callback);
  };
}

function getClientAllowed(): boolean {
  return getStoredCookieConsent() === "accepted";
}

function getServerAllowed(): boolean {
  return false;
}

/**
 * Loads GA4 and Meta Pixel ONLY when:
 * 1) Corresponding NEXT_PUBLIC_* env vars are configured, AND
 * 2) User has accepted optional analytics cookies.
 */
export function AnalyticsScripts() {
  const allowed = useSyncExternalStore(
    subscribe,
    getClientAllowed,
    getServerAllowed
  );

  if (!allowed) return null;

  const { gaMeasurementId, metaPixelId } = siteConfig.analytics;

  return (
    <>
      {gaMeasurementId ? (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${gaMeasurementId}`}
            strategy="afterInteractive"
          />
          <Script id="ga4-init" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${gaMeasurementId}', { anonymize_ip: true });
            `}
          </Script>
        </>
      ) : null}

      {metaPixelId ? (
        <Script id="meta-pixel-init" strategy="afterInteractive">
          {`
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${metaPixelId}');
            fbq('track', 'PageView');
          `}
        </Script>
      ) : null}
    </>
  );
}
