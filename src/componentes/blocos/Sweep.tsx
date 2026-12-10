import type { CSSProperties, ReactNode } from "react";
import "./Sweep.css";

/* Botão com uma luz que dá a volta na borda, a partir do bloco Sweep
   do Bencho. Faz parte desta página. Licença Bencho Pro: não é um kit avulso.

   A cor fica parada. O que gira é uma máscara, no mesmo ângulo da linha
   da borda, para os dois não se separarem. */

const estilo = {
  "--swb-lap": "5.5s",
  "--swb-glow": 0.55,
  "--swb-r": "999px",
} as CSSProperties;

export function Sweep({
  children,
  href,
  type = "submit",
  disabled,
}: {
  children: ReactNode;
  href?: string;
  type?: "submit" | "button";
  disabled?: boolean;
}) {
  if (href) {
    return (
      <a className="swb" href={href} style={estilo} target="_blank" rel="noreferrer">
        {children}
      </a>
    );
  }
  return (
    <button className="swb" type={type} style={estilo} disabled={disabled}>
      {children}
    </button>
  );
}
