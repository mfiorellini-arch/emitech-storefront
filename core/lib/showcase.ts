/**
 * Showcase mode ("vetrina"): the catalogue is public but nothing can be bought yet.
 * Prices are replaced by an "on request" label, add-to-cart is disabled and a banner
 * explains it. This is the default until real prices and payments are configured.
 *
 * To open sales set the env var NEXT_PUBLIC_CATALOG_MODE=sell on Vercel and redeploy.
 */
export const isShowcase = process.env.NEXT_PUBLIC_CATALOG_MODE !== 'sell';

export const showcasePriceLabel =
  process.env.NEXT_PUBLIC_SHOWCASE_PRICE_LABEL ?? 'Prezzo su richiesta';
