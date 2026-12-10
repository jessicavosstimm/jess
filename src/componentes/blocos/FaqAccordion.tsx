import { useState, type CSSProperties } from "react";
import { ChevronDown, Plus } from "lucide-react";
import "./FaqAccordion.css";

/* Perguntas de como a hospedagem funciona, a partir do bloco FAQ accordion
   do Bencho. Faz parte desta página. Licença Bencho Pro: não é um kit avulso. */

export function FaqAccordion({
  items,
  icon = "Plus",
  single = true,
}: {
  items: { q: string; a: string }[];
  icon?: "Plus" | "Chevron";
  single?: boolean;
}) {
  const [open, setOpen] = useState<number[]>([0]);

  const toggle = (i: number) => {
    const was = open.includes(i);
    setOpen((o) => (was ? o.filter((x) => x !== i) : single ? [i] : [...o, i]));
  };

  const Mark = icon === "Chevron" ? ChevronDown : Plus;

  return (
    <div className="fqa">
      <div className="fqa-list" data-icon={icon}>
        {items.map((it, i) => {
          const on = open.includes(i);
          const palavras = it.a.split(/\s+/).filter(Boolean);
          return (
            <div key={it.q} className="fqa-item" data-open={on || undefined}>
              <button
                type="button"
                className="fqa-q"
                aria-expanded={on}
                aria-controls={`fqa-a-${i}`}
                onClick={() => toggle(i)}
              >
                <span>{it.q}</span>
                <Mark className="fqa-mark" size={16} strokeWidth={2} aria-hidden="true" />
              </button>
              <div className="fqa-a" id={`fqa-a-${i}`} role="region">
                <div>
                  <p aria-label={it.a}>
                    {palavras.map((w, k) => (
                      <span key={k} aria-hidden="true" style={{ "--k": k } as CSSProperties}>
                        {k === palavras.length - 1 ? w : `${w} `}
                      </span>
                    ))}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
