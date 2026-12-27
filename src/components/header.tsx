import React from "react";
import Signature from "./signature";
import { NAV } from "../data/content";

const Letters = ({ text, className }: { text: string; className: string }) => (
  <span className={className} aria-hidden="true">
    {text.split("").map((letter, i) => (
      <span key={i} style={{ transitionDelay: `${i * 25}ms` }}>
        {letter}
      </span>
    ))}
  </span>
);

type Props = {
  ready: boolean; // the page is showing
  landed: boolean; // the loader's name has reached the corner
  goTo: (target: string | number) => void;
};

const Header = ({ ready, landed, goTo }: Props) => {
  const scrollTo = (event: React.MouseEvent, target: string | number) => {
    event.preventDefault();
    goTo(target);
  };

  return (
    <>
      <a
        href="#top"
        onClick={(e) => scrollTo(e, 0)}
        aria-label="John Doe, back to top"
        className={`fixed left-4 top-[30px] z-50 block w-24 -translate-y-1/2 mix-blend-difference transition-opacity duration-300 md:left-8 md:w-[165px] ${
          landed ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <Signature className="h-auto w-full text-white" />
      </a>

      {ready && (
        <nav className="nav-links spline fixed right-2 top-0 z-50 flex h-[60px] items-center mix-blend-difference md:left-1/2 md:right-auto md:-translate-x-1/2 md:gap-12">
          {NAV.map(({ label, target }) => (
            <a
              key={target}
              href={target}
              onClick={(e) => scrollTo(e, target)}
              aria-label={label}
              className="link text-[11px] font-semibold md:text-lg"
            >
              <Letters text={label} className="original" />
              <Letters text={label} className="clone" />
            </a>
          ))}
        </nav>
      )}
    </>
  );
};

export default Header;
