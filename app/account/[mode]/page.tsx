
import {getTranslation} from "@/lib/i18n/server";
import {Suspense} from 'react';
import {notFound} from 'next/navigation';
import AccountForm from '../form';
import Link from 'next/link';
import a from '../auth.module.css';
async function Content({params,searchParams}:{params:Promise<{mode:string}>;searchParams:Promise<{error?:string}>}){
 const {t:translate,locale}=await getTranslation();

 const {mode}=await params;const titles:Record<string,string>={login:'С возвращением.',register:'Ваш чай. Ваш кабинет.',forgot:'Восстановим доступ.',reset:'Новый пароль.'};
 if(!titles[mode])notFound();
 if(mode==='login')return <div className={a.shell}><main className={a.main}><div className={a.panel}><p className={a.eyebrow}>{translate("Личный кабинет")}</p><h1>{translate("С возвращением.")}</h1><p className={a.intro}>{translate("Ваш чай уже ждёт.")}</p>{translate((await searchParams).error&&<p role="alert">{translate("Ссылка недействительна или устарела. Запросите новое письмо.")}</p>)}<AccountForm mode={mode}/></div><svg className={a.leaf} viewBox="0 0 240 320" fill="none" aria-hidden="true"><path d="M88 310C105 235 155 153 215 25M113 236C100 132 159 62 215 25c12 94-25 157-102 211ZM113 236C50 226 17 187 14 146c58 9 93 35 99 90ZM113 236 14 146M131 195l59-54M149 155l-4-56M169 115l38-39"/></svg></main><footer className={a.footer}><Link className={a.logo} href="/">{translate("buychai")}</Link><nav aria-label={translate("Навигация в подвале")}><Link href="/catalog">{translate("Каталог")}</Link><Link href="/account/wholesale">{translate("B2B")}</Link><Link href="/blog">{translate("Блог")}</Link><Link href="/contacts">{translate("Контакты")}</Link></nav></footer></div>;
 return <main><h1>{translate(titles[mode])}</h1>{translate((await searchParams).error&&<p role="alert">{translate("Ссылка недействительна или устарела. Запросите новое письмо.")}</p>)}<AccountForm mode={mode}/></main>;
}
export default async function Page(props:{params:Promise<{mode:string}>;searchParams:Promise<{error?:string}>}){
 const {t:translate,locale}=await getTranslation();
return <Suspense fallback={<p>{translate("Загрузка…")}</p>}><Content {...props}/></Suspense>;}
