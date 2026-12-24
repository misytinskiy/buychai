import Link from 'next/link';
import { getTranslation } from '@/lib/i18n/server';
import { legalDocuments } from '@/lib/legal/content';
import InnerHeader from '../components/inner-header';
import TeaFooter from '../_site/tea-footer';
import s from '../privacy/privacy.module.css';

export async function generateMetadata() {
  const { t } = await getTranslation();
  return { title: `${t('Правовая информация')} — BUYCHAI` };
}

export default async function LegalPage() {
  const { locale, t } = await getTranslation();
  return (
    <div className={s.page}>
      <InnerHeader />
      <main className={s.main} lang={locale}>
        <header className={s.heading}><h1 id="legal-title">{t('Правовая информация')}</h1></header>
        <nav className={s.sections} aria-labelledby="legal-title">
          {(['offer', 'privacy', 'consent'] as const).map((kind, index) => (
            <Link className={s.documentLink} key={kind} href={`/${kind}`}>
              <span className={s.number} aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
              <span>{legalDocuments[locale][kind].title}</span>
              <span aria-hidden="true">↗</span>
            </Link>
          ))}
        </nav>
      </main>
      <TeaFooter />
    </div>
  );
}
