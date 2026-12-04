const URL = process.env.LLM_URL ?? "https://openrouter.ai/api/v1/chat/completions";
const MODELO = process.env.LLM_MODELO ?? "openrouter/free";
const CHAVE = process.env.OPENROUTER_API_KEY ?? "";
const TENTATIVAS = 2;
const RACIOCINIO = process.env.LLM_RACIOCINIO ?? "low";
const EH_OPENROUTER = URL.includes("openrouter.ai");

async function pedir(mensagens, temperatura, maxTokens) {
  const r = await fetch(URL, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${CHAVE}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: MODELO,
      messages: mensagens,
      temperature: temperatura,
      max_tokens: maxTokens,
      ...(EH_OPENROUTER && { reasoning: { effort: RACIOCINIO, exclude: true } }),
    }),
  });

  if (!r.ok) {
    const erro = new Error(`LLM respondeu ${r.status}: ${(await r.text()).slice(0, 300)}`);
    erro.status = r.status;
    throw erro;
  }

  const dados = await r.json();
  const escolha = dados.choices?.[0] ?? {};
  const motivo = escolha.finish_reason ?? "?";

  const uso = dados.usage ?? {};
  const raciocinio = uso.completion_tokens_details?.reasoning_tokens ?? 0;
  console.log(
    `[tokens] entrada ${uso.prompt_tokens ?? "?"} | saída ${uso.completion_tokens ?? "?"} ` +
      `(raciocínio ${raciocinio}) | ` +
      `fim ${motivo} | modelo ${dados.model ?? MODELO}`
  );

  return {
    texto: (escolha.message?.content ?? "").trim(),
    motivo,
    entrada: uso.prompt_tokens ?? 0,
    saida: uso.completion_tokens ?? 0,
  };
}

export async function chamarLLM(mensagens, { temperatura = 0.7, maxTokens = 800, uso = null } = {}) {
  let limite = maxTokens;

  for (let tentativa = 1; tentativa <= TENTATIVAS; tentativa++) {
    const { texto, motivo, entrada, saida } = await pedir(mensagens, temperatura, limite);
    if (uso) {
      uso.entrada += entrada;
      uso.saida += saida;
      uso.chamadas += 1;
    }

    if (texto) {
      if (motivo === "length") console.warn("[aviso] resposta cortada pelo limite de tokens");
      return texto;
    }

    console.warn(`[aviso] resposta vazia (fim: ${motivo}), tentativa ${tentativa}/${TENTATIVAS}`);
    limite *= 2;
  }

  return "";
}