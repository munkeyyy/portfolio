import React, { useEffect } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/all";
import { ref } from "process";
import { ArrowDownRight } from "lucide-react";
gsap.registerPlugin(SplitText);
const Hero = ({ progress }: any) => {
  
  useEffect(() => {
    let split = new SplitText(".hero-text", { type: "words,chars" });
    let chars = split.chars; //an array of all the divs that wrap each character
    if (progress === 100) {
      gsap.from(chars, {
        opacity: 0,
        y: -400,
        stagger: {
          each: 0.1, // delay between each char
          from: "center", // start from center and move outward
        },
        duration: 2,
        delay: 2,
        ease: "power4.out",
      });

      gsap.from(".hero-subtitle", {
        opacity: 0,
        y: 50,
        duration: 1,
        delay: 4,
        ease: "power4.out",
      });
      gsap.to(".hero-dev-intro", {
        opacity: 1,
        delay: 2,
        ease: "power3.in",
      });
      gsap.from(".aldo", {
        scaleY: 0,
        stagger: 0.5,
        delay: 2,
        duration: 0.5,
        ease: "power4.out",
      });
      gsap.from(".hero-img", {
        clipPath: "inset(0 0 100% 0)",

        delay: 3,
        duration: 0.5,
        ease: "power4.out",
      });
      gsap.from(".img", {
        scale: 1.15,

        delay: 3,

        ease: "back.inOut+",
      });
    }
  }, [progress]);
  return (
    <div className="hero  items-center justify-center h-full flex bg-white">
      <section className=" h-full w-full py-40  bg-white ">
        <h1 className="hero-text text-[9.5rem] 3xl:text-[12rem] text-center impact text-black font-medium leading-[1] tracking-tight relative z-10">
          CREATIVE WEB DEVELOPER
        </h1>
        <div className="bg-white">
        <div className="hero-dev-intro bg-[#f1f1f1] mx-auto mt-18   w-2xl  h-[400px] relative">
          <div className="space-y-4 pt-[17rem] pb-2 pl-10">
            <p className="text-3xl origin-top skill aldo text-black font-normal leading-7 max-w-3xl">
              FRONTEND
            </p>
            <p className="text-3xl origin-top skill aldo text-black font-normal leading-7 max-w-3xl">
              BACKEND
            </p>
            <p className="text-3xl origin-top skill aldo text-black font-normal leading-7 max-w-3xl">
              DEPLOYMENT
            </p>
          </div>
          <div className="hero-img origin-top h-[500px] w-[402px] absolute right-5  bottom-0  overflow-hidden ">
            <img
              src="/rohit.jpg"
              alt="Rohit Khatri"
              className="img  object-cover origin-center h-full w-full object-top"
            />
          </div>
        </div>
        </div>
        <div className="hero-subtitle text-base 3xl:text-lg impact text-black font-medium  flex items-center gap-5 justify-end mt-2 absolute top-[19rem] 3xl:top-[22rem] right-[1rem] 3xl:right-[2.5rem]">
          <span className="tracking-[0.6em] 3xl:tracking-[0.8em]">BASED</span>
          <span className="tracking-[0.6em] 3xl:tracking-[0.8em]">IN</span>
          <span className="tracking-[0.6em] 3xl:tracking-[0.8em]">MUMBAI</span>

          <span className="tracking-[0.6em] 3xl:tracking-[0.8em]">INDIA</span>
        </div>
        <div className="pt-10 3xl:mt-20 pb-10 flex items-center justify-center bg-white">
          <p className="spline text-center text-black capitalize text-xl w-xl font-light">
            I’m experienced web developer, who develops memorable web
            experiences for brands OF ALL SIZES
          </p>
        </div>
        <div className="recent-works py-10 px-8 bg-white">
          <a href="#" className="spline text-lg 3xl:text-2xl  font-thin text-black work-link">
            <div className='flex items-center justify-end gap-4'>
              <p className='text-lg 3xl:text-3xl'> RECENT WORK </p>
              <ArrowDownRight className='arrow' />
            </div>

            <h3 className="impact text-xl 3xl:text-4xl text-black text-right">ALLIED CONSUMER GOODS</h3>
          </a>
        </div>
        <div className="recent-works py-10 bg-white px-8">
          <a href="mailto:khatrirohit198@gmail.com" className="spline text-lg 3xl:text-2xl  font-thin text-black work-link">
            <div className='flex items-center justify-start gap-4'>
              <p className='text-lg 3xl:text-3xl'> Avaliable For Work </p>
              <ArrowDownRight className='arrow' />
            </div>

            <h3 className="impact text-xl 3xl:text-4xl text-black text-left underline work-link">khatrirohit198@gmail.com</h3>
          </a>
        </div>
      </section>
    </div>
  );
};

export default Hero;
