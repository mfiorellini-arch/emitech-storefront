import type { Metadata } from 'next';

import { setRequestLocale } from 'next-intl/server';

import { ButtonLink } from '@/vibes/soul/primitives/button-link';
import { SectionLayout } from '@/vibes/soul/sections/section-layout';
import { Image } from '~/components/image';
import { getMetadataAlternates } from '~/lib/seo/canonical';

interface Props {
  params: Promise<{ locale: string }>;
}

const title = 'Progetto "Emi-Tech - Hack the Waste" · Fondo Starter PR FESR 2021-2027';
const description =
  'Emi-Tech ha avviato un\u2019attività di ricondizionamento e vendita online di dispositivi IT grazie ai fondi europei della Regione Emilia-Romagna (PR FESR 2021-2027, Fondo Starter).';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;

  return {
    title,
    description,
    alternates: await getMetadataAlternates({ path: '/progetto-fesr', locale }),
  };
}

/*
 * Pagina obbligatoria per i beneficiari del PR FESR Emilia-Romagna 2021-2027
 * (responsabilità di comunicazione): descrive il progetto finanziato ed espone i loghi previsti.
 */
export default async function ProgettoFesrPage({ params }: Props) {
  const { locale } = await params;

  setRequestLocale(locale);

  return (
    <SectionLayout>
      <div className="mx-auto max-w-3xl py-10 @xl:py-16">
        <p className="mb-3 font-[family-name:var(--font-family-mono)] text-xs uppercase tracking-widest text-primary">
          Fondo Starter · PR FESR Emilia-Romagna 2021-2027
        </p>
        <h1 className="font-[family-name:var(--font-family-heading)] text-4xl font-medium leading-tight @xl:text-5xl">
          Emi-Tech - Hack the Waste
        </h1>
        <p className="mt-6 text-lg text-contrast-500">
          Progetto realizzato grazie ai fondi europei della Regione Emilia-Romagna, cofinanziato
          dall&apos;Unione europea nell&apos;ambito del Programma regionale FESR 2021-2027, Fondo
          Starter.
        </p>

        <div className="mt-10 rounded-lg border border-contrast-200 bg-white p-6 @xl:p-8">
          <Image
            alt="Cofinanziato dall'Unione europea · Repubblica Italiana · Regione Emilia-Romagna · Coesione Italia 21-27"
            className="h-auto w-full"
            height={313}
            priority
            src="/brand/loghi-pr-fesr.png"
            width={1664}
          />
        </div>

        <div className="prose prose-neutral mt-12 max-w-none">
          <h2>Il progetto</h2>
          <p>
            Emi-Tech ha avviato un&apos;attività di ricondizionamento e vendita online di
            dispositivi IT destinati alle imprese. Il progetto ha previsto l&apos;allestimento di un
            laboratorio per test, diagnostica e aggiornamento hardware, integrato con un gestionale
            per la tracciabilità delle lavorazioni, delle scorte e degli ordini.
          </p>
          <p>
            Focus dell&apos;intervento è la promozione di sostenibilità ambientale, economia
            circolare e digitalizzazione dei processi: ogni macchina recuperata è un dispositivo in
            meno da smaltire e una risorsa in più per chi lavora.
          </p>

          <h2>Cosa è stato realizzato</h2>
          <ul>
            <li>Laboratorio di test, diagnostica e rigenerazione dei dispositivi</li>
            <li>Negozio online emi-tech.it con architettura headless e catalogo B2C e B2B</li>
            <li>
              Canali digitali (Instagram, Facebook, LinkedIn) e strumenti di marketing automation
            </li>
            <li>Gestionale per la tracciabilità di lavorazioni, scorte e ordini</li>
          </ul>

          <h2>Dati del progetto</h2>
          <table>
            <tbody>
              <tr>
                <th scope="row">Beneficiario</th>
                <td>Emi-Tech Srls, Ravenna</td>
              </tr>
              <tr>
                <th scope="row">Titolo</th>
                <td>Emi-Tech - Hack the Waste</td>
              </tr>
              <tr>
                <th scope="row">Programma</th>
                <td>PR FESR Emilia-Romagna 2021-2027 · Fondo Starter</td>
              </tr>
              <tr>
                <th scope="row">Obiettivo</th>
                <td>
                  Avvio di impresa nel ricondizionamento e nella vendita online di dispositivi IT
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink
            href="https://fesr.regione.emilia-romagna.it/2021-2027"
            size="large"
            target="_blank"
            variant="tertiary"
          >
            PR FESR Emilia-Romagna 2021-2027
          </ButtonLink>
          <ButtonLink href="/shop-all" size="large" variant="secondary">
            Scopri il catalogo
          </ButtonLink>
        </div>
      </div>
    </SectionLayout>
  );
}
