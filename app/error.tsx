'use client';
import Link from 'next/link';
import {useTranslation} from '@/lib/i18n/client';
export default function ErrorPage({reset}:{error:Error & {digest?:string};reset:()=>void}){
 const {t}=useTranslation();
 return <main style={{padding:'10vh 4vw',minHeight:'70vh'}}><h1>{t('Не удалось открыть страницу.')}</h1><p>{t('Проверьте соединение и попробуйте снова.')}</p><button type="button" onClick={reset}>{t('Повторить')}</button> <Link href="/">{t('На главную')}</Link></main>;
}
