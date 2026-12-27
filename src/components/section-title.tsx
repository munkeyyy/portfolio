import React from "react";

const SectionTitle = ({ children }: { children: React.ReactNode }) => (
  <div className="mb-12 overflow-hidden md:mb-20">
    <h2 className="split-title impact text-[clamp(4rem,11vw,10rem)] font-bold leading-none">
      {children}
    </h2>
  </div>
);

export default SectionTitle;
