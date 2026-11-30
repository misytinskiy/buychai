import Link from "next/link";
import s from "./tea-footer.module.css";

export default function TeaFooter() {
  return (
    <footer className={s.footer} lang="en">
      <div className={s.top}>
        <div className={s.message}>
          <span className={s.label}>LET&apos;S TALK OVER TEA</span>
          <p>Good day.<br />Good tea.</p>
        </div>
        <nav className={s.navigation} aria-label="Footer navigation">
          <Link href="/catalog">Explore tea <span aria-hidden="true">↗</span></Link>
          <Link href="/account">My account <span aria-hidden="true">↗</span></Link>
          <Link href="/blog">Read the journal <span aria-hidden="true">↗</span></Link>
          <a href="https://www.instagram.com/buychai_/" target="_blank" rel="noopener noreferrer">Instagram <span aria-hidden="true">↗</span></a>
          <a href="#design-two-top">Back to top <span aria-hidden="true">↑</span></a>
        </nav>
      </div>
      <Link className={s.wordmark} href="/" aria-label="BUYCHAI — home">buychai</Link>
      <div className={s.bottom}>
        <span>© 2026 BUYCHAI</span>
        <span>TEA. EVERY DAY.</span>
      </div>
    </footer>
  );
}
