/**
 * Emi-Tech brand assets shipped with the storefront (see public/brand).
 * The header and footer use this PNG wordmark (the SVG is kept for print/other uses; Next image optimizer rejects SVG
 * by default). The same PNG is uploaded to BigCommerce for emails and checkout.
 */
export const brandLogo = { src: '/brand/emitech-logo-1200.png', alt: 'Emi-Tech' };

/** Public phone shown in the footer (Simatica switchboard, used by Emi-Tech). */
export const brandPhone = '0544 501600';

/**
 * Home category tiles. Photos from Unsplash (free licence), hot-linked from their CDN.
 * Keyed by the BigCommerce category name.
 */
const unsplash = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&h=675&q=70`;

export const categoryImages: Record<string, string> = {
  Server: unsplash('1762163516269-3c143e04175c'),
  Notebook: unsplash('1555209183-8facf96a4349'),
  'PC Desktop': unsplash('1675410202405-5ef270c857d3'),
  Accessories: unsplash('1612383401597-cdfb8bdfa0d9'),
  Accessori: unsplash('1612383401597-cdfb8bdfa0d9'),
};

/** Italian display names for categories still named in English on BigCommerce. */
export const categoryLabels: Record<string, string> = { Accessories: 'Accessori' };
