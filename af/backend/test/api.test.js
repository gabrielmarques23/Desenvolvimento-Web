import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import { createApp } from "../src/app.js";

const app = createApp();
let mongo;
const valid = {
  description: "Salário mensal",
  type: "income",
  category: "Salário",
  date: "2026-11-26",
  amount: 3200.12,
};

before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});
after(async () => {
  await mongoose.disconnect();
  await mongo?.stop();
});

test("CRUD persiste, filtra, atualiza e exclui no MongoDB", async () => {
  await request(app).get("/api/health").expect(200);
  const created = await request(app)
    .post("/api/transactions")
    .send(valid)
    .expect(201);
  const id = created.body._id;
  assert.equal(created.body.amount, 3200.12);
  assert.equal(created.body.amountCents, undefined);
  const raw = await mongoose.connection
    .collection("transactions")
    .findOne({ _id: new mongoose.Types.ObjectId(id) });
  assert.equal(raw.amountCents, 320012);
  const listed = await request(app)
    .get("/api/transactions?type=income&category=Sal%C3%A1rio")
    .expect(200);
  assert.equal(listed.body.length, 1);
  assert.equal(listed.body[0]._id, id);
  const read = await request(app).get(`/api/transactions/${id}`).expect(200);
  assert.equal(read.body.description, valid.description);
  const updated = await request(app)
    .put(`/api/transactions/${id}`)
    .send({ ...valid, amount: 3100.25, description: "Pagamento atualizado" })
    .expect(200);
  assert.equal(updated.body.amount, 3100.25);
  const patched = await request(app)
    .patch(`/api/transactions/${id}`)
    .send({ category: "Freelance" })
    .expect(200);
  assert.equal(patched.body.category, "Freelance");
  assert.equal(patched.body.description, "Pagamento atualizado");
  await request(app)
    .get("/api/transactions?category=Sal%C3%A1rio")
    .expect(200, []);
  await request(app).delete(`/api/transactions/${id}`).expect(204);
  await request(app).get(`/api/transactions/${id}`).expect(404);
  await request(app).delete(`/api/transactions/${id}`).expect(404);
});

test("rejeita valores, datas, campos, tipos e categorias inválidos", async () => {
  for (const changes of [
    { amount: 0 },
    { amount: -1 },
    { amount: 1.234 },
    { amount: "10" },
    { amount: 1e12 },
    { date: "2026-02-30" },
    { date: "26/11/2026" },
    { date: "0000-01-01" },
    { type: "transfer" },
    { category: "Inventada" },
    { description: "  " },
    { description: "x".repeat(121) },
    { amountCents: 123 },
  ]) {
    const response = await request(app)
      .post("/api/transactions")
      .send({ ...valid, ...changes })
      .expect(400);
    assert.equal(typeof response.body.error, "string");
  }
  await request(app).post("/api/transactions").send({}).expect(400);
  await request(app).post("/api/transactions").send([]).expect(400);
  await request(app)
    .patch("/api/transactions/507f1f77bcf86cd799439011")
    .send({})
    .expect(400);
  await request(app)
    .put("/api/transactions/507f1f77bcf86cd799439011")
    .send({ amount: 1 })
    .expect(400);
  await request(app).get("/api/transactions/invalido").expect(400);
  await request(app).get("/api/transactions?category=invalida").expect(400);
  await request(app).get("/api/transactions?type=invalido").expect(400);
  await request(app).get("/inexistente").expect(404);
  await request(app)
    .post("/api/transactions")
    .set("Content-Type", "application/json")
    .send("{")
    .expect(400);
  await request(app)
    .patch("/api/transactions/507f1f77bcf86cd799439011")
    .send({ amount: 1 })
    .expect(404);
});
