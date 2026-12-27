import React, { useEffect, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ReactLenis, useLenis } from "lenis/react";
import Header from "./components/header";
import Loader from "./components/loader";
import Hero from "./components/hero";
import About from "./components/about";
import Work from "./components/work";
import Services from "./components/services";
import Connect from "./components/connect";
import ProjectPage from "./components/project-page";
import usePageTransition from "./components/use-page-transition";

gsap.registerPlugin(ScrollTrigger);

// Drives Lenis from GSAP's ticker so smooth scroll and ScrollTrigger stay in sync.
function SmoothScroll() {
  const lenis = useLenis(ScrollTrigger.update);

  useEffect(() => {
    if (!lenis) return;
    const raf = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    return () => gsap.ticker.remove(raf);
  }, [lenis]);

  return null;
}

// Rendered inside ReactLenis so the page transition can control the scroll.
function Site() {
  const { slug, label, curtainRef, goTo } = usePageTransition();
  const [ready, setReady] = useState(false);
  const [landed, setLanded] = useState(false);

  // Section positions change once fonts and images arrive.
  useEffect(() => {
    if (!ready) return;
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    return () => window.removeEventListener("load", refresh);
  }, [ready]);

  return (
    <>
      <Header ready={ready} landed={landed} goTo={goTo} />
      {!landed && <Loader onReveal={() => document.fonts.ready.then(() => setReady(true))} onDone={() => setLanded(true)} />}
      {ready && (
        <main className="bg-white text-black">
          {slug ? (
            <ProjectPage key={slug} slug={slug} />
          ) : (
            <>
              <Hero />
              <About />
              <Work />
              <Services />
              <Connect />
            </>
          )}
        </main>
      )}
      <div
        ref={curtainRef}
        aria-hidden="true"
        className="pointer-events-none invisible fixed inset-0 z-[60] flex items-center justify-center bg-black px-4 text-white"
      >
        <p className="impact text-center text-[clamp(2.5rem,8vw,7rem)] leading-none">{label}</p>
      </div>
    </>
  );
}

function App() {
  return (
    <ReactLenis root options={{ autoRaf: false }}>
      <SmoothScroll />
      <Site />
    </ReactLenis>
  );
}

export default App;
