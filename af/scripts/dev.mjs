import { spawn } from "node:child_process";

// Cada serviço recebe seu próprio grupo para encerrar também os processos filhos.
const unix = process.platform !== "win32";
const children = ["backend", "frontend"].map((folder) =>
  spawn(unix ? "npm" : "npm.cmd", ["--prefix", folder, "start"], {
    stdio: "inherit",
    detached: unix,
  }),
);
let stopping = false;
function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  for (const child of children) {
    if (!child.pid) continue;
    try {
      if (unix) process.kill(-child.pid, "SIGTERM");
      else spawn("taskkill", ["/pid", String(child.pid), "/T", "/F"]);
    } catch (error) {
      if (error.code !== "ESRCH") console.error(error.message);
    }
  }
  process.exitCode = code;
}
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => stop());
for (const child of children) {
  child.on("error", (error) => {
    console.error(error.message);
    stop(1);
  });
  child.on("exit", (code) => {
    if (!stopping) stop(code ?? 1);
  });
}
