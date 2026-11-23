import styles from "./footer.module.css";

export default function Footer() {
  return <footer className={styles.footer}>
    <div className={styles.top}>
      <div className={styles.intro}><p>BUYCHAI / Modern Tea Culture</p><h2>Make room<br />for a little pause.</h2></div>
      <nav aria-label="Footer navigation"><h3>Explore</h3><a href="#collection">The Collection ↗</a><a href="#brewing">The Everyday Ritual ↗</a><a href="#about">About BUYCHAI ↗</a></nav>
      <div className={styles.note}><h3>One cup at a time</h3><p>Different leaves. Quiet discoveries.<br />Good moments, made everyday.</p><a href="#design-three-top">Back to top ↑</a></div>
    </div>
    <div className={styles.bottom}><span>© 2026 BUYCHAI</span><span>Good leaves. A little time.</span><span>The next cup is a new beginning.</span></div>
  </footer>;
}
