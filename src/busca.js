import { readdir, readFile } from "node:fs/promises";

const PASTA = new URL("../dados/base/", import.meta.url);
const MAX_TRECHOS = 3;
const NOTA_MINIMA = 1;

const PALAVRAS_VAZIAS = new Set([
  "que", "qual", "quais", "como", "para", "pra", "uma", "um", "uns", "umas",
  "com", "sem", "por", "mais", "menos", "tem", "sao", "esta", "isso", "esse",
  "essa", "dos", "das", "nos", "nas", "meu", "minha", "voce", "sobre", "faz",
  "fazer", "ser", "ter", "notas", "nota", "acorde", "acordes",
]);

function normalizar(texto) {
  return texto.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

function radical(palavra) {
  return palavra.length > 5 ? palavra.slice(0, 5) : palavra;
}

function palavras(texto) {
  return normalizar(texto)
    .split(/[^a-z0-9#]+/)
    .filter((p) => (p.length >= 3 || /\d/.test(p)) && !PALAVRAS_VAZIAS.has(p))
    .map(radical);
}

async function carregarBase() {
  const arquivos = (await readdir(PASTA)).filter((f) => f.endsWith(".md")).sort();
  const trechos = [];

  for (const arquivo of arquivos) {
    const texto = await readFile(new URL(arquivo, PASTA), "utf8");
    for (const parte of texto.split(/^## /m).slice(1)) {
      const [titulo, ...resto] = parte.split("\n");
      const corpo = resto.join("\n");
      const tipo = corpo.match(/^tipo:\s*(.+)$/m)?.[1].trim() ?? "conceito";
      const tags = (corpo.match(/^tags:\s*(.+)$/m)?.[1] ?? "")
        .split(",")
        .map((t) => normalizar(t.trim()))
        .filter(Boolean);
      const conteudo = corpo.replace(/^(tipo|tags):.*\n/gm, "").trim();

      trechos.push({
        arquivo,
        titulo: titulo.trim(),
        tipo,
        tags,
        conteudo,
        indice: new Set([...palavras(titulo), ...tags.flatMap(palavras)]),
      });
    }
  }
  return trechos;
}

const BASE = await carregarBase();
console.log(`[base] ${BASE.length} trechos carregados`);

function pontuar(trecho, perguntaNorm, palavrasPergunta, tipo) {
  let assunto = 0;
  for (const tag of trecho.tags) {
    if (tag.includes(" ") && perguntaNorm.includes(tag)) assunto += 2;
  }
  for (const p of palavrasPergunta) {
    if (trecho.indice.has(p)) assunto += 1;
  }
  if (assunto === 0) return 0;
  return assunto + (trecho.tipo === tipo ? 3 : 0);
}

export function buscar(texto, triagem) {
  if (triagem.tipo === "fora_escopo") return [];

  const perguntaNorm = normalizar(texto);
  const palavrasPergunta = new Set(palavras(texto));
  for (const acorde of triagem.acordes ?? []) {
    const sufixo = normalizar(acorde).replace(/^[a-h](#|b)?/, "").split("/")[0];
    for (const p of palavras(sufixo)) palavrasPergunta.add(p);
    if (sufixo.startsWith("dim")) palavrasPergunta.add("dimin");
    if (sufixo === "" || sufixo === "m") palavrasPergunta.add("triad");
  }

  return BASE.map((trecho) => ({
    trecho,
    pontos: pontuar(trecho, perguntaNorm, palavrasPergunta, triagem.tipo),
  }))
    .filter((r) => r.pontos >= NOTA_MINIMA)
    .sort((a, b) => b.pontos - a.pontos)
    .slice(0, MAX_TRECHOS)
    .map((r) => ({ ...r.trecho, pontos: r.pontos }));
}

export function formatarTrechos(trechos) {
  if (trechos.length === 0) return "(nenhum trecho relevante encontrado na base)";
  return trechos.map((t) => `### ${t.titulo}\n${t.conteudo}`).join("\n\n");
}