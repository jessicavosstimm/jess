import { ROTULO_PORTE, type Porte } from "../../portes";
import "./PorteChips.css";

/* Porte do cão, a partir do bloco Filter chips do Bencho.
   Faz parte desta hospedagem. Licença Bencho Pro: não é um kit avulso. */

const OPCOES: Porte[] = ["pequeno", "medio", "grande"];

export function PorteChips({
  value,
  onChange,
  rotulo = "Porte do cão",
}: {
  value: Porte | null;
  onChange: (porte: Porte) => void;
  rotulo?: string;
}) {
  const andar = (passo: number) => {
    const atual = value ? OPCOES.indexOf(value) : -1;
    const proximo = (atual + passo + OPCOES.length) % OPCOES.length;
    onChange(OPCOES[proximo]);
  };

  return (
    <div
      className="fch"
      role="radiogroup"
      aria-label={rotulo}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowDown") {
          e.preventDefault();
          andar(1);
        }
        if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
          e.preventDefault();
          andar(-1);
        }
      }}
    >
      {OPCOES.map((porte) => {
        const ligado = value === porte;
        return (
          <button
            key={porte}
            type="button"
            className="fch-chip"
            role="radio"
            aria-checked={ligado}
            data-on={ligado || undefined}
            onClick={() => onChange(porte)}
          >
            <svg className="fch-mark" viewBox="0 0 14 14" width="14" height="14" aria-hidden="true">
              <path className="fch-a" d="M7 2.5v9" />
              <path className="fch-b" d="M2.5 7h9" />
            </svg>
            {ROTULO_PORTE[porte]}
          </button>
        );
      })}
    </div>
  );
}
