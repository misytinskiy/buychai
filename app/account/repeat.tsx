'use client';
import {useTranslation} from "@/lib/i18n/client";

import {useState,useTransition} from 'react';
import CartTrigger from '../_site/cart-trigger';
import {repeatOrder} from './actions';
import {addToCart} from '../_site/cart-store';
import s from './style.module.css';
export default function Repeat({id}:{id:string}){
 const {t:translate}=useTranslation();

 const [message,setMessage]=useState('');const [pending,start]=useTransition();const [added,setAdded]=useState(false);
 return <><button className={s.button} disabled={pending||added} onClick={()=>start(async()=>{try{const result=await repeatOrder(id);result.items.forEach(addToCart);setAdded(result.items.length>0);setMessage(result.error??'Товары добавлены в корзину. Проверьте количество перед оформлением.');}catch{setMessage('Не удалось повторить заказ. Попробуйте позже.');}})}>{translate(pending?'Проверяем наличие…':added?'Добавлено':'Повторить заказ ↗')}</button>{translate(message&&<p role="status">{translate(message)}</p>)}{added&&<p>{translate("Новый заказ оформляется по актуальным ценам и условиям.")}</p>}{added&&<CartTrigger>{translate("Перейти в корзину ↗")}</CartTrigger>}</>;
}
