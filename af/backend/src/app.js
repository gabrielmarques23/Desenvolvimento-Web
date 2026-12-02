import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import { Transaction, validateTransaction, categories } from "./transaction.js";

export function createApp({ origin = "http://localhost:4200" } = {}) {
  const app = express();
  app.disable("x-powered-by");
  app.use(cors({ origin }));
  app.use(express.json({ limit: "16kb" }));

  app.get("/api/health", (_req, res) => {
    const connected = mongoose.connection.readyState === 1;
    res
      .status(connected ? 200 : 503)
      .json({
        status: connected ? "ok" : "unavailable",
        database: connected ? "connected" : "disconnected",
      });
  });
  app.get("/api/categories", (_req, res) => res.json(categories));
  app.get("/api/transactions", async (req, res) => {
    const filter = {};
    if (req.query.category !== undefined) {
      if (!categories.includes(req.query.category))
        return res.status(400).json({ error: "Categoria inválida." });
      filter.category = req.query.category;
    }
    if (req.query.type !== undefined) {
      if (!["income", "expense"].includes(req.query.type))
        return res.status(400).json({ error: "Tipo inválido." });
      filter.type = req.query.type;
    }
    res.json(
      await Transaction.find(filter).sort({ date: -1, createdAt: -1, _id: -1 }),
    );
  });
  app.post("/api/transactions", async (req, res) => {
    const { error, value } = validateTransaction(req.body);
    if (error) return res.status(400).json({ error });
    const transaction = await Transaction.create(value);
    res
      .location(`/api/transactions/${transaction.id}`)
      .status(201)
      .json(transaction);
  });
  app.param("id", (req, res, next, id) => {
    if (!/^[a-f\d]{24}$/i.test(id))
      return res.status(400).json({ error: "Identificador inválido." });
    next();
  });
  app.get("/api/transactions/:id", async (req, res) => {
    const transaction = await Transaction.findById(req.params.id);
    if (!transaction)
      return res.status(404).json({ error: "Movimentação não encontrada." });
    res.json(transaction);
  });
  const update = (partial) => async (req, res) => {
    const { error, value } = validateTransaction(req.body, partial);
    if (error) return res.status(400).json({ error });
    const transaction = await Transaction.findByIdAndUpdate(
      req.params.id,
      { $set: value },
      { new: true, runValidators: true },
    );
    if (!transaction)
      return res.status(404).json({ error: "Movimentação não encontrada." });
    res.json(transaction);
  };
  app.put("/api/transactions/:id", update(false));
  app.patch("/api/transactions/:id", update(true));
  app.delete("/api/transactions/:id", async (req, res) => {
    const transaction = await Transaction.findByIdAndDelete(req.params.id);
    if (!transaction)
      return res.status(404).json({ error: "Movimentação não encontrada." });
    res.status(204).end();
  });
  app.use((_req, res) =>
    res.status(404).json({ error: "Rota não encontrada." }),
  );
  app.use((error, _req, res, _next) => {
    if (error.type === "entity.too.large")
      return res
        .status(413)
        .json({ error: "Corpo da requisição muito grande." });
    if (error instanceof SyntaxError && error.status === 400)
      return res.status(400).json({ error: "JSON inválido." });
    if (error.name === "ValidationError")
      return res
        .status(400)
        .json({ error: "Dados da movimentação inválidos." });
    console.error("Erro na API:", error.message);
    res
      .status(500)
      .json({
        error: "Não foi possível concluir a operação. Tente novamente.",
      });
  });
  return app;
}
