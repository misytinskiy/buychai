'use client';
import {useState,useTransition} from 'react';
import Link from 'next/link';
import {accountAction,type Result} from './actions';
import s from './style.module.css';
export type Profile={full_name:string;phone:string;city:string;address:string;account_type:string;company_name:string;tax_id:string};
export default function AccountForm({mode,profile,email}:{mode:string;profile?:Profile;email?:string}){
 const [type,setType]=useState(profile?.account_type??'b2c');const [result,setResult]=useState<Result>({});const [pending,start]=useTransition();
 const personal=mode==='register'||mode==='profile';
 return <form className={s.form} onSubmit={e=>{e.preventDefault();if(pending)return;const data=new FormData(e.currentTarget);setResult({});start(async()=>{try{setResult(await accountAction(mode,data));}catch{setResult({error:'Не удалось завершить действие. Попробуйте снова.'});}});}}>
 {personal&&<><div className={s.types}><label><input type="radio" name="account_type" value="b2c" checked={type==='b2c'} onChange={()=>setType('b2c')}/> Для себя · B2C</label><label><input type="radio" name="account_type" value="b2b" checked={type==='b2b'} onChange={()=>setType('b2b')}/> Для бизнеса · B2B</label></div><label>Ваше имя<input name="full_name" autoComplete="name" defaultValue={profile?.full_name} required minLength={2} maxLength={100}/></label></>}
 {mode!=='profile'&&mode!=='reset'&&<label>Email<input name="email" type="email" autoComplete="email" required maxLength={254}/></label>}
 {mode==='profile'&&<p>{email} · email аккаунта</p>}
 {['register','login','reset'].includes(mode)&&<label>{mode==='reset'?'Новый пароль':'Пароль'}<input name="password" type="password" autoComplete={mode==='login'?'current-password':'new-password'} required minLength={mode==='login'?1:10} maxLength={128}/>{mode!=='login'&&<small>Не менее 10 символов.</small>}</label>}
 {personal&&type==='b2b'&&<><label>Компания / ИП<input name="company_name" autoComplete="organization" defaultValue={profile?.company_name} maxLength={100} required/></label><label>ИНН / БИН / регистрационный номер<input name="tax_id" defaultValue={profile?.tax_id} maxLength={100} required/></label></>}
 {mode==='profile'&&<><label>Телефон<input name="phone" type="tel" autoComplete="tel" defaultValue={profile?.phone} maxLength={40}/></label><label>Город<input name="city" autoComplete="address-level2" defaultValue={profile?.city} maxLength={100}/></label><label>Адрес<input name="address" autoComplete="street-address" defaultValue={profile?.address} maxLength={300}/></label></>}
 {result.error&&<p role="alert">{result.error}</p>}{result.message&&<p role="status">{result.message}</p>}
 <button className={s.button} disabled={pending}>{pending?'Подождите…':({login:'Войти ↗',register:'Создать кабинет ↗',forgot:'Получить ссылку ↗',reset:'Сохранить пароль ↗',profile:'Сохранить данные ↗'}[mode])}</button>
 {mode==='login'&&<div className={s.links}><Link href="/account/register">Регистрация</Link><Link href="/account/forgot">Не помню пароль</Link></div>}
 {['register','forgot','reset'].includes(mode)&&<Link href="/account/login">Вернуться ко входу</Link>}
 </form>;
}
