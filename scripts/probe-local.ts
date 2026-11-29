// Serve the built dist/ with `wrangler dev` on a free port, run scripts/probe.ts against it, always stop wrangler,
// and exit with the probe's exit code. Usage: npm run probe:local (after npm run build)
import { spawn } from "node:child_process";
import { serveDist } from "./wrangler-server.ts";

const { base, stop } = await serveDist();

const runProbe = (): Promise<number> =>
  new Promise((resolve, reject) => {
    const probe = spawn(process.execPath, ["scripts/probe.ts", base], {
      stdio: "inherit",
    });
    probe.once("error", reject);
    probe.once("exit", (code) => resolve(code ?? 1));
  });

try {
  process.exitCode = await runProbe();
} finally {
  await stop();
}
