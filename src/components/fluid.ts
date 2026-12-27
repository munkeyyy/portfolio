import { createCanvas, createProgram, createTexture } from "./webgl";
import { isSettled, paintList } from "./list-painter";

// Look and feel
const INK = [0.04, 0.04, 0.04]; // near black
const RADIUS = 0.05; // brush size, as a share of the viewport height
const FORCE = 8; // how hard the cursor pushes the liquid
const SWIRL = 10; // little vortices, lower is silkier
const INK_FADE = 0.9; // per second
const SPEED_FADE = 1.2; // per second, higher settles the list sooner
const BEND = 0.09; // how far the flowing liquid drags the list
const MAX_BEND = 60; // px
const HOVER_WAVE = 3; // px, the ripple along the hovered row
const GLIDE = 11; // how closely the brush follows the cursor, lower is lazier

const SIM_SIZE = 160; // velocity grid, short side
const DYE_SIZE = 640; // ink grid, short side

const NEIGHBOURS = `
uniform vec2 texel;
#define L(t) texture(t, uv - vec2(texel.x, 0.0))
#define R(t) texture(t, uv + vec2(texel.x, 0.0))
#define B(t) texture(t, uv - vec2(0.0, texel.y))
#define T(t) texture(t, uv + vec2(0.0, texel.y))
`;

const SHADERS = {
  splat: `
uniform sampler2D source;
uniform vec2 point, size;
uniform float radius;
uniform vec3 value;
void main() {
  vec2 d = (uv - point) * size;
  color = vec4(texture(source, uv).xyz + value * exp(-dot(d, d) / (radius * radius)), 1.0);
}`,
  advect: `
uniform sampler2D velocity, source;
uniform vec2 texel;
uniform float dt, fade;
void main() {
  vec2 from = uv - dt * texture(velocity, uv).xy * texel;
  color = texture(source, from) / (1.0 + fade * dt);
}`,
  curl: `${NEIGHBOURS}
uniform sampler2D velocity;
void main() {
  color = vec4(0.5 * (R(velocity).y - L(velocity).y - T(velocity).x + B(velocity).x), 0.0, 0.0, 1.0);
}`,
  vorticity: `${NEIGHBOURS}
uniform sampler2D velocity, curl;
uniform float dt, strength;
void main() {
  vec2 force = 0.5 * vec2(abs(T(curl).x) - abs(B(curl).x), abs(R(curl).x) - abs(L(curl).x));
  force /= length(force) + 0.0001;
  force *= strength * texture(curl, uv).x * vec2(1.0, -1.0);
  color = vec4(clamp(texture(velocity, uv).xy + force * dt, -1000.0, 1000.0), 0.0, 1.0);
}`,
  divergence: `${NEIGHBOURS}
uniform sampler2D velocity;
void main() {
  color = vec4(0.5 * (R(velocity).x - L(velocity).x + T(velocity).y - B(velocity).y), 0.0, 0.0, 1.0);
}`,
  pressure: `${NEIGHBOURS}
uniform sampler2D pressure, divergence;
void main() {
  float sum = L(pressure).x + R(pressure).x + B(pressure).x + T(pressure).x;
  color = vec4((sum - texture(divergence, uv).x) * 0.25, 0.0, 0.0, 1.0);
}`,
  gradient: `${NEIGHBOURS}
uniform sampler2D pressure, velocity;
void main() {
  vec2 slope = 0.5 * vec2(R(pressure).x - L(pressure).x, T(pressure).x - B(pressure).x);
  color = vec4(texture(velocity, uv).xy - slope, 0.0, 1.0);
}`,
  display: `
uniform sampler2D dye, velocity, content;
uniform vec3 ink;
uniform vec2 size, cell, row;
uniform float time, wave, show, strength;
void main() {
  // how far, in pixels, the liquid has dragged this spot
  // averaged over the neighbourhood, so small eddies cannot fray the lettering
  vec2 flow = vec2(0.0);
  for (int x = -2; x <= 2; x++)
    for (int y = -2; y <= 2; y++)
      flow += texture(velocity, uv + vec2(x, y) * 14.0 / size).xy;
  vec2 drag = flow / 25.0 * cell * ${BEND.toFixed(3)};
  // and faint leftover currents are ignored, so the list comes to a crisp rest
  float reach = length(drag);
  drag *= max(reach - 2.0, 0.0) / max(reach, 0.001) / (1.0 + reach / ${MAX_BEND.toFixed(1)});
  float fromTop = (1.0 - uv.y) * size.y;
  float band = smoothstep(row.y, row.y * 0.4, abs(fromTop - row.x));
  band *= smoothstep(70.0, 160.0, size.x - uv.x * size.x);
  drag.x += sin(fromTop * 0.06 + time * 3.5) * band * wave;
  drag.y += sin(uv.x * size.x * 0.012 - time * 3.0) * band * wave;
  drag *= strength;
  vec2 at = vec2(uv.x, 1.0 - uv.y) - vec2(drag.x, -drag.y) / size;

  float amount = texture(dye, uv).x;
  float cover = (1.0 - exp(-1.4 * amount)) * 0.85 * strength;
  vec3 paper = mix(vec3(1.0), ink, cover);
  // the further the lettering is dragged, the more its colours split apart
  vec2 split = vec2(drag.x, -drag.y) / size * 0.06;
  vec3 list = vec3(
    texture(content, at + split).a,
    texture(content, at).a,
    texture(content, at - split).a
  );
  // lettering turns white where the smoke behind it is dark, so it stays readable
  vec3 lettering = vec3(smoothstep(0.38, 0.55, cover));
  color = vec4(mix(paper, lettering, list * show), 1.0);
}`,
};

