import Link from 'next/link';
import {getLocale} from '@/lib/i18n/server';
import {legalDocuments,type LegalKind} from '@/lib/legal/content';
import {LEGAL_VERSION} from '@/lib/legal/version';
import InnerHeader from '../inner-header';
import SiteFooter from '../../_site/tea-footer';
import s from '../../privacy/privacy.module.css';
export async function legalMetadata(kind:LegalKind){const locale=await getLocale();const doc=legalDocuments[locale][kind];return {title:`${doc.title} — BUYCHAI`,description:doc.intro};}
export default async function LegalDocument({kind}:{kind:LegalKind}){
 const locale=await getLocale();const doc=legalDocuments[locale][kind];const labels={ru:{version:'Редакция',contact:'Вопросы по документам',authority:'Комитет по защите прав потребителей'},kk:{version:'Редакция',contact:'Құжаттар туралы сұрақтар',authority:'Тұтынушылардың құқықтарын қорғау комитеті'},en:{version:'Version',contact:'Questions about these documents',authority:'Consumer Protection Committee'}}[locale];
 return <div className={s.page}><InnerHeader/><main className={s.main} lang={locale}><header className={s.heading}><h1>{doc.title}</h1><p>{doc.intro}</p></header><p className={s.version}>{labels.version}: <time dateTime={LEGAL_VERSION}>{LEGAL_VERSION}</time></p><nav className={s.documents} aria-label={labels.contact}>{(['offer','privacy','consent'] as const).map(key=><Link key={key} href={`/${key}`} aria-current={key===kind?'page':undefined}>{legalDocuments[locale][key].title}</Link>)}</nav><section className={s.sections} aria-label={doc.title}>{doc.sections.map((item,index)=><details className={s.section} key={item.title} open={index===0}><summary><span className={s.number} aria-hidden="true">{String(index+1).padStart(2,'0')}</span><h2>{item.title}</h2><span className={s.icon} aria-hidden="true"/></summary><div className={s.content}>{item.paragraphs.map((p,i)=><p key={i}>{p}</p>)}{kind==='offer'&&index===6&&<a className={s.link} href="https://www.gov.kz/memleket/entities/mti-kzpp?lang=ru" target="_blank" rel="noopener noreferrer">{labels.authority} ↗</a>}</div></details>)}</section><section className={s.contact}><h2>{labels.contact}</h2><a className={s.link} href="mailto:buychai@yandex.kz">buychai@yandex.kz ↗</a></section></main><SiteFooter/></div>;
}
