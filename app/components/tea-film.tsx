"use client";

import { useEffect, useRef, useState } from "react";
import "./tea-film.css";

export default function TeaFilm() {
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
    }, { threshold: .2 });
    observer.observe(element);
    const onMotionChange = () => { if (motion.matches) element.pause(); };
    motion.addEventListener("change", onMotionChange);
    return () => { observer.disconnect(); motion.removeEventListener("change", onMotionChange); element.pause(); };
  }, []);

  return <section className="tea-film" aria-labelledby="tea-film-title">
    <video ref={video} className="tea-film-video" muted loop playsInline preload="metadata" poster="/design1/video2-poster.jpg" width="1650" height="720" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} aria-hidden="true"><source src="/design1/video2.mp4" type="video/mp4" /></video>
    <div className="tea-film-shade" />
    <div className="tea-film-top"><span>[ THE MOMENT BETWEEN ]</span><span>BUYCHAI / FILM 01</span></div>
    <div className="tea-film-bottom"><div><p>GOOD TEA TAKES A LITTLE TIME.</p><h2 id="tea-film-title">Let the moment<br />steep.</h2></div><button type="button" onClick={() => {
      if (!video.current) return;
      if (video.current.paused) { manualPause.current = false; void video.current.play().catch(() => {}); }
      else { manualPause.current = true; video.current.pause(); }
    }} aria-label={playing ? "Pause tea film" : "Play tea film"}>{playing ? "PAUSE −" : "PLAY +"}</button></div>
  </section>;
}
