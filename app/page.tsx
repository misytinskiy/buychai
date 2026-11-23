import TeaHero from "./components/tea-hero";
import SmoothScroll from "./components/smooth-scroll";
import TeaSelection from "./components/tea-selection";
import TeaFooter from "./components/tea-footer";
import TeaWholesale from "./components/tea-wholesale";

export default function Home() {
  return (
    <SmoothScroll>
      <main className="landing">
        <TeaHero />
        <TeaSelection />
        <TeaWholesale />
      </main>
      <TeaFooter />
    </SmoothScroll>
  );
}
