import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { asset, PROJECTS } from "../data/content";

const COLUMNS = 5;
const COUNT_TIME = 2.2; // seconds, the fastest the number can reach 100
const GIVE_UP = 8; // seconds, so a broken file cannot hold the page back

// Everything the first screen needs. `onStep` reports the share that has arrived.
function loadAssets(onStep: (share: number) => void) {
  const fonts = ["impact", "Aldo", "Spline", "'Mrs Saint Delafield'"].map((font) =>
    document.fonts.load(`48px ${font}`)
  );
  const images = [asset("placeholder-person.svg"), ...PROJECTS.map((p) => p.image)].map((source) => {
    const image = new Image();
    image.src = source;
    return image.decode();
  });
  // headings are split into letters on reveal, so no font may still be arriving
  const settled = Promise.all(fonts).then(() => document.fonts.ready);
  const all: Promise<unknown>[] = [...fonts, ...images, settled];
  let arrived = 0;
  all.forEach((asset) => asset.catch(() => {}).then(() => onStep(++arrived / all.length)));
}

type Props = {
  onReveal: () => void; // the page may be shown underneath
  onDone: () => void; // the loader can be removed
};

const Loader = ({ onReveal, onDone }: Props) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const context = gsap.context(() => {}, rootRef.current!);
    const curve = gsap.parseEase("power2.inOut");

    let share = 0;
    let shown = 0;
    let elapsed = 0;
    let skip = still;

    loadAssets((value) => (share = value));

    // the number leaves, then the columns lift one after another
    const finish = () => {
      gsap.ticker.remove(tick);
      context.add(() => {
        const timeline = gsap.timeline({ onComplete: onDone });
        if (still) {
          timeline.add(onReveal).to(rootRef.current, { opacity: 0, duration: 0.4 });
          return;
        }
        timeline
          .to("[data-number]", { yPercent: 105, duration: 0.6, ease: "power4.in" }, skip ? 0 : 0.2)
          .to("[data-small]", { opacity: 0, duration: 0.3 }, "<")
          .add(onReveal)
          .to("[data-column]", { yPercent: -100, duration: 0.9, ease: "power4.inOut", stagger: 0.09 });
      });
    };

    const tick = (_time: number, delta: number) => {
      elapsed += Math.min(delta, 50) / 1000;
      if (elapsed > GIVE_UP) share = 1;
      // eases in and out, but never runs ahead of what has really loaded
      const time = skip ? 1 : Math.min(1, elapsed / COUNT_TIME);
      const next = Math.floor(Math.min(share, curve(time)) * 100);
      if (next > shown) setPercent((shown = next));
      if (shown === 100) finish();
    };
    gsap.ticker.add(tick);

    const onSkip = () => (skip = true);
    window.addEventListener("pointerdown", onSkip);
    window.addEventListener("keydown", onSkip);

    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener("pointerdown", onSkip);
      window.removeEventListener("keydown", onSkip);
      context.revert();
    };
  }, []);

  return (
    <div ref={rootRef} className="fixed inset-0 z-40 select-none overflow-hidden text-white" role="status" aria-label="Loading">
      <div className="absolute inset-0 flex" aria-hidden="true">
        {Array.from({ length: COLUMNS }, (_, i) => (
          // the extra pixel hides hairline gaps between neighbours
          <div key={i} data-column className="-mr-px h-full flex-1 bg-[#0d0d0d]" />
        ))}
      </div>

      <p data-small className="spline absolute left-5 top-5 text-sm uppercase md:left-8">
        John Doe
      </p>
      <p data-small className="spline absolute right-5 top-5 text-sm uppercase md:right-8">
        Click to skip
      </p>

      <div className="absolute bottom-0 right-3 overflow-hidden md:right-8">
        <p data-number className="impact text-[min(46vw,62vh)] leading-none tabular-nums">
          {percent}
        </p>
      </div>
    </div>
  );
};

export default Loader;
