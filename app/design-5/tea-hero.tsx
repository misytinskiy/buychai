import Image from "next/image";
import background from "../../public/design4/mainBg.jpg";
import s from "./tea-hero.module.css";

export default function TeaHero() {
  return (
    <section className={s.hero} aria-labelledby="design-five-title">
      <Image src={background} alt="" fill preload sizes="100vw" className={s.background} />
      <h1 id="design-five-title" className={s.title}>Tea makes time slower.</h1>
    </section>
  );
}