// Stable-fluids simulation drawn behind `section`'s content, stirred by the pointer.
// The list is drawn by the same shader, so it bends with the liquid.
// Returns nothing when the browser cannot run it.
export default function startFluid(section: HTMLElement, host: HTMLElement) {
  const view = createCanvas(host);
  if (!view) return;
  const { canvas, gl, destroy } = view;
  if (!gl.getExtension("EXT_color_buffer_float")) return destroy();

  const programs: any = {};
  Object.entries(SHADERS).forEach(([name, source]) => (programs[name] = createProgram(gl, source)));

  // the list, redrawn off screen whenever its layout or hover state changes
  const picture = document.createElement("canvas");
  const content = createTexture(gl);
  let dirty = true;
  let angles = "";
  let hovered: number | null = null;
  let wave = 0;
  let strength = 0; // 0 is the plain page, 1 is fully liquid
  let inside = false;
  const row = [-1000, 1];

  const repaint = () => {
    if (!isSettled(section)) return;
    paintList(section, picture, canvas.width / section.clientWidth);
    gl.bindTexture(gl.TEXTURE_2D, content);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
    section.classList.add("fluid-on");
    dirty = false;
  };

  const createTarget = (width: number, height: number) => {
    const texture = createTexture(gl);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, width, height, 0, gl.RGBA, gl.HALF_FLOAT, null);
    const frame = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    return { texture, frame, width, height };
  };
  // a pair to read from one and write into the other
  const createPair = (width: number, height: number) => {
    let read = createTarget(width, height);
    let write = createTarget(width, height);
    return {
      get read() { return read; },
      get write() { return write; },
      swap() { [read, write] = [write, read]; },
    };
  };

  let fields: any = null;
  const free = () => {
    if (!fields) return;
    const { velocity, dye, pressure, curl, divergence } = fields;
    [velocity, dye, pressure]
      .flatMap((pair) => [pair.read, pair.write])
      .concat(curl, divergence)
      .forEach((target) => {
        gl.deleteTexture(target.texture);
        gl.deleteFramebuffer(target.frame);
      });
  };

  const resize = () => {
    const { clientWidth: width, clientHeight: height } = section;
    if (!width || !height) return;
    const scale = Math.min(window.devicePixelRatio, 1.5);
    canvas.width = width * scale;
    canvas.height = height * scale;
    // an undrawn canvas shows black, and nothing is drawn until the first hover
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.clearColor(1, 1, 1, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    const grid = (short: number): [number, number] => {
      const aspect = width / height;
      const long = Math.round(short * Math.min(Math.max(aspect, 1 / aspect), 3));
      return aspect > 1 ? [long, short] : [short, long];
    };
    dirty = true;
    free();
    const sim = grid(SIM_SIZE);
    fields = {
      velocity: createPair(...sim),
      pressure: createPair(...sim),
      curl: createTarget(...sim),
      divergence: createTarget(...sim),
      dye: createPair(...grid(DYE_SIZE)),
    };
  };

  const draw = (target: any) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, target?.frame ?? null);
    gl.viewport(0, 0, target?.width ?? canvas.width, target?.height ?? canvas.height);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  // x and y in section pixels, dx and dy the movement since the last splat
  const splat = (x: number, y: number, dx: number, dy: number, amount: number) => {
    if (!fields) return;
    const { velocity, dye } = fields;
    const size = [section.clientWidth, section.clientHeight];
    const point = [x / size[0], 1 - y / size[1]];
    const radius = window.innerHeight * RADIUS;
    // velocity is stored in grid cells per second
    const cells = velocity.read.width / size[0];
    programs.splat({ source: velocity.read.texture, point, size, radius, value: [dx * cells * FORCE, -dy * cells * FORCE, 0] });
    draw(velocity.write);
    velocity.swap();
    programs.splat({ source: dye.read.texture, point, size, radius, value: [amount, 0, 0] });
    draw(dye.write);
    dye.swap();
  };

  const step = (dt: number, time: number) => {
    const { velocity, pressure, curl, divergence, dye } = fields;
    const texel = [1 / velocity.read.width, 1 / velocity.read.height];

    programs.curl({ velocity: velocity.read.texture, texel });
    draw(curl);
    programs.vorticity({ velocity: velocity.read.texture, curl: curl.texture, texel, dt, strength: SWIRL });
    draw(velocity.write);
    velocity.swap();

    programs.divergence({ velocity: velocity.read.texture, texel });
    draw(divergence);
    for (let i = 0; i < 20; i++) {
      programs.pressure({ pressure: pressure.read.texture, divergence: divergence.texture, texel });
      draw(pressure.write);
      pressure.swap();
    }
    programs.gradient({ pressure: pressure.read.texture, velocity: velocity.read.texture, texel });
    draw(velocity.write);
    velocity.swap();

    programs.advect({ velocity: velocity.read.texture, source: velocity.read.texture, texel, dt, fade: SPEED_FADE });
    draw(velocity.write);
    velocity.swap();
    programs.advect({ velocity: velocity.read.texture, source: dye.read.texture, texel, dt, fade: INK_FADE });
    draw(dye.write);
    dye.swap();

    wave += ((hovered === null ? 0 : HOVER_WAVE) - wave) * Math.min(1, dt * 4);
    const size = [section.clientWidth, section.clientHeight];
    programs.display({
      dye: dye.read.texture,
      velocity: velocity.read.texture,
      content,
      ink: INK,
      size,
      cell: [size[0] * texel[0], size[1] * texel[1]],
      row,
      time,
      wave,
      show: section.classList.contains("fluid-on") ? 1 : 0,
      strength,
    });
    draw(null);
  };

  // drop all movement and ink, ready for the next visit
  const calm = () => {
    if (!fields) return;
    const { velocity, pressure, dye } = fields;
    gl.clearColor(0, 0, 0, 0);
    [velocity, pressure, dye]
      .flatMap((pair) => [pair.read, pair.write])
      .forEach((target) => {
        gl.bindFramebuffer(gl.FRAMEBUFFER, target.frame);
        gl.clear(gl.COLOR_BUFFER_BIT);
      });
  };

  // the brush glides after the cursor, which keeps the trails smooth
  let cursor = { x: 0, y: 0 };
  let brush = { x: 0, y: 0 };
  const stir = (dt: number) => {
    const ease = 1 - Math.exp(-GLIDE * dt);
    const dx = (cursor.x - brush.x) * ease;
    const dy = (cursor.y - brush.y) * ease;
    const distance = Math.hypot(dx, dy);
    if (distance < 0.3) return;
    const steps = Math.min(6, Math.ceil(distance / (window.innerHeight * RADIUS * 0.4)));
    for (let i = 1; i <= steps; i++) {
      splat(brush.x + (dx * i) / steps, brush.y + (dy * i) / steps, dx / steps, dy / steps,
        Math.min(0.22, distance / 110) / steps);
    }
    brush = { x: brush.x + dx, y: brush.y + dy };
  };

  let frame = 0;
  let last = 0;
  const loop = (time: number) => {
    frame = requestAnimationFrame(loop);
    const dt = Math.min((time - last) / 1000 || 0.016, 0.033);
    last = time;
    // at rest nothing runs and the real page shows
    if (!fields || (!inside && strength === 0)) return;

    strength += ((inside ? 1 : 0) - strength) * Math.min(1, dt * (inside ? 5 : 1.8));
    if (!inside && strength < 0.01) {
      strength = 0;
      section.classList.remove("fluid-on");
      calm();
      dirty = true;
    } else {
      // redraw on every frame in which an arrow is still turning
      const turned = Array.from(section.querySelectorAll("li svg"), (arrow) => getComputedStyle(arrow).rotate).join();
      if (turned !== angles) dirty = true;
      angles = turned;
      if (dirty) repaint();
      stir(dt);
    }
    step(dt, time / 1000);
  };

  // only run while the section is on screen
  const watcher = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    if (entry.isIntersecting) frame = requestAnimationFrame(loop);
  });

  const onMove = (event: PointerEvent) => {
    const box = section.getBoundingClientRect();
    cursor = { x: event.clientX - box.left, y: event.clientY - box.top };
    if (!inside) {
      inside = true;
      dirty = true;
      brush = cursor;
    }
  };
  const onLeave = () => (inside = false);

  const sizer = new ResizeObserver(resize);
  resize();
  sizer.observe(section);
  watcher.observe(section);
  section.addEventListener("pointermove", onMove);
  section.addEventListener("pointerleave", onLeave);
  section.addEventListener("pointercancel", onLeave);

  const stop = () => {
    section.classList.remove("fluid-on");
    gl.deleteTexture(content);
    cancelAnimationFrame(frame);
    watcher.disconnect();
    sizer.disconnect();
    section.removeEventListener("pointermove", onMove);
    section.removeEventListener("pointerleave", onLeave);
    section.removeEventListener("pointercancel", onLeave);
    free();
    destroy();
  };

  const hover = (index: number | null) => {
    hovered = index;
    dirty = true;
    // keep the last row's position while its ripple fades out
    if (index === null) return;
    const box = section.querySelectorAll("li")[index].getBoundingClientRect();
    row[0] = box.top + box.height / 2 - section.getBoundingClientRect().top;
    row[1] = box.height * 0.7;
  };

  return { stop, hover };
}
