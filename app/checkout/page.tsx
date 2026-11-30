import {Suspense} from 'react';
import {getShoppingTeas,getAccount} from '../account/data';
import Checkout from './view';
export const metadata={title:'Оформление — BUYCHAI',robots:{index:false,follow:false}};
async function Content(){const {user,profile}=await getAccount();return <Checkout products={await getShoppingTeas()} customer={profile?{...profile,email:user?.email??''}:undefined}/>;}
export default function Page(){return <Suspense fallback={<p>Загрузка…</p>}><Content/></Suspense>;}
