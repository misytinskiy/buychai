"use client";

import { useEffect, useRef } from "react";
import SiteHeader from "./site-header";
import "./tea-hero.css";

export default function TeaHero() {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const element = video.current;
    if (!element) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !motion.matches) void element.play().catch(() => {});
      else element.pause();
    }, { threshold: .1 });
    observer.observe(element);
    const onMotion = () => { if (motion.matches) element.pause(); };
    motion.addEventListener("change", onMotion);
    return () => { observer.disconnect(); motion.removeEventListener("change", onMotion); element.pause(); };
  }, []);
  return (
    <section className="tea-hero" id="home-top" aria-labelledby="hero-title">
      <SiteHeader />
      <div className="tea-hero-heading"><h1 id="hero-title">A little pause.<br />A better everyday.</h1><p>[ ONE CUP AT A TIME ]</p></div>
      <div className="tea-hero-photo">
        <video ref={video} className="tea-hero-video" muted loop playsInline preload="metadata" poster="/design1/video-poster.jpg" aria-hidden="true">
          <source src="/design1/video.mp4" type="video/mp4" />
        </video>
      </div>
    </section>
  );
}
