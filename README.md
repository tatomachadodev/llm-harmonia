# Suporte IA · Aula 2 de LLM (FIA)

Atendente virtual do suporte do laboratório. Cada chamado passa por duas etapas:

1. **Triagem** (`src/triagem.js`): a LLM lê o texto livre e devolve JSON com categoria, prioridade e resumo. Temperatura 0 e validação de cada campo.
2. **Resposta** (`src/resposta.js`): a LLM responde usando só a base `dados/faq.md`, com histórico por sessão. Se não souber, encaminha para um técnico.

Toda chamada à LLM passa por `src/llm.js`, que mostra no terminal os tokens gastos.

## Rodar

Requer Node 20.6 ou superior (usa `--env-file`). Nenhum `npm install` é necessário.

```bash
cp .env.example .env      # no Windows: copy .env.example .env
# edite .env e coloque a OPENROUTER_API_KEY
npm start                 # abre em http://localhost:3000
npm run teste             # bateria de testes da triagem
```

Node 18 ou 19: rode `OPENROUTER_API_KEY=sua_chave node server.js` (Linux/Mac) ou defina `$env:OPENROUTER_API_KEY` no PowerShell antes de `node server.js`.

## Trocar para o Ollama (sem internet, sem chave)

No `.env`:

```
LLM_MODELO=llama3.2
LLM_URL=http://localhost:11434/v1/chat/completions
```

## Estrutura

```
server.js          rotas HTTP: GET / e POST /api/chamado
src/llm.js         chamarLLM(): fetch para a API + log de tokens
src/triagem.js     classificar() e validar()
src/resposta.js    responder() com base no contexto e memória por sessão
dados/faq.md       base de conhecimento (troque pelo seu domínio)
public/index.html  interface do chat
testes.js          casos de teste, incluindo injeção de prompt
```

## Desafios

- Nova categoria `impressora`: mude o prompt e a lista `CATEGORIAS`.
- Mostrar os tokens gastos na interface (devolva `usage` no JSON).
- Trocar a base: cardápio do restaurante, regras do TCC, horário de ônibus.
- Salvar os chamados em um arquivo `chamados.json`.
