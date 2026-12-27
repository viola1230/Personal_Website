import { gsap } from "gsap";
import { makeLines } from "./lettering";
import { wave as w, palette } from "./tokens.json";

type Strip = { points: Float32Array; index: number };
type Draw = (x: number, phase: number, amplitude: number, widths: number[]) => void;
const ink = palette.accent;
function gpu(canvas: HTMLCanvasElement, strips: Strip[]): Draw | null {
  const gl = canvas.getContext("webgl2", {
    antialias: true,
    alpha: true,
    failIfMajorPerformanceCaveat: true,
  });
  if (!gl) return null;
  // Build each contour as a pair of offset edges. Vertices stay on the GPU between frames.
  const mesh: number[] = [];
  for (const { points, index } of strips) {
    const pair = (j: number, side: number) => {
      const a = Math.max(0, j - 2),
        b = Math.min(points.length - 2, j + 2);
      mesh.push(
        points[j],
        points[j + 1],
        points[b] - points[a],
        points[b + 1] - points[a + 1],
        side,
        index,
      );
    };
    if (mesh.length) {
      mesh.push(...mesh.slice(-6));
      pair(0, -1);
    }
    for (let j = 0; j < points.length; j += 2) {
      pair(j, -1);
      pair(j, 1);
    }
  }
  const program = gl.createProgram()!;
  function shader(type: number, source: string) {
    const s = gl!.createShader(type)!;
    gl!.shaderSource(s, source);
    gl!.compileShader(s);
    gl!.attachShader(program, s);
    gl!.deleteShader(s);
  }
  shader(
    gl.VERTEX_SHADER,
    `#version 300 es
 layout(location=0) in vec4 line;
 layout(location=1) in vec2 edge;
 uniform vec2 scale;
 uniform vec3 motion;
 uniform vec4 widths;
 vec2 wave(vec2 a){
   float p=(a.x-motion.x)/${w.spread.toFixed(1)};
   return a+vec2(0.,motion.z*exp(-p*p*${w.falloff})*sin(p*${w.frequency}+motion.y+a.y*${w.tilt}));
 }
 void main(){
   vec2 center=wave(line.xy);
   vec2 tangent=normalize(wave(line.xy+line.zw*.5)-wave(line.xy-line.zw*.5));
   vec2 point=center+vec2(-tangent.y,tangent.x)*edge.x*widths[int(edge.y)]*.5;
   gl_Position=vec4((point-vec2(${(w.width / 2).toFixed(1)},0.))*scale,0.,1.);
 }`,
  );
  shader(
    gl.FRAGMENT_SHADER,
    `#version 300 es
 precision mediump float;
 uniform vec3 ink;
 out vec4 fragment;
 void main(){ fragment=vec4(ink,1.); }`,
  );
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mesh), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 24, 0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 24, 16);
  const location = (id: string) => gl.getUniformLocation(program, id);
  const dims = location("scale"),
    time = location("motion"),
    weights = location("widths");
  gl.uniform3fv(
    location("ink"),
    ink
      .slice(1)
      .match(/../g)!
      .map((x) => parseInt(x, 16) / 255),
  );
  return (x, phase, amplitude, widths) => {
    const scale = Math.min(canvas.width / w.width, canvas.height / w.height);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(dims, (2 * scale) / canvas.width, (-2 * scale) / canvas.height);
    gl.uniform3f(time, x, phase, amplitude);
    gl.uniform4fv(weights, widths);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, mesh.length / 6);
  };
}

