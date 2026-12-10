import type { Porte } from "./portes";

export type Cao = { id: number; nome: string; porte: Porte };
export type Tutor = { id: number; nome: string; telefone: string; caes: Cao[] };

type Lista = { tutores: Tutor[] };

async function pedir(caminho: string, init?: RequestInit): Promise<Lista> {
  let resposta: Response;
  try {
    resposta = await fetch(caminho, {
      ...init,
      headers: {
        ...(init?.body ? { "Content-Type": "application/json" } : {}),
        ...init?.headers,
      },
    });
  } catch {
    throw new Error("Não foi possível falar com o cadastro neste computador.");
  }

  const texto = await resposta.text();
  let corpo: { erro?: string; tutores?: Tutor[] } = {};
  if (texto) {
    try {
      corpo = JSON.parse(texto) as { erro?: string; tutores?: Tutor[] };
    } catch {
      corpo = {};
    }
  }
  if (!resposta.ok) {
    throw new Error(corpo.erro || "Não foi possível salvar o cadastro.");
  }
  return { tutores: corpo.tutores ?? [] };
}

export function listarTutores() {
  return pedir("/api/tutores");
}

export function criarTutor(entrada: { nome: string; telefone: string; caoNome: string; porte: Porte }) {
  return pedir("/api/tutores", { method: "POST", body: JSON.stringify(entrada) });
}

export function criarCao(tutorId: number, entrada: { nome: string; porte: Porte }) {
  return pedir(`/api/tutores/${tutorId}/caes`, { method: "POST", body: JSON.stringify(entrada) });
}

export function mudarPorte(caoId: number, porte: Porte) {
  return pedir(`/api/caes/${caoId}`, { method: "PATCH", body: JSON.stringify({ porte }) });
}

export function removerCao(caoId: number) {
  return pedir(`/api/caes/${caoId}`, { method: "DELETE" });
}

export function removerTutor(tutorId: number) {
  return pedir(`/api/tutores/${tutorId}`, { method: "DELETE" });
}
