# Escopo do Assistente de Teoria e Harmonia

## Regra geral

O assistente responde dúvidas de **teoria musical e harmonia**: o que é, como se forma e por que funciona.
Ele **não** responde sobre técnica de instrumento, músicas específicas ou assuntos fora da música.

Critério de decisão: **se a resposta não está na base de conhecimento nem pode ser calculada pelo `tonal`, é fora de escopo** — o assistente não pode inventar.

**Público-alvo:** iniciante a intermediário (linguagem simples, com exemplos).

---

## ✅ Responde

| Tipo (`tipo`) | Exemplo de pergunta |
|---|---|
| `conceito` | "o que é um acorde diminuto?", "o que é dominante secundária?" |
| `acorde` | "quais as notas de Cm7?", "como se forma um acorde maior?" |
| `escala` | "quais as notas da pentatônica de Lá menor?" |
| `campo_harmonico` | "quais acordes tem em Ré maior?" |
| `progressao` | "por que o ii–V–I soa resolvido?", "analisa a progressão C – G – Am – F" |
| `transposicao` | "transpõe C – Am – F – G pra Mi", "toco em Sol com capo na 2ª casa, qual o tom real?" |

## ❌ Fora de escopo (`fora_escopo`)

- Letras de música
- Cifras de músicas específicas
- Recomendação de músicas, artistas ou instrumentos
- Preço e compra de equipamento
- Técnica de instrumento (posição de dedos, pestana, palhetada)
- Ritmo, compasso e leitura de partitura
- História da música e biografias
- Qualquer assunto não musical

**Como recusar:** dizer educadamente que não cobre o assunto e sugerir o que ele pode fazer.
> "Isso foge do que eu sei responder. Posso te ajudar com acordes, escalas, campo harmônico, progressões ou transposição."

---

## 🤔 Decisões da zona cinzenta

| Pergunta | Decisão | Motivo |
|---|---|---|
| "como faço pestana?" | ❌ fora | É técnica de instrumento; a base não cobre. Se perguntarem as **notas** do acorde de Fá, aí é `acorde`. |
| "qual a cifra de Wonderwall?" | ❌ fora | A base não tem repertório; o modelo inventaria a cifra. |
| "analisa a progressão C – G – Am – F" | ✅ `progressao` | O usuário fornece os acordes; a análise usa a base. |
| "em que tom está C – G – Am – F?" | ✅ `campo_harmonico` | Dá para deduzir comparando com os campos harmônicos. |
| "que música usa I–V–vi–IV?" | ❌ fora | Exigiria repertório; o modelo inventaria exemplos. |
| "me ajuda a criar uma progressão triste" | ✅ `progressao` | Usa progressões comuns e empréstimo modal da base. |
| "toco em Sol com capo na 2ª, qual o tom real?" | ✅ `transposicao` | É cálculo; resolvido pelo `tonal`. |
| "qual a afinação padrão do violão?" | ❌ fora | É sobre o instrumento, não sobre harmonia. |
| "o que é compasso 6/8?" | ❌ fora | É ritmo; o escopo é harmonia. |
| "e em menor?" (depois de uma pergunta) | ✅ tipo da pergunta anterior | Resolvido pela memória da conversa. |

---

## Onde isso é usado

- **Classificação:** os tipos acima formam o enum `tipo` do schema Zod.
- **Prompt:** a lista de fora de escopo e a mensagem de recusa entram no prompt de sistema.
- **Base de conhecimento:** cada tipo do ✅ precisa ter arquivos que o cubram.
- **Casos de teste:** as perguntas da zona cinzenta viram casos de teste.