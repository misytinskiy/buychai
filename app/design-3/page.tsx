import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Inter } from "next/font/google";
import photo from "../../public/design3Main.jpg";
import leavesOne from "../../public/design3-1.jpg";
import leavesTwo from "../../public/design3-2.jpg";
import leavesThree from "../../public/design3-3.jpg";
import styles from "./page.module.css";
import Brewing from "./brewing";
import SmoothScroll from "../components/smooth-scroll";
import Footer from "./footer";
import TeaFilm from "../components/tea-film";

const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], display: "swap", variable: "--font-design-three" });

export const metadata: Metadata = {
  title: "BUYCHAI — A Daily Pause",
  description: "Good leaves. A little time. Discover a slower everyday ritual with BUYCHAI.",
  robots: { index: false, follow: false },
};

export default function DesignThreePage() {
  return <SmoothScroll><div className={`${styles.page} ${inter.variable}`}><main>
    <div className={styles.firstScreen} id="design-three-top">
    <header className={styles.header}>
      <Link href="/" className={styles.logo} aria-label="BUYCHAI home">buychai<span>®</span></Link>
      <a href="#collection" className={styles.collectionLink}>Tea Collection</a>
      <nav className={styles.navigation} aria-label="Main navigation">
        <a href="#about">About</a>
        <a href="#collection">Explore</a>
      </nav>
    </header>

    <section className={styles.editorial} aria-labelledby="design-three-title">
      <div className={styles.titleRow}>
        <h1 id="design-three-title">A Daily Pause</h1>
      </div>
      <div className={styles.mediaLabels}>
        <span>001</span>
        <span>Modern Tea Culture</span>
      </div>
      <div className={styles.photograph}>
        <Image src={photo} alt="Rolled green tea leaves in a handmade ceramic bowl" fill preload sizes="(max-width: 700px) 100vw, 73vw" />
      </div>
      <aside id="about" className={styles.sidebar} aria-label="About the ritual">
        <div className={styles.introduction}>
          <h2>The Idea</h2>
          <p>A few leaves. Warm water. A moment that belongs to you. BUYCHAI is an invitation to slow down and notice the good in the everyday. Different origins, quiet discoveries, and flavors that unfold with every cup. No perfect ceremony required. Just good tea, a little curiosity, and time to let it steep.</p>
        </div>
        <div className={styles.ritual}>
          <h2>A Simple Ritual</h2>
          <ul>
            <li>Choose your leaves</li>
            <li>Put the kettle on</li>
            <li>Give it a moment</li>
            <li>Find your favorite cup</li>
            <li>Make time for yourself</li>
          </ul>
        </div>
      </aside>
    </section>
    </div>
    <section id="collection" className={styles.leafStudy} aria-labelledby="leaf-study-title">
      <div className={styles.studyGrid}>
        {[
          { image: leavesOne, title: "A deeper note", subtitle: "Texture, warmth, character", alt: "Close-up of dark curled tea leaves" },
          { image: leavesTwo, title: "An unfolding story", subtitle: "Different leaves, new discoveries", alt: "Detailed textures of loose tea leaves" },
          { image: leavesThree, title: "A fresh perspective", subtitle: "A little green, a slower moment", alt: "Fine bright green tea leaves" },
        ].map(item => <figure key={item.title} className={styles.studyFigure}>
          <figcaption><h3>{item.title}</h3><p>{item.subtitle}</p></figcaption>
          <div className={styles.studyImage}><Image src={item.image} alt={item.alt} fill sizes="(max-width: 600px) 100vw, (max-width: 900px) 32vw, 24vw" /></div>
        </figure>)}
        <div className={styles.studyAside}>
          <h2 id="leaf-study-title">Leaf Studies / 001</h2>
          <div className={styles.studyText}>
            <p>Before the water, there are the leaves. Twisted, rolled, open, or finely shaped — each one offers a different way into the world of tea. Look a little closer. There’s a whole landscape in the smallest details.</p>
            <p>Our collection begins with curiosity. A familiar flavor, an unexpected aroma, a new favorite waiting to unfold. Follow what draws you in, and make the next cup your own.</p>
          </div>
        </div>
      </div>
      <div className={styles.studyBottom}>
        <p>BUYCHAI / The Tea Collection</p>
        <div><p>Good leaves. A little time.</p><p>Tea is a simple invitation to notice more: the shape of a leaf, the color of an infusion, the warmth of a cup. Small details, made part of the everyday.</p></div>
      </div>
    </section>
    <Brewing />
    <TeaFilm />
  </main><Footer /></div></SmoothScroll>;
}
