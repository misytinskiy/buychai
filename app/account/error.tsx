'use client';
import {useTranslation} from "@/lib/i18n/client";

export default function ErrorPage({reset}:{reset:()=>void}){
 const {t:translate}=useTranslation();
return <main><h1>{translate("Не удалось загрузить кабинет.")}</h1><p>{translate("Проверьте соединение и попробуйте снова.")}</p><button onClick={reset}>{translate("Повторить")}</button></main>;}
