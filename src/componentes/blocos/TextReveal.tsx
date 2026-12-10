import { Fragment, useLayoutEffect, useRef, type CSSProperties } from "react";
import "./TextReveal.css";

/* Parágrafo que chega palavra a palavra, a partir do bloco Text blur
   do Bencho. Faz parte desta página. Licença Bencho Pro: não é um kit avulso.

   Cada palavra sobe um pouco, saindo de um desfoque. A espera de cada
   uma é lida do lugar em que ela caiu na linha, então o texto varre
   de cima para baixo uma vez e fica legível. */

export function TextReveal({ text, speed = 1.2 }: { text: string; speed?: number }) {
  const root = useRef<HTMLParagraphElement>(null);
  const k = 1 / Math.max(0.25, speed);
  const palavras = text.split(" ");

  useLayoutEffect(() => {
    const p = root.current;
    if (!p) return;
    const bits = p.querySelectorAll<HTMLElement>(".trv-bit");
    const w = p.offsetWidth || 1;
    const h = p.offsetHeight || 1;
    const at = [...bits].map((b) =>
      ((b.offsetTop + b.offsetHeight / 2) / h) * 0.7 + ((b.offsetLeft + b.offsetWidth / 2) / w) * 0.3);
    const first = Math.min(...at);
    bits.forEach((b, i) => b.style.setProperty("--d", `${Math.round((at[i] - first) * 700 * k)}ms`));
  }, [k, text]);

  return (
    <p
      ref={root}
      className="trv lead"
      data-look="blur"
      style={{ "--trv-dur": `${Math.round(900 * k)}ms` } as CSSProperties}
    >
      {palavras.map((palavra, i) => (
        <Fragment key={`${palavra}-${i}`}>
          <span className="trv-word">
            <span className="trv-bit">{palavra}</span>
          </span>
          {i < palavras.length - 1 ? " " : null}
        </Fragment>
      ))}
    </p>
  );
}
