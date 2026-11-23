"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import dark from "../../public/design3-1.jpg";
import blend from "../../public/design3-2.jpg";
import green from "../../public/design3-3.jpg";
import oolong from "../../public/design3Main.jpg";
import "./tea-selection.css";

const selection = [
  { name: "Deep / Amber", category: "BLACK TEA", mood: "For a grounded start.", notes: "Warm · Full · Rounded", image: dark, alt: "Dark curled loose tea leaves", description: "A deeper corner of the collection. A cup for unhurried mornings, familiar routines, and a little warmth before the day begins." },
  { name: "Wild / Notes", category: "TEA BLEND", mood: "Follow your curiosity.", notes: "Layered · Aromatic · Unexpected", image: blend, alt: "A textured mix of loose tea leaves", description: "An invitation to explore. Notice the different shapes, aromas, and little details that come together in a cup, then discover what stands out to you." },
  { name: "Soft / Green", category: "GREEN TEA", mood: "A lighter kind of pause.", notes: "Fresh · Green · Delicate", image: green, alt: "Fine green tea leaves photographed close up", description: "A fresh perspective on the everyday. Make a little space in your afternoon for a lighter cup and a moment to gather your thoughts." },
  { name: "Slow / Unfold", category: "OOLONG TEA", mood: "Take the long way home.", notes: "Soft · Floral · Evolving", image: oolong, alt: "Rolled tea leaves in a ceramic bowl", description: "There’s pleasure in watching a leaf unfold. Return to the cup, notice how it changes, and give the smallest moments a little more of your time." },
];

export default function TeaSelection() {
  const [active, setActive] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  return <section className="tea-selection" id="tea-selection" aria-label="Tea selection">
    <div className="tea-selection-kicker"><span>[ THE TEA INDEX ]</span><span>FOUR WAYS TO PAUSE / 001—004</span></div>
    <div className="tea-selection-grid">
      {selection.map((tea, index) => <article className="tea-selection-card" key={tea.name}>
        <button className="tea-selection-open" onClick={() => { setActive(index); dialog.current?.showModal(); }} aria-label={`Explore ${tea.name}`}>
          <div className="tea-selection-meta"><span>0{index + 1}</span><span>{tea.category}</span><span aria-hidden="true">↗</span></div>
          <div className="tea-selection-photo"><Image src={tea.image} alt={tea.alt} fill sizes="(max-width: 540px) 100vw, (max-width: 1000px) 50vw, 25vw" /><span className="tea-selection-photo-label">EXPLORE THE LEAF ↗</span></div>
          <div className="tea-selection-name"><h3>{tea.name}</h3><span aria-hidden="true">+</span></div>
          <p className="tea-selection-mood">{tea.mood}</p>
          <p className="tea-selection-notes">{tea.notes}</p>
        </button>
      </article>)}
    </div>
    <div className="tea-selection-bottom"><span>[ GOOD LEAVES. GOOD MOMENTS. ]</span><p>One cup is a good place to start.</p><span>COLLECTION PREVIEW</span></div>
    <dialog ref={dialog} className="tea-selection-dialog" aria-labelledby="tea-detail-title" onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <button className="tea-selection-close" onClick={() => dialog.current?.close()} aria-label="Close tea details">×</button>
      <p className="tea-selection-notes">0{active + 1} / {selection[active].category}</p><h2 id="tea-detail-title">{selection[active].name}</h2><p>{selection[active].description}</p><p className="tea-selection-disclaimer">Concept collection. Final teas and tasting notes will be confirmed before launch.</p>
    </dialog>
  </section>;
}
