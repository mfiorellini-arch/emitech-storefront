/**
 * Google Ads (account Emi-Tech 162-497-8625).
 * The tag ID and the conversion label can be overridden with env vars on Vercel.
 */
export const GOOGLE_ADS_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID ?? 'AW-18640345058';

// Google Analytics 4: account "Emi-Tech", property "Emi-Tech - emi-tech.it", stream "Sito emi-tech.it".
export const GA4_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID ?? 'G-8092Q8DTZJ';

// Conversion action "Richiesta preventivo sito" (category: lead form submission).
export const QUOTE_CONVERSION_SEND_TO =
  process.env.NEXT_PUBLIC_GOOGLE_ADS_QUOTE_SEND_TO ?? 'AW-18640345058/zZdBCIy2q9gdEOKvtLhF';

export type Gtag = (...args: unknown[]) => void;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
  }
}

function getGtag(): Gtag | null {
  if (typeof window === 'undefined') return null;

  return typeof window.gtag === 'function' ? window.gtag : null;
}

export function trackQuoteConversion() {
  getGtag()?.('event', 'conversion', {
    send_to: QUOTE_CONVERSION_SEND_TO,
    value: 1.0,
    currency: 'EUR',
  });
  // Same lead as a GA4 event (mark `generate_lead` as key event in Analytics).
  getGtag()?.('event', 'generate_lead', {
    send_to: GA4_MEASUREMENT_ID,
    form_name: 'preventivo_b2b',
    value: 1.0,
    currency: 'EUR',
  });
}
