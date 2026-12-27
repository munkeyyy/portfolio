import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLenis } from "lenis/react";
import { PROJECTS } from "../data/content";

// Project pages live at #/work/<slug>; any other address is the home page.
const readSlug = () => {
  const slug = window.location.hash.match(/^#\/work\/([\w-]+)$/)?.[1];
  return PROJECTS.some((p) => p.slug === slug) ? slug! : null;
};

// Changes page whenever the address changes, including with the browser's back
// and forward buttons. Both pages move as cards (see "Page transition" in
// index.css). Browsers without view transitions get a curtain instead.
export default function usePageTransition() {
  const [slug, setSlug] = useState(readSlug);
  const [label, setLabel] = useState("");
  const curtainRef = useRef<HTMLDivElement>(null);
  const shown = useRef(slug);
  const homeScroll = useRef<number | null>(null); // where the visitor left home
  const section = useRef<string | null>(null); // section asked for via the nav
  const changed = useRef(false);
  const lenis = useLenis();

  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lift = () =>
    gsap.to(curtainRef.current, {
      yPercent: -100,
      duration: reduced() ? 0 : 0.7,
      ease: "power4.inOut",
      overwrite: true,
    });

  // park the curtain below the screen (GSAP owns its transform from here on)
  useLayoutEffect(() => {
    gsap.set(curtainRef.current, { yPercent: 100, visibility: "visible" });
  }, [curtainRef.current]);

  const transition = useRef<any>(null);

  // swap the page and place the scroll in one go, between the two snapshots
  const turnPage = () => {
    const next = readSlug();
    if (next === shown.current) return;
    if (next !== null) lenis?.scrollTo(0, { immediate: true, force: true });
    shown.current = next;
    flushSync(() => setSlug(next));
    if (next !== null) return;
    lenis?.resize();
    ScrollTrigger.refresh();
    lenis?.scrollTo(section.current ?? homeScroll.current ?? "#work", { immediate: true, force: true });
    section.current = null;
  };

  const turnAsCards = (next: string | null) => {
    const root = document.documentElement;
    // going home plays the movement in reverse
    root.classList.toggle("page-back", next === null);
    root.classList.add("page-turning");
    const current = (document as any).startViewTransition(turnPage);
    transition.current = current;
    current.finished.finally(() => {
      if (transition.current === current) root.classList.remove("page-turning", "page-back");
    });
  };

  useEffect(() => {
    window.history.scrollRestoration = "manual";
    const onChange = () => {
      const next = readSlug();
      if (next === shown.current) {
        // went back before the curtain finished covering
        if (gsap.isTweening(curtainRef.current)) lift();
        return;
      }
      if ("startViewTransition" in document && !reduced()) return turnAsCards(next);
      setLabel(PROJECTS.find((p) => p.slug === next)?.title ?? "John Doe");
      gsap.fromTo(
        curtainRef.current,
        { yPercent: 100 },
        {
          yPercent: 0,
          duration: reduced() ? 0 : 0.6,
          ease: "power4.inOut",
          overwrite: true,
          onComplete: () => {
            // scroll first, so the new page's scroll animations measure from the top
            lenis?.scrollTo(0, { immediate: true, force: true });
            shown.current = next;
            changed.current = true;
            setSlug(next);
          },
        }
      );
    };
    // Remember the position while the visitor is on the home page. Reading it at
    // the moment of leaving is too late: back and forward may already have moved.
    const remember = () => {
      if (shown.current === null && readSlug() === null) homeScroll.current = window.scrollY;
    };
    window.addEventListener("scroll", remember, { passive: true });
    window.addEventListener("hashchange", onChange);
    return () => {
      window.removeEventListener("scroll", remember);
      window.removeEventListener("hashchange", onChange);
    };
  }, [lenis]);

  // the new page is in the DOM: restore the scroll position and lift the curtain
  useLayoutEffect(() => {
    if (!changed.current) return;
    const frame = requestAnimationFrame(() => {
      lenis?.resize();
      ScrollTrigger.refresh();
      if (slug === null) {
        const target = section.current ?? homeScroll.current ?? "#work";
        lenis?.scrollTo(target, { immediate: true, force: true });
        section.current = null;
      }
      lift();
    });
    return () => cancelAnimationFrame(frame);
  }, [slug]);

  // Used by the header: scroll on the home page, or return there first.
  const goTo = (target: string | number) => {
    if (shown.current === null) {
      lenis?.scrollTo(target);
    } else {
      section.current = target as string;
      if (target === 0) homeScroll.current = 0;
      window.location.hash = "/";
    }
  };

  return { slug, label, curtainRef, goTo };
}
