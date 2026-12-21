import Spinner from '../../components/spinner';

import {getTranslation} from "@/lib/i18n/server";
import {Suspense} from 'react';
import {redirect} from 'next/navigation';
import {getAccount,getShoppingTeas} from '../data';
import Products from './products';
async function Content(){const {profile}=await getAccount();if(profile?.account_type!=='b2b')redirect('/account');return <Products products={await getShoppingTeas()}/>;}
export default async function Page(){
 const {t:translate}=await getTranslation();
return <Suspense fallback={<Spinner label={translate("Загружаем ассортимент…")}/>}><Content/></Suspense>;}
