'use server';

import { getTranslations } from 'next-intl/server';
import { z } from 'zod';

import { client } from '~/client';
import { graphql } from '~/client/graphql';

const SubmitContactUsMutation = graphql(`
  mutation SubmitB2BQuoteMutation($input: SubmitContactUsInput!) {
    submitContactUs(input: $input) {
      errors {
        ... on Error {
          message
        }
      }
    }
  }
`);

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
 * B2B quote request. Sent through BigCommerce's contact form (Storefront GraphQL
 * `submitContactUs`), so it reaches the store's contact e-mail like any other contact request.
 * Requires a "Contact form" web page in BigCommerce: set its ID in BIGCOMMERCE_B2B_CONTACT_PAGE_ID.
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

  const pageEntityId = Number(process.env.BIGCOMMERCE_B2B_CONTACT_PAGE_ID);

  if (!pageEntityId) {
    return { status: 'error', message: t('notConfigured'), values };
  }

  const { fullName, companyName, email, phone, quantity, details } = parsed.data;
  const comments = [
    '[Richiesta preventivo B2B da emi-tech.it/b2b]',
    quantity ? `Quantità / tipologia: ${quantity}` : null,
    '',
    details,
  ]
    .filter((line) => line !== null)
    .join('\n');

  try {
    const response = await client.fetch({
      document: SubmitContactUsMutation,
      variables: {
        input: {
          pageEntityId,
          data: {
            fullName,
            companyName: companyName || undefined,
            phoneNumber: phone || undefined,
            email,
            comments,
          },
        },
      },
      fetchOptions: { cache: 'no-store' },
    });

    if (response.data.submitContactUs.errors.length > 0) {
      // eslint-disable-next-line no-console
      console.error(response.data.submitContactUs.errors);

      return { status: 'error', message: t('genericError'), values };
    }
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error(error);

    return { status: 'error', message: t('genericError'), values };
  }

  return { status: 'success' };
}
