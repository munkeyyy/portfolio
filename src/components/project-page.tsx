import React, { useEffect } from "react";
import gsap from "gsap";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import useReveal from "./use-reveal";
import { PROJECTS } from "../data/content";

const ProjectPage = ({ slug }: { slug: string }) => {
  const ref = useReveal();
  const index = PROJECTS.findIndex((p) => p.slug === slug);
  const project: any = PROJECTS[index];
  const next = PROJECTS[(index + 1) % PROJECTS.length];

  // Parallax: the picture is taller than its frame and drifts down inside it as
  // the page scrolls, so it trails behind. `scrub` adds a short catch-up delay.
  useEffect(() => {
    const scope = ref.current!;
    const mm = gsap.matchMedia(scope);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        ".parallax-image",
        { yPercent: -12 },
        {
          yPercent: 12,
          ease: "none",
          scrollTrigger: {
            trigger: ".parallax-frame",
            start: "top bottom",
            end: "bottom top",
            scrub: 0.8,
          },
        }
      );
    });
    return () => mm.revert();
  }, []);

  return (
    <article ref={ref} className="min-h-screen px-4 pb-24 pt-28 md:px-8 md:pt-36">
      <a href="#/" className="work-link spline inline-flex items-center gap-3">
        <ArrowLeft size={20} /> BACK TO WORK
      </a>
      <div className="mt-8 overflow-hidden">
        <h1 className="split-title impact text-[clamp(3rem,10vw,9rem)] font-bold leading-none">
          {project.title}
        </h1>
      </div>

      <div className="parallax-frame wipe relative mt-10 h-[min(75vh,66vw)] overflow-hidden">
        <img
          src={project.image}
          alt={project.title}
          className="parallax-image absolute -top-[18%] h-[136%] w-full object-cover"
        />
      </div>

      <div className="mt-16 grid gap-12 md:grid-cols-[1fr_2fr]">
        <dl className="reveal spline space-y-6">
          {[
            ["Role", project.role],
            ["Year", project.year],
            ["Stack", project.tags?.join(" / ")],
          ]
            .filter(([, value]) => value)
            .map(([label, value]) => (
              <div key={label}>
                <dt className="text-sm uppercase">{label}</dt>
                <dd className="text-xl">{value}</dd>
              </div>
            ))}
        </dl>
        <div className="spline space-y-6 font-light">
          {project.summary && <p className="reveal text-2xl md:text-3xl">{project.summary}</p>}
          {project.details?.map((text: string) => (
            <p key={text} className="reveal text-lg leading-relaxed">
              {text}
            </p>
          ))}
          {project.url && (
            <a href={project.url} target="_blank" rel="noreferrer" className="reveal work-link flex items-center gap-2 underline">
              Visit site <ArrowUpRight className="arrow" />
            </a>
          )}
        </div>
      </div>

      {next.slug !== slug && (
        <a href={`#/work/${next.slug}`} className="reveal work-link mt-24 block border-t border-black pt-8">
          <span className="spline flex items-center gap-3">
            NEXT PROJECT <ArrowUpRight className="arrow" />
          </span>
          <span className="impact block text-4xl md:text-7xl">{next.title}</span>
        </a>
      )}
    </article>
  );
};

export default ProjectPage;
