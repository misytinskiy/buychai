"use client";
import { useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import s from "./tea-footer.module.css";
gsap.registerPlugin(useGSAP, ScrollTrigger);
const instagramPosts = [
  "https://www.instagram.com/reel/DfW6XBvIFwH/",
  "https://www.instagram.com/p/Dd-5sVfCBvt/?img_index=1",
  "https://www.instagram.com/p/DW6CM63iBYA/",
  "https://www.instagram.com/p/DL7qCegoBnT/",
];
export default function TeaFooter() {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(`.${s.photos} > a`, { opacity: 0, y: 24, duration: .7, stagger: .09, ease: "power2.out", scrollTrigger: { trigger: root.current, start: "top 90%", once: true } });
    });
    return () => media.revert();
  }, { scope: root });
  return <div ref={root}>
    <section className={s.social} aria-labelledby="tea-moments-title">
      <div className={s.socialHeading}><h2 id="tea-moments-title">Follow us on Instagram</h2><a href="https://www.instagram.com/buychai_/" target="_blank" rel="noopener noreferrer">@buychai_</a></div>
      <div className={s.photos}>{instagramPosts.map((url, index) => <a key={url} href={url} target="_blank" rel="noopener noreferrer" aria-label={`Open BUYCHAI Instagram ${index === 0 ? "reel" : "post"} ${index + 1}`}>
        <Image src={`/design4/instaModule/${index + 1}.png`} alt={`BUYCHAI — tea moments ${index + 1}`} fill sizes="(max-width: 540px) 50vw, 25vw" />
      </a>)}</div>
    </section>
    <footer id="design-four-footer" className={s.footer}>
      <div className={s.top}><a className={s.logo} href="#design-four-top" aria-label="BUYCHAI — back to top">buychai</a><p><span className={s.inlineBrand}>buychai</span> brings good tea into everyday life. From a quiet morning cup to a table shared with friends, there’s a flavour for every moment. Explore tea, herbs, and blends for your home or your business. Make a little time for yourself, one cup at a time.</p></div>
      <div className={s.middle}><div className={s.newsletter}><h2>Let’s Keep in Touch</h2><p>Tea letters are brewing. Sign-ups open soon.</p><div className={s.subscribe}><input type="email" aria-label="Email — subscriptions coming soon" placeholder="Email" disabled /><button disabled>Coming soon</button></div></div>
        <div className={s.navigation}><nav aria-label="Explore BUYCHAI"><a href="#design-four-collection">The tea collection</a><a href="#design-four-categories">All categories</a><a href="#design-four-ritual">Our daily ritual</a></nav><nav aria-label="More from BUYCHAI"><a href="#design-four-business">For business</a><a href="#design-four-journal">Tea journal</a><a href="#tea-moments-title">Tea moments</a></nav><nav aria-label="Design previews"><a href="/">Design 01 ↗</a><a href="/design-2">Design 02 ↗</a><a href="/design-3">Design 03 ↗</a></nav></div>
      </div>
      <div className={s.bottom}><span>© 2026 BUYCHAI. All rights reserved.</span></div>
    </footer>
  </div>;
}
