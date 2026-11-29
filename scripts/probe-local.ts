// Serve the built dist/ with `wrangler dev` on a free port, run scripts/probe.ts against it, always stop wrangler,
// and exit with the probe's exit code. Usage: npm run probe:local (after npm run build)
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { createServer } from "node:net";

const WRANGLER = "node_modules/.bin/wrangler";
const READY_TIMEOUT_MS = 60_000;

if (!existsSync("dist/index.html"))
  throw new Error("dist/ is not built; run `npm run build` first");
if (!existsSync(WRANGLER))
  throw new Error(`${WRANGLER} is missing; run \`npm ci\` first`);

const port = await new Promise<number>((resolve, reject) => {
  const server = createServer();
  server.once("error", reject);
  server.listen(0, "127.0.0.1", () => {
    const address = server.address();
    if (address === null || typeof address === "string")
      reject(new Error("could not read a free port"));
    else server.close(() => resolve(address.port));
  });
});
const base = `http://127.0.0.1:${port}`;

// Own process group, so stopping it also stops the workerd children wrangler spawns.
const wrangler = spawn(
  WRANGLER,
  [
    "dev",
    "--ip",
    "127.0.0.1",
    "--port",
    String(port),
    "--show-interactive-dev-session=false",
  ],
  {
    detached: true,
    stdio: ["ignore", "inherit", "inherit"],
    env: { ...process.env, WRANGLER_SEND_METRICS: "false" },
  },
);
const pid = wrangler.pid;
if (pid === undefined) throw new Error("could not start wrangler dev");
const exited = new Promise<void>((resolve) =>
  wrangler.once("exit", () => resolve()),
);
const running = (): boolean =>
  wrangler.exitCode === null && wrangler.signalCode === null;

const stopWrangler = async (): Promise<void> => {
  if (!running()) return;
  process.kill(-pid, "SIGTERM");
  const kill = setTimeout(() => process.kill(-pid, "SIGKILL"), 10_000);
  await exited;
  clearTimeout(kill);
};
for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.once(signal, () => {
    void stopWrangler().then(() => process.exit(130));
  });
}

const waitForReady = async (): Promise<void> => {
  const deadline = Date.now() + READY_TIMEOUT_MS;
  while (Date.now() < deadline) {
    if (!running())
      throw new Error(
        `wrangler dev exited (code ${wrangler.exitCode}) before serving ${base}`,
      );
    const ready = await fetch(`${base}/`).then(
      (res) => res.ok,
      () => false, // not listening yet
    );
    if (ready) return;
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(
    `wrangler dev did not serve ${base}/ within ${READY_TIMEOUT_MS / 1000}s`,
  );
};

const runProbe = (): Promise<number> =>
  new Promise((resolve, reject) => {
    const probe = spawn(process.execPath, ["scripts/probe.ts", base], {
      stdio: "inherit",
    });
    probe.once("error", reject);
    probe.once("exit", (code) => resolve(code ?? 1));
  });

try {
  await waitForReady();
  process.exitCode = await runProbe();
} finally {
  await stopWrangler();
}
