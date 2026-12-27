import gsap from "gsap";
import Matter from "matter-js";

const { Engine, Bodies, Body, Composite } = Matter;

const GRAVITY = 2.6; // 1 is Matter's default
const BOUNCE = 0.3;
const FRICTION = 0.6; // higher makes taller, steadier piles
const STEP = 1000 / 120; // fixed physics step in ms
const WALL = 400; // thick, so fast letters cannot tunnel through

// The visible part of a letter, relative to its element's top-left corner.
// The element itself includes line spacing, which would leave gaps in a pile.
export function inkBox(char: HTMLElement, context: CanvasRenderingContext2D) {
  const style = getComputedStyle(char);
  context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  const m = context.measureText(char.textContent || "");
  const content = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent;
  const baseline = (char.offsetHeight - content) / 2 + m.fontBoundingBoxAscent;
  const width = Math.max(4, m.actualBoundingBoxLeft + m.actualBoundingBoxRight);
  const height = Math.max(4, m.actualBoundingBoxAscent + m.actualBoundingBoxDescent);
  return {
    width,
    height,
    x: -m.actualBoundingBoxLeft + width / 2,
    y: baseline - m.actualBoundingBoxAscent + height / 2,
  };
}

// Letters fall when the pointer touches them and pile up on the bottom of `zone`.
// Scrolling up or down from there scrubs them back to their original places.
// Returns a cleanup function.
export default function fallingLetters(zone: HTMLElement, chars: any[]) {
  const engine = Engine.create({ positionIterations: 10, velocityIterations: 8 });
  engine.gravity.y = GRAVITY;
  const context = document.createElement("canvas").getContext("2d")!;
  const letters = new Map<any, any>();
  let walls: any[] = [];
  let pending = 0;

  const buildWalls = () => {
    Composite.remove(engine.world, walls);
    const { width, height } = zone.getBoundingClientRect();
    const options = { isStatic: true, friction: FRICTION };
    walls = [
      Bodies.rectangle(width / 2, height + WALL / 2, width + WALL * 2, WALL, options),
      Bodies.rectangle(-WALL / 2, 0, WALL, height * 4, options),
      Bodies.rectangle(width + WALL / 2, 0, WALL, height * 4, options),
    ];
    Composite.add(engine.world, walls);
  };

  const settled = (char: any) => {
    // leave letters alone until their entrance animation has finished
    for (let el = char; el && el !== zone; el = el.parentElement) {
      if (gsap.isTweening(el) || Number(getComputedStyle(el).opacity) < 1) return false;
    }
    return true;
  };

  const knock = (char: any, pushX: number) => {
    let letter = letters.get(char);
    if (letter) {
      // a resting letter can be kicked again, one already heading home cannot
      if (letter.home > 0 || letter.body.speed > 1) return;
    } else {
      if (!settled(char)) return;
      if (!letters.size) buildWalls();
      const box = char.getBoundingClientRect();
      const area = zone.getBoundingClientRect();
      const ink = inkBox(char, context);
      const x = box.left - area.left + ink.x;
      const y = box.top - area.top + ink.y;
      const body = Bodies.rectangle(x, y, ink.width, ink.height, {
        restitution: BOUNCE,
        friction: FRICTION,
      });
      // rotate around the middle of the ink, the same point the physics uses
      gsap.set(char, { transformOrigin: `${ink.x}px ${ink.y}px`, smoothOrigin: false });
      Composite.add(engine.world, body);
      letter = { body, x, y, home: 0 };
      letters.set(char, letter);
    }
    letter.anchor = window.scrollY;
    // Matter measures velocity in pixels per 1/60 s
    Body.setVelocity(letter.body, {
      x: gsap.utils.clamp(-8, 8, pushX * 0.2) + gsap.utils.random(-2, 2),
      y: gsap.utils.random(-7, -2),
    });
    Body.setAngularVelocity(letter.body, gsap.utils.random(-0.08, 0.08));
  };

  const step = (_time: number, delta: number) => {
    if (!letters.size) return;

    // how far the page has scrolled since the fall decides how far home it is
    letters.forEach((letter, char) => {
      // the first few pixels are ignored, so a nudge does not freeze the pile
      const distance = Math.abs(window.scrollY - letter.anchor) - 12;
      const scrolled = distance / (window.innerHeight * 0.55);
      letter.home = gsap.utils.clamp(0, 1, scrolled);
      // letters on their way home are frozen so the pile cannot disturb them
      const frozen = letter.home > 0;
      if (letter.body.isStatic !== frozen) Body.setStatic(letter.body, frozen);
      if (letter.home === 1) {
        Composite.remove(engine.world, letter.body);
        letters.delete(char);
        gsap.set(char, { x: 0, y: 0, rotation: 0 });
      }
    });

    for (pending += Math.min(delta, 50); pending >= STEP; pending -= STEP) {
      Engine.update(engine, STEP);
    }

    letters.forEach(({ body, x, y, home }, char) => {
      const left = 1 - home * home * (3 - 2 * home);
      // shortest way back upright, however many times it has tumbled
      const turn = Math.atan2(Math.sin(body.angle), Math.cos(body.angle));
      gsap.set(char, {
        x: (body.position.x - x) * left,
        y: (body.position.y - y) * left,
        rotation: turn * (180 / Math.PI) * left,
      });
    });
  };

  const touch = (event: PointerEvent | MouseEvent, pushX: number) => {
    chars.forEach((char) => {
      const box = char.getBoundingClientRect();
      const hit =
        event.clientX >= box.left &&
        event.clientX <= box.right &&
        event.clientY >= box.top &&
        event.clientY <= box.bottom;
      if (hit) knock(char, pushX);
    });
  };
  const onMove = (event: PointerEvent) => {
    if (event.pointerType === "mouse") touch(event, event.movementX);
  };
  // taps on touch screens, without reacting to swipes used for scrolling
  const onClick = (event: MouseEvent) => touch(event, 0);

  const reset = () => {
    letters.forEach((letter, char) => {
      Composite.remove(engine.world, letter.body);
      gsap.set(char, { x: 0, y: 0, rotation: 0 });
    });
    letters.clear();
  };

  zone.addEventListener("pointermove", onMove);
  zone.addEventListener("click", onClick);
  window.addEventListener("resize", reset);
  gsap.ticker.add(step);

  return () => {
    gsap.ticker.remove(step);
    zone.removeEventListener("pointermove", onMove);
    zone.removeEventListener("click", onClick);
    window.removeEventListener("resize", reset);
    reset();
    Engine.clear(engine);
  };
}
