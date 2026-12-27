// Small WebGL2 helpers shared by the fluid background and the hover preview.

// One triangle that covers the whole viewport.
const VERTEX = `#version 300 es
out vec2 uv;
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  uv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

export function createCanvas(host: HTMLElement) {
  const canvas = document.createElement("canvas");
  canvas.className = "absolute inset-0 h-full w-full";
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false });
  if (!gl) return null;
  host.appendChild(canvas);
  const destroy = () => {
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    canvas.remove();
  };
  return { canvas, gl, destroy };
}

// Compiles a fragment shader and returns a function that selects it and sets uniforms.
export function createProgram(gl: WebGL2RenderingContext, fragment: string) {
  const program = gl.createProgram()!;
  [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, `#version 300 es\nprecision highp float;\nin vec2 uv;\nout vec4 color;\n${fragment}`],
  ].forEach(([type, source]: any) => {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
  });
  gl.linkProgram(program);
  const locations = new Map<string, WebGLUniformLocation | null>();

  return (uniforms: Record<string, any>) => {
    gl.useProgram(program);
    let unit = 0;
    Object.entries(uniforms).forEach(([name, value]) => {
      if (!locations.has(name)) locations.set(name, gl.getUniformLocation(program, name));
      const at = locations.get(name)!;
      if (value instanceof WebGLTexture) {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, value);
        gl.uniform1i(at, unit++);
      } else if (typeof value === "number") gl.uniform1f(at, value);
      else if (value.length === 2) gl.uniform2fv(at, value);
      else gl.uniform3fv(at, value);
    });
  };
}

export function createTexture(gl: WebGL2RenderingContext) {
  const texture = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return texture;
}
