import {Suspense} from 'react';
import {notFound} from 'next/navigation';
import AccountForm from '../form';
async function Content({params,searchParams}:{params:Promise<{mode:string}>;searchParams:Promise<{error?:string}>}){
 const {mode}=await params;const titles:Record<string,string>={login:'С возвращением.',register:'Ваш чай. Ваш кабинет.',forgot:'Восстановим доступ.',reset:'Новый пароль.'};
 if(!titles[mode])notFound();
 return <main><h1>{titles[mode]}</h1>{(await searchParams).error&&<p role="alert">Ссылка недействительна или устарела. Запросите новое письмо.</p>}<AccountForm mode={mode}/></main>;
}
export default function Page(props:{params:Promise<{mode:string}>;searchParams:Promise<{error?:string}>}){return <Suspense fallback={<p>Загрузка…</p>}><Content {...props}/></Suspense>;}
