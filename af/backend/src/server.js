import "dotenv/config";
import mongoose from "mongoose";
import { createApp } from "./app.js";

const port = Number(process.env.PORT || 3000);
if (!Number.isInteger(port) || port < 1 || port > 65535)
  throw new Error("PORT deve estar entre 1 e 65535.");
if (!process.env.MONGODB_URI)
  throw new Error(
    "Defina MONGODB_URI no arquivo backend/.env. Consulte .env.example.",
  );

try {
  await mongoose.connect(process.env.MONGODB_URI, {
    serverSelectionTimeoutMS: 10000,
  });
  const server = createApp({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:4200",
  }).listen(port, "127.0.0.1", () =>
    console.log(`API disponível em http://127.0.0.1:${port}/api`),
  );
  const shutdown = () =>
    server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
} catch (error) {
  console.error("Não foi possível iniciar a API:", error.message);
  process.exitCode = 1;
}
