import Image from "next/image";
import photo from "../../public/design-2/bgSec.jpg";
import styles from "./introduction.module.css";

export default function Introduction() {
  return (
    <section className={styles.section} aria-labelledby="company-title">
      <div className={styles.copy}>
        <div className={styles.story}>
          <h2 id="company-title">About buychai</h2>
          <figure className={styles.sample}>
            <div className={`${styles.abstract} ${styles.leaves}`} aria-hidden="true" />
            <figcaption>Leaves &amp; origins</figcaption>
          </figure>
          <div className={styles.notes}>
            <h3>A little pause.</h3>
            <p>Tea, herbs &amp; blends.</p>
            <p>Familiar flavours.<br />New discoveries.</p>
            <p>A better everyday.</p>
          </div>
        </div>
        <div className={styles.story}>
          <h3>Our approach</h3>
          <figure className={styles.sample}>
            <div className={`${styles.abstract} ${styles.infusion}`} aria-hidden="true" />
            <figcaption>The daily ritual</figcaption>
          </figure>
          <div className={styles.notes}>
            <h3>Start with curiosity.</h3>
            <p>Good leaves.<br />Fresh water.</p>
            <p>A little time to steep.</p>
            <p>A moment to share.</p>
          </div>
        </div>
        <dl className={styles.details}>
          <div>
            <dt>Our collection</dt>
            <dd>Loose-leaf tea<br />Herbs &amp; blends<br />Teaware</dd>
          </div>
          <div>
            <dt>For your everyday</dt>
            <dd>At home &amp; at work</dd>
          </div>
          <div>
            <dt>For your business</dt>
            <dd>Cafés &amp; shared tables</dd>
          </div>
        </dl>
      </div>
      <div className={styles.photo}>
        <Image src={photo} alt="Amber tea in a glass bottle, lit from the side"
          fill sizes="(max-width: 700px) 100vw, 44vw" />
      </div>
    </section>
  );
}
