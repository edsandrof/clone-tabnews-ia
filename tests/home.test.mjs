import { describe, expect, inject, test } from "vitest";

const baseURL = inject("baseURL");

describe("página inicial", () => {
  test("responde 200 e mostra a mensagem de construção", async () => {
    const resposta = await fetch(baseURL);
    expect(resposta.status).toBe(200);

    const html = await resposta.text();
    expect(html).toMatch(/<h1[^>]*>Em Construção<\/h1>/);
  });
});

describe("página inexistente", () => {
  test("responde 404", async () => {
    const resposta = await fetch(`${baseURL}/pagina-que-nao-existe`);
    expect(resposta.status).toBe(404);
  });
});
