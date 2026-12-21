"use client";
import {useTranslation} from "@/lib/i18n/client";


import FoldingSteps from "./folding-steps";
import Image from "next/image";
import ritualPhoto from "../../public/design1/2.png";

const steps = [
  { title: "CHOOSE", caption: "[ START WITH CURIOSITY ]", items: ["Find your flavor", "Explore an origin", "Follow your mood"], description: "Some days call for something bright and floral. Others, deep and roasted. Choose the leaves that feel right for this moment. There’s no perfect place to start — just your next favorite cup." },
  { title: "WARM", caption: "[ MAKE A LITTLE SPACE ]", items: ["Fresh water", "Your favorite teaware", "A moment to settle"], description: "Put the kettle on and reach for a cup you love. Let the temperature suit your tea, and let the small preparations become part of the pleasure. The ritual starts before the first sip." },
  { title: "STEEP", caption: "[ LET THE LEAVES UNFOLD ]", items: ["Notice the aroma", "Watch the color", "Taste as you go"], description: "Give the leaves time to open. Watch the water change, notice the fragrance, and find the strength you enjoy. Use the brewing guide as a starting point, then make the cup your own." },
  { title: "ENJOY", caption: "[ COME BACK TO THE MOMENT ]", items: ["Take a slower sip", "Share a cup", "Brew another moment"], description: "A quiet pause, a good conversation, a little warmth between tasks. However you take your tea, give yourself a moment to enjoy it. And when you’re ready, put the kettle on again." },
];

export default function TeaRitualSteps() {
 const {t:translate}=useTranslation();

  return <FoldingSteps id="tea-ritual">
    <div className="tea-steps-intro">
      <h2 id="tea-steps-title">{translate("[ A RITUAL OF YOUR OWN ]")}</h2>
      <p>{translate("Good tea doesn’t need to be complicated. A few thoughtful steps, a little curiosity, and a moment that’s yours. Here’s where it begins.")}</p>
      <Image className="tea-steps-intro-image" src={ritualPhoto} alt={translate("Loose tea on a leaf-shaped wooden tray")} sizes="(max-width: 700px) 100vw, 48vw" />
    </div>
    <ol className="tea-steps-list">
      {steps.map((step, index) => <li className="tea-step" key={step.title} style={{ zIndex: index + 1 }}>
        <span className="tea-step-number" aria-hidden="true">0{index + 1}</span>
        <h3>{translate(step.title)}</h3>
        <p className="tea-step-description">{translate(step.description)}</p>
        <div className="tea-step-details"><p>{translate(step.caption)}</p><ul>{step.items.map(item => <li key={item}>{translate(item)}</li>)}</ul></div>
      </li>)}
    </ol>
  </FoldingSteps>;
}
