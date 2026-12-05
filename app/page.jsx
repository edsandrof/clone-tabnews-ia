import { Suspense } from "react";
import { preload } from "react-dom";

const TABNEWS_URL = "https://www.tabnews.com.br";
const TABNEWS_API_URL =
  "https://www.tabnews.com.br/api/v1/contents?strategy=new&page=1&per_page=1";
const ROTULO_TOTAL = "Total de conteúdos publicados no TabNews";
const FORMATADOR = new Intl.NumberFormat("pt-BR");

// A página precisa consultar a API pública em todo acesso.
export const dynamic = "force-dynamic";

async function buscarTotalDeConteudos() {
  try {
    const resposta = await fetch(TABNEWS_API_URL, {
      cache: "no-store",
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(8000),
    });

    if (!resposta.ok) {
      return null;
    }

    // A API devolve o total de conteúdos publicados neste cabeçalho.
    const totalNoCabecalho = resposta.headers.get("x-pagination-total-rows");
    if (totalNoCabecalho && /^\d+$/.test(totalNoCabecalho)) {
      return Number(totalNoCabecalho);
    }

    // Alternativa: extrair o número da última página do cabeçalho "Link".
    const link = resposta.headers.get("link");
    const ultimaPagina = link?.match(/[?&]page=(\d+)[^>]*>;\s*rel="last"/i);
    if (ultimaPagina) {
      return Number(ultimaPagina[1]);
    }
  } catch {
    // Sem internet ou API fora do ar: a página ainda deve carregar.
  }

  return null;
}

export default function Page() {
  // O GIF é o elemento de LCP: começa a baixar antes de o HTML chegar ao browser.
  preload("/construcao.gif", { as: "image", fetchPriority: "high" });

  return (
    <main className="pagina">
      <h1 className="somente-leitor">Em Construção</h1>

      <div className="faixa" aria-hidden="true" />

      <div className="conteudo">
        {/* eslint-disable-next-line @next/next/no-img-element -- GIF animado: next/image adicionaria JS de cliente sem ganho de LCP */}
        <img
          className="construcao"
          src="/construcao.gif"
          alt="Placa animada de obra com os dizeres Under Construction"
          width="300"
          height="225"
          fetchPriority="high"
        />

        <p className="frase">
          Estamos nesse exato momento reconstruindo o{" "}
          <strong>TabNews</strong>, um lugar na internet para quem trabalha com
          tecnologia e precisa consumir conteúdos com valor concreto.
        </p>

        {/* O total depende da API; o restante da página não precisa esperar. */}
        <Suspense fallback={<TotalCarregando />}>
          <TotalConteudos />
        </Suspense>

        <hr className="separador" />

        <a
          className="link-oficial"
          href={TABNEWS_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          Visite o TabNews oficial →
        </a>
      </div>

      <div className="faixa" aria-hidden="true" />
    </main>
  );
}

function TotalCarregando() {
  return (
    <div className="total" aria-busy="true">
      <span className="total-rotulo">{ROTULO_TOTAL}</span>
      <span className="total-numero total-carregando" aria-hidden="true">
        ···
      </span>
      <span className="somente-leitor">Carregando total de conteúdos…</span>
    </div>
  );
}

async function TotalConteudos() {
  const total = await buscarTotalDeConteudos();

  if (total === null) {
    return (
      <p className="total-indisponivel">
        Não foi possível carregar o total de conteúdos agora. Atualize a página
        para tentar de novo.
      </p>
    );
  }

  return (
    <div className="total">
      <span className="total-rotulo">{ROTULO_TOTAL}</span>
      <span className="total-numero">{FORMATADOR.format(total)}</span>
    </div>
  );
}
