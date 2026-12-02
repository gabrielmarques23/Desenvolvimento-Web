import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { createConnection } from "node:net";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const local = join(root, ".local");
const binary = join(local, "mongodb", "bin", "mongod");
const data = join(local, "mongodb-data");
const pidFile = join(local, "mongodb.pid");
const action = process.argv[2];

function ownProcess() {
  if (!existsSync(pidFile)) return null;
  const pid = Number(readFileSync(pidFile, "utf8").trim());
  if (!Number.isInteger(pid) || pid <= 0) return null;
  const check = spawnSync("ps", ["-p", String(pid), "-o", "command="], {
    encoding: "utf8",
  });
  return check.status === 0 &&
    check.stdout.includes(binary) &&
    check.stdout.includes(data)
    ? pid
    : null;
}

function portInUse() {
  return new Promise((resolve) => {
    const socket = createConnection({ host: "127.0.0.1", port: 27017 });
    socket.setTimeout(1000);
    socket.once("connect", () => {
      socket.destroy();
      resolve(true);
    });
    socket.once("error", () => {
      socket.destroy();
      resolve(false);
    });
    socket.once("timeout", () => {
      socket.destroy();
      resolve(false);
    });
  });
}

if (action === "start") {
  if (ownProcess()) {
    console.log("MongoDB local já está em execução na porta 27017.");
  } else if (await portInUse()) {
    console.error(
      "A porta 27017 já está ocupada. Verifique o MongoDB existente antes de iniciar outro.",
    );
    process.exitCode = 1;
  } else if (!existsSync(binary)) {
    console.error("MongoDB local não instalado. Consulte docs/mongodb.md.");
    process.exitCode = 1;
  } else {
    mkdirSync(data, { recursive: true, mode: 0o700 });
    const result = spawnSync(
      binary,
      [
        "--dbpath",
        data,
        "--bind_ip",
        "127.0.0.1",
        "--port",
        "27017",
        "--logpath",
        join(local, "mongodb.log"),
        "--logappend",
        "--pidfilepath",
        pidFile,
        "--nounixsocket",
        "--fork",
      ],
      { stdio: "inherit" },
    );
    if (result.error) console.error(result.error.message);
    process.exitCode = result.status ?? 1;
    if (!process.exitCode)
      console.log(
        "MongoDB iniciado. Os dados persistem em .local/mongodb-data.",
      );
  }
} else if (action === "stop") {
  const pid = ownProcess();
  if (!pid) {
    console.log("Nenhum processo MongoDB deste projeto foi encontrado.");
  } else {
    process.kill(pid, "SIGTERM");
    for (let attempt = 0; attempt < 40 && ownProcess(); attempt++) {
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
    if (ownProcess()) {
      console.error(
        "O MongoDB ainda está encerrando; confira .local/mongodb.log.",
      );
      process.exitCode = 1;
    } else console.log("MongoDB encerrado. Os dados foram preservados.");
  }
} else if (action === "status") {
  console.log(
    ownProcess()
      ? "MongoDB deste projeto está em execução."
      : "MongoDB deste projeto está parado.",
  );
} else {
  console.error("Use: node scripts/mongo-local.mjs start|stop|status");
  process.exitCode = 1;
}
