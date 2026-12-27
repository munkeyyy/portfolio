import React from "react";
import { ArrowUpRight } from "lucide-react";
import SectionTitle from "./section-title";
import useReveal from "./use-reveal";
import { EMAIL, SOCIALS } from "../data/content";

const Connect = () => {
  const ref = useReveal();

  return (
    <footer ref={ref} id="connect" className="flex min-h-screen flex-col px-4 pt-24 md:px-8 md:pt-32">
      <SectionTitle>LET'S CONNECT</SectionTitle>
      <p className="reveal spline max-w-xl text-lg font-light md:text-xl">
        Have a project in mind? Send me an email and tell me about it.
      </p>
      <a href={`mailto:${EMAIL}`} className="reveal work-link impact mt-8 flex items-center gap-4">
        <span className="min-w-0 break-all text-[clamp(1.4rem,5.5vw,5rem)] underline">{EMAIL}</span>
        <ArrowUpRight className="arrow shrink-0" size={40} />
      </a>
      {SOCIALS.length > 0 && (
        <ul className="reveal spline mt-10 flex flex-wrap gap-8">
          {SOCIALS.map((social: any) => (
            <li key={social.url}>
              <a href={social.url} target="_blank" rel="noreferrer" className="underline">
                {social.label}
              </a>
            </li>
          ))}
        </ul>
      )}
      <div className="spline mt-auto flex flex-wrap justify-between gap-4 border-t border-black py-8 text-sm">
        <p>© {new Date().getFullYear()} John Doe</p>
        <p>Mumbai, India</p>
      </div>
    </footer>
  );
};

export default Connect;
