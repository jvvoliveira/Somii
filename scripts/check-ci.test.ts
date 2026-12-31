// @vitest-environment node
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { expect, test } from "vitest";

const script = fileURLToPath(new URL("./check-ci.mjs", import.meta.url));
const successfulJobs = {
  quality: { result: "success" },
  components: { result: "success" },
  browser: { result: "success" },
  security: { result: "success" },
};

test("aprova quando todas as etapas obrigatórias terminam com sucesso", () => {
  const result = spawnSync(process.execPath, [script], {
    env: { ...process.env, REQUIRED_JOBS: JSON.stringify(successfulJobs) },
    encoding: "utf8",
  });

  expect(result.status, result.stderr).toBe(0);
});

test.each(["failure", "cancelled", "skipped"])(
  "bloqueia uma etapa obrigatória com resultado %s",
  (status) => {
    const result = spawnSync(process.execPath, [script], {
      env: {
        ...process.env,
        REQUIRED_JOBS: JSON.stringify({
          ...successfulJobs,
          quality: { result: status },
        }),
      },
      encoding: "utf8",
    });

    expect(result.status).toBe(1);
  },
);

test.each([{}, { quality: { result: "success" } }])(
  "bloqueia quando faltam resultados de etapas obrigatórias: %j",
  (jobs) => {
    const result = spawnSync(process.execPath, [script], {
      env: { ...process.env, REQUIRED_JOBS: JSON.stringify(jobs) },
      encoding: "utf8",
    });

    expect(result.status).toBe(1);
  },
);
