import assert from "node:assert/strict";
import fs from "node:fs";
import type { Server } from "node:http";
import os from "node:os";
import path from "node:path";
import { after, before, describe, it } from "node:test";
import { criarApp } from "./app";
import { abrirLoja } from "./loja";

type Cao = { id: number; nome: string; porte: string };
type Tutor = { id: number; nome: string; telefone: string; caes: Cao[] };
type Corpo = { erro?: string; tutores?: Tutor[] };

let base = "";
let servidor: Server;
let arquivo = "";

async function pedir(caminho: string, init?: RequestInit) {
  const resposta = await fetch(`${base}${caminho}`, {
    ...init,
    headers: {
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });
  return { status: resposta.status, corpo: (await resposta.json()) as Corpo };
}

before(async () => {
  arquivo = path.join(os.tmpdir(), `cadastro-${Date.now()}-${Math.random().toString(16).slice(2)}.json`);
  servidor = criarApp(abrirLoja(arquivo)).listen(0, "127.0.0.1");
  await new Promise<void>((resolve) => servidor.once("listening", () => resolve()));
  const endereco = servidor.address();
  const porta = typeof endereco === "object" && endereco ? endereco.port : 0;
  base = `http://127.0.0.1:${porta}`;
});

after(() => {
  servidor.close();
  fs.rmSync(arquivo, { force: true });
});

describe("cadastro de tutor e cão", () => {
  it("grava o tutor com o cão e o porte, e recusa telefone repetido", async () => {
    const criado = await pedir("/api/tutores", {
      method: "POST",
      body: JSON.stringify({
        nome: "Ana Lima",
        telefone: "(11) 98888-7777",
        caoNome: "Bob",
        porte: "medio",
      }),
    });
    assert.equal(criado.status, 201);
    const ana = criado.corpo.tutores?.[0];
    assert.ok(ana);
    assert.equal(ana.nome, "Ana Lima");
    assert.equal(ana.telefone, "11988887777");
    assert.equal(ana.caes[0]?.nome, "Bob");
    assert.equal(ana.caes[0]?.porte, "medio");

    const repetido = await pedir("/api/tutores", {
      method: "POST",
      body: JSON.stringify({
        nome: "Ana de novo",
        telefone: "11988887777",
        caoNome: "Nina",
        porte: "pequeno",
      }),
    });
    assert.equal(repetido.status, 409);

    const outro = await pedir(`/api/tutores/${ana.id}/caes`, {
      method: "POST",
      body: JSON.stringify({ nome: "Nina", porte: "pequeno" }),
    });
    assert.equal(outro.status, 201);
    const caes = outro.corpo.tutores?.[0]?.caes ?? [];
    assert.equal(caes.length, 2);
    const nina = caes.find((cao) => cao.nome === "Nina");
    assert.ok(nina);

    const porte = await pedir(`/api/caes/${nina.id}`, {
      method: "PATCH",
      body: JSON.stringify({ porte: "grande" }),
    });
    assert.equal(porte.status, 200);
    const atualizado = porte.corpo.tutores?.[0]?.caes.find((cao) => cao.id === nina.id);
    assert.equal(atualizado?.porte, "grande");

    const invalido = await pedir("/api/tutores", {
      method: "POST",
      body: JSON.stringify({ nome: "Bia", telefone: "11977776666", caoNome: "Luna", porte: "mini" }),
    });
    assert.equal(invalido.status, 400);
    assert.match(invalido.corpo.erro ?? "", /porte/);

    const lista = await pedir("/api/tutores");
    assert.equal(lista.corpo.tutores?.length, 1);
    assert.equal(fs.existsSync(arquivo), true);
  });

  it("remove cão e tutor", async () => {
    const criado = await pedir("/api/tutores", {
      method: "POST",
      body: JSON.stringify({
        nome: "Clara Nunes",
        telefone: "31988887777",
        caoNome: "Tobi",
        porte: "grande",
      }),
    });
    const tutor = criado.corpo.tutores?.find((item) => item.nome === "Clara Nunes");
    assert.ok(tutor);
    const semCao = await pedir(`/api/caes/${tutor.caes[0]?.id}`, { method: "DELETE" });
    assert.equal(semCao.status, 200);
    const ainda = semCao.corpo.tutores?.find((item) => item.id === tutor.id);
    assert.equal(ainda?.caes.length, 0);

    const semTutor = await pedir(`/api/tutores/${tutor.id}`, { method: "DELETE" });
    assert.equal(semTutor.status, 200);
    assert.equal(semTutor.corpo.tutores?.some((item) => item.id === tutor.id), false);
  });
});
