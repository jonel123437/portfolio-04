import { useEffect, useRef } from "react";
import { Box, useMediaQuery } from "@mui/material";
import { useReducedMotion } from "framer-motion";

const VERT = `#version 300 es
in vec2 aPosition;
out vec2 vUv, vL, vR, vT, vB;
uniform vec2 texelSize;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  vL = vUv - vec2(texelSize.x, 0.0);
  vR = vUv + vec2(texelSize.x, 0.0);
  vT = vUv + vec2(0.0, texelSize.y);
  vB = vUv - vec2(0.0, texelSize.y);
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const head = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv, vL, vR, vT, vB;
out vec4 o;
`;

const FRAG = {
  splat:
    head +
    `uniform sampler2D uTarget; uniform float aspect; uniform vec3 color; uniform vec2 point; uniform float radius;
void main() {
  vec2 p = vUv - point; p.x *= aspect;
  vec3 splat = exp(-dot(p, p) / radius) * color;
  o = vec4(texture(uTarget, vUv).xyz + splat, 1.0);
}`,
  advect:
    head +
    `uniform sampler2D uVelocity, uSource; uniform vec2 texelSize; uniform float dt, dissipation;
void main() {
  vec2 coord = vUv - dt * texture(uVelocity, vUv).xy * texelSize;
  o = texture(uSource, coord) / (1.0 + dissipation * dt);
}`,
  divergence:
    head +
    `uniform sampler2D uVelocity;
void main() {
  float L = texture(uVelocity, vL).x, R = texture(uVelocity, vR).x;
  float T = texture(uVelocity, vT).y, B = texture(uVelocity, vB).y;
  vec2 C = texture(uVelocity, vUv).xy;
  if (vL.x < 0.0) L = -C.x;
  if (vR.x > 1.0) R = -C.x;
  if (vT.y > 1.0) T = -C.y;
  if (vB.y < 0.0) B = -C.y;
  o = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);
}`,
  curl:
    head +
    `uniform sampler2D uVelocity;
void main() {
  float L = texture(uVelocity, vL).y, R = texture(uVelocity, vR).y;
  float T = texture(uVelocity, vT).x, B = texture(uVelocity, vB).x;
  o = vec4(0.5 * (R - L - T + B), 0.0, 0.0, 1.0);
}`,
  vorticity:
    head +
    `uniform sampler2D uVelocity, uCurl; uniform float curl, dt;
void main() {
  float L = texture(uCurl, vL).x, R = texture(uCurl, vR).x;
  float T = texture(uCurl, vT).x, B = texture(uCurl, vB).x;
  float C = texture(uCurl, vUv).x;
  vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
  force /= length(force) + 0.0001;
  force *= curl * C; force.y *= -1.0;
  vec2 vel = texture(uVelocity, vUv).xy + force * dt;
  o = vec4(clamp(vel, -1000.0, 1000.0), 0.0, 1.0);
}`,
  pressure:
    head +
    `uniform sampler2D uPressure, uDivergence;
void main() {
  float L = texture(uPressure, vL).x, R = texture(uPressure, vR).x;
  float T = texture(uPressure, vT).x, B = texture(uPressure, vB).x;
  o = vec4((L + R + B + T - texture(uDivergence, vUv).x) * 0.25, 0.0, 0.0, 1.0);
}`,
  gradient:
    head +
    `uniform sampler2D uPressure, uVelocity;
void main() {
  float L = texture(uPressure, vL).x, R = texture(uPressure, vR).x;
  float T = texture(uPressure, vT).x, B = texture(uPressure, vB).x;
  vec2 vel = texture(uVelocity, vUv).xy - vec2(R - L, T - B);
  o = vec4(vel, 0.0, 1.0);
}`,
  clear:
    head +
    `uniform sampler2D uTexture; uniform float value;
void main() { o = value * texture(uTexture, vUv); }`,
  display:
    head +
    `uniform sampler2D uDye; uniform float strength;
void main() {
  vec3 c = texture(uDye, vUv).rgb;
  float m = max(c.r, max(c.g, c.b));
  float a = (1.0 - exp(-1.7 * m)) * strength;
  o = vec4(c / max(m, 0.0001) * a, a);
}`,
};

const hex = (s) => {
  const v = s.trim().replace("#", "");
  const n = parseInt(v.length === 3 ? v.replace(/./g, "$&$&") : v, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((x) => x / 255);
};

function compile(gl, type, src) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(sh));
  }
  return sh;
}

function program(gl, frag) {
  const pr = gl.createProgram();
  gl.attachShader(pr, compile(gl, gl.VERTEX_SHADER, VERT));
  gl.attachShader(pr, compile(gl, gl.FRAGMENT_SHADER, frag));
  gl.bindAttribLocation(pr, 0, "aPosition");
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(pr));
  }
  const uniforms = {};
  const count = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < count; i++) {
    const name = gl.getActiveUniform(pr, i).name;
    uniforms[name] = gl.getUniformLocation(pr, name);
  }
  return { pr, uniforms };
}

