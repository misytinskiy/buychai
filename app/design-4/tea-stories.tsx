"use client";
import { useRef, useState } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import s from "./tea-stories.module.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);
const stories = [
  { title: <>Good tea<br />Great company</>, label: "For your business", text: <>Tea, herbs, and ingredients for your menu.<br />Made for cafés and signature drinks.</>, button: "For business", heading: "Tea for your menu", details: "Explore loose-leaf teas, herbs, and ingredients in wholesale formats: 100 g, 200 g, and 500 g. The business catalogue is being prepared." },
  { title: <>Make time<br />for tea</>, label: "Your daily ritual", text: <>Good leaves, a favourite cup, a little time.<br />Make a daily ritual of slowing down.</>, button: "Find your ritual", heading: "A little daily ritual", details: "Choose the tea that suits your mood. Warm your teaware, use fresh water, and follow the brewing instructions for your chosen leaves. Take a moment to enjoy the aroma before your first sip." },
  {
    title: <>Notes from<br />the tea table</>,
    label: "The BUYCHAI journal",
    text: <>Meet the leaves. Discover new flavours.<br />Small stories for a better cup of tea.</>,
    button: "The tea journal",
    heading: "From leaf to cup",
    details: "Every tea opens a different way. The amount of leaf, water temperature, and brewing time all shape what ends up in your cup. Start with the directions for your tea, then adjust one thing at a time to find the taste you enjoy.",
  },
];
export default function TeaStories() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState(0);
  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.to(track.current, { xPercent: -50, duration: 28, repeat: -1, ease: "none" });
      root.current?.querySelectorAll<HTMLElement>(`.${s.visual}`).forEach(element => {
        gsap.fromTo(element, { y: 25 }, { y: -25, ease: "none", scrollTrigger: { trigger: element.parentElement, start: "top bottom", end: "bottom top", scrub: 1 } });
      });
    });
    return () => media.revert();
  }, { scope: root });
  return <section ref={root} className={s.section} aria-label="More from BUYCHAI">
    <div className={s.marquee} aria-label="Slow down. Steep. Enjoy."><div ref={track} className={s.track} aria-hidden="true">{[0, 1].map(index => <span key={index}>slow down&nbsp; steep&nbsp; enjoy&nbsp; </span>)}</div></div>
    <div className={s.rows}>{stories.map((story, index) => <article id={`design-four-${["business", "ritual", "tea-table"][index]}`} className={s.row} key={story.label}>
      <div className={s.copy}><h2>{story.title}</h2><p>{story.text}</p><button onClick={() => { setSelected(index); dialog.current?.showModal(); }}>{story.button}</button></div>
      <div className={s.visual}><Image src={`/design4/teaStoriesModule/${index + 1}.jpg`} alt={story.label} fill sizes="(max-width: 700px) 90vw, 40vw" /></div>
    </article>)}</div>
    <dialog ref={dialog} className={s.dialog} aria-labelledby="story-title" onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}><button className={s.close} aria-label="Close" onClick={() => dialog.current?.close()}>×</button><span>{stories[selected].label}</span><h2 id="story-title">{stories[selected].heading}</h2><p>{stories[selected].details}</p></dialog>
  </section>;
}
