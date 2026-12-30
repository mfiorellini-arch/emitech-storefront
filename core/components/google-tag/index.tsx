'use client';

import { useConsentManager } from '@c15t/nextjs/client';
import Script from 'next/script';
import { useEffect } from 'react';

import { GA4_MEASUREMENT_ID, GOOGLE_ADS_ID, type Gtag } from '~/lib/google-ads';

function ensureGtag(): Gtag {
  window.dataLayer = window.dataLayer ?? [];

  const existing = window.gtag;

  if (typeof existing === 'function') return existing;

  const gtag: Gtag = function gtag() {
    // gtag.js only processes `arguments` objects, not arrays.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer.push(arguments);
  };

  window.gtag = gtag;

  return gtag;
}

/**
 * Google tag (gtag.js) with Consent Mode v2 in "advanced" mode: the tag always loads with
 * every storage type denied (cookieless pings only) and is upgraded when the visitor accepts
 * marketing / measurement cookies in the banner.
 *
 * @returns the gtag.js loader script
 */
export function GoogleTag() {
  const { consents, hasConsented } = useConsentManager();
  const consented = hasConsented();
  const marketing = consented && Boolean(consents.marketing);
  const measurement = consented && Boolean(consents.measurement);

  // Runs once, before the consent effect below (effects run in declaration order).
  useEffect(() => {
    const gtag = ensureGtag();

    gtag('consent', 'default', {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: 'denied',
      wait_for_update: 500,
    });
    gtag('set', 'url_passthrough', true);
    gtag('js', new Date());
    gtag('config', GOOGLE_ADS_ID);
    gtag('config', GA4_MEASUREMENT_ID);
  }, []);

  useEffect(() => {
    ensureGtag()('consent', 'update', {
      ad_storage: marketing ? 'granted' : 'denied',
      ad_user_data: marketing ? 'granted' : 'denied',
      ad_personalization: marketing ? 'granted' : 'denied',
      analytics_storage: measurement ? 'granted' : 'denied',
    });
  }, [marketing, measurement]);

  return (
    <Script
      src={`https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ADS_ID}`}
      strategy="afterInteractive"
    />
  );
}
