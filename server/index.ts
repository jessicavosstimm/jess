import path from "node:path";
import { fileURLToPath } from "node:url";
import { criarApp } from "./app";
import { abrirLoja } from "./loja";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const producao = process.env.NODE_ENV === "production";
const porta = Number(process.env.PORT ?? 3001);
const arquivo = process.env.CADASTRO_PATH ?? path.join(raiz, "data", "cadastro.json");

const app = criarApp(abrirLoja(arquivo), producao ? { estaticos: path.join(raiz, "dist") } : undefined);

app.listen(porta, "127.0.0.1", () => {
  const url = `http://127.0.0.1:${porta}`;
  console.log(producao ? `Hospedagem em ${url}` : `API do cadastro em ${url}`);
});
