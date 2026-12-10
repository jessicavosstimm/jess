import { ehPorte, type Porte } from "./portes";
import { limparTelefone } from "./telefone";

export type NomeOk = { ok: true; nome: string };
export type Falha = { ok: false; erro: string };

export function lerNome(valor: unknown, rotulo: string): NomeOk | Falha {
  if (typeof valor !== "string") return { ok: false, erro: `${rotulo} precisa ser preenchido.` };
  const nome = valor.trim().replace(/\s+/g, " ");
  if (nome.length === 0) return { ok: false, erro: `${rotulo} precisa ser preenchido.` };
  if (nome.length < 2 || nome.length > 80) {
    return { ok: false, erro: `${rotulo} precisa ter entre 2 e 80 letras.` };
  }
  return { ok: true, nome };
}

export function lerTelefone(valor: unknown): { ok: true; telefone: string } | Falha {
  if (typeof valor !== "string") return { ok: false, erro: "Informe um telefone com DDD." };
  const telefone = limparTelefone(valor);
  if (!telefone) return { ok: false, erro: "Informe um telefone com DDD." };
  return { ok: true, telefone };
}

export function lerPorte(valor: unknown): { ok: true; porte: Porte } | Falha {
  if (!ehPorte(valor)) return { ok: false, erro: "Escolha o porte: pequeno, médio ou grande." };
  return { ok: true, porte: valor };
}
