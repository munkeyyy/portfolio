// Redraws the Work list on a 2D canvas, exactly over the real elements,
// so the fluid shader can bend it. The real elements stay for clicks and
// screen readers, but are made invisible while the canvas stands in.

// False while the entrance animations are still hiding or moving things.
export function isSettled(section: HTMLElement) {
  const parts = section.querySelectorAll<HTMLElement>("h2 div, li, h3");
  return Array.from(parts).every((el) => {
    const style = getComputedStyle(el);
    const moved = style.transform !== "none" && style.transform !== "matrix(1, 0, 0, 1, 0, 0)";
    return Number(style.opacity) > 0.99 && !style.clipPath.includes("100%") && !moved;
  });
}

export function paintList(
  section: HTMLElement,
  canvas: HTMLCanvasElement,
  scale: number
) {
  const context = canvas.getContext("2d")!;
  const origin = section.getBoundingClientRect();
  canvas.width = origin.width * scale;
  canvas.height = origin.height * scale;
  context.scale(scale, scale);
  context.translate(-origin.left, -origin.top);
  context.fillStyle = context.strokeStyle = "#000";

  // letter by letter, so wrapping and spacing match the page
  const range = document.createRange();
  section.querySelectorAll("[data-fluid]").forEach((element) => {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const style = getComputedStyle(node.parentElement!);
      context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      const text = node.textContent || "";
      for (let i = 0; i < text.length; i++) {
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        const box = range.getBoundingClientRect();
        const m = context.measureText(text[i]);
        const content = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent;
        context.fillText(text[i], box.left, box.top + (box.height - content) / 2 + m.fontBoundingBoxAscent);
      }
    }
  });

  // the rules above and between the rows
  const list = section.querySelector("ul")!.getBoundingClientRect();
  context.fillRect(list.left, list.top, list.width, 1);
  section.querySelectorAll("li").forEach((row) => {
    const box = row.getBoundingClientRect();
    context.fillRect(box.left, box.bottom - 1, box.width, 1);
  });

  // arrows, at whatever angle the CSS hover transition has reached right now
  section.querySelectorAll("li svg").forEach((arrow) => {
    const style = getComputedStyle(arrow);
    // the centre stays put while turning, but the bounding box grows, so size comes from the style
    const size = parseFloat(style.width);
    const box = arrow.getBoundingClientRect();
    context.save();
    context.translate(box.left + box.width / 2, box.top + box.height / 2);
    context.rotate(((parseFloat(style.rotate) || 0) * Math.PI) / 180);
    context.scale(size / 24, size / 24);
    context.lineWidth = 2;
    context.lineCap = context.lineJoin = "round";
    context.stroke(new Path2D("M-5 -5H5V5M-5 5L5 -5"));
    context.restore();
  });
}
