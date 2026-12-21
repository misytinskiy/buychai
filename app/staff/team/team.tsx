'use client';
import {useState,useTransition} from 'react';
import {useRouter} from 'next/navigation';
import {manageMember} from './actions';
import Spinner from '../../components/spinner';
import s from '../staff.module.css';
type Member={user_id:string;email:string;role:'admin'|'employee'};
export default function Team({members,ownId}:{members:Member[];ownId:string}){
 const [pending,start]=useTransition();const [message,setMessage]=useState('');const router=useRouter();
 function submit(form:FormData){setMessage('');start(async()=>{try{const result=await manageMember(form);setMessage(result.error??'Доступ обновлён.');if(!result.error)router.refresh();}catch{setMessage('Не удалось изменить доступ. Проверьте соединение и повторите попытку.');}});}
 return <><div className={s.titlebar}><h1>Команда.</h1></div><p>Сотрудники управляют товарами и блогом. Администраторы также выдают и отзывают доступ к панели.</p>
 <form action={submit} className={s.panel}><h2>Добавить сотрудника</h2><p className={s.hint}>Укажите email зарегистрированного на сайте аккаунта.</p><fieldset disabled={pending} className={s.formFields}><div className={s.fields}><label>Email<input name="email" type="email" autoComplete="off" required/></label><label>Роль<select name="role" defaultValue="employee"><option value="employee">Сотрудник</option><option value="admin">Админ</option></select></label></div><button className={s.primary}>Выдать доступ</button></fieldset></form>
 <p role="status">{message}</p>{pending&&<Spinner label="Обновляем доступ…"/>}
 <div className={s.tableWrap}><table className={s.table}><thead><tr><th>Email</th><th>Роль</th><th>Доступ</th></tr></thead><tbody>{members.map(m=><tr key={m.user_id}><td>{m.email}{m.user_id===ownId?' (вы)':''}</td><td>{m.user_id===ownId?'Админ':<select aria-label={`Роль ${m.email}`} value={m.role} disabled={pending} onChange={e=>{const f=new FormData();f.set('email',m.email);f.set('role',e.target.value);submit(f);}}><option value="employee">Сотрудник</option><option value="admin">Админ</option></select>}</td><td>{m.user_id!==ownId&&<button disabled={pending} onClick={()=>{if(!window.confirm(`Отозвать доступ к панели у ${m.email}? Личный кабинет и заказы сохранятся.`))return;const f=new FormData();f.set('email',m.email);f.set('remove','true');submit(f);}}>Отозвать доступ</button>}</td></tr>)}</tbody></table></div></>;
}
