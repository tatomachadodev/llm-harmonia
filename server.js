import http from "node:http";
import { readFile } from "node:fs/promises";
import { classificar } from "./src/triagem.js";
import { responder, ultimaPergunta } from "./src/resposta.js";

const PORTA = process.env.PORTA ?? 3000;
const LIMITE_TEXTO = 1000;

if (!process.env.OPENROUTER_API_KEY && !process.env.LLM_URL?.includes("localhost")) {
  console.warn("Aviso: OPENROUTER_API_KEY não definida. Copie .env.example para .env.");
}

const pagina = await readFile(new URL("./public/index.html", import.meta.url));

const servidor = http.createServer(async (req, res) => {
  if (req.method === "GET" && req.url === "/") {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    return res.end(pagina);
  }

  if (req.method === "POST" && req.url === "/api/chamado") {
    try {
      const { sessao, texto } = JSON.parse(await lerCorpo(req));
      if (!sessao || !texto?.trim()) {
        return enviarJSON(res, 400, { erro: "Envie sessao e texto." });
      }
      if (texto.length > LIMITE_TEXTO) {
        return enviarJSON(res, 400, { erro: `Texto acima de ${LIMITE_TEXTO} caracteres.` });
      }

      const uso = { entrada: 0, saida: 0, chamadas: 0 };
      const anterior = ultimaPergunta(sessao);
      const triagem = await classificar(texto, anterior, uso);
      const { resposta, fontes } = await responder(sessao, texto, triagem, uso);
      console.log(`[pergunta] ${triagem.tipo}/${triagem.nivel}: ${triagem.resumo}`);

      return enviarJSON(res, 200, { triagem, resposta, fontes, tokens: uso });
    } catch (erro) {
      console.error(erro.message);
      return enviarJSON(res, 502, { erro: "Não consegui falar com a LLM agora. Tente de novo." });
    }
  }

  res.writeHead(404).end();
});

servidor.listen(PORTA, () => {
  console.log(`Assistente de Harmonia rodando em http://localhost:${PORTA}`);
});

function lerCorpo(req) {
  return new Promise((ok, falha) => {
    let corpo = "";
    req.on("data", (parte) => (corpo += parte));
    req.on("end", () => ok(corpo));
    req.on("error", falha);
  });
}

function enviarJSON(res, status, objeto) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(objeto));
}