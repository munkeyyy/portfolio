import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { useLenis } from "lenis/react";
import { ArrowDownRight } from "lucide-react";
import { asset, EMAIL, PROJECTS } from "../data/content";

gsap.registerPlugin(SplitText);

const Hero = () => {
  const rootRef = useRef(null);
  const lenis = useLenis();

  useEffect(() => {
    const mm = gsap.matchMedia(rootRef);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const split = new SplitText(".hero-text", { type: "words,chars" });
      gsap
        .timeline({ defaults: { ease: "power4.out" }, delay: 0.3 })
        .from(split.chars, {
          opacity: 0,
          y: -400,
          duration: 1.4,
          stagger: { each: 0.05, from: "center" },
        })
        .from(".hero-dev-intro", { opacity: 0, duration: 0.6 }, "-=1")
        .from(".skill", { scaleY: 0, duration: 0.5, stagger: 0.2 }, "-=0.6")
        .from(".hero-img", { clipPath: "inset(0 0 100% 0)", duration: 0.8 }, "<")
        .from(".img", { scale: 1.15, duration: 1 }, "<")
        .from(".hero-subtitle", { opacity: 0, y: 50, duration: 0.8 }, "-=0.6");

      return () => split.revert();
    });
    return () => mm.revert();
  }, []);

  return (
    <div ref={rootRef} className="hero overflow-hidden pt-24 md:pt-32">
      <h1 className="hero-text impact relative z-10 px-4 text-center text-[clamp(3.5rem,11vw,12rem)] font-medium leading-none tracking-tight">
        CREATIVE WEB DEVELOPER
      </h1>

      <div className="hero-subtitle impact mt-4 flex flex-wrap justify-center gap-x-4 px-4 text-sm tracking-[0.5em] md:justify-end md:px-10 3xl:text-lg">
        <span>BASED</span>
        <span>IN</span>
        <span>MUMBAI,</span>
        <span>INDIA</span>
      </div>

      <div className="hero-dev-intro relative mx-4 mt-32 h-[320px] max-w-2xl bg-[#f1f1f1] sm:mx-auto md:h-[400px]">
        <div className="absolute bottom-4 left-8 space-y-4 md:left-10">
          {["FRONTEND", "BACKEND", "DEPLOYMENT"].map((skill) => (
            <p key={skill} className="skill aldo origin-top text-xl leading-7 md:text-3xl">
              {skill}
            </p>
          ))}
        </div>
        <div className="hero-img absolute bottom-0 right-3 h-[125%] w-[52%] origin-top overflow-hidden md:right-5 md:w-[402px] md:max-w-[60%]">
          <img
            src={asset("placeholder-person.svg")}
            alt="John Doe"
            className="img h-full w-full origin-center object-cover object-top"
          />
        </div>
      </div>

      <p className="spline mx-auto max-w-xl px-4 py-12 text-center text-lg font-light capitalize md:text-xl">
        I’m an experienced web developer who creates memorable web experiences
        for brands of all sizes
      </p>

      <div className="space-y-12 px-4 pb-16 md:px-8">
        {PROJECTS.length > 0 && (
          <a
            href="#work"
            onClick={(e) => {
              e.preventDefault();
              lenis?.scrollTo("#work");
            }}
            className="work-link spline block text-right"
          >
            <span className="flex items-center justify-end gap-4 text-lg 3xl:text-3xl">
              RECENT WORK <ArrowDownRight className="arrow" />
            </span>
            <span className="impact block text-xl 3xl:text-4xl">{PROJECTS[0].title}</span>
          </a>
        )}
        <a href={`mailto:${EMAIL}`} className="work-link spline block">
          <span className="flex items-center gap-4 text-lg 3xl:text-3xl">
            Available For Work <ArrowDownRight className="arrow" />
          </span>
          <span className="impact block break-all text-xl underline 3xl:text-4xl">{EMAIL}</span>
        </a>
      </div>
    </div>
  );
};

export default Hero;
