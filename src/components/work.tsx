import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ArrowUpRight } from "lucide-react";
import SectionTitle from "./section-title";
import useReveal from "./use-reveal";
import startFluid from "./fluid";
import createLiquidImage from "./liquid-image";
import { PROJECTS } from "../data/content";

const Work = () => {
  const ref = useReveal();
  const previewRef = useRef(null);
  const moveRef = useRef<any>(null);
  const fluidRef = useRef<HTMLDivElement>(null);
  const liquidRef = useRef<any>(null);
  const fluidControl = useRef<any>(null);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const options = { duration: 0.5, ease: "power3.out" };
    moveRef.current = {
      x: gsap.quickTo(previewRef.current, "x", options),
      y: gsap.quickTo(previewRef.current, "y", options),
    };
  }, []);

  useEffect(() => {
    liquidRef.current = createLiquidImage(previewRef.current!, PROJECTS.map((p) => p.image));
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fluid = still ? undefined : startFluid(ref.current!, fluidRef.current!);
    fluidControl.current = fluid;
    return () => {
      fluid?.stop();
      liquidRef.current?.destroy();
    };
  }, []);

  useEffect(() => {
    liquidRef.current?.show(active);
    fluidControl.current?.hover(active);
  }, [active]);

  // Keep the preview beside the cursor. `jump` places it without gliding in.
  const follow = (event: React.MouseEvent, jump = false) => {
    const x = Math.min(event.clientX + 30, window.innerWidth - 400);
    const y = event.clientY - 120;
    if (jump) gsap.set(previewRef.current, { x, y });
    liquidRef.current?.push(event.movementX, event.movementY);
    moveRef.current?.x(x, jump ? x : undefined);
    moveRef.current?.y(y, jump ? y : undefined);
  };

  return (
    <section ref={ref} id="work" className="relative overflow-hidden px-4 py-24 md:px-8 md:py-32">
      <div ref={fluidRef} aria-hidden="true" className="pointer-events-none absolute inset-0" />
      <div data-fluid className="relative">
        <SectionTitle>WORK</SectionTitle>
      </div>
      <ul className="relative border-t border-black" onMouseLeave={() => setActive(null)}>
        {PROJECTS.map((project, i) => (
          <li key={project.slug} className="wipe border-b border-black">
            <a
              href={`#/work/${project.slug}`}
              className="work-link flex flex-wrap items-center gap-6 py-10"
              onMouseEnter={(e) => {
                if (active === null) follow(e, true);
                setActive(i);
              }}
              onMouseMove={follow}
            >
              <span data-fluid className="spline text-lg">{String(i + 1).padStart(2, "0")}</span>
              <h3 data-fluid className="reveal impact min-w-0 flex-1 text-4xl md:text-6xl">{project.title}</h3>
              <ArrowUpRight className="arrow shrink-0" size={40} />
            </a>
          </li>
        ))}
      </ul>

      <div
        ref={previewRef}
        aria-hidden="true"
        className="project-preview pointer-events-none fixed left-0 top-0 z-30 h-60 w-[360px] overflow-hidden transition-[clip-path] duration-500"
        style={{ clipPath: active === null ? "inset(0 0 100% 0)" : "inset(0 0 0% 0)" }}
      >
        {PROJECTS.map((project, i) => (
          <img
            key={project.slug}
            src={project.image}
            alt=""
            className={`absolute inset-0 h-full w-full object-cover transition duration-500 ${
              active === i ? "scale-100 opacity-100" : "scale-[1.15] opacity-0"
            }`}
          />
        ))}
      </div>
    </section>
  );
};

export default Work;