function makeFbo(gl, w, h) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA16F,
    w,
    h,
    0,
    gl.RGBA,
    gl.HALF_FLOAT,
    null,
  );
  const fbo = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(
    gl.FRAMEBUFFER,
    gl.COLOR_ATTACHMENT0,
    gl.TEXTURE_2D,
    tex,
    0,
  );
  gl.viewport(0, 0, w, h);
  gl.clearColor(0, 0, 0, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
  return { tex, fbo, w, h, texel: [1 / w, 1 / h] };
}

function makeDouble(gl, w, h) {
  const d = { read: makeFbo(gl, w, h), write: makeFbo(gl, w, h) };
  d.swap = () => {
    const t = d.read;
    d.read = d.write;
    d.write = t;
  };
  return d;
}

// Smoke in the page's gradient colours that the cursor stirs, with a faint drift of its own.
function startFluid(canvas, hero) {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
  });
  if (!gl) return null;
  if (
    !gl.getExtension("EXT_color_buffer_float") &&
    !gl.getExtension("EXT_color_buffer_half_float")
  ) {
    return null;
  }

  let progs;
  try {
    progs = Object.fromEntries(
      Object.entries(FRAG).map(([k, f]) => [k, program(gl, f)]),
    );
  } catch {
    return null;
  }

  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]),
    gl.STATIC_DRAW,
  );
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const SIM = 128;
  const DYE = 512;
  let velocity, dye, pressure, divergence, curl;
  let aspect = 1;

  const size = (res) => {
    const a = canvas.width / canvas.height;
    return a >= 1 ? [Math.round(res * a), res] : [res, Math.round(res / a)];
  };

  const build = () => {
    aspect = canvas.width / canvas.height;
    const [sw, sh] = size(SIM);
    const [dw, dh] = size(DYE);
    velocity = makeDouble(gl, sw, sh);
    dye = makeDouble(gl, dw, dh);
    pressure = makeDouble(gl, sw, sh);
    divergence = makeFbo(gl, sw, sh);
    curl = makeFbo(gl, sw, sh);
  };

  const pick = (p) => {
    gl.useProgram(p.pr);
    return p.uniforms;
  };
  const bind = (u, name, tex, unit) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(u[name], unit);
  };
  const draw = (target) => {
    if (target) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
      gl.viewport(0, 0, target.w, target.h);
    } else {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
    gl.drawArrays(gl.TRIANGLE_FAN, 0, 4);
  };

  const splat = (x, y, dx, dy, color, radius) => {
    let u = pick(progs.splat);
    gl.uniform1f(u.aspect, aspect);
    gl.uniform2f(u.point, x, y);
    gl.uniform1f(u.radius, radius);
    bind(u, "uTarget", velocity.read.tex, 0);
    gl.uniform3f(u.color, dx, dy, 0);
    draw(velocity.write);
    velocity.swap();
    u = pick(progs.splat);
    gl.uniform1f(u.aspect, aspect);
    gl.uniform2f(u.point, x, y);
    gl.uniform1f(u.radius, radius);
    bind(u, "uTarget", dye.read.tex, 0);
    gl.uniform3f(u.color, color[0], color[1], color[2]);
    draw(dye.write);
    dye.swap();
  };

  const step = (dt) => {
    let u = pick(progs.curl);
    gl.uniform2fv(u.texelSize, velocity.read.texel);
    bind(u, "uVelocity", velocity.read.tex, 0);
    draw(curl);

    u = pick(progs.vorticity);
    gl.uniform2fv(u.texelSize, velocity.read.texel);
    bind(u, "uVelocity", velocity.read.tex, 0);
    bind(u, "uCurl", curl.tex, 1);
    gl.uniform1f(u.curl, 28);
    gl.uniform1f(u.dt, dt);
    draw(velocity.write);
    velocity.swap();

    u = pick(progs.divergence);
    gl.uniform2fv(u.texelSize, velocity.read.texel);
    bind(u, "uVelocity", velocity.read.tex, 0);
    draw(divergence);

    u = pick(progs.clear);
    bind(u, "uTexture", pressure.read.tex, 0);
    gl.uniform1f(u.value, 0.8);
    draw(pressure.write);
    pressure.swap();

    u = pick(progs.pressure);
    gl.uniform2fv(u.texelSize, velocity.read.texel);
    bind(u, "uDivergence", divergence.tex, 0);
    for (let i = 0; i < 20; i++) {
      bind(u, "uPressure", pressure.read.tex, 1);
      draw(pressure.write);
      pressure.swap();
    }

    u = pick(progs.gradient);
    gl.uniform2fv(u.texelSize, velocity.read.texel);
    bind(u, "uPressure", pressure.read.tex, 0);
    bind(u, "uVelocity", velocity.read.tex, 1);
    draw(velocity.write);
    velocity.swap();

    u = pick(progs.advect);
    gl.uniform2fv(u.texelSize, velocity.read.texel);
    bind(u, "uVelocity", velocity.read.tex, 0);
    bind(u, "uSource", velocity.read.tex, 0);
    gl.uniform1f(u.dt, dt);
    gl.uniform1f(u.dissipation, 0.2);
    draw(velocity.write);
    velocity.swap();

    u = pick(progs.advect);
    gl.uniform2fv(u.texelSize, dye.read.texel);
    bind(u, "uVelocity", velocity.read.tex, 0);
    bind(u, "uSource", dye.read.tex, 1);
    gl.uniform1f(u.dt, dt);
    gl.uniform1f(u.dissipation, 0.4);
    draw(dye.write);
    dye.swap();
  };

  const render = () => {
    const u = pick(progs.display);
    bind(u, "uDye", dye.read.tex, 0);
    gl.uniform1f(u.strength, 0.62);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    draw(null);
    gl.disable(gl.BLEND);
  };

  const fit = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(2, Math.round(hero.clientWidth * dpr));
    const h = Math.max(2, Math.round(hero.clientHeight * dpr));
    if (w === canvas.width && h === canvas.height && velocity) return;
    canvas.width = w;
    canvas.height = h;
    build();
  };
  fit();
  const ro = new ResizeObserver(fit);
  ro.observe(hero);

  let from = [0.1, 0.46, 0.82];
  let to = [0.61, 0.15, 0.69];
  const readColors = () => {
    const cs = getComputedStyle(document.documentElement);
    const a = cs.getPropertyValue("--mui-palette-accent-from");
    const b = cs.getPropertyValue("--mui-palette-accent-to");
    if (a && b) {
      from = hex(a);
      to = hex(b);
    }
  };
  readColors();
  const colorTimer = setInterval(readColors, 1000);
  const tint = (t, k) => {
    const m = Math.min(1, Math.max(0, t));
    return [0, 1, 2].map((i) => (from[i] + (to[i] - from[i]) * m) * k);
  };

  let last = null;
  const onMove = (e) => {
    const r = hero.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = 1 - (e.clientY - r.top) / r.height;
    const inside = x >= 0 && x <= 1 && y >= 0 && y <= 1;
    if (inside && last) {
      const dx = x - last.x;
      const dy = y - last.y;
      const speed = Math.min(1, Math.hypot(dx, dy) * 22);
      if (speed > 0.002) {
        splat(
          x,
          y,
          dx * 5200,
          dy * 5200,
          tint(x + (e.clientY / window.innerHeight) * 0.3, 0.3 + speed * 0.4),
          0.0042,
        );
      }
    }
    last = inside ? { x, y } : null;
  };
  window.addEventListener("pointermove", onMove);

  let visible = true;
  let prev = performance.now();
  let t = 0;
  let raf = 0;
  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    if (!visible || document.hidden) {
      prev = now;
      return;
    }
    const dt = Math.min((now - prev) / 1000, 0.033);
    prev = now;
    t += dt;
    // a slow wanderer keeps the smoke faintly alive when nobody is moving the cursor
    const ax = 0.5 + 0.34 * Math.sin(t * 0.37) + 0.1 * Math.sin(t * 0.91);
    const ay = 0.5 + 0.3 * Math.cos(t * 0.29) + 0.08 * Math.sin(t * 0.77);
    splat(
      ax,
      ay,
      Math.cos(t * 0.7) * 90,
      Math.sin(t * 0.55) * 90,
      tint(0.5 + 0.5 * Math.sin(t * 0.5), 0.05),
      0.007,
    );
    step(dt);
    render();
  };
  raf = requestAnimationFrame(frame);

  const io = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
    },
    { threshold: 0 },
  );
  io.observe(hero);

  return () => {
    cancelAnimationFrame(raf);
    clearInterval(colorTimer);
    window.removeEventListener("pointermove", onMove);
    ro.disconnect();
    io.disconnect();
  };
}

export default function FluidSmoke({ heroRef }) {
  const canvasRef = useRef(null);
  const reduce = useReducedMotion();
  const fine = useMediaQuery("(hover: hover) and (pointer: fine)");

  useEffect(() => {
    const canvas = canvasRef.current;
    const hero = heroRef.current;
    if (!canvas || !hero || reduce || !fine) return undefined;
    const stop = startFluid(canvas, hero);
    return stop || undefined;
  }, [heroRef, reduce, fine]);

  if (reduce || !fine) return null;
  return (
    <Box
      component="canvas"
      ref={canvasRef}
      aria-hidden
      sx={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 0,
      }}
    />
  );
}
