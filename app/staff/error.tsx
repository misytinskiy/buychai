'use client';
export default function StaffError({ reset }: { reset: () => void }) {
 return <div style={{ padding: '8vw' }}><h1>Панель временно недоступна.</h1><p>Проверьте доступ сотрудника и подключение к базе данных.</p><button onClick={reset}>Повторить</button></div>;
}
