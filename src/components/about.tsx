import React, { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/all";
import Lenis from "lenis";
gsap.registerPlugin(ScrollTrigger);
gsap.registerPlugin(SplitText);

const About = ({ progress }: any) => {
  useEffect(() => {
    if (progress === 100) {
      const lenis = new Lenis();

      // Synchronize Lenis scrolling with GSAP's ScrollTrigger plugin
      lenis.on("scroll", ScrollTrigger.update);

      // Add Lenis's requestAnimationFrame (raf) method to GSAP's ticker
      // This ensures Lenis's smooth scroll animation updates on each GSAP tick
      gsap.ticker.add((time) => {
        lenis.raf(time * 1000); // Convert time from seconds to milliseconds
      });

      // Disable lag smoothing in GSAP to prevent any delay in scroll animations
      gsap.ticker.lagSmoothing(0);

      let split = new SplitText(".about-text", { type: "words,chars" });
      let chars = split.chars;
      let abtTL = gsap.timeline({
        scrollTrigger: {
          trigger: "#scroll",
          start: "top 40%",
          end: "bottom 90%",

          scrub: true,
        },
      });
  
      abtTL.from(chars, {
        // opacity: 0,
        y: -220,
        stagger: {
          each: 0.1, // delay between each char
          from: "center", // start from center and move outward
        },
        duration: 2,
        delay: 1,
        ease: "power4.out",
      });
      abtTL.from("#img_me", {
        clipPath: "inset(0 0 100% 0)",

        delay: 3,
        duration: 3,
        ease: "power4.out",
      });
      abtTL.from(".aboutt-intro", {
        y: 100,
  
        delay: 3,
        duration: 1,
      
        ease: "power4.out",
      });
    }
  }, [progress]);
  return (
    <div id="scroll" className="my-10 bg-white">
      <section className="px-8 pb-8 pt-[30rem] overflow-hidden">
        <div className="overflow-hidden">
          <h1 className="text-center about-text font-bold impact text-[10rem] text-black">
            ABOUT ME
          </h1>
        </div>
      </section>
      <div id="otherID" className="bg-black text-white p-8">
        <div className="mx-auto my-8 p-10 max-w-[800px]">
          <div className="h-[450px] w-[350px]">
            <img
              src="/rohit.jpg"
              alt="Rohit"
              id="img_me"
              className="object-cover object-top h-full w-full"
            />
          </div>
          <div className="about-me-info my-8 w-full space-y-2">
            <p className="text-3xl spline w-[50%] text-center">
              <span className="aboutt-intro">HELLO!</span>
            </p>
            <p className="text-3xl w-[50%] text-center spline">
              <span className="aboutt-intro">I'M ROHIT KHATRI</span>
              
            </p>

            <div className="my-10">
              <p className="text-2xl  spline font-light max-w-3xl text-center leading-[1.7em]">
                <span className="aboutt-intro">I'm a passionate web developer based in Mumbai, </span> <span className="aboutt-intro">India. I
                specialize in creating dynamic and</span> <span className="aboutt-intro">beautiful websites with 2
                years of experience.</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
