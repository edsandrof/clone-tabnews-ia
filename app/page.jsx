"use client";

import { useState } from "react";

export default function Page() {
  const [mensagem, setMensagem] = useState("");

  return (
    <main>
      <h1>Oi mahalão, qual vc gosta mais?</h1>

      <div className="botoes">
        <button type="button" onClick={() => setMensagem("Vc prefere o shanshi")}>
          Shanshi
        </button>
        <button type="button" onClick={() => setMensagem("Vc prefere o seno")}>
          Seno
        </button>
      </div>

      <p className={`mensagem${mensagem ? " visivel" : ""}`}>{mensagem}</p>
    </main>
  );
}
