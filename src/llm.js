// Única função que conversa com a LLM. O resto do app só chama chamarLLM().
const URL = process.env.LLM_URL ?? "https://openrouter.ai/api/v1/chat/completions";
const MODELO = process.env.LLM_MODELO ?? "openrouter/free";
const CHAVE = process.env.OPENROUTER_API_KEY ?? "";

export async function chamarLLM(mensagens, { temperatura = 0.7, maxTokens = 400 } = {}) {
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
    }),
  });

  if (!r.ok) {
    throw new Error(`LLM respondeu ${r.status}: ${await r.text()}`);
  }

  const dados = await r.json();

  // Tokens = custo e tempo. Mostramos no terminal a cada chamada.
  const uso = dados.usage ?? {};
  console.log(
    `[tokens] entrada ${uso.prompt_tokens ?? "?"} | saída ${uso.completion_tokens ?? "?"} | modelo ${dados.model ?? MODELO}`
  );

  return dados.choices?.[0]?.message?.content ?? "";
}
