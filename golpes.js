"use strict";
// Golpes, efeitos e regras de balanceamento da Arena das Frutas.

const REGRAS = {
  vidaMax: 100,
  curaMax: 30,          // cura máxima por habilidade
  escudoMax: 30,        // escudo não passa disso
  danoPorTurno: 8,      // sangramento, veneno e queimadura
  recargaUltimate: 5,   // a ultimate volta depois de 5 vezes do lutador
  danoArea: 0.7,        // alvos secundários de golpe em área levam 70%
};

// Efeitos de status. "gasta" diz quando o contador diminui:
//  - "inicio": no começo da vez de quem está com o efeito
//  - "fim": no fim da vez (vale para o golpe daquela vez)
// "bom": efeito positivo (não é removido por limpeza). "v" = valor do efeito (%, ou HP do escudo).
const EFEITOS = {
  sangramento:  { nome: "Sangramento",     icone: "🩸", cor: "#ef4444", gasta: "inicio", desc: () => `perde ${REGRAS.danoPorTurno} de vida no começo de cada vez` },
  veneno:       { nome: "Veneno",          icone: "☠️", cor: "#84cc16", gasta: "inicio", desc: () => `perde ${REGRAS.danoPorTurno} de vida no começo de cada vez` },
  queimadura:   { nome: "Queimadura",      icone: "🔥", cor: "#f97316", gasta: "inicio", desc: () => `perde ${REGRAS.danoPorTurno} de vida no começo de cada vez` },
  atordoado:    { nome: "Atordoado",       icone: "💫", cor: "#facc15", gasta: "inicio", desc: () => "perde a próxima vez" },
  zonzo:        { nome: "Zonzo",           icone: "😵", cor: "#c084fc", gasta: "fim",    desc: () => "50% de chance de errar o golpe" },
  lentidao:     { nome: "Lentidão",        icone: "🐌", cor: "#38bdf8", gasta: "inicio", desc: () => "−30% de velocidade (joga depois)" },
  cego:         { nome: "Cego",            icone: "🙈", cor: "#9ca3af", gasta: "fim",    desc: () => "−30% de precisão" },
  imprecisao:   { nome: "Precisão",        icone: "🎯", cor: "#fbbf24", gasta: "fim",    desc: v => `−${v}% de precisão`, rotulo: v => `Precisão −${v}%` },
  enfraquecido: { nome: "Enfraquecido",    icone: "📉", cor: "#a78bfa", gasta: "fim",    desc: v => `causa ${v}% menos dano`, rotulo: v => `Ataque −${v}%` },
  defesaBaixa:  { nome: "Defesa reduzida", icone: "🔻", cor: "#f43f5e", gasta: "inicio", desc: v => `recebe ${v}% a mais de dano`, rotulo: v => `Defesa −${v}%` },
  vulneravel:   { nome: "Vulnerável",      icone: "💔", cor: "#fb7185", gasta: "inicio", desc: () => "recebe 25% a mais de dano" },
  exausto:      { nome: "Exausto",         icone: "🥵", cor: "#a3a3a3", gasta: "fim",    desc: () => "causa 30% menos dano" },
  acelerado:    { nome: "Acelerado",       icone: "💨", cor: "#fde047", gasta: "inicio", bom: true, desc: () => "+30% de velocidade (joga antes)" },
  surdo:        { nome: "Surdo",           icone: "🙉", cor: "#f9a8d4", gasta: "inicio", desc: () => "o próximo golpe que levar causa 10% a mais de dano" },
  escudo:       { nome: "Escudo",          icone: "🛡️", cor: "#60a5fa", gasta: "inicio", bom: true, desc: v => `absorve ${v} de dano`, rotulo: v => `Escudo ${v} HP` },
};
const DOTS = ["sangramento", "veneno", "queimadura"];
// ordem de prioridade quando uma cura "remove um efeito negativo"
const PRIORIDADE_LIMPEZA = ["atordoado", "veneno", "queimadura", "sangramento", "zonzo", "cego", "lentidao", "imprecisao", "enfraquecido", "defesaBaixa", "vulneravel", "exausto", "surdo"];

