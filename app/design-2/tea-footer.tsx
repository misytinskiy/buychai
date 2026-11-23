import Link from "next/link";
import s from "./tea-footer.module.css";

export default function TeaFooter() {
  return (
    <footer className={s.footer} lang="ru">
      <div className={s.top}>
        <div className={s.message}>
          <span className={s.label}>ПРОДОЛЖИМ ЗА ЧАЕМ</span>
          <p>Хороший день.<br />Хороший чай.</p>
        </div>
        <nav className={s.navigation} aria-label="Навигация в подвале">
          <Link href="/design-2/catalog">Выбрать чай <span aria-hidden="true">↗</span></Link>
          <a href="https://www.instagram.com/buychai_/" target="_blank" rel="noopener noreferrer">Instagram <span aria-hidden="true">↗</span></a>
          <a href="#design-two-top">Вернуться наверх <span aria-hidden="true">↑</span></a>
        </nav>
      </div>
      <Link className={s.wordmark} href="/design-2" aria-label="BUYCHAI — главная">buychai</Link>
      <div className={s.bottom}>
        <span>© 2026 BUYCHAI</span>
        <span>ЧАЙ. КАЖДЫЙ ДЕНЬ.</span>
      </div>
    </footer>
  );
}
