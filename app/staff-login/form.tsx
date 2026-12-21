'use client';
import { useState, useTransition } from 'react';
import { staffLogin } from './actions';
import s from './login.module.css';
export default function StaffLoginForm() {
 const [error, setError] = useState('');
 const [pending, start] = useTransition();
 return <form className={s.form} onSubmit={event => {
  event.preventDefault(); if (pending) return;
  const data = new FormData(event.currentTarget);
  setError('');
  start(async () => {
   const result = await staffLogin(data);
   setError(result.error);
  });
 }}>
  <label>Email сотрудника<input name="email" type="email" autoComplete="username" autoCapitalize="none" required maxLength={254} /></label>
  <label>Пароль<input name="password" type="password" autoComplete="current-password" required maxLength={128} /></label>
  {error && <p role="alert">{error}</p>}
  <button disabled={pending}>{pending ? 'Проверяем доступ…' : 'Войти в панель ↗'}</button>
 </form>;
}