// Tipos de golpe:
//  corpo     → corre até o alvo e bate (seq = movimentos)
//  distancia → arremessa do lugar (proj = emoji ou cor do projétil, qtd)
//  suporte   → cura/escudo/buff em si mesmo ou num aliado
// alvoTipo: "inimigo" (padrão), "aliado" (qualquer aliado, inclusive ele) ou "proprio"
// efeitos: aplicados no alvo (em área: em todos os atingidos). chance = probabilidade do efeito.
// proprio: penalidade para quem usou; seErrar: penalidade só quando erra.
const GOLPES = {
  Limão: [
    { id: "espirro", nome: "Espirro Cítrico", icone: "💦", dano: 16, tipo: "distancia", proj: { cor: "#fde047", qtd: 3 },
      efeitos: [{ efeito: "enfraquecido", turnos: 2, v: 20 }] },
    { id: "acidez", nome: "Acidez Cortante", icone: "🔪", dano: 22, tipo: "corpo", seq: ["jab", "direto"], fx: "corte",
      efeitos: [{ efeito: "sangramento", turnos: 2 }] },
    { id: "rajada", nome: "Rajada Azeda", icone: "🌪️", dano: 26, tipo: "distancia", proj: { cor: "#a3e635", qtd: 5 },
      efeitos: [{ efeito: "lentidao", turnos: 2 }] },
    { id: "explosao", nome: "Explosão de Limão", icone: "🍋", dano: 34, ultimate: true, tipo: "corpo", seq: ["jab", "gancho", "queda"], fx: "explosao", particula: "🍋",
      efeitos: [{ efeito: "atordoado", turnos: 1 }] },
  ],
  Laranja: [
    { id: "casca", nome: "Casca Reforçada", icone: "🛡️", dano: 0, tipo: "suporte", alvoTipo: "proprio",
      efeitos: [{ efeito: "escudo", turnos: 2, v: 20, estilo: "laranja" }] },
    { id: "gomos", nome: "Lançamento de Gomos", icone: "🍊", dano: 18, tipo: "distancia", proj: { emoji: "🍊", qtd: 3 },
      efeitos: [{ efeito: "sangramento", turnos: 2 }] },
    { id: "vitamina", nome: "Vitamina C", icone: "💊", dano: 0, tipo: "suporte", alvoTipo: "proprio", cura: 18 },
    { id: "supercitrico", nome: "Super Cítrico", icone: "☀️", dano: 30, ultimate: true, tipo: "corpo", seq: ["jab", "direto", "gancho", "chute"], fx: "explosao", particula: "🍊",
      efeitos: [{ efeito: "enfraquecido", turnos: 2, v: 20 }] },
  ],
  Milho: [
    { id: "graos", nome: "Rajada de Grãos", icone: "🌾", dano: 16, tipo: "distancia", proj: { cor: "#fde68a", qtd: 6, tam: 0.6 },
      efeitos: [{ efeito: "zonzo", turnos: 1, chance: 0.5 }] },
    { id: "espiga", nome: "Espiga Atordoante", icone: "🌽", dano: 22, tipo: "corpo", seq: ["gancho"],
      efeitos: [{ efeito: "atordoado", turnos: 1 }] },
    { id: "barragem", nome: "Barragem de Milho", icone: "💥", dano: 24, tipo: "distancia", area: true, proj: { emoji: "🌽", qtd: 1 } },
    { id: "pipocada", nome: "Pipocada Final", icone: "🍿", dano: 32, ultimate: true, tipo: "distancia", proj: { emoji: "🍿", qtd: 8 }, fx: "explosao", particula: "🍿",
      efeitos: [{ efeito: "zonzo", turnos: 1 }] },
  ],
  Abacate: [
    { id: "oleo", nome: "Óleo Natural", icone: "🫒", dano: 0, tipo: "suporte", alvoTipo: "aliado", cura: 20 },
    { id: "cascagrossa", nome: "Casca Grossa", icone: "🛡️", dano: 0, tipo: "suporte", alvoTipo: "aliado",
      efeitos: [{ efeito: "escudo", turnos: 2, v: 25, estilo: "abacate" }] },
    { id: "esmagadora", nome: "Semente Esmagadora", icone: "🥑", dano: 24, tipo: "corpo", seq: ["queda"],
      efeitos: [{ efeito: "defesaBaixa", turnos: 2, v: 20 }] },
    { id: "regeneracao", nome: "Regeneração Total", icone: "💚", dano: 0, ultimate: true, tipo: "suporte", alvoTipo: "aliado", cura: 30, remove: "um" },
  ],
  Tangerina: [
    { id: "rapido", nome: "Golpe Rápido", icone: "👊", dano: 16, tipo: "corpo", seq: ["jab", "jab"],
      efeitos: [{ efeito: "imprecisao", turnos: 1, v: 25 }] },
    { id: "cortante", nome: "Casca Cortante", icone: "🔪", dano: 22, tipo: "corpo", seq: ["direto", "chute"], fx: "corte",
      efeitos: [{ efeito: "sangramento", turnos: 2 }] },
    { id: "aceleracao", nome: "Aceleração", icone: "💨", dano: 0, tipo: "suporte", alvoTipo: "proprio",
      efeitos: [{ efeito: "acelerado", turnos: 2 }] },
    { id: "explosaogomos", nome: "Explosão de Gomos", icone: "🍊", dano: 34, ultimate: true, tipo: "corpo", seq: ["jab", "direto", "gancho", "giro"], fx: "explosao", particula: "🍊",
      efeitos: [{ efeito: "cego", turnos: 1 }] },
  ],
  "Berry King": [
    { id: "orbe", nome: "Orbe Antioxidante", icone: "🔮", dano: 18, tipo: "distancia", proj: { cor: "#6366f1", qtd: 1, tam: 1.6 },
      efeitos: [{ efeito: "veneno", turnos: 2 }] },
    { id: "nevoa", nome: "Névoa Azul", icone: "🌫️", dano: 0, tipo: "distancia", proj: { cor: "#93c5fd", qtd: 4, tam: 1.4 },
      efeitos: [{ efeito: "imprecisao", turnos: 2, v: 30 }] },
    { id: "explosaomirtilo", nome: "Explosão de Mirtilo", icone: "🫐", dano: 24, tipo: "distancia", area: true, proj: { emoji: "🫐", qtd: 1 },
      efeitos: [{ efeito: "zonzo", turnos: 1 }] },
    { id: "antocianina", nome: "Antocianina Suprema", icone: "🟣", dano: 32, ultimate: true, tipo: "distancia", proj: { cor: "#7c3aed", qtd: 1, tam: 2.6 }, fx: "explosao", particula: "🫐",
      efeitos: [{ efeito: "cego", turnos: 1 }] },
  ],
  Tomate: [
    { id: "polpa", nome: "Arremesso de Polpa", icone: "🍅", dano: 18, tipo: "distancia", proj: { emoji: "🍅", qtd: 1 },
      efeitos: [{ efeito: "imprecisao", turnos: 2, v: 20 }] },
    { id: "pele", nome: "Pele Resistente", icone: "🛡️", dano: 0, tipo: "suporte", alvoTipo: "proprio",
      efeitos: [{ efeito: "escudo", turnos: 2, v: 25, estilo: "tomate" }] },
    { id: "regenera", nome: "Regeneração Natural", icone: "💚", dano: 0, tipo: "suporte", alvoTipo: "proprio", cura: 18, remove: "sangramento" },
    { id: "molho", nome: "Chuvada de Molho", icone: "🥫", dano: 30, ultimate: true, tipo: "distancia", area: true, proj: { cor: "#dc2626", qtd: 3 }, fx: "explosao",
      efeitos: [{ efeito: "lentidao", turnos: 2 }] },
  ],
  Pimentão: [
    { id: "picante", nome: "Golpe Picante", icone: "🌶️", dano: 20, tipo: "corpo", seq: ["soco"], fx: "fogo",
      efeitos: [{ efeito: "queimadura", turnos: 2 }] },
    { id: "investida", nome: "Investida Apimentada", icone: "🐂", dano: 24, tipo: "corpo", seq: ["direto"], empurra: true,
      efeitos: [{ efeito: "zonzo", turnos: 1 }] },
    { id: "quebra", nome: "Quebra-Defesa", icone: "🔨", dano: 0, tipo: "corpo", seq: ["gancho"],
      efeitos: [{ efeito: "defesaBaixa", turnos: 2, v: 30 }] },
    { id: "furiapimentao", nome: "Fúria do Pimentão", icone: "🔥", dano: 34, ultimate: true, tipo: "corpo", seq: ["jab", "direto", "gancho", "chute"], fx: "fogo", particula: "🔥",
      efeitos: [{ efeito: "queimadura", turnos: 2 }] },
  ],
  Morango: [
    { id: "semente", nome: "Soco de Semente", icone: "🍓", dano: 18, tipo: "corpo", seq: ["soco"], fx: "sementes",
      efeitos: [{ efeito: "sangramento", turnos: 2 }] },
    { id: "giro", nome: "Giro Morangoso", icone: "🌀", dano: 24, precisao: 0.75, tipo: "corpo", seq: ["giro"],
      efeitos: [{ efeito: "atordoado", turnos: 1 }], seErrar: { efeito: "vulneravel", turnos: 1 } },
    { id: "geleia", nome: "Queda de Geleia", icone: "🍯", dano: 28, tipo: "corpo", seq: ["queda"], fx: "geleia",
      efeitos: [{ efeito: "lentidao", turnos: 2 }], proprio: { efeito: "vulneravel", turnos: 1 } },
    { id: "furia", nome: "Fúria do Morangão", icone: "🔥", dano: 36, ultimate: true, tipo: "corpo", seq: ["jab", "direto", "gancho", "queda"], fx: "explosao", particula: "🍓",
      efeitos: [{ efeito: "zonzo", turnos: 1 }], proprio: { efeito: "exausto", turnos: 2 } },
  ],
  "Mamão 69": [
    { id: "sementes", nome: "Lançamento de Sementes", icone: "⚫", dano: 18, tipo: "distancia", proj: { cor: "#1c1917", qtd: 4, tam: 0.7 },
      efeitos: [{ efeito: "veneno", turnos: 2 }] },
    { id: "digestao", nome: "Digestão Forte", icone: "💚", dano: 0, tipo: "suporte", alvoTipo: "proprio", cura: 16, remove: "um" },
    { id: "seiva", nome: "Seiva Grudenta", icone: "🍯", dano: 24, tipo: "distancia", proj: { cor: "#fb923c", qtd: 2, tam: 1.3 },
      efeitos: [{ efeito: "lentidao", turnos: 2 }] },
    { id: "tropical", nome: "Explosão Tropical", icone: "🥭", dano: 32, ultimate: true, tipo: "corpo", seq: ["gancho", "queda"], fx: "explosao", particula: "🥭",
      efeitos: [{ efeito: "cego", turnos: 1 }] },
  ],
  Rubro: [
    { id: "sopro", nome: "Sopro do Dragão Rubro", icone: "🔥", dano: 24, tipo: "distancia",
      desc: "Respira fundo e solta uma onda gigante de chamas que incendeia o rival.",
      efeitos: [{ efeito: "queimadura", turnos: 2 }] },
    { id: "espectral", nome: "Armadura Espectral", icone: "🛡️", dano: 0, tipo: "suporte", alvoTipo: "proprio",
      desc: "Placas de energia vinho se fecham em volta do corpo e seguram os ataques.",
      efeitos: [{ efeito: "escudo", turnos: 2, v: 30, estilo: "espectral" }] },
    { id: "hipnose", nome: "Olhar Hipnótico", icone: "🌀", dano: 14, tipo: "distancia",
      desc: "Os olhos brilham em espirais douradas e prendem o rival numa ilusão que confunde os sentidos.",
      efeitos: [{ efeito: "zonzo", turnos: 2 }] },
    { id: "gigante", nome: "Gigante Carmesim", icone: "⚔️", dano: 40, ultimate: true, tipo: "distancia",
      desc: "Invoca um gigante espectral de armadura que desce a espada enorme sobre o rival.",
      efeitos: [{ efeito: "atordoado", turnos: 1 }] },
  ],
  Julia: [
    { id: "presa", nome: "Presa sobre Presa", icone: "🐈‍⬛", dano: 18, tipo: "distancia",
      desc: "Solta um gato preto e um gato cinza que pulam no rival e arranham.",
      efeitos: [{ efeito: "sangramento", turnos: 1 }] },
    { id: "grito", nome: "Grito Caxiense", icone: "📢", dano: 12, tipo: "distancia",
      desc: "Um grito tão alto que pode deixar o rival surdo: sem ouvir de onde vem o golpe, ele sofre mais dano no próximo ataque.",
      efeitos: [{ efeito: "surdo", turnos: 2, chance: 0.5 }] },
  ],
  // golpes neutros por enquanto (sem efeitos especiais)
  Comando: [
    { id: "soco", nome: "Soco", icone: "👊", dano: 20, tipo: "corpo", seq: ["soco"] },
    { id: "chute", nome: "Chute voador", icone: "🦶", dano: 20, tipo: "corpo", seq: ["chute"] },
    { id: "combo", nome: "Combo relâmpago", icone: "⚡", dano: 20, tipo: "corpo", seq: ["jab", "direto", "gancho", "chute"] },
  ],
};

