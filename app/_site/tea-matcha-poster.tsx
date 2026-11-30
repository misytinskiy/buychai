import Link from "next/link";
import s from "./tea-matcha-poster.module.css";

export default function TeaMatchaPoster() {
  return <section className={s.section} lang="en" aria-labelledby="matcha-poster-title">
    <video className={s.background} src="/matcha/bgVideo.mp4" poster="/matcha/bg.png" autoPlay muted loop playsInline preload="metadata" aria-hidden="true" />
    <div className={s.topline}>
      <span>BUYCHAI — MATCHA</span>
      <span>An everyday ritual</span>
    </div>
    <div className={s.bottom}>
      <div className={s.intro}>
        <p>A little green.<br />A little time for yourself.</p>
        <Link className={s.link} href="/catalog">Explore matcha <span aria-hidden="true">↗</span></Link>
      </div>
      <h2 id="matcha-poster-title" className={s.heading}>matcha</h2>
    </div>
  </section>;
}
