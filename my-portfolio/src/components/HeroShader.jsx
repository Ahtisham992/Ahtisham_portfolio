import React, { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';
import { prefersReducedMotion } from '../lib/motion';

/*
 * Signal field — a halftone dot matrix driven by domain-warped noise.
 * Pass 1 renders the noise once per grid cell into a tiny texture (cheap).
 * Pass 2 draws an anti-aliased dot per cell, swelling around the pointer and
 * along click ripples. Pauses when off-screen or when the tab is hidden.
 */

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const NOISE_FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uCell;
uniform float uTime;

vec2 hash(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(dot(hash(i), f), dot(hash(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0)), u.x),
    mix(dot(hash(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0)), dot(hash(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0)), u.x),
    u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = m * p; a *= 0.5; }
  return v;
}
void main() {
  vec2 center = (gl_FragCoord.xy) * uCell;      // cell centre in screen px
  vec2 p = center / uRes.y;
  float t = uTime * 0.055;
  vec2 q = vec2(fbm(p * 1.4 + vec2(0.0, t)), fbm(p * 1.4 + vec2(5.2, 1.3 - t)));
  vec2 r = vec2(fbm(p * 1.4 + 2.2 * q + vec2(1.7, 9.2) + t * 0.7), fbm(p * 1.4 + 2.2 * q + vec2(8.3, 2.8) - t * 0.4));
  float n = fbm(p * 1.6 + 2.0 * r);
  gl_FragColor = vec4(clamp(n * 0.9 + 0.5, 0.0, 1.0), 0.0, 0.0, 1.0);
}
`;

const DOT_FRAG = `
precision highp float;
uniform sampler2D uNoise;
uniform vec2 uGrid;
uniform vec2 uRes;
uniform float uCell;
uniform float uTime;
uniform vec2 uMouse;
uniform float uMouseOn;
uniform vec3 uRipple;   // xy position (px), z start time
uniform float uIntro;
uniform vec3 uFg;
uniform vec3 uBg;
uniform vec3 uAccent;

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 cell = floor(frag / uCell);
  vec2 center = (cell + 0.5) * uCell;
  vec2 local = (frag - center) / uCell;
  vec2 uv = center / uRes;

  float n = texture2D(uNoise, (cell + 0.5) / uGrid).r;
  float field = smoothstep(0.4, 0.8, n);

  // Composition: denser to the right and top, quieter behind the copy.
  float w = mix(0.28, 1.0, smoothstep(0.0, 0.85, uv.x)) * mix(0.55, 1.0, smoothstep(0.0, 0.7, uv.y));

  float d = distance(center, uMouse);
  float lens = (1.0 - smoothstep(0.0, uCell * 20.0, d)) * uMouseOn;

  float rt = uTime - uRipple.z;
  float rd = distance(center, uRipple.xy);
  float front = rt * uRes.y * 0.75;
  float ring = exp(-pow((rd - front) / (uCell * 4.0), 2.0)) * exp(-rt * 1.1) * step(0.0, rt);

  float v = clamp(field * w + lens * 0.85 + ring * 0.8, 0.0, 1.0);

  // Diagonal intro sweep.
  float k = (uv.x + (1.0 - uv.y)) * 0.5;
  float reveal = smoothstep(k - 0.18, k, uIntro * 1.2);

  float radius = 0.06 + 0.4 * v;
  float aa = 1.25 / uCell;
  float dotMask = 1.0 - smoothstep(radius - aa, radius + aa, length(local));

  float heat = clamp(lens * 1.15 + ring * 1.2 + pow(field * w, 5.0) * 0.35, 0.0, 1.0);
  vec3 col = mix(uFg, uAccent, heat);
  float alpha = dotMask * (0.08 + 0.82 * v) * reveal;

  gl_FragColor = vec4(mix(uBg, col, alpha), 1.0);
}
`;

const readRGB = (name) => {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const parts = raw.split(/\s+/).map(Number);
  return parts.length === 3 ? parts.map((v) => v / 255) : [0.5, 0.5, 0.5];
};

const compile = (gl, type, src) => {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.warn(gl.getShaderInfoLog(s));
    gl.deleteShader(s);
    return null;
  }
  return s;
};

const program = (gl, fragSrc) => {
  const vs = compile(gl, gl.VERTEX_SHADER, VERT);
  const fs = compile(gl, gl.FRAGMENT_SHADER, fragSrc);
  if (!vs || !fs) return null;
  const p = gl.createProgram();
  gl.attachShader(p, vs);
  gl.attachShader(p, fs);
  gl.bindAttribLocation(p, 0, 'aPos');
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
  const uniforms = {};
  const count = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < count; i += 1) {
    const info = gl.getActiveUniform(p, i);
    uniforms[info.name] = gl.getUniformLocation(p, info.name);
  }
  return { p, u: uniforms };
};

const HeroShader = ({ start = true, className = '' }) => {
  const canvasRef = useRef(null);
  const colorsRef = useRef(null);
  const startRef = useRef(start);
  const { theme } = useTheme();

  useEffect(() => {
    startRef.current = start;
  }, [start]);

  useEffect(() => {
    colorsRef.current = { fg: readRGB('--fg'), bg: readRGB('--canvas'), accent: readRGB('--accent') };
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) return undefined;

    const noiseProg = program(gl, NOISE_FRAG);
    const dotProg = program(gl, DOT_FRAG);
    if (!noiseProg || !dotProg) return undefined;

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const tex = gl.createTexture();
    const fbo = gl.createFramebuffer();

    const reduced = prefersReducedMotion();
    const state = {
      w: 0, h: 0, dpr: 1, cell: 10, cols: 1, rows: 1,
      mouse: [-9999, -9999], target: [-9999, -9999], mouseOn: 0, mouseOnTarget: 0,
      ripple: [-9999, -9999, -100], intro: 0, visible: true, raf: 0, t0: performance.now(),
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      state.dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      state.w = Math.max(1, Math.floor(rect.width * state.dpr));
      state.h = Math.max(1, Math.floor(rect.height * state.dpr));
      const base = rect.width < 640 ? 9 : 11;
      state.cell = base * state.dpr;
      state.cols = Math.ceil(state.w / state.cell);
      state.rows = Math.ceil(state.h / state.cell);
      canvas.width = state.w;
      canvas.height = state.h;

      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, state.cols, state.rows, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      if (reduced) draw(performance.now());
    };

    const toLocal = (clientX, clientY) => {
      const rect = canvas.getBoundingClientRect();
      return [(clientX - rect.left) * state.dpr, (rect.height - (clientY - rect.top)) * state.dpr];
    };

    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      const inside = e.clientY >= rect.top && e.clientY <= rect.bottom;
      state.target = toLocal(e.clientX, e.clientY);
      if (state.mouse[0] < -9000) state.mouse = [...state.target];
      state.mouseOnTarget = inside && e.pointerType === 'mouse' ? 1 : 0;
    };
    const onLeave = () => {
      state.mouseOnTarget = 0;
    };
    const onDown = (e) => {
      const rect = canvas.getBoundingClientRect();
      if (e.clientY < rect.top || e.clientY > rect.bottom) return;
      const [x, y] = toLocal(e.clientX, e.clientY);
      state.ripple = [x, y, (performance.now() - state.t0) / 1000];
    };

    function draw(now) {
      const time = reduced ? 12 : (now - state.t0) / 1000;
      const c = colorsRef.current;
      if (!c) return;

      // Pass 1 — noise per cell
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.viewport(0, 0, state.cols, state.rows);
      gl.useProgram(noiseProg.p);
      gl.uniform2f(noiseProg.u.uRes, state.w, state.h);
      gl.uniform1f(noiseProg.u.uCell, state.cell);
      gl.uniform1f(noiseProg.u.uTime, time);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      // Pass 2 — dots
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, state.w, state.h);
      gl.useProgram(dotProg.p);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      const u = dotProg.u;
      gl.uniform1i(u.uNoise, 0);
      gl.uniform2f(u.uGrid, state.cols, state.rows);
      gl.uniform2f(u.uRes, state.w, state.h);
      gl.uniform1f(u.uCell, state.cell);
      gl.uniform1f(u.uTime, time);
      gl.uniform2f(u.uMouse, state.mouse[0], state.mouse[1]);
      gl.uniform1f(u.uMouseOn, state.mouseOn);
      gl.uniform3f(u.uRipple, state.ripple[0], state.ripple[1], state.ripple[2]);
      gl.uniform1f(u.uIntro, reduced ? 1 : state.intro);
      gl.uniform3fv(u.uFg, c.fg);
      gl.uniform3fv(u.uBg, c.bg);
      gl.uniform3fv(u.uAccent, c.accent);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    const loop = (now) => {
      state.raf = requestAnimationFrame(loop);
      if (!state.visible) return;
      state.mouse[0] += (state.target[0] - state.mouse[0]) * 0.12;
      state.mouse[1] += (state.target[1] - state.mouse[1]) * 0.12;
      state.mouseOn += (state.mouseOnTarget - state.mouseOn) * 0.06;
      if (startRef.current) state.intro = Math.min(1, state.intro + 0.0085);
      draw(now);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    const io = new IntersectionObserver(([entry]) => {
      state.visible = entry.isIntersecting && !document.hidden;
    });
    io.observe(canvas);
    const onVis = () => {
      state.visible = !document.hidden;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    document.addEventListener('visibilitychange', onVis);

    if (reduced) {
      // One static frame; redraw on theme change via the effect below.
      const id = requestAnimationFrame(() => draw(performance.now()));
      state.raf = id;
    } else {
      state.raf = requestAnimationFrame(loop);
    }
    canvas.__redraw = () => draw(performance.now());

    return () => {
      cancelAnimationFrame(state.raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      document.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', onVis);
      gl.deleteTexture(tex);
      gl.deleteFramebuffer(fbo);
      gl.deleteBuffer(buf);
      gl.deleteProgram(noiseProg.p);
      gl.deleteProgram(dotProg.p);
    };
  }, []);

  useEffect(() => {
    canvasRef.current?.__redraw?.();
  }, [theme]);

  return <canvas ref={canvasRef} className={`block h-full w-full ${className}`} aria-hidden="true" />;
};

export default HeroShader;