function software(canvas: HTMLCanvasElement, strips: Strip[], name: string): Draw {
  const ctx = canvas.getContext("2d")!;
  return (x, phase, amplitude, widths) => {
    const scale = Math.min(canvas.width / w.width, canvas.height / w.height);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(canvas.width / 2 - (w.width * scale) / 2, canvas.height / 2);
    ctx.scale(scale, scale);
    const wave = (u: number, v: number) => {
      const p = (u - x) / w.spread;
      return v + amplitude * Math.exp(-p * p * w.falloff) * Math.sin(p * w.frequency + phase + v * w.tilt);
    };
    if (name === w.name) {
      ctx.strokeStyle = ink;
      ctx.lineJoin = "round";
      for (const { points, index } of strips) {
        ctx.lineWidth = widths[index];
        ctx.beginPath();
        for (let j = 0; j < points.length; j += 2) {
          const u = points[j],
            y = wave(u, points[j + 1]);
          if (!j) ctx.moveTo(u, y);
          else ctx.lineTo(u, y);
        }
        ctx.stroke();
      }
    } else {
      // A changed wordmark still works without redrawing the bespoke VIOLA paths.
      ctx.fillStyle = ink;
      ctx.font = "900 " + w.height * 0.8 + "px sans-serif";
      ctx.textBaseline = "middle";
      ctx.scale(w.width / Math.max(1, ctx.measureText(name).width), 1);
      let u = 0;
      for (const ch of name) {
        ctx.fillText(ch, u, wave(u, 0));
        u += ctx.measureText(ch).width;
      }
    }
    ctx.restore();
  };
}
export function wave(reduce: MediaQueryList) {
  let canvas = document.querySelector<HTMLCanvasElement>("#wave")!;
  const parent = canvas.closest("section")!,
    toggle = parent.querySelector<HTMLButtonElement>("#wave-toggle")!;
  const name = canvas.parentElement!.getAttribute("aria-label")!;
  const strips = makeLines().flatMap((row) =>
    [row.v, row.a, row.bar, row.i, row.o, row.l].map((points, i) => ({
      points,
      index: Math.max(0, i - 2),
    })),
  );
  let draw = name === w.name ? gpu(canvas, strips) : null;
  if (!draw) {
    const fallback = canvas.cloneNode() as HTMLCanvasElement;
    canvas.replaceWith(fallback);
    canvas = fallback;
    draw = software(canvas, strips, name);
  }
  const center = w.width / 2;
  let x = center,
    aim = center,
    last = -Infinity,
    elapsed = 0,
    held: number | null = null,
    visible = false,
    paused = reduce.matches;
  function paint() {
    const weight = (offset: number, span: number) => Math.min(1, Math.abs(x - offset) / span);
    draw!(x, elapsed * w.phase, held === null ? w.idleAmplitude : w.pressedAmplitude, [
      w.ink,
      ...w.weights.map(([base, add, x, reach]) => base + add * weight(x, reach)),
    ]);
  }
  function resize() {
    const ratio = Math.min(devicePixelRatio, w.dpr);
    canvas.width = Math.round(canvas.clientWidth * ratio);
    canvas.height = Math.round(canvas.clientHeight * ratio);
    paint();
  }
  function frame(_: number, delta: number) {
    const dt = Math.min(w.frameCap, delta);
    elapsed += dt;
    if (performance.now() - last > w.delay && held === null)
      aim = center + w.reach * Math.sin(elapsed * w.speed);
    x += (aim - x) * (1 - Math.exp(-dt / w.response));
    paint();
  }
  function sync() {
    gsap.ticker.remove(frame);
    if (visible && !paused && !document.hidden) gsap.ticker.add(frame);
    toggle.setAttribute("aria-pressed", String(paused));
    parent.querySelector<HTMLElement>("[data-hint]")!.hidden = paused;
    parent.querySelector<HTMLElement>("[data-still]")!.hidden = !paused;
  }
  function move(e: PointerEvent) {
    if (paused || !e.isPrimary) return;
    const r = canvas.getBoundingClientRect();
    aim = center + (e.clientX - r.left - r.width / 2) / Math.min(r.width / w.width, r.height / w.height);
    last = performance.now();
  }
  parent.addEventListener("pointermove", move);
  canvas.onpointerdown = (e) => {
    if (!paused && e.button === 0 && e.isPrimary) {
      move(e);
      held = e.pointerId;
      canvas.setPointerCapture(held);
    }
  };
  canvas.onlostpointercapture = () => {
    held = null;
  };
  toggle.onclick = () => {
    paused = !paused;
    held = null;
    sync();
  };
  reduce.onchange = () => {
    paused = reduce.matches;
    sync();
  };
  document.addEventListener("visibilitychange", sync);
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(canvas);
  resize();
  sync();
  (canvas.nextElementSibling as HTMLElement).hidden = true;
}
