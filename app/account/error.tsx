'use client';
export default function ErrorPage({reset}:{reset:()=>void}){return <main><h1>Не удалось загрузить кабинет.</h1><p>Проверьте соединение и попробуйте снова.</p><button onClick={reset}>Повторить</button></main>;}
