import Image from "next/image";
import background from "../../public/design4/mainBg.jpg";
import s from "./tea-hero.module.css";

export default function TeaHero() {
  return (
    <section className={s.hero} aria-label="BUYCHAI — Good tea. Everyday.">
      <Image src={background} alt="" fill preload sizes="100vw" className={s.background} />
      <div className={s.content}>
        <a className={s.shop} href="#design-four-collection">Explore</a>
      </div>
      <div className={s.bottom}>
        <p>Leaves, flowers, and a moment<br />to make your own.</p>
        <a href="#design-four-collection" className={s.scroll}>Find your everyday ritual <span aria-hidden="true">↓</span></a>
      </div>
    </section>
  );
}
