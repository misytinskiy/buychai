"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./brewing.module.css";

export default function Brewing() {
  const video = useRef<HTMLVideoElement>(null);
  const manualPause = useRef(false);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const element = video.current;
    if (!element) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !motion.matches && !manualPause.current) void element.play().catch(() => {});
      else element.pause();
    }, { threshold: .25 });
    observer.observe(element);
    const stop = () => { if (motion.matches) element.pause(); };
    motion.addEventListener("change", stop);
    return () => { observer.disconnect(); motion.removeEventListener("change", stop); element.pause(); };
  }, []);

  return <section id="brewing" className={styles.section} aria-labelledby="brewing-title">
    <div className={styles.heading}>
      <p className={styles.eyebrow}>The Everyday Ritual / 002</p>
      <h2 id="brewing-title">Let it<br />unfold.</h2>
      <p className={styles.intro}>A few leaves. A little patience.<br />Something good is on its way.</p>
      <a className={styles.link} href="#collection">Find your tea <span aria-hidden="true">↗</span></a>
    </div>
    <figure className={styles.film}>
      <div className={styles.frame}>
        <video ref={video} muted loop playsInline preload="metadata" poster="/design3/video-poster.jpg" width="720" height="1280" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} aria-label="A quiet tea ritual with ceramic teaware">
          <source src="/design3/video.mp4" type="video/mp4" />
        </video>
        <button className={styles.control} aria-label={playing ? "Pause tea film" : "Play tea film"} onClick={() => {
          if (!video.current) return;
          if (video.current.paused) { manualPause.current = false; void video.current.play().catch(() => {}); }
          else { manualPause.current = true; video.current.pause(); }
        }}>{playing ? "Pause −" : "Play +"}</button>
      </div>
      <figcaption><span>A moment, made yours.</span><span>BUYCHAI / Film 01</span></figcaption>
    </figure>
    <div className={styles.guide}>
      <p className={styles.eyebrow}>From leaf to cup</p>
      <ol>
        {[
          { name: "Warm", text: "Fresh water, your favorite cup. Bring the water to the temperature suggested for your tea, and take a moment to settle in." },
          { name: "Steep", text: "Let the leaves open. Follow the brewing guide, notice the aroma, and taste as you go. Adjust the time to find the strength you enjoy." },
          { name: "Enjoy", text: "Take a slower sip. Share the pot or keep the moment to yourself. There’s no perfect ceremony — just a cup you look forward to." },
        ].map((step, index) => <li key={step.name}><span className={styles.number}>0{index + 1}</span><div><h3>{step.name}</h3><p>{step.text}</p></div></li>)}
      </ol>
      <p className={styles.note}>Your tea. Your pace.<br />A ritual worth coming back to.</p>
    </div>
  </section>;
}
