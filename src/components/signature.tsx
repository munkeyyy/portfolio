import React from "react";

const Signature = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 300 58" width="300" height="58" className={className} aria-hidden="true">
    <text
      x="150"
      y="37"
      textAnchor="middle"
      textLength="220"
      lengthAdjust="spacingAndGlyphs"
      fill="currentColor"
      fontSize="48"
      fontFamily="'Mrs Saint Delafield', cursive"
    >
      John Doe
    </text>
  </svg>
);

export default Signature;
