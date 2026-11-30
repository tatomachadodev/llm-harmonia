// Etapa 2: a LLM como ATENDENTE, presa a uma base de conhecimento.
import { readFile } from "node:fs/promises";
import { chamarLLM } from "./llm.js";

// A LLM não conhece as regras do NOSSO laboratório: colocamos a base no contexto.
const base = await readFile(new URL("../dados/faq.md", import.meta.url), "utf8");

const SISTEMA = `Você é o atendente virtual do suporte do laboratório.
Use APENAS as informações da BASE abaixo.
Se a resposta não estiver na base, diga que vai encaminhar o chamado para um técnico e não invente.
Responda em português, com no máximo 4 frases.

### BASE
${base}`;

// Memória: a LLM não lembra de nada. Guardamos o histórico de cada sessão
// e mandamos a conversa inteira a cada pedido.
const conversas = new Map();
const MAX_MENSAGENS = 12; // janela: system + últimas 6 trocas

export async function responder(sessao, texto, triagem) {
  if (!conversas.has(sessao)) {
    conversas.set(sessao, [{ role: "system", content: SISTEMA }]);
  }
  const historico = conversas.get(sessao);

  historico.push({
    role: "user",
    content: `[categoria: ${triagem.categoria}, prioridade: ${triagem.prioridade}]\n${texto}`,
  });

  const resposta = await chamarLLM(historico, { temperatura: 0.3 });
  historico.push({ role: "assistant", content: resposta });

  // Conversa longa = mais tokens por pedido. Descartamos as trocas mais antigas.
  while (historico.length > MAX_MENSAGENS + 1) {
    historico.splice(1, 2);
  }

  return resposta;
}
