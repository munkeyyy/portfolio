import React from "react";
import SectionTitle from "./section-title";
import useReveal from "./use-reveal";
import { SERVICES } from "../data/content";

const Services = () => {
  const ref = useReveal();

  return (
    <section ref={ref} id="services" className="bg-black px-4 py-24 text-white md:px-8 md:py-32">
      <SectionTitle>SERVICES</SectionTitle>
      <div className="grid gap-6 md:grid-cols-3">
        {SERVICES.map((service) => (
          <article key={service.title} className="wipe bg-[#f1f1f1] p-8 text-black">
            <h3 className="grow skill aldo origin-top ml-4 mb-16 text-3xl uppercase">{service.title}</h3>
            <p className="reveal spline font-light leading-relaxed">{service.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
};

export default Services;
