"use client";

import { useRef } from "react";
import "./tea-wholesale.css";

export default function TeaWholesale() {
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <section className="tea-wholesale" id="tea-wholesale" aria-labelledby="tea-wholesale-title">
      <div className="tea-wholesale-layout">
        <p className="tea-wholesale-label">[ MORE CUPS. SAME CARE. ]<span>BUYCHAI FOR BUSINESS</span></p>
        <h2 id="tea-wholesale-title">Good tea.<br />Shared further.</h2>
        <div className="tea-wholesale-copy">
          <p>For cafés, restaurants, and your next signature drink. Discover our teas, herbs, and ingredients in wholesale formats.</p>
          <p className="tea-wholesale-formats">100 G / 200 G / 500 G</p>
          <button type="button" className="tea-wholesale-link" onClick={() => dialog.current?.showModal()}>Explore wholesale <span aria-hidden="true">↗</span></button>
        </div>
      </div>
      <dialog className="tea-wholesale-dialog" ref={dialog} aria-labelledby="tea-wholesale-dialog-title" onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        <button type="button" className="tea-wholesale-close" aria-label="Close wholesale details" onClick={() => dialog.current?.close()}>×</button>
        <p className="tea-wholesale-label">[ BUYCHAI FOR BUSINESS ]</p>
        <h2 id="tea-wholesale-dialog-title">Made for your menu.</h2>
        <p>Build your tea selection with loose-leaf teas, herbs, and ingredients for signature drinks.</p>
        <dl><div><dt>Wholesale formats</dt><dd>100 g / 200 g / 500 g</dd></div><div><dt>For your menu</dt><dd>Tea, herbs & drink ingredients</dd></div></dl>
        <p className="tea-wholesale-note">Our wholesale catalogue and business account are being prepared. Ordering will be available when the store launches.</p>
      </dialog>
    </section>
  );
}
