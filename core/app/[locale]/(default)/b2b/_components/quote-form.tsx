'use client';

import { useTranslations } from 'next-intl';
import { useActionState, useEffect, useRef } from 'react';

import { Input } from '@/vibes/soul/form/input';
import { Textarea } from '@/vibes/soul/form/textarea';
import { Button } from '@/vibes/soul/primitives/button';
import { trackQuoteConversion } from '~/lib/google-ads';

import { type QuoteState, submitQuote } from '../_actions/submit-quote';

const initialState: QuoteState = { status: 'idle' };

export function QuoteForm() {
  const t = useTranslations('B2B.Form');
  const [state, formAction, isPending] = useActionState(submitQuote, initialState);
  const tracked = useRef(false);

  useEffect(() => {
    if (state.status === 'success' && !tracked.current) {
      tracked.current = true;
      trackQuoteConversion();
    }
  }, [state.status]);

  if (state.status === 'success') {
    return (
      <div className="rounded-2xl border border-primary/40 bg-primary/5 p-8" role="status">
        <h2 className="font-[family-name:var(--font-family-heading)] text-2xl font-medium">
          {t('successTitle')}
        </h2>
        <p className="mt-3 text-contrast-500">{t('successText')}</p>
      </div>
    );
  }

  const fe = state.fieldErrors ?? {};
  const v = state.values ?? {};
  const mailto = `mailto:info@emi-tech.it?subject=${encodeURIComponent(
    'Richiesta preventivo',
  )}&body=${encodeURIComponent(
    [
      v.fullName,
      v.companyName,
      v.phone,
      v.quantity ? `${t('quantity')}: ${v.quantity}` : '',
      '',
      v.details,
    ]
      .filter((line, i) => line !== undefined && (line !== '' || i === 4))
      .join('\n'),
  )}`;

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <div className="grid gap-5 @xl:grid-cols-2">
        <Input
          autoComplete="name"
          defaultValue={v.fullName}
          errors={fe.fullName ? [fe.fullName] : undefined}
          label={t('fullName')}
          name="fullName"
          required
        />
        <Input
          autoComplete="organization"
          defaultValue={v.companyName}
          label={t('companyName')}
          name="companyName"
        />
        <Input
          autoComplete="email"
          defaultValue={v.email}
          errors={fe.email ? [fe.email] : undefined}
          label={t('email')}
          name="email"
          required
          type="email"
        />
        <Input
          autoComplete="tel"
          defaultValue={v.phone}
          label={t('phone')}
          name="phone"
          type="tel"
        />
      </div>
      <Input
        defaultValue={v.quantity}
        label={t('quantity')}
        name="quantity"
        placeholder={t('quantityPlaceholder')}
      />
      <Textarea
        defaultValue={v.details}
        errors={fe.details ? [fe.details] : undefined}
        label={t('details')}
        name="details"
        placeholder={t('detailsPlaceholder')}
        required
        rows={5}
      />
      {/* honeypot */}
      <input
        aria-hidden="true"
        autoComplete="off"
        className="hidden"
        name="website"
        tabIndex={-1}
        type="text"
      />
      <label className="flex items-start gap-3 text-sm text-contrast-500">
        <input
          className="mt-1 h-4 w-4 accent-[hsl(var(--primary))]"
          name="privacy"
          type="checkbox"
        />
        <span>{t('privacy')}</span>
      </label>
      {fe.privacy != null ? <p className="text-sm text-error">{fe.privacy}</p> : null}
      {state.status === 'error' && state.message != null ? (
        <div className="rounded-xl border border-error/40 bg-error/5 p-4" role="alert">
          <p className="text-sm">{state.message}</p>
          <a className="mt-2 inline-block text-sm font-semibold underline" href={mailto}>
            {t('sendByEmail')}
          </a>
        </div>
      ) : null}
      <Button loading={isPending} size="large" type="submit" variant="primary">
        {t('submit')}
      </Button>
    </form>
  );
}
