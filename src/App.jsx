import React, { useRef, useEffect, useState } from "react";
import gsap from "gsap";

import { ScrollSmoother } from "gsap/ScrollSmoother";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollSmoother, ScrollTrigger);
import Hero from "./components/hero";
import About from "./components/about";
import ReactLenis, { useLenis } from "lenis/react";
function App() {
  const lenis = useLenis((lenis) => {
    // called every scroll
    console.log(lenis);
  });
  let mm = gsap.matchMedia();
  const [progress, setProgress] = useState(0);
  const compRef = useRef(null);

  useEffect(() => {
    if (progress === 100) {
      compRef.current && (compRef.current.style.display = "block");

      gsap.to(".load", {
        duration: 0.5,
        height: "100%",

        backgroundColor: "#f6f6f7",
        ease: "power2.out",
        onComplete: () => {
          // ✅ setup matchMedia only once
          const mm = gsap.matchMedia();

          mm.add("(max-width:1540px)", () => {
            gsap.to(".logo", {
              duration: 1,
              scale: 0.9,
              x: -750,
              y: 20,
              ease: "power2.inOut",
              onComplete: () => {
                gsap.to(".nav-links", {
                  duration: 1,
                  opacity: 1,
                  ease: "power3.inOut",
                });
              },
            });
          });

          mm.add("(min-width:1541px)", () => {
            gsap.to(".logo", {
              duration: 1,
              scale: 0.9,
              x: -900,
              y: 20,
              ease: "power2.inOut",
              onComplete: () => {
                gsap.to(".nav-links", {
                  duration: 1,
                  opacity: 1,
                  ease: "power3.inOut",
                });
              },
            });
          });

          gsap.to(".percent", {
            duration: 1,
            scale: 0.9,
            y: 100,
            opacity: 0,
            ease: "power2.inOut",
          });

          // ❌ don't call mm.revert() here, unless unmounting
        },
      });

      // cleanup on unmount
      return () => mm.revert();
    }
  }, [progress]);

  useEffect(() => {
    // Simulate loading progress
    let interval = setInterval(() => {
      setProgress((prev) => {
        if (prev < 100) return prev + 1;
        clearInterval(interval);
        return 100;
      });
    }, 50);
    return () => clearInterval(interval);
  }, []);

  // Calculate how much of the text should be revealed based on progress
  // Start animating clipWidth only when progress >= 50
  const [clipWidth, setClipWidth] = useState(0);

  useEffect(() => {
    if (progress >= 50) {
      setClipWidth((300 * (progress - 50)) / 50); // Animate from 0 to 300 as progress goes from 50 to 100
    } else {
      setClipWidth(0);
    }
  }, [progress]);

  useEffect(() => {
    // Select all links with class "link"
    const links = document.querySelectorAll(".link");

    links.forEach((link) => {
      const originalLetters = link.querySelectorAll(".original span");
      const cloneLetters = link.querySelectorAll(".clone span");
      // console.log(originalLetters,"OG")
      // console.log(cloneLetters,"CL")
      // hover animations for THIS link only
      link.addEventListener("mouseenter", () => {
        console.log(originalLetters, "OG");
        gsap.to(originalLetters, {
          translateY: -100,
          duration: 0.5,
          ease: "power3.out",
          stagger: 0.05,
        });
        gsap.to(cloneLetters, {
          translateY: 0,
          duration: 0.5,
          delay: 0.1,
          ease: "power3.out",
          stagger: 0.05,
        });
      });

      link.addEventListener("mouseleave", () => {
        gsap.to(originalLetters, {
          translateY: 0,
          duration: 0.5,
          ease: "power3.in",
          stagger: 0.05,
        });
        gsap.to(cloneLetters, {
          translateY: 100,
          duration: 0.5,
          delay: 0.1,

          ease: "power3.in",
          stagger: 0.05,
        });
      });
    });
  }, []);

  return (
    <ReactLenis root>

        <div className="">
      <div
        className="absolute top-1/2 translate-y-[-50%] bg-[rgba(23,241,3,0.88)] transition load "
        style={{ width: `${progress}%`, height: "150px" }}
      >
          <div ref={compRef} className="hidden h-full bg-white">
            <Hero progress={progress} />
            <About progress={progress} />
          </div>
        
      </div>
      <div className="text-white font-bold text-lg mb-4 flex items-center justify-center w-full">
        <div className="relative translate-x-[-250px] translate-y-[400px] scale-[2] logo">
          {/* Background text - always visible in gray */}
          <svg
            width="300"
            height="58"
            viewBox="0 0 300 58"
            xmlns="http://www.w3.org/2000/svg"
            className="absolute top-0 left-0"
          >
            <g
              transform="translate(0.000000,58.000000) scale(0.100000,-0.100000)"
              fill="#ffffff"
              stroke="none"
            >
              <path
                d="M505 570 c-126 -20 -265 -75 -372 -148 -147 -99 -174 -201 -64 -232
47 -13 198 -13 206 0 4 6 -26 10 -82 10 -201 0 -229 50 -96 170 126 112 367
197 536 188 103 -5 150 -28 155 -74 2 -25 -4 -37 -33 -63 -43 -37 -128 -82
-233 -121 -42 -15 -85 -32 -96 -36 -18 -7 -18 -6 -1 19 9 15 15 32 12 39 -2 7
-12 -4 -22 -24 -21 -43 -26 -45 -62 -21 -26 17 -26 17 -21 -2 4 -11 12 -34 19
-52 11 -28 11 -37 -4 -68 -20 -42 -22 -68 -4 -63 6 3 18 24 25 49 29 98 14 96
167 17 74 -38 141 -68 148 -65 11 4 -183 109 -240 130 -35 13 -28 22 35 41 99
32 256 111 295 150 58 57 45 118 -30 147 -39 15 -169 19 -238 9z"
              />
              <path
                d="M2141 494 c-95 -47 -175 -83 -177 -81 -3 2 3 20 11 40 20 47 19 82
-2 103 -40 40 -210 -12 -325 -100 -55 -42 -108 -119 -108 -157 0 -49 91 -99
180 -99 44 0 16 18 -37 25 -145 18 -162 89 -46 195 78 71 190 123 267 124 58
1 61 0 64 -25 2 -14 -5 -47 -15 -73 -18 -48 -19 -49 -100 -78 -46 -16 -83 -33
-83 -38 0 -4 16 -18 35 -31 19 -13 37 -32 40 -41 3 -9 -8 -44 -25 -77 -34 -69
-38 -94 -12 -89 21 4 75 106 68 131 -4 15 59 157 69 157 2 0 36 -37 76 -82
146 -167 272 -298 286 -298 8 0 -14 30 -48 66 -35 36 -66 69 -67 75 -6 16 121
169 140 169 4 0 8 -14 8 -31 0 -62 33 -86 76 -55 13 10 23 11 31 4 9 -7 20 -6
36 5 21 14 24 14 35 -4 16 -24 37 -24 72 1 l29 20 -35 -81 c-46 -105 -35 -117
12 -13 20 43 57 123 82 178 l47 98 112 -5 c62 -3 115 -2 118 2 6 10 -186 24
-208 15 -22 -8 -22 -4 7 47 14 24 22 47 19 52 -3 6 -18 -14 -34 -44 -21 -42
-32 -54 -50 -55 -13 0 -72 -1 -131 -2 -70 -1 -108 -6 -108 -13 0 -7 38 -8 125
-3 69 4 125 4 125 2 0 -3 -13 -34 -29 -70 -32 -69 -88 -128 -122 -128 -19 0
-20 4 -15 36 7 35 -5 64 -26 64 -5 0 -31 -23 -58 -51 -61 -63 -83 -63 -90 1
-8 69 -29 66 -102 -18 -21 -23 -38 -40 -38 -36 0 3 34 73 75 155 41 83 75 152
75 155 0 38 -101 -151 -170 -319 -13 -31 -27 -56 -30 -55 -3 2 -46 48 -96 103
-49 55 -96 105 -104 112 -13 10 -7 15 35 33 106 45 325 154 325 162 0 13 -7
10 -189 -78z m-248 -174 c-24 -46 -43 -64 -43 -40 0 6 -14 19 -30 29 l-31 18
53 20 c78 30 80 29 51 -27z m627 -22 c0 -14 -40 -58 -52 -58 -15 0 -8 23 14
47 24 25 38 29 38 11z m-681 -148 c-31 -55 -35 -43 -7 22 14 32 24 46 26 36 2
-10 -7 -36 -19 -58z"
              />
              <path
                d="M1369 498 c-19 -42 -29 -53 -49 -53 -14 -1 -73 -2 -132 -3 -69 -1
-108 -6 -108 -13 0 -7 40 -8 131 -3 l131 7 -36 -71 c-34 -68 -89 -122 -123
-122 -16 0 -17 42 -1 58 6 6 9 15 5 18 -4 4 -25 -14 -48 -39 -47 -54 -79 -62
-79 -19 0 44 -11 72 -28 72 -9 0 -37 -22 -64 -50 -26 -27 -48 -47 -48 -44 0 3
32 69 70 145 39 77 70 144 70 149 0 30 -21 -3 -74 -115 -53 -113 -62 -126 -93
-136 -43 -14 -63 -6 -63 26 0 18 -5 25 -18 25 -27 0 -52 -32 -59 -72 -7 -49
13 -60 44 -24 19 23 33 28 72 30 l48 1 -29 -64 c-16 -35 -26 -66 -23 -69 3 -3
6 -3 8 -1 2 2 27 37 56 77 49 67 84 102 103 102 5 0 8 -17 8 -38 0 -63 38 -82
79 -38 23 24 23 24 43 4 19 -19 19 -19 54 1 45 27 47 26 30 -7 -41 -80 -64
-142 -52 -142 6 0 18 17 25 37 8 20 42 98 78 172 l63 134 115 -6 c63 -3 115
-2 115 2 0 10 -182 23 -204 15 -21 -8 -20 -1 4 46 21 42 25 60 12 60 -5 0 -19
-24 -33 -52z m-559 -207 c0 -10 -9 -29 -20 -42 l-19 -24 -1 23 c0 24 20 62 32
62 5 0 8 -9 8 -19z"
              />
              <path
                d="M2775 328 c-14 -18 -23 -25 -19 -15 3 9 2 17 -3 17 -11 0 -69 -118
-61 -125 3 -3 29 26 59 65 47 62 54 68 61 50 8 -21 33 -27 43 -10 3 6 -1 10
-10 10 -9 0 -19 9 -22 20 -7 28 -17 25 -48 -12z"
              />
              <path
                d="M2871 290 c-11 -34 -7 -56 14 -64 19 -7 115 43 115 59 0 10 -16 4
-50 -17 -36 -22 -54 -28 -61 -21 -8 8 -8 17 0 31 13 25 14 42 2 42 -5 0 -14
-14 -20 -30z"
              />
            </g>
          </svg>

          {/* Foreground text - clipped to show progress */}
          <div
            className="absolute top-0 left-0  overflow-hidden transition-all duration-100 ease-out"
            style={{ width: `${clipWidth}px`, mixBlendMode: "difference" }}
          >
            <svg
              width="300"
              height="58"
              viewBox="0 0 300 58"
              xmlns="http://www.w3.org/2000/svg"
            >
              <g
                transform="translate(0.000000,58.000000) scale(0.100000,-0.100000)"
                fill="url(#textGradient)"
                stroke="none"
              >
                <path
                  d="M505 570 c-126 -20 -265 -75 -372 -148 -147 -99 -174 -201 -64 -232
47 -13 198 -13 206 0 4 6 -26 10 -82 10 -201 0 -229 50 -96 170 126 112 367
197 536 188 103 -5 150 -28 155 -74 2 -25 -4 -37 -33 -63 -43 -37 -128 -82
-233 -121 -42 -15 -85 -32 -96 -36 -18 -7 -18 -6 -1 19 9 15 15 32 12 39 -2 7
-12 -4 -22 -24 -21 -43 -26 -45 -62 -21 -26 17 -26 17 -21 -2 4 -11 12 -34 19
-52 11 -28 11 -37 -4 -68 -20 -42 -22 -68 -4 -63 6 3 18 24 25 49 29 98 14 96
167 17 74 -38 141 -68 148 -65 11 4 -183 109 -240 130 -35 13 -28 22 35 41 99
32 256 111 295 150 58 57 45 118 -30 147 -39 15 -169 19 -238 9z"
                />
                <path
                  d="M2141 494 c-95 -47 -175 -83 -177 -81 -3 2 3 20 11 40 20 47 19 82
-2 103 -40 40 -210 -12 -325 -100 -55 -42 -108 -119 -108 -157 0 -49 91 -99
180 -99 44 0 16 18 -37 25 -145 18 -162 89 -46 195 78 71 190 123 267 124 58
1 61 0 64 -25 2 -14 -5 -47 -15 -73 -18 -48 -19 -49 -100 -78 -46 -16 -83 -33
-83 -38 0 -4 16 -18 35 -31 19 -13 37 -32 40 -41 3 -9 -8 -44 -25 -77 -34 -69
-38 -94 -12 -89 21 4 75 106 68 131 -4 15 59 157 69 157 2 0 36 -37 76 -82
146 -167 272 -298 286 -298 8 0 -14 30 -48 66 -35 36 -66 69 -67 75 -6 16 121
169 140 169 4 0 8 -14 8 -31 0 -62 33 -86 76 -55 13 10 23 11 31 4 9 -7 20 -6
36 5 21 14 24 14 35 -4 16 -24 37 -24 72 1 l29 20 -35 -81 c-46 -105 -35 -117
12 -13 20 43 57 123 82 178 l47 98 112 -5 c62 -3 115 -2 118 2 6 10 -186 24
-208 15 -22 -8 -22 -4 7 47 14 24 22 47 19 52 -3 6 -18 -14 -34 -44 -21 -42
-32 -54 -50 -55 -13 0 -72 -1 -131 -2 -70 -1 -108 -6 -108 -13 0 -7 38 -8 125
-3 69 4 125 4 125 2 0 -3 -13 -34 -29 -70 -32 -69 -88 -128 -122 -128 -19 0
-20 4 -15 36 7 35 -5 64 -26 64 -5 0 -31 -23 -58 -51 -61 -63 -83 -63 -90 1
-8 69 -29 66 -102 -18 -21 -23 -38 -40 -38 -36 0 3 34 73 75 155 41 83 75 152
75 155 0 38 -101 -151 -170 -319 -13 -31 -27 -56 -30 -55 -3 2 -46 48 -96 103
-49 55 -96 105 -104 112 -13 10 -7 15 35 33 106 45 325 154 325 162 0 13 -7
10 -189 -78z m-248 -174 c-24 -46 -43 -64 -43 -40 0 6 -14 19 -30 29 l-31 18
53 20 c78 30 80 29 51 -27z m627 -22 c0 -14 -40 -58 -52 -58 -15 0 -8 23 14
47 24 25 38 29 38 11z m-681 -148 c-31 -55 -35 -43 -7 22 14 32 24 46 26 36 2
-10 -7 -36 -19 -58z"
                />
                <path
                  d="M1369 498 c-19 -42 -29 -53 -49 -53 -14 -1 -73 -2 -132 -3 -69 -1
-108 -6 -108 -13 0 -7 40 -8 131 -3 l131 7 -36 -71 c-34 -68 -89 -122 -123
-122 -16 0 -17 42 -1 58 6 6 9 15 5 18 -4 4 -25 -14 -48 -39 -47 -54 -79 -62
-79 -19 0 44 -11 72 -28 72 -9 0 -37 -22 -64 -50 -26 -27 -48 -47 -48 -44 0 3
32 69 70 145 39 77 70 144 70 149 0 30 -21 -3 -74 -115 -53 -113 -62 -126 -93
-136 -43 -14 -63 -6 -63 26 0 18 -5 25 -18 25 -27 0 -52 -32 -59 -72 -7 -49
13 -60 44 -24 19 23 33 28 72 30 l48 1 -29 -64 c-16 -35 -26 -66 -23 -69 3 -3
6 -3 8 -1 2 2 27 37 56 77 49 67 84 102 103 102 5 0 8 -17 8 -38 0 -63 38 -82
79 -38 23 24 23 24 43 4 19 -19 19 -19 54 1 45 27 47 26 30 -7 -41 -80 -64
-142 -52 -142 6 0 18 17 25 37 8 20 42 98 78 172 l63 134 115 -6 c63 -3 115
-2 115 2 0 10 -182 23 -204 15 -21 -8 -20 -1 4 46 21 42 25 60 12 60 -5 0 -19
-24 -33 -52z m-559 -207 c0 -10 -9 -29 -20 -42 l-19 -24 -1 23 c0 24 20 62 32
62 5 0 8 -9 8 -19z"
                />
                <path
                  d="M2775 328 c-14 -18 -23 -25 -19 -15 3 9 2 17 -3 17 -11 0 -69 -118
-61 -125 3 -3 29 26 59 65 47 62 54 68 61 50 8 -21 33 -27 43 -10 3 6 -1 10
-10 10 -9 0 -19 9 -22 20 -7 28 -17 25 -48 -12z"
                />
                <path
                  d="M2871 290 c-11 -34 -7 -56 14 -64 19 -7 115 43 115 59 0 10 -16 4
-50 -17 -36 -22 -54 -28 -61 -21 -8 8 -8 17 0 31 13 25 14 42 2 42 -5 0 -14
-14 -20 -30z"
                />
              </g>

              <defs>
                <linearGradient
                  id="textGradient"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="0%"
                >
                  <stop offset="0%" stopColor="#eee" />
                  <stop offset="50%" stopColor="#eee" />
                  <stop offset="100%" stopColor="#eee" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>
        <div className="h-[50px] flex absolute bottom-5 left-5 overflow-clip">
          <p className=" aldo text-6xl  bg-clip-text bg-transparent percent">
            {progress} %
          </p>
        </div>

        <div className="flex items-center  justify-center gap-20 absolute top-10 w-full opacity-0 nav-links spline z-[99] mix-blend-difference">
          <a
            href="#"
            style={{ textDecoration: "none", color: "white" }}
            className="text-white text-lg 3xl:text-2xl font-semibold flex flex-col link"
          >
            <span className="original">
              <span
                style={{
                  translate: "none",
                  rotate: "none",
                  scale: "none",
                  transform: "translate(0px, 0px)",
                }}
              >
                A
              </span>
              <span
                style={{
                  translate: "none",
                  rotate: "none",
                  scale: "none",
                  transform: "translate(0px, 0px)",
                }}
              >
                B
              </span>
              <span
                style={{
                  translate: "none",
                  rotate: "none",
                  scale: "none",
                  transform: "translate(0px, 0px)",
                }}
              >
                O
              </span>
              <span
                style={{
                  translate: "none",
                  rotate: "none",
                  scale: "none",
                  transform: "translate(0px, 0px)",
                }}
              >
                U
              </span>
              <span
                style={{
                  translate: "none",
                  rotate: "none",
                  scale: "none",
                  transform: "translate(0px, 0px)",
                }}
              >
                T
              </span>
            </span>
            <span className="clone">
              <span
                style={{
                  translate: "none",
                  rotate: "none",
                  scale: "none",
                  transform: "translate(0px, 0px)",
                }}
              >
                A
              </span>
              <span
                style={{
                  translate: "none",
                  rotate: "none",
                  scale: "none",
                  transform: "translate(0px, 0px)",
                }}
              >
                B
              </span>
              <span
                style={{
                  translate: "none",
                  rotate: "none",
                  scale: "none",
                  transform: "translate(0px, 0px)",
                }}
              >
                O
              </span>
              <span
                style={{
                  translate: "none",
                  rotate: "none",
                  scale: "none",
                  transform: "translate(0px, 0px)",
                }}
              >
                U
              </span>
              <span
                style={{
                  translate: "none",
                  rotate: "none",
                  scale: "none",
                  transform: "translate(0px, 0px)",
                }}
              >
                T
              </span>
            </span>
          </a>
          <a
            href="#"
            style={{ textDecoration: "none", color: "white" }}
            className="text-white text-lg 3xl:text-2xl font-semibold flex flex-col link"
          >
            <span className="original">
              <span
                style={{
                  translate: "none",
                  rotate: "none",
                  scale: "none",
                  transform: "translate(0px, 0px)",
                }}
              >
                W
              </span>
              <span
                style={{
                  translate: "none",
                  rotate: "none",
                  scale: "none",
                  transform: "translate(0px, 0px)",
                }}
              >
                O
              </span>
              <span
                style={{
                  translate: "none",
                  rotate: "none",
                  scale: "none",
                  transform: "translate(0px, 0px)",
                }}
              >
                R
              </span>
              <span
                style={{
                  translate: "none",
                  rotate: "none",
                  scale: "none",
                  transform: "translate(0px, 0px)",
                }}
              >
                K
              </span>
            </span>
            <span className="clone">
              <span
                style={{
                  translate: "none",
                  rotate: "none",
                  scale: "none",
                  transform: "translate(0px, 0px)",
                }}
              >
                W
              </span>
              <span
                style={{
                  translate: "none",
                  rotate: "none",
                  scale: "none",
                  transform: "translate(0px, 0px)",
                }}
              >
                O
              </span>
              <span
                style={{
                  translate: "none",
                  rotate: "none",
                  scale: "none",
                  transform: "translate(0px, 0px)",
                }}
              >
                R
              </span>
              <span
                style={{
                  translate: "none",
                  rotate: "none",
                  scale: "none",
                  transform: "translate(0px, 0px)",
                }}
              >
                K
              </span>
            </span>
          </a>
          <a
            href="#"
            style={{ textDecoration: "none", color: "white" }}
            className="text-white text-lg 3xl:text-2xl font-semibold flex flex-col link"
          >
            <span className="original">
              <span
                style={{
                  translate: "none",
                  rotate: "none",
                  scale: "none",
                  transform: "translate(0px, 0px)",
                }}
              >
                S
              </span>
              <span
                style={{
                  translate: "none",
                  rotate: "none",
                  scale: "none",
                  transform: "translate(0px, 0px)",
                }}
              >
                E
              </span>
              <span
                style={{
                  translate: "none",
                  rotate: "none",
                  scale: "none",
                  transform: "translate(0px, 0px)",
                }}
              >
                R
              </span>
              <span
                style={{
                  translate: "none",
                  rotate: "none",
                  scale: "none",
                  transform: "translate(0px, 0px)",
                }}
              >
                V
              </span>
              <span
                style={{
                  translate: "none",
                  rotate: "none",
                  scale: "none",
                  transform: "translate(0px, 0px)",
                }}
              >
                I
              </span>
              <span
                style={{
                  translate: "none",
                  rotate: "none",
                  scale: "none",
                  transform: "translate(0px, 0px)",
                }}
              >
                C
              </span>
              <span
                style={{
                  translate: "none",
                  rotate: "none",
                  scale: "none",
                  transform: "translate(0px, 0px)",
                }}
              >
                E
              </span>
              <span
                style={{
                  translate: "none",
                  rotate: "none",
                  scale: "none",
                  transform: "translate(0px, 0px)",
                }}
              >
                S
              </span>
            </span>
            <span className="clone">
              <span
                style={{
                  translate: "none",
                  rotate: "none",
                  scale: "none",
                  transform: "translate(0px, 0px)",
                }}
              >
                S
              </span>
              <span
                style={{
                  translate: "none",
                  rotate: "none",
                  scale: "none",
                  transform: "translate(0px, 0px)",
                }}
              >
                E
              </span>
              <span
                style={{
                  translate: "none",
                  rotate: "none",
                  scale: "none",
                  transform: "translate(0px, 0px)",
                }}
              >
                R
              </span>
              <span
                style={{
                  translate: "none",
                  rotate: "none",
                  scale: "none",
                  transform: "translate(0px, 0px)",
                }}
              >
                V
              </span>
              <span
                style={{
                  translate: "none",
                  rotate: "none",
                  scale: "none",
                  transform: "translate(0px, 0px)",
                }}
              >
                I
              </span>
              <span
                style={{
                  translate: "none",
                  rotate: "none",
                  scale: "none",
                  transform: "translate(0px, 0px)",
                }}
              >
                C
              </span>
              <span
                style={{
                  translate: "none",
                  rotate: "none",
                  scale: "none",
                  transform: "translate(0px, 0px)",
                }}
              >
                E
              </span>
              <span
                style={{
                  translate: "none",
                  rotate: "none",
                  scale: "none",
                  transform: "translate(0px, 0px)",
                }}
              >
                S
              </span>
            </span>
          </a>
          <a
            href="#"
            style={{ textDecoration: "none", color: "white" }}
            className="text-white text-lg 3xl:text-2xl font-semibold flex flex-col link"
          >
            <span className="original">
              <span
                style={{
                  translate: "none",
                  rotate: "none",
                  scale: "none",
                  transform: "translate(0px, 0px)",
                }}
              >
                C
              </span>
              <span
                style={{
                  translate: "none",
                  rotate: "none",
                  scale: "none",
                  transform: "translate(0px, 0px)",
                }}
              >
                O
              </span>
              <span
                style={{
                  translate: "none",
                  rotate: "none",
                  scale: "none",
                  transform: "translate(0px, 0px)",
                }}
              >
                N
              </span>
              <span
                style={{
                  translate: "none",
                  rotate: "none",
                  scale: "none",
                  transform: "translate(0px, 0px)",
                }}
              >
                N
              </span>
              <span
                style={{
                  translate: "none",
                  rotate: "none",
                  scale: "none",
                  transform: "translate(0px, 0px)",
                }}
              >
                E
              </span>
              <span
                style={{
                  translate: "none",
                  rotate: "none",
                  scale: "none",
                  transform: "translate(0px, 0px)",
                }}
              >
                C
              </span>
              <span
                style={{
                  translate: "none",
                  rotate: "none",
                  scale: "none",
                  transform: "translate(0px, 0px)",
                }}
              >
                T
              </span>
            </span>
            <span className="clone">
              <span
                style={{
                  translate: "none",
                  rotate: "none",
                  scale: "none",
                  transform: "translate(0px, 0px)",
                }}
              >
                C
              </span>
              <span
                style={{
                  translate: "none",
                  rotate: "none",
                  scale: "none",
                  transform: "translate(0px, 0px)",
                }}
              >
                O
              </span>
              <span
                style={{
                  translate: "none",
                  rotate: "none",
                  scale: "none",
                  transform: "translate(0px, 0px)",
                }}
              >
                N
              </span>
              <span
                style={{
                  translate: "none",
                  rotate: "none",
                  scale: "none",
                  transform: "translate(0px, 0px)",
                }}
              >
                N
              </span>
              <span
                style={{
                  translate: "none",
                  rotate: "none",
                  scale: "none",
                  transform: "translate(0px, 0px)",
                }}
              >
                E
              </span>
              <span
                style={{
                  translate: "none",
                  rotate: "none",
                  scale: "none",
                  transform: "translate(0px, 0px)",
                }}
              >
                C
              </span>
              <span
                style={{
                  translate: "none",
                  rotate: "none",
                  scale: "none",
                  transform: "translate(0px, 0px)",
                }}
              >
                T
              </span>
            </span>
          </a>
        </div>
      </div>
    </div>
    </ReactLenis>
  );
}

export default App;
