import gsap from "gsap";
import { createCanvas, createProgram, createTexture } from "./webgl";

const FRAGMENT = `
uniform sampler2D first, second;
uniform float mixing, time;
uniform vec2 push;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}

void main() {
  vec2 st = vec2(uv.x, 1.0 - uv.y);
  vec2 flow = vec2(noise(st * 3.5 + time), noise(st * 3.5 - time + 7.0)) - 0.5;
  // the picture drags behind the cursor and ripples while changing
  float middle = sin(mixing * 3.14159);
  st += flow * (middle * 0.35 + length(push) * 0.6) - push * sin(st.yx * 3.14159);
  float edge = smoothstep(0.0, 0.35, mixing * 1.7 - noise(st * 2.5) - st.x * 0.3);
  color = mix(texture(first, st + flow * mixing * 0.2),
              texture(second, st - flow * (1.0 - mixing) * 0.2), edge);
}`;

// Draws project images into `host`, melting from one to the next.
// Returns nothing when the browser has no WebGL2.
export default function createLiquidImage(host: HTMLElement, sources: string[]) {
  const view = createCanvas(host);
  if (!view) return;
  const { canvas, gl, destroy } = view;
  canvas.width = host.clientWidth * 2 || 720;
  canvas.height = host.clientHeight * 2 || 480;
  const use = createProgram(gl, FRAGMENT);

  const textures = sources.map((source) => {
    const texture = createTexture(gl);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([36, 36, 36, 255]));
    const image = new Image();
    image.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    };
    image.src = source;
    return texture;
  });

  const state = { mixing: 1, pushX: 0, pushY: 0 };
  let from = 0;
  let to = 0;
  let visible = false;

  const render = (time: number) => {
    if (!visible) return;
    use({ first: textures[from], second: textures[to], mixing: state.mixing, time: time * 0.6, push: [state.pushX, state.pushY] });
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    state.pushX *= 0.9;
    state.pushY *= 0.9;
  };
  gsap.ticker.add(render);

  return {
    show(index: number | null) {
      if (index === null) return;
      visible = true;
      if (index === to) return;
      from = to;
      to = index;
      gsap.fromTo(state, { mixing: 0 }, { mixing: 1, duration: 0.9, ease: "power2.inOut", overwrite: true });
    },
    push(dx: number, dy: number) {
      state.pushX = gsap.utils.clamp(-0.12, 0.12, state.pushX + dx * 0.0008);
      state.pushY = gsap.utils.clamp(-0.12, 0.12, state.pushY + dy * 0.0008);
    },
    destroy() {
      gsap.ticker.remove(render);
      gsap.killTweensOf(state);
      destroy();
    },
  };
}
