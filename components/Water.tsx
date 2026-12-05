"use client";

import { useEffect, useRef } from "react";

// The moving water, drawn by one small shader. The GPU mixes the drifting layers into a single
// canvas, which is far cheaper than having the browser composite several full-screen elements.
const VERTEX = `
attribute vec2 p;
varying vec2 v;
void main() {
  v = vec2(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5);
  gl_Position = vec4(p, 0.0, 1.0);
}`;

const FRAGMENT = `
precision mediump float;
varying vec2 v;
uniform sampler2D water;
uniform vec2 size;
uniform float time;
uniform float scroll;

float wave(float period) { return -cos(time * 6.2831853 / period); }

// "background-size: cover" for the square water image, with zoom, drift and an off-centre position.
vec2 cover(float zoom, vec2 drift, vec2 position, float parallax) {
  vec2 q = v - 0.5 - drift - vec2(0.0, parallax / size.y);
  q *= size / max(size.x, size.y) / zoom;
  return clamp(q + position, 0.0, 1.0);
}

void main() {
  float a = wave(22.6), b = wave(31.3), c = wave(19.3);
  vec3 base = texture2D(water, cover(1.18 + 0.015 * a, vec2(0.015, 0.02) * a, vec2(0.5), -scroll * 0.05)).rgb;

  vec3 glint = texture2D(water, cover(1.30 + 0.02 * b, vec2(-0.025, -0.037) * b, vec2(0.46, 0.54), -scroll * 0.1)).rgb;
  glint = clamp((glint - 0.5) * 1.08 + 0.5, 0.0, 1.0) * 1.18;
  vec3 colour = mix(base, 1.0 - (1.0 - base) * (1.0 - glint), 0.24 + 0.06 * b);

  vec3 shimmer = texture2D(water, cover(1.34, vec2(0.065, 0.019) * c, vec2(0.58, 0.43), -scroll * 0.15)).rgb;
  shimmer = clamp((shimmer - 0.5) * 1.26 + 0.5, 0.0, 1.0) * 1.28;
  vec3 soft = (1.0 - 2.0 * shimmer) * colour * colour + 2.0 * shimmer * colour;
  colour = mix(colour, soft, 0.19 + 0.07 * c);

  gl_FragColor = vec4(colour, 1.0);
}`;

// Two drifting layers on a half-resolution 2D canvas at 30 frames a second, cheap enough without a GPU.
function drawWithout3d(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) return;
  const image = new Image();
  let frame = 0;
  let last = 0;

  const layer = (zoom: number, dx: number, dy: number, alpha: number) => {
    const side = Math.max(canvas.width, canvas.height) * zoom;
    ctx.globalAlpha = alpha;
    ctx.drawImage(image, (canvas.width - side) / 2 + dx * canvas.width, (canvas.height - side) / 2 + dy * canvas.height, side, side);
  };

  const draw = (now: number) => {
    frame = requestAnimationFrame(draw);
    if (now - last < 32) return;
    last = now;
    const width = Math.round(canvas.clientWidth / 2);
    const height = Math.round(canvas.clientHeight / 2);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const a = -Math.cos((now / 22600) * Math.PI * 2);
    const b = -Math.cos((now / 31300) * Math.PI * 2);
    ctx.globalCompositeOperation = "source-over";
    layer(1.18, 0.015 * a, 0.02 * a, 1);
    ctx.globalCompositeOperation = "screen";
    layer(1.3, -0.025 * b, -0.037 * b, 0.24 + 0.06 * b);
  };

  image.onload = () => {
    frame = requestAnimationFrame(draw);
  };
  image.src = "/water.webp";

  return () => {
    image.onload = null;
    cancelAnimationFrame(frame);
  };
}

export default function Water() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext("webgl", { alpha: true, antialias: false, powerPreference: "low-power" });
    if (!canvas) return;
    // No WebGL usually means hardware acceleration is off, so use a lighter 2D version.
    if (!gl) return drawWithout3d(canvas);

    const program = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(p);
    gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);

    const size = gl.getUniformLocation(program, "size");
    const time = gl.getUniformLocation(program, "time");
    const scroll = gl.getUniformLocation(program, "scroll");

    // One canvas pixel per CSS pixel is plenty for water, even on retina screens.
    const resize = () => {
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(size, canvas.width, canvas.height);
    };

    let frame = 0;
    const draw = (now: number) => {
      gl.uniform1f(time, now / 1000);
      gl.uniform1f(scroll, Math.min(window.scrollY, 3000));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      frame = requestAnimationFrame(draw);
    };

    const image = new Image();
    image.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      for (const [name, value] of [
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
        [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      ]) gl.texParameteri(gl.TEXTURE_2D, name, value);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
      resize();
      window.addEventListener("resize", resize);
      frame = requestAnimationFrame(draw);
    };
    image.src = "/water.webp";

    return () => {
      image.onload = null;
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="absolute inset-0 h-full w-full" />;
}
