'use client';
import ConsentFields from '../components/legal/consent-fields';
import {useTranslation} from "@/lib/i18n/client";

import {useState,useTransition} from 'react';
import Link from 'next/link';
import {accountAction,type Result} from './actions';
import s from './style.module.css';
import a from './auth.module.css';
export type Profile={full_name:string;phone:string;city:string;address:string;account_type:string;company_name:string;tax_id:string};
export default function AccountForm({mode,profile,email}:{mode:string;profile?:Profile;email?:string}){
 const {t:translate}=useTranslation();

 const [type,setType]=useState(profile?.account_type??'b2c');const [result,setResult]=useState<Result>({});const [pending,start]=useTransition();
 const [showPassword,setShowPassword]=useState(false);
 const personal=mode==='register'||mode==='profile';
 return <form className={mode==='login'?`${s.form} ${a.form}`:s.form} onSubmit={e=>{e.preventDefault();if(pending)return;const data=new FormData(e.currentTarget);setResult({});start(async()=>{try{setResult(await accountAction(mode,data));}catch{setResult({error:'Не удалось завершить действие. Попробуйте снова.'});}});}}>
 {personal&&<><div className={s.types}><label><input type="radio" name="account_type" value="b2c" checked={type==='b2c'} onChange={()=>setType('b2c')}/> {translate("Для себя · B2C")}</label><label><input type="radio" name="account_type" value="b2b" checked={type==='b2b'} onChange={()=>setType('b2b')}/> {translate("Для бизнеса · B2B")}</label></div><label>{translate("Ваше имя")}<input name="full_name" autoComplete="name" defaultValue={profile?.full_name} required minLength={2} maxLength={100}/></label></>}
 {mode!=='profile'&&mode!=='reset'&&<label>{translate("Email")}<input name="email" type="email" autoComplete="email" placeholder={translate(mode==='login'?'you@example.com':undefined)} autoCapitalize="none" spellCheck={false} required maxLength={254}/></label>}
 {mode==='profile'&&<p>{translate(email)} {translate("· email аккаунта")}</p>}
 {mode==='login'?<div className={a.passwordField}><label htmlFor="login-password">{translate("Пароль")}</label><div className={a.passwordInput}><input id="login-password" name="password" type={showPassword?'text':'password'} autoComplete="current-password" required minLength={1} maxLength={128}/><button type="button" className={a.reveal} aria-label={translate(showPassword?'Скрыть пароль':'Показать пароль')} aria-pressed={showPassword} onClick={()=>setShowPassword(!showPassword)}><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>{showPassword&&<path d="m4 3 16 18"/>}</svg></button></div><Link className={a.forgot} href="/account/forgot">{translate("Не помню пароль")}</Link></div>:['register','reset'].includes(mode)&&<label>{translate(mode==='reset'?'Новый пароль':'Пароль')}<input name="password" type="password" autoComplete={mode==='login'?'current-password':'new-password'} required minLength={10} maxLength={128}/>{mode!=='login'&&<small>{translate("Не менее 10 символов.")}</small>}</label>}
 {personal&&type==='b2b'&&<><label>{translate("Компания / ИП")}<input name="company_name" autoComplete="organization" defaultValue={profile?.company_name} maxLength={100} required/></label><label>{translate("ИНН / БИН / регистрационный номер")}<input name="tax_id" defaultValue={profile?.tax_id} maxLength={100} required/></label></>}
 {mode==='profile'&&<><label>{translate("Телефон")}<input name="phone" type="tel" autoComplete="tel" defaultValue={profile?.phone} maxLength={40}/></label><label>{translate("Город")}<input name="city" autoComplete="address-level2" defaultValue={profile?.city} maxLength={100}/></label><label>{translate("Адрес")}<input name="address" autoComplete="street-address" defaultValue={profile?.address} maxLength={300}/></label></>}
 {mode==='register'&&<ConsentFields disabled={pending}/>}
 {translate(result.error&&<p role="alert">{translate(result.error)}</p>)}{translate(result.message&&<p role="status">{translate(result.message)}</p>)}
 <button className={s.button} disabled={pending}>{translate(pending?'Подождите…':({login:'Войти ↗',register:'Создать кабинет ↗',forgot:'Получить ссылку ↗',reset:'Сохранить пароль ↗',profile:'Сохранить данные ↗'}[mode]))}</button>
 {mode==='login'&&<p className={a.signup}>{translate("Нет аккаунта?")} {" "}<Link href="/account/register">{translate("Зарегистрироваться ↗")}</Link></p>}
 {['register','forgot','reset'].includes(mode)&&<Link href="/account/login">{translate("Вернуться ко входу")}</Link>}
 </form>;
}
