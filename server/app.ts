import path from "node:path";
import express, { type Express, type NextFunction, type Request, type Response } from "express";
import type { Loja } from "./loja";

export function criarApp(loja: Loja, opcoes?: { estaticos?: string }): Express {
  const app = express();
  app.disable("x-powered-by");

  const api = express.Router();
  api.use(express.json({ limit: "40kb" }));

  api.get("/tutores", (req, res) => {
    if (req.method !== "GET") return;
    res.json({ tutores: loja.listar() });
  });

  api.post("/tutores", (req, res) => {
    const body = objeto(req);
    const resultado = loja.criarTutor({
      nome: body.nome,
      telefone: body.telefone,
      caoNome: body.caoNome,
      porte: body.porte,
    });
    res.status(resultado.status).json(resultado.ok ? { tutores: resultado.tutores } : { erro: resultado.erro });
  });

  api.post("/tutores/:id/caes", (req, res) => {
    const tutorId = idDe(req);
    if (!tutorId) {
      res.status(400).json({ erro: "Tutor inválido." });
      return;
    }
    const body = objeto(req);
    const resultado = loja.criarCao(tutorId, { nome: body.nome, porte: body.porte });
    res.status(resultado.status).json(resultado.ok ? { tutores: resultado.tutores } : { erro: resultado.erro });
  });

  api.patch("/caes/:id", (req, res) => {
    const caoId = idDe(req);
    if (!caoId) {
      res.status(400).json({ erro: "Cão inválido." });
      return;
    }
    const resultado = loja.mudarPorte(caoId, objeto(req).porte);
    res.status(resultado.status).json(resultado.ok ? { tutores: resultado.tutores } : { erro: resultado.erro });
  });

  api.delete("/caes/:id", (req, res) => {
    const caoId = idDe(req);
    if (!caoId) {
      res.status(400).json({ erro: "Cão inválido." });
      return;
    }
    const resultado = loja.removerCao(caoId);
    res.status(resultado.status).json(resultado.ok ? { tutores: resultado.tutores } : { erro: resultado.erro });
  });

  api.delete("/tutores/:id", (req, res) => {
    const tutorId = idDe(req);
    if (!tutorId) {
      res.status(400).json({ erro: "Tutor inválido." });
      return;
    }
    const resultado = loja.removerTutor(tutorId);
    res.status(resultado.status).json(resultado.ok ? { tutores: resultado.tutores } : { erro: resultado.erro });
  });

  api.use((_req, res) => {
    res.status(404).json({ erro: "Não encontrado." });
  });

  app.use("/api", api);

  if (opcoes?.estaticos) {
    const pasta = opcoes.estaticos;
    app.use(express.static(pasta));
    app.use((req, res, next) => {
      if (req.method !== "GET" || req.path.startsWith("/api")) {
        next();
        return;
      }
      res.sendFile(path.join(pasta, "index.html"));
    });
  }

  app.use((erro: unknown, req: Request, res: Response, next: NextFunction) => {
    if (res.headersSent) {
      next(erro);
      return;
    }
    if (erro instanceof SyntaxError) {
      res.status(400).json({ erro: "Os dados enviados não são válidos." });
      return;
    }
    console.error(erro);
    if (req.path.startsWith("/api")) {
      res.status(500).json({ erro: "Não foi possível salvar o cadastro." });
      return;
    }
    res.status(500).type("text/plain").send("Não foi possível abrir a página.");
  });

  return app;
}

function objeto(req: Request): Record<string, unknown> {
  if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) return {};
  return req.body as Record<string, unknown>;
}

function idDe(req: Request): number | null {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return null;
  return id;
}
