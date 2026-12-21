import TeaFooter from '../_site/tea-footer';

import {getTranslation} from "@/lib/i18n/server";
import InnerHeader from '../components/inner-header';
import s from './style.module.css';
import d from './dashboard.module.css';
export async function generateMetadata(){const {t}=await getTranslation();return {title: t("Личный кабинет — BUYCHAI"),robots:{index:false,follow:false}};}
export default function Layout({children}:{children:React.ReactNode}){
return <><InnerHeader/><div className={`${s.page} ${d.body}`}>{children}</div><TeaFooter /></>;}
