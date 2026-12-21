import { useEffect, useRef } from "react";
import "./glass-ribbon.css";

const vertex = `
attribute vec2 aRibbon;
uniform vec2 uSize;
uniform vec2 uPointer;
uniform mediump float uTime;
varying mediump vec3 vNormal;
varying mediump vec2 vRibbon;

vec3 surface(float t, float s) {
  bool narrow = uSize.x < 700.0;
  float y = 1.24 - 1.80 * smoothstep(0.0, 0.67, t)
    + 0.25 * sin((t - 0.58) * 7.0) * smoothstep(0.52, 0.78, t);
  float x = 1.32 - 2.45 * pow(t, 1.58) - 0.29 * sin(t * 3.14159);
  float twist = t * 11.0 + 0.23 * sin(t * 9.0 + uTime * 0.55);
  float width = 0.37 + 0.11 * sin(t * 3.14159);
  float ribs = 0.006 * cos(s * 44.0);
  vec3 center = vec3(x, y, 0.12 * sin(t * 8.0));
  center.y += sin(t * 7.0 - uTime * 0.65) * 0.065 + uPointer.y;
  center.x += uPointer.x;
  vec3 across = vec3(0.35 * cos(t * 5.0), cos(twist), sin(twist));
  vec3 position = center + s * width * across + vec3(0.0, 0.0, ribs);
  if (narrow) {
    position.x = position.x * 0.92 + 0.28;
    position.y = position.y * 0.68 - 0.41;
  }
  return position;
}

void main() {
  vec3 p = surface(aRibbon.x, aRibbon.y);
  vec3 tangent = surface(aRibbon.x + 0.001, aRibbon.y) - p;
  vec3 across = surface(aRibbon.x, aRibbon.y + 0.002) - p;
  vNormal = normalize(cross(tangent, across));
  vRibbon = aRibbon;
  gl_Position = vec4(p.xy, 0.0, 1.0);
}
`;

const fragment = `
precision mediump float;
varying mediump vec3 vNormal;
varying mediump vec2 vRibbon;
uniform mediump float uTime;

void main() {
  vec3 n = normalize(gl_FrontFacing ? vNormal : -vNormal);
  vec3 light = normalize(vec3(0.4, 0.72, 0.64));
  float fresnel = pow(1.0 - abs(n.z), 2.0);
  float glint = pow(abs(dot(n, light)), 12.0);
  float reflection = pow(abs(dot(n, normalize(vec3(-0.2, 0.36, 0.91)))), 24.0);
  float refractedLight = pow(0.5 + 0.5 * cos(vRibbon.x * 24.0 + n.z * 3.8 - uTime * 0.6), 5.0);
  float band = pow(0.5 + 0.5 * cos(vRibbon.y * 44.0), 4.0);
  float rim = smoothstep(0.92, 0.995, abs(vRibbon.y));
  float flow = 0.63 + 0.37 * sin(vRibbon.x * 15.0 - uTime * 0.8);
  vec3 amber = vec3(1.0, 0.29, 0.024);
  vec3 color = amber * (0.45 + 0.55 * fresnel + 0.68 * band) * flow;
  color += vec3(1.0, 0.67, 0.25) * (0.95 * glint + 0.55 * rim + 0.22 * band);
  color += vec3(1.0, 0.42, 0.09) * refractedLight * (0.10 + 0.62 * band);
  color += vec3(1.0, 0.87, 0.59) * reflection * (0.12 + 0.62 * band);
  gl_FragColor = vec4(color * 1.32, 0.83 + 0.24 * max(glint, rim));
}
`;

function makeRibbon() {
  const vertices: number[] = [];
  const length = 150;
  const ribs = 80;
  for (let i = 0; i < length; i++) {
    for (let j = 0; j < ribs; j++) {
      const t0 = i / length;
      const t1 = (i + 1) / length;
      const s0 = j * 2 / ribs - 1;
      const s1 = (j + 1) * 2 / ribs - 1;
      vertices.push(t0, s0, t1, s0, t0, s1, t0, s1, t1, s0, t1, s1);
    }
  }
  return new Float32Array(vertices);
}

export function GlassRibbon() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const hero = canvas?.parentElement;
    if (!canvas || !hero) return;
    const gl = canvas.getContext("webgl", { alpha: true, antialias: true });
    if (!gl) return;

    const program = gl.createProgram();
    const buffer = gl.createBuffer();
    if (!program || !buffer) return;
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type);
      if (!shader) return;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteBuffer(buffer);
      return;
    }

    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    const mesh = makeRibbon();
    gl.bufferData(gl.ARRAY_BUFFER, mesh, gl.STATIC_DRAW);
    const ribbon = gl.getAttribLocation(program, "aRibbon");
    gl.enableVertexAttribArray(ribbon);
    gl.vertexAttribPointer(ribbon, 2, gl.FLOAT, false, 0, 0);
    const size = gl.getUniformLocation(program, "uSize");
    const time = gl.getUniformLocation(program, "uTime");
    const pointer = gl.getUniformLocation(program, "uPointer");
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = true;
    let frame = 0;
    let elapsed = 0;
    let previous = 0;
    let cursor = 0;
    let x = 0;
    let y = 0;

    function draw(now: number) {
      frame = 0;
      if (!canvas || !gl || !hero) return;
      const width = hero.clientWidth;
      const height = hero.clientHeight;
      if (!width || !height) return;
      const scale = Math.min(window.devicePixelRatio || 1, 1.5);
      const pixelWidth = Math.round(width * scale);
      const pixelHeight = Math.round(height * scale);
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
        gl.viewport(0, 0, pixelWidth, pixelHeight);
      }
      if (!motion.matches) {
        elapsed += previous ? Math.min((now - previous) / 1000, 0.05) : 0;
        x += (cursor - x) * 0.045;
        y += (Math.min(window.scrollY / height, 1) * 0.09 - y) * 0.045;
      }
      previous = now;
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(size, width, height);
      gl.uniform1f(time, motion.matches ? 0 : elapsed);
      gl.uniform2f(pointer, motion.matches ? 0 : x, motion.matches ? 0 : y);
      gl.drawArrays(gl.TRIANGLES, 0, mesh.length / 2);
      if (!motion.matches && visible && !document.hidden) frame = requestAnimationFrame(draw);
    }

    const refresh = () => {
      cancelAnimationFrame(frame);
      previous = 0;
      frame = 0;
      if (visible && !document.hidden) frame = requestAnimationFrame(draw);
    };
    const move = (event: PointerEvent) => {
      cursor = event.pointerType === "mouse" ? (event.clientX / window.innerWidth - 0.5) * 0.11 : 0;
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refresh();
    });
    observer.observe(hero);
    const resize = new ResizeObserver(refresh);
    resize.observe(hero);
    hero.addEventListener("pointermove", move, { passive: true });
    motion.addEventListener("change", refresh);
    document.addEventListener("visibilitychange", refresh);
    refresh();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resize.disconnect();
      hero.removeEventListener("pointermove", move);
      motion.removeEventListener("change", refresh);
      document.removeEventListener("visibilitychange", refresh);
      gl.deleteProgram(program);
      gl.deleteBuffer(buffer);
    };
  }, []);

  return <canvas ref={ref} className="c-glass-ribbon" aria-hidden="true" />;
}

