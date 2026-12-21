import Spinner from '../components/spinner';
import TeaFooter from '../_site/tea-footer';

import {getTranslation} from "@/lib/i18n/server";
import {Suspense} from 'react';
import {getShoppingTeas,getAccount} from '../account/data';
import Checkout from './view';
export async function generateMetadata(){const {t}=await getTranslation();return {title: t("Оформление — BUYCHAI"),robots:{index:false,follow:false}};}
async function Content(){const {user,profile}=await getAccount();return <Checkout products={await getShoppingTeas()} customer={profile?{...profile,email:user?.email??''}:undefined}/>;}
export default async function Page(){
 const {t:translate}=await getTranslation();
return <><Suspense fallback={<Spinner label={translate("Загрузка…")}/>}><Content/></Suspense><TeaFooter /></>;}
