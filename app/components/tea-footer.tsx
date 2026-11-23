import "./tea-footer.css";

export default function TeaFooter() {
  return <footer className="tea-footer">
    <div className="tea-footer-top">
      <div className="tea-footer-invitation"><p className="tea-footer-label">[ MAKE IT AN EVERYDAY THING ]</p><h2>Same kettle.<br />New discoveries.</h2></div>
      <nav aria-label="Footer navigation"><p className="tea-footer-label">[ TAKE A LOOK ]</p><a href="#tea-selection">The tea collection <span aria-hidden="true">↗</span></a><a href="/design-2#tea-ritual">Find your ritual <span aria-hidden="true">↗</span></a></nav>
      <div className="tea-footer-note"><p className="tea-footer-label">[ A LITTLE REMINDER ]</p><p>Good leaves. Fresh water.<br />A little time for yourself.<br />We’ll meet you at the next cup.</p><a href="#home-top">Back to top ↑</a></div>
    </div>
    <div className="tea-footer-bottom"><span>© 2026 BUYCHAI</span><span>MODERN TEA CULTURE</span><span>[ ONE CUP AT A TIME ]</span></div>
  </footer>;
}
