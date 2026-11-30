"use client";

import { useEffect, useRef } from "react";
import type { Tea } from "./teas";
import s from "./tea-flavor-profile.module.css";

function flavorShape(label: string) {
  if (/цвет| floral|ромаш|роз/i.test(label)) return "flower";
  if (/трав|зел|свеж/i.test(label)) return "leaf";
  if (/фрукт|ягод|цитрус|персик/i.test(label)) return "fruit";
  if (/прян|спец|перец/i.test(label)) return "spice";
  if (/орех|жар|древ|зем/i.test(label)) return "rings";
  return "wave";
}

// Animate SVG points directly so pointer movement never triggers React renders.
function FlavorGlyph({ label }: { label: string }) {
  const shape = flavorShape(label);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const dots = Array.from(svg.querySelectorAll("circle"), node => ({
      node, cx: Number(node.getAttribute("cx")), cy: Number(node.getAttribute("cy")),
      x: 0, y: 0, vx: 0, vy: 0,
    }));
    let pointer: { x: number; y: number } | null = null;
    let frame = 0;
    let previousTime = 0;

    function animate(time: number) {
      const step = previousTime ? Math.min((time - previousTime) / 16.667, 2) : 1;
      previousTime = time;
      let moving = false;
      for (const dot of dots) {
        let targetX = 0;
        let targetY = 0;
        if (pointer) {
          const dx = dot.cx - pointer.x;
          const dy = dot.cy - pointer.y;
          const distance = Math.hypot(dx, dy);
          const influence = Math.max(0, 1 - distance / 34);
          const force = influence * influence * 12;
          // A stable direction also lets a point directly under the cursor move.
          targetX = distance > .01 ? dx / distance * force : force;
          targetY = distance > .01 ? dy / distance * force : 0;
        }
        const damping = Math.pow(.73, step);
        dot.vx = (dot.vx + (targetX - dot.x) * .17 * step) * damping;
        dot.vy = (dot.vy + (targetY - dot.y) * .17 * step) * damping;
        dot.x += dot.vx * step;
        dot.y += dot.vy * step;
        const settled = Math.abs(targetX - dot.x) + Math.abs(targetY - dot.y)
          + Math.abs(dot.vx) + Math.abs(dot.vy) < .015;
        if (settled) {
          dot.x = targetX; dot.y = targetY; dot.vx = 0; dot.vy = 0;
        } else moving = true;
        if (dot.x || dot.y) dot.node.setAttribute("transform", `translate(${dot.x.toFixed(3)} ${dot.y.toFixed(3)})`);
        else dot.node.removeAttribute("transform");
      }
      frame = moving ? requestAnimationFrame(animate) : 0;
      if (!frame) previousTime = 0;
    }
    function start() {
      if (!frame) frame = requestAnimationFrame(animate);
    }
    function move(event: PointerEvent) {
      if (reducedMotion.matches || event.pointerType === "touch") return;
      const bounds = svg!.getBoundingClientRect();
      pointer = { x: (event.clientX - bounds.left) * 132 / bounds.width,
        y: (event.clientY - bounds.top) * 132 / bounds.height };
      start();
    }
    function leave() { pointer = null; start(); }
    function reset() {
      cancelAnimationFrame(frame);
      frame = 0; previousTime = 0; pointer = null;
      for (const dot of dots) {
        dot.x = 0; dot.y = 0; dot.vx = 0; dot.vy = 0;
        dot.node.removeAttribute("transform");
      }
    }
    svg.addEventListener("pointermove", move);
    svg.addEventListener("pointerleave", leave);
    svg.addEventListener("pointercancel", leave);
    window.addEventListener("blur", reset);
    reducedMotion.addEventListener("change", reset);
    return () => {
      reset();
      svg.removeEventListener("pointermove", move);
      svg.removeEventListener("pointerleave", leave);
      svg.removeEventListener("pointercancel", leave);
      window.removeEventListener("blur", reset);
      reducedMotion.removeEventListener("change", reset);
    };
  }, [shape]);

  return <svg ref={svgRef} viewBox="0 0 132 132" aria-hidden="true" focusable="false">
    <rect width="132" height="132" fill="transparent" />
    {Array.from({ length: 121 }, (_, i) => {
      const x = i % 11 - 5;
      const y = Math.floor(i / 11) - 5;
      const distance = Math.hypot(x, y);
      let strength = 0;
      if (shape === "flower") {
        strength = Math.max(...[[-2.3, -2.3], [2.3, -2.3], [-2.3, 2.3], [2.3, 2.3]].map(([cx, cy]) => Math.exp(-((x-cx)**2 + (y-cy)**2) / 3)));
      } else if (shape === "leaf") {
        strength = Math.max(0, Math.cos((x-y)*1.15)) * Math.max(0, 1-distance/8);
      } else if (shape === "fruit") {
        strength = Math.max(...[[0, -2.5], [-2.5, 2], [2.5, 2]].map(([cx, cy]) => Math.exp(-((x-cx)**2 + (y-cy)**2)/3.5)));
      } else if (shape === "spice") {
        strength = Math.pow(Math.abs(Math.cos(Math.atan2(y, x)*3)), 6) * Math.max(0, 1-distance/7);
      } else if (shape === "rings") {
        strength = Math.max(0, Math.cos((distance-2.5)*1.7)) * Math.max(0, 1-distance/9);
      } else {
        strength = (Math.sin(x*.8+y*.55)+1)/2 * Math.max(0, 1-distance/8);
      }
      return <circle key={i} cx={66+x*11} cy={66+y*11} r={1+strength*4} fill="currentColor" />;
    })}
  </svg>;
}

export default function TeaFlavorProfile({ tea }: { tea: Tea }) {
  const flavors = [...new Set(tea.flavors.map(flavor => flavor.trim()).filter(Boolean))];
  if (tea.kind === "Аксессуары" || !flavors.length) return null;
  return <section className={s.section} aria-labelledby="tea-flavor-title">
    <div className={s.eyebrow}><span>BUYCHAI / ВКУСОВЫЕ НОТЫ</span><span>01—{String(flavors.length).padStart(2, "0")}</span></div>
    <h2 id="tea-flavor-title">Характер чая</h2>
    <ul className={s.notes}>
      {flavors.map((flavor, index) => <li key={flavor}>
        <span className={s.number}>{String(index + 1).padStart(2, "0")}</span>
        <FlavorGlyph label={flavor} />
        <h3>{flavor}</h3>
      </li>)}
    </ul>
    <div className={s.footer}><span>ПАЛИТРА ВКУСОВ</span><span>У каждого чая — свой характер.</span></div>
  </section>;
}
