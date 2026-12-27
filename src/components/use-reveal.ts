import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

// The same moves as the hero and About sections, applied by class name:
//   .split-title  letters drop in from the centre
//   .wipe         uncovers from top to bottom, like the portrait
//   .reveal       slides up and fades in
//   .grow         stretches in, like the hero skill labels
// During a page transition, entrances start a little later, as the card grows.
const wait = () => (document.documentElement.classList.contains("page-turning") ? 0.6 : 0);

export default function useReveal() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    // pass the element, not the ref: the ref empties when the page is left
    const scope = ref.current!;
    const mm = gsap.matchMedia(scope);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const q = gsap.utils.selector(scope);
      const batched: ScrollTrigger[] = [];
      const start = "top 85%";
      const splits = q(".split-title").map((title: any) => {
        const split = new SplitText(title, { type: "words,chars" });
        gsap.from(split.chars, {
          y: -220,
          opacity: 0,
          duration: 1.2,
          delay: wait(),
          ease: "power4.out",
          stagger: { each: 0.08, from: "center" },
          scrollTrigger: { trigger: title, start, once: true },
        });
        return split;
      });

      // Items that scroll into view together play one after another.
      const onScroll = (selector: string, from: gsap.TweenVars, to: gsap.TweenVars) => {
        const targets = q(selector);
        if (!targets.length) return;
        gsap.set(targets, from);
        batched.push(...ScrollTrigger.batch(targets, {
          start,
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              ease: "power4.out",
              stagger: 0.2,
              overwrite: true,
              ...to,
              delay: Number(to.delay ?? 0) + wait(),
            }),
        }));
      };

      onScroll(".wipe", { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 1.2 });
      onScroll(".reveal", { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8 });
      onScroll(".grow", { scaleY: 0 }, { scaleY: 1, duration: 0.5, delay: 0.6 });

      return () => {
        batched.forEach((trigger) => trigger.kill());
        splits.forEach((split) => split.revert());
      };
    });
    return () => mm.revert();
  }, []);

  return ref;
}
