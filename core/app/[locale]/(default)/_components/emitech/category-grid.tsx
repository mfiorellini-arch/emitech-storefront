import { ArrowRight } from 'lucide-react';
import { getTranslations } from 'next-intl/server';

import { Stream, Streamable } from '@/vibes/soul/lib/streamable';
import { SectionLayout } from '@/vibes/soul/sections/section-layout';
import { Image } from '~/components/image';
import { Link } from '~/components/link';
import { categoryImages, categoryLabels } from '~/lib/brand';

export interface HomeCategory {
  name: string;
  path: string;
  image?: { url: string; altText: string } | null;
}

export async function CategoryGrid({ categories }: { categories: Streamable<HomeCategory[]> }) {
  const t = await getTranslations('Home.Categories');

  return (
    <SectionLayout className="bg-contrast-100">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <h2 className="font-[family-name:var(--font-family-heading)] text-3xl font-medium leading-none @xl:text-4xl">
          {t('title')}
        </h2>
        <Link
          className="inline-flex items-center gap-1 font-medium underline-offset-4 hover:underline"
          href="/shop-all"
        >
          {t('cta')} <ArrowRight size={18} />
        </Link>
      </div>
      <Stream fallback={null} value={categories}>
        {(items) =>
          items.length > 0 ? (
            <ul className="grid grid-cols-2 gap-4 @xl:grid-cols-4">
              {items.map((category) => {
                const src = categoryImages[category.name] ?? category.image?.url;
                const label = categoryLabels[category.name] ?? category.name;

                return (
                  <li key={category.path}>
                    <Link
                      className="group relative flex aspect-[4/3] flex-col justify-end overflow-hidden rounded-lg bg-foreground p-5 text-background ring-1 ring-contrast-200 transition-shadow hover:shadow-lg"
                      href={category.path}
                    >
                      {src ? (
                        <Image
                          alt={category.image?.altText || label}
                          className="object-cover opacity-80 transition duration-500 group-hover:scale-105 group-hover:opacity-100"
                          fill
                          sizes="(min-width: 1024px) 25vw, 50vw"
                          src={src}
                        />
                      ) : null}
                      <span
                        aria-hidden
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"
                      />
                      <span className="relative flex items-center justify-between gap-2 font-[family-name:var(--font-family-heading)] text-lg font-medium @xl:text-xl">
                        {label}
                        <ArrowRight
                          className="text-primary transition-transform group-hover:translate-x-1"
                          size={20}
                        />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-contrast-500">{t('empty')}</p>
          )
        }
      </Stream>
    </SectionLayout>
  );
}
