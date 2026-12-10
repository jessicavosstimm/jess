import { useEffect, useRef } from "react";
import "./MagneticLetters.css";

/* Título que responde ao ponteiro, a partir do bloco Magnetic letters
   do Bencho. Faz parte desta página. Licença Bencho Pro: não é um kit avulso.

   Cada letra é uma mola. O ponteiro só marca o alvo: um pouco para
   perto, uma inclinação, e a letra vai até lá. No toque, nada disso
   corre, para o título não pular enquanto a página rola. */

const STIFF = 380;
const DAMP = 26;
const SHARE = 0.5;
const SIDE = 0.25;
const GROW = 0.06;

type Letra = {
  cx: number;
  cy: number;
  x: number;
  y: number;
  r: number;
  s: number;
  vx: number;
  vy: number;
  vr: number;
  vs: number;
};

export function MagneticLetters({
  text,
  pull = 32,
  reach = 140,
  tilt = 6,
}: {
  text: string;
  pull?: number;
  reach?: number;
  tilt?: number;
}) {
  const root = useRef<HTMLSpanElement | null>(null);
  const tune = useRef({ pull, reach, tilt });
  tune.current = { pull, reach, tilt };
  const palavras = text.split(" ");

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const host = (el.closest(".topo") as HTMLElement | null) ?? el;
    const spans = Array.from(el.querySelectorAll<HTMLSpanElement>(".mgl-ch"));
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const letras: Letra[] = spans.map(() => ({
      cx: 0, cy: 0, x: 0, y: 0, r: 0, s: 1, vx: 0, vy: 0, vr: 0, vs: 0,
    }));
    let ptr: { x: number; y: number } | null = null;
    let raf = 0;
    let last = 0;

    const medir = () => {
      spans.forEach((sp, i) => {
        letras[i].cx = sp.offsetLeft + sp.offsetWidth / 2;
        letras[i].cy = sp.offsetTop + sp.offsetHeight / 2;
      });
    };
    medir();
    const obs = new ResizeObserver(medir);
    obs.observe(el);

    const pintar = (i: number) => {
      const l = letras[i];
      spans[i].style.transform = quieto
        ? ""
        : `translate(${l.x.toFixed(2)}px, ${l.y.toFixed(2)}px) rotate(${l.r.toFixed(2)}deg) scale(${l.s.toFixed(4)})`;
    };

    const frame = (now: number) => {
      const dt = Math.min(0.032, (now - (last || now)) / 1000 || 1 / 60);
      last = now;
      const { pull: p, reach: R, tilt: T } = tune.current;
      const share = (p / 100) * SHARE;
      let movendo = false;
      letras.forEach((l, i) => {
        let tx = 0, ty = 0, tr = 0, ts = 1;
        if (ptr) {
          const dx = ptr.x - l.cx;
          const dy = ptr.y - l.cy;
          const d = Math.hypot(dx, dy);
          const u = Math.max(0, 1 - d / R);
          const f = u * u * (3 - 2 * u);
          tx = dx * share * SIDE * f;
          ty = dy * share * f;
          tr = T * Math.max(-1, Math.min(1, dx / (R / 2))) * f;
          ts = 1 + GROW * (p / 100) * f;
        }
        if (!quieto) {
          const n = 3;
          const h = dt / n;
          for (let s = 0; s < n; s++) {
            l.vx += (STIFF * (tx - l.x) - DAMP * l.vx) * h; l.x += l.vx * h;
            l.vy += (STIFF * (ty - l.y) - DAMP * l.vy) * h; l.y += l.vy * h;
            l.vr += (STIFF * (tr - l.r) - DAMP * l.vr) * h; l.r += l.vr * h;
            l.vs += (STIFF * (ts - l.s) - DAMP * l.vs) * h; l.s += l.vs * h;
          }
          if (
            Math.abs(tx - l.x) + Math.abs(ty - l.y) + Math.abs(tr - l.r) > 0.02 ||
            Math.abs(ts - l.s) > 0.001 ||
            Math.abs(l.vx) + Math.abs(l.vy) + Math.abs(l.vr) > 0.02
          ) movendo = true;
          else {
            l.x = tx; l.y = ty; l.r = tr; l.s = ts;
            l.vx = l.vy = l.vr = l.vs = 0;
          }
        }
        pintar(i);
      });
      raf = movendo ? requestAnimationFrame(frame) : 0;
      if (!raf) last = 0;
    };
    const acordar = () => { if (!raf) raf = requestAnimationFrame(frame); };

    const mover = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const b = el.getBoundingClientRect();
      const z = b.width / (el.offsetWidth || 1) || 1;
      ptr = { x: (e.clientX - b.left) / z, y: (e.clientY - b.top) / z };
      acordar();
    };
    const sair = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      ptr = null;
      acordar();
    };

    host.addEventListener("pointermove", mover);
    host.addEventListener("pointerleave", sair);
    return () => {
      cancelAnimationFrame(raf);
      obs.disconnect();
      host.removeEventListener("pointermove", mover);
      host.removeEventListener("pointerleave", sair);
    };
  }, [text]);

  return (
    <span ref={root} className="mgl">
      {palavras.map((palavra, pi) => (
        <span className="mgl-word" key={`${palavra}-${pi}`}>
          {Array.from(palavra).map((c, i) => (
            <span className="mgl-ch" key={i}>{c}</span>
          ))}
          {pi < palavras.length - 1 ? <span className="mgl-sp"> </span> : null}
        </span>
      ))}
    </span>
  );
}
