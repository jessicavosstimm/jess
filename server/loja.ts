import fs from "node:fs";
import path from "node:path";
import type { Porte } from "../shared/portes";
import { lerNome, lerPorte, lerTelefone } from "../shared/validacao";

export type Cao = { id: number; nome: string; porte: Porte };
export type Tutor = { id: number; nome: string; telefone: string; caes: Cao[] };

type Gravado = {
  proximoId: number;
  tutores: { id: number; nome: string; telefone: string }[];
  caes: { id: number; tutorId: number; nome: string; porte: Porte }[];
};

export type OkLista = { ok: true; status: number; tutores: Tutor[] };
export type ErroLoja = { ok: false; status: number; erro: string };

const VAZIO: Gravado = { proximoId: 1, tutores: [], caes: [] };

export function abrirLoja(arquivo: string) {
  const ler = (): Gravado => {
    if (!fs.existsSync(arquivo)) return structuredClone(VAZIO);
    const texto = fs.readFileSync(arquivo, "utf8");
    const dados = JSON.parse(texto) as Gravado;
    return {
      proximoId: dados.proximoId ?? 1,
      tutores: dados.tutores ?? [],
      caes: dados.caes ?? [],
    };
  };

  const gravar = (dados: Gravado) => {
    fs.mkdirSync(path.dirname(arquivo), { recursive: true });
    const temporario = `${arquivo}.tmp`;
    fs.writeFileSync(temporario, JSON.stringify(dados, null, 2));
    fs.renameSync(temporario, arquivo);
  };

  const listar = (dados: Gravado): Tutor[] =>
    [...dados.tutores]
      .sort((a, b) => a.nome.localeCompare(b.nome, "pt") || a.id - b.id)
      .map((tutor) => ({
        id: tutor.id,
        nome: tutor.nome,
        telefone: tutor.telefone,
        caes: dados.caes
          .filter((cao) => cao.tutorId === tutor.id)
          .sort((a, b) => a.nome.localeCompare(b.nome, "pt") || a.id - b.id)
          .map((cao) => ({ id: cao.id, nome: cao.nome, porte: cao.porte })),
      }));

  const salvar = (dados: Gravado, status: number): OkLista => {
    gravar(dados);
    return { ok: true, status, tutores: listar(dados) };
  };

  return {
    listar(): Tutor[] {
      return listar(ler());
    },

    criarTutor(entrada: { nome: unknown; telefone: unknown; caoNome: unknown; porte: unknown }): OkLista | ErroLoja {
      const nome = lerNome(entrada.nome, "O nome do tutor");
      if (!nome.ok) return { ok: false, status: 400, erro: nome.erro };
      const telefone = lerTelefone(entrada.telefone);
      if (!telefone.ok) return { ok: false, status: 400, erro: telefone.erro };
      const caoNome = lerNome(entrada.caoNome, "O nome do cão");
      if (!caoNome.ok) return { ok: false, status: 400, erro: caoNome.erro };
      const porte = lerPorte(entrada.porte);
      if (!porte.ok) return { ok: false, status: 400, erro: porte.erro };

      const dados = ler();
      if (dados.tutores.some((tutor) => tutor.telefone === telefone.telefone)) {
        return { ok: false, status: 409, erro: "Já existe um tutor com este telefone. Adicione o cão nele." };
      }
      const tutorId = dados.proximoId++;
      const caoId = dados.proximoId++;
      dados.tutores.push({ id: tutorId, nome: nome.nome, telefone: telefone.telefone });
      dados.caes.push({ id: caoId, tutorId, nome: caoNome.nome, porte: porte.porte });
      return salvar(dados, 201);
    },

    criarCao(tutorId: number, entrada: { nome: unknown; porte: unknown }): OkLista | ErroLoja {
      const dados = ler();
      if (!dados.tutores.some((tutor) => tutor.id === tutorId)) {
        return { ok: false, status: 404, erro: "Tutor não encontrado." };
      }
      const nome = lerNome(entrada.nome, "O nome do cão");
      if (!nome.ok) return { ok: false, status: 400, erro: nome.erro };
      const porte = lerPorte(entrada.porte);
      if (!porte.ok) return { ok: false, status: 400, erro: porte.erro };
      dados.caes.push({ id: dados.proximoId++, tutorId, nome: nome.nome, porte: porte.porte });
      return salvar(dados, 201);
    },

    mudarPorte(caoId: number, porteValor: unknown): OkLista | ErroLoja {
      const porte = lerPorte(porteValor);
      if (!porte.ok) return { ok: false, status: 400, erro: porte.erro };
      const dados = ler();
      const cao = dados.caes.find((item) => item.id === caoId);
      if (!cao) return { ok: false, status: 404, erro: "Cão não encontrado." };
      cao.porte = porte.porte;
      return salvar(dados, 200);
    },

    removerCao(caoId: number): OkLista | ErroLoja {
      const dados = ler();
      if (!dados.caes.some((cao) => cao.id === caoId)) {
        return { ok: false, status: 404, erro: "Cão não encontrado." };
      }
      dados.caes = dados.caes.filter((cao) => cao.id !== caoId);
      return salvar(dados, 200);
    },

    removerTutor(tutorId: number): OkLista | ErroLoja {
      const dados = ler();
      if (!dados.tutores.some((tutor) => tutor.id === tutorId)) {
        return { ok: false, status: 404, erro: "Tutor não encontrado." };
      }
      dados.tutores = dados.tutores.filter((tutor) => tutor.id !== tutorId);
      dados.caes = dados.caes.filter((cao) => cao.tutorId !== tutorId);
      return salvar(dados, 200);
    },
  };
}

export type Loja = ReturnType<typeof abrirLoja>;
