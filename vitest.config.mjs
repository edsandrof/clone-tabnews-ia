import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.mjs"],
    globalSetup: ["./tests/global-setup.mjs"],
    // A home consulta a API do TabNews (timeout de 8 s) antes de concluir o HTML.
    testTimeout: 20_000,
  },
});
