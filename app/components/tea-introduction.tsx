import TeaForms from "./tea-forms";
import "./tea-introduction.css";

export default function TeaIntroduction() {
  return (
    <section className="tea-introduction" aria-labelledby="introduction-title">
      <div className="tea-introduction-copy">
        <h2 id="introduction-title">[ NOT JUST TEA ]</h2>
        <div className="tea-introduction-paragraphs">
          <p>Different origins. Different stories. Different ways to experience the same simple ritual.</p>
          <p>Some teas are made to energize. Others invite you to pause, reflect, and slow down.</p>
          <p>A collection of carefully chosen leaves, unexpected flavors, and moments worth remembering.</p>
        </div>
      </div>
      <TeaForms />
    </section>
  );
}
