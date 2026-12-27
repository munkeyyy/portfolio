import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import fallingLetters from "./falling-letters";
import { asset } from "../data/content";

gsap.registerPlugin(ScrollTrigger, SplitText);

const About = () => {
  const rootRef = useRef(null);

  useEffect(() => {
    const mm = gsap.matchMedia(rootRef);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const split = new SplitText(".about-text", { type: "words,chars" });
      gsap.from(split.chars, {
        y: -220,
        opacity: 0,
        duration: 1.2,
        ease: "power4.out",
        stagger: { each: 0.08, from: "center" },
        scrollTrigger: { trigger: ".about-text", start: "top 85%", once: true },
      });
      gsap
        .timeline({
          defaults: { ease: "power4.out" },
          scrollTrigger: { trigger: ".about-body", start: "top 70%", once: true },
        })
        .from(".about-img", { clipPath: "inset(0 0 100% 0)", duration: 1.2 })
        .from(".about-intro", { y: 60, opacity: 0, duration: 0.8, stagger: 0.15 }, "-=0.6");

      const copy = new SplitText(".about-intro", { type: "words,chars" });
      const select = gsap.utils.selector(rootRef);
      const cleanups = [
        fallingLetters(select(".about-head")[0] as HTMLElement, split.chars),
        fallingLetters(select(".about-body")[0] as HTMLElement, copy.chars),
      ];

      return () => {
        cleanups.forEach((cleanup) => cleanup());
        copy.revert();
        split.revert();
      };
    });
    return () => mm.revert();
  }, []);

  return (
    <div ref={rootRef} id="about">
      <div className="about-head overflow-hidden px-4 py-24 md:py-40">
        <h2 className="about-text select-none impact text-center text-[clamp(4rem,11vw,10rem)] font-bold leading-none">
          ABOUT ME
        </h2>
      </div>
      <div className="about-body overflow-hidden bg-black px-4 py-20 text-white">
        <div className="mx-auto grid max-w-5xl items-center gap-10 md:grid-cols-[350px_1fr]">
          <div className="mx-auto aspect-[7/9] w-full max-w-[350px]">
            <img
              src={asset("placeholder-person.svg")}
              alt="Placeholder for a portrait of John Doe"
              className="about-img h-full w-full object-cover object-top"
            />
          </div>
          <div className="spline space-y-6">
            <p className="about-intro text-3xl">HELLO!</p>
            <p className="about-intro text-3xl">I'M JOHN DOE</p>
            <p className="about-intro text-lg font-light leading-[1.7em] md:text-2xl">
              I'm a passionate web developer based in Mumbai, India. I specialize
              in creating dynamic and beautiful websites with 2 years of
              experience.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