// Habilidades passivas (funcionam sozinhas, sem gastar a vez)
const PASSIVAS = {
  Rubro: { nome: "Instinto de Guerreiro", icone: "⚡", recarga: 3, chance: 0.25, danoMinimo: 20,
    desc: "Quando vai levar um golpe de 20 ou mais de dano, tem 25% de chance de esquivar por completo. Só ativa uma vez a cada 3 turnos." },
};

// Papel de cada um (aparece no aviso da vez)
const PAPEIS = {
  Limão: "Ofensivo", Laranja: "Defensivo", Milho: "Controle", Abacate: "Suporte", Tangerina: "Ofensivo",
  "Berry King": "Controle", Tomate: "Defensivo", Pimentão: "Ofensivo", Morango: "Equilibrado", "Mamão 69": "Controle", Rubro: "Equilibrado", Julia: "Controle", Comando: "Equilibrado",
};

function rotuloEfeito(e) {
  const def = EFEITOS[e.efeito];
  const nome = def.rotulo && e.v ? def.rotulo(e.v) : def.nome;
  return `${def.icone} ${nome} ${e.turnos}t`;
}

function descricaoGolpe(g) {
  const linhas = [];
  if (g.dano > 0) linhas.push(`${g.dano} de dano${g.area ? " em área" : ""}`);
  else if (g.cura) linhas.push(`Cura ${g.cura} de vida`);
  else linhas.push("Sem dano");
  if (g.area) linhas.push("Acerta todos os rivais (70% nos outros)");
  if (g.precisao) linhas.push(`${Math.round(g.precisao * 100)}% de acerto`);
  const quem = g.alvoTipo === "proprio" ? "Você" : g.alvoTipo === "aliado" ? "Aliado" : "Inimigo";
  for (const e of g.efeitos || []) linhas.push(`${quem}: ${e.chance ? `${Math.round(e.chance * 100)}% de chance de ` : ""}${rotuloEfeito(e)}`);
  if (g.remove === "um") linhas.push("Remove 1 efeito negativo");
  if (g.remove && g.remove !== "um") linhas.push(`Remove ${EFEITOS[g.remove].nome.toLowerCase()}`);
  if (g.seErrar) linhas.push(`Se errar: você fica ${rotuloEfeito(g.seErrar)}`);
  if (g.proprio) linhas.push(`Você: ${rotuloEfeito(g.proprio)}`);
  if (g.ultimate) linhas.push(`ULTIMATE · volta em ${REGRAS.recargaUltimate} turnos`);
  return linhas;
}
