'use server';

import { getTranslations } from 'next-intl/server';
import { z } from 'zod';

// Klaviyo account "Emi Tech": public API key / site ID (not a secret).
const KLAVIYO_COMPANY_ID = process.env.KLAVIYO_COMPANY_ID ?? 'TNK9hX';
const KLAVIYO_METRIC = 'Richiesta preventivo B2B';

export interface QuoteState {
  status: 'idle' | 'success' | 'error';
  message?: string;
  fieldErrors?: Partial<Record<'fullName' | 'email' | 'details' | 'privacy', string>>;
  // Echoed back so the visitor never loses what they typed when something fails.
  values?: Partial<Record<QuoteField, string>>;
}

type QuoteField = 'fullName' | 'companyName' | 'email' | 'phone' | 'quantity' | 'details';

const quoteFields: QuoteField[] = [
  'fullName',
  'companyName',
  'email',
  'phone',
  'quantity',
  'details',
];

const schema = z.object({
  fullName: z.string().trim().min(2),
  companyName: z.string().trim().optional(),
  email: z.string().trim().email(),
  phone: z.string().trim().optional(),
  quantity: z.string().trim().optional(),
  details: z.string().trim().min(5),
  privacy: z.literal('on'),
  website: z.string().max(0).optional(), // honeypot
});

/**
 * B2B quote request. It is sent to Klaviyo as a "Richiesta preventivo B2B" event on the
 * requester's profile; a Klaviyo flow triggered by that metric notifies info@emi-tech.it.
 */
export async function submitQuote(_prev: QuoteState, formData: FormData): Promise<QuoteState> {
  const t = await getTranslations('B2B.Form');
  const raw = Object.fromEntries(
    ['fullName', 'companyName', 'email', 'phone', 'quantity', 'details', 'privacy', 'website'].map(
      (k) => [k, formData.get(k) ?? undefined],
    ),
  );

  const values = Object.fromEntries(
    quoteFields.map((k) => {
      const v = formData.get(k);

      return [k, typeof v === 'string' ? v : ''];
    }),
  );

  const parsed = schema.safeParse(raw);

  if (!parsed.success) {
    const fieldErrors: QuoteState['fieldErrors'] = {};

    for (const issue of parsed.error.issues) {
      const key = issue.path[0];

      if (key === 'fullName' || key === 'email' || key === 'details' || key === 'privacy') {
        fieldErrors[key] = t(`errors.${key}`);
      }
    }

    // Honeypot filled: pretend it worked.
    if (parsed.error.issues.some((i) => i.path[0] === 'website')) {
      return { status: 'success' };
    }

    return { status: 'error', fieldErrors, values };
  }

  const { fullName, companyName, email, phone, quantity, details } = parsed.data;
  const [firstName, ...rest] = fullName.split(/\s+/);

  try {
    const response = await fetch(
      `https://a.klaviyo.com/client/events/?company_id=${KLAVIYO_COMPANY_ID}`,
      {
        method: 'POST',
        headers: { 'content-type': 'application/vnd.api+json', revision: '2025-01-15' },
        cache: 'no-store',
        body: JSON.stringify({
          data: {
            type: 'event',
            attributes: {
              properties: {
                nome: fullName,
                azienda: companyName ?? '',
                email,
                telefono: phone ?? '',
                quantita: quantity ?? '',
                richiesta: details,
                origine: 'emi-tech.it/b2b',
              },
              metric: { data: { type: 'metric', attributes: { name: KLAVIYO_METRIC } } },
              profile: {
                data: {
                  type: 'profile',
                  attributes: {
                    email,
                    first_name: firstName,
                    last_name: rest.join(' '),
                    organization: companyName ?? undefined,
                    properties: { telefono: phone ?? undefined },
                  },
                },
              },
            },
          },
        }),
      },
    );

    if (!response.ok) {
      // eslint-disable-next-line no-console
      console.error('Klaviyo quote event failed', response.status, await response.text());

      return { status: 'error', message: t('genericError'), values };
    }
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error(error);

    return { status: 'error', message: t('genericError'), values };
  }

  return { status: 'success' };
}
