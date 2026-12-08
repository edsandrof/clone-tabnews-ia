import { spawn, spawnSync } from "node:child_process";
import net from "node:net";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const RAIZ = fileURLToPath(new URL("..", import.meta.url));
const BINARIO_NEXT = path.join(
  RAIZ,
  "node_modules",
  "next",
  "dist",
  "bin",
  "next",
);
const TEMPO_LIMITE_SERVIDOR_MS = 30_000;

export default async function setup(project) {
  console.log("\n[testes] Compilando a aplicação (next build)...");
  await executarNext(["build"]);

  const porta = await encontrarPortaLivre();
  const servidor = iniciarServidor(porta);
  const lerSaida = coletarSaida(servidor);

  // Garante que o servidor não fique órfão caso o Vitest seja interrompido.
  process.once("exit", () => encerrar(servidor));

  try {
    await aguardarPorta(porta, servidor, lerSaida);
  } catch (erro) {
    encerrar(servidor);
    throw erro;
  }

  const baseURL = `http://127.0.0.1:${porta}`;
  project.provide("baseURL", baseURL);
  console.log(`[testes] Servidor de produção pronto em ${baseURL}\n`);

  return async function teardown() {
    encerrar(servidor);
    console.log("\n[testes] Servidor encerrado.");
  };
}

function executarNext(argumentos) {
  return new Promise((resolver, rejeitar) => {
    const processo = spawn(process.execPath, [BINARIO_NEXT, ...argumentos], {
      cwd: RAIZ,
      stdio: "inherit",
      windowsHide: true,
    });

    processo.once("error", (erro) => {
      rejeitar(
        new Error(
          `Não foi possível executar "next ${argumentos[0]}": ${erro.message}`,
        ),
      );
    });
    processo.once("close", (codigo) => {
      if (codigo === 0) {
        resolver();
      } else {
        rejeitar(
          new Error(`"next ${argumentos[0]}" falhou com código ${codigo}.`),
        );
      }
    });
  });
}

function encontrarPortaLivre() {
  return new Promise((resolver, rejeitar) => {
    const servidor = net.createServer();

    servidor.unref();
    servidor.once("error", rejeitar);
    servidor.listen(0, "127.0.0.1", () => {
      const { port } = servidor.address();
      servidor.close(() => resolver(port));
    });
  });
}

function iniciarServidor(porta) {
  return spawn(
    process.execPath,
    [BINARIO_NEXT, "start", "--hostname", "127.0.0.1", "--port", String(porta)],
    {
      cwd: RAIZ,
      env: { ...process.env, NODE_ENV: "production" },
      stdio: ["ignore", "pipe", "pipe"],
      windowsHide: true,
      detached: process.platform !== "win32",
    },
  );
}

function coletarSaida(processo) {
  let saida = "";

  const acumular = (trecho) => {
    saida += trecho;
  };

  processo.stdout.on("data", acumular);
  processo.stderr.on("data", acumular);

  return () => saida;
}

function aguardarPorta(
  porta,
  servidor,
  lerSaida,
  tempoLimite = TEMPO_LIMITE_SERVIDOR_MS,
) {
  return new Promise((resolver, rejeitar) => {
    const inicio = Date.now();

    const tentar = () => {
      if (servidor.exitCode !== null) {
        rejeitar(
          new Error(
            `O servidor encerrou antes de ficar pronto (código ${servidor.exitCode}).\n${lerSaida()}`,
          ),
        );
        return;
      }

      const conexao = net.connect({ port: porta, host: "127.0.0.1" });

      conexao.once("connect", () => {
        conexao.destroy();
        resolver();
      });
      conexao.once("error", () => {
        conexao.destroy();

        if (Date.now() - inicio >= tempoLimite) {
          rejeitar(
            new Error(
              `O servidor não respondeu na porta ${porta} em ${tempoLimite} ms.\n${lerSaida()}`,
            ),
          );
          return;
        }

        setTimeout(tentar, 200);
      });
    };

    tentar();
  });
}

function encerrar(servidor) {
  if (!servidor.pid || servidor.exitCode !== null) {
    return;
  }

  if (process.platform === "win32") {
    // /T encerra também processos filhos e /F força o término.
    spawnSync("taskkill", ["/pid", String(servidor.pid), "/T", "/F"], {
      stdio: "ignore",
      windowsHide: true,
    });
    return;
  }

  try {
    process.kill(-servidor.pid, "SIGTERM");
  } catch {
    servidor.kill("SIGTERM");
  }
}
