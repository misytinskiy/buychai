"use client";

import { useEffect, useRef } from "react";
import styles from "./page.module.css";

export default function Background() {
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const element = video.current;
    if (!element) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    function syncPlayback() {
      if (motion.matches || document.hidden) element?.pause();
      else void element?.play().catch(() => {});
    }
    syncPlayback();
    motion.addEventListener("change", syncPlayback);
    document.addEventListener("visibilitychange", syncPlayback);
    return () => {
      motion.removeEventListener("change", syncPlayback);
      document.removeEventListener("visibilitychange", syncPlayback);
      element.pause();
    };
  }, []);

  return (
    <video ref={video} className={styles.video} muted loop playsInline preload="metadata"
      src="/design-2/mainBg.mp4" poster="/design-2/poster.jpg" aria-hidden="true" />
  );
}
