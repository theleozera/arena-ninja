"use strict";
// Golpes, efeitos e regras de balanceamento da Arena dos Elementos.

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
  Faísca: [
    { id: "raiocerto", nome: "Raio Certeiro", icone: "⚡", dano: 20, tipo: "distancia", proj: { cor: "#fde047", qtd: 1 },
      efeitos: [{ efeito: "zonzo", turnos: 1, chance: 0.5 }] },
    { id: "maochoque", nome: "Mão de Choque", icone: "🖐️", dano: 22, tipo: "corpo", seq: ["jab", "direto"],
      efeitos: [{ efeito: "atordoado", turnos: 1, chance: 0.3 }] },
    { id: "corrente", nome: "Corrente em Cadeia", icone: "🔗", dano: 18, tipo: "distancia", area: true, proj: { cor: "#fde047", qtd: 1 },
      efeitos: [{ efeito: "lentidao", turnos: 1 }] },
    { id: "tempestade", nome: "Tempestade Elétrica", icone: "🌩️", dano: 30, ultimate: true, tipo: "distancia", area: true, proj: { cor: "#fde047", qtd: 1 },
      efeitos: [{ efeito: "atordoado", turnos: 1, chance: 0.5 }] },
  ],
  Geleira: [
    { id: "estaca", nome: "Estaca de Gelo", icone: "🧊", dano: 18, tipo: "distancia", proj: { cor: "#bae6fd", qtd: 1 },
      efeitos: [{ efeito: "lentidao", turnos: 2 }] },
    { id: "couraca", nome: "Couraça de Gelo", icone: "🛡️", dano: 0, tipo: "suporte", alvoTipo: "aliado",
      efeitos: [{ efeito: "escudo", turnos: 2, v: 25 }] },
    { id: "nevasca", nome: "Nevasca", icone: "🌨️", dano: 16, tipo: "distancia", area: true, proj: { cor: "#e0f2fe", qtd: 1 },
      efeitos: [{ efeito: "imprecisao", turnos: 2, v: 20 }] },
    { id: "eragelo", nome: "Era do Gelo", icone: "❄️", dano: 32, ultimate: true, tipo: "distancia", proj: { cor: "#7dd3fc", qtd: 1 },
      efeitos: [{ efeito: "atordoado", turnos: 1 }] },
  ],
  Brasa: [
    { id: "punhobrasa", nome: "Punho em Brasa", icone: "🔥", dano: 22, tipo: "corpo", seq: ["jab", "gancho"],
      efeitos: [{ efeito: "queimadura", turnos: 2 }] },
    { id: "bolafogo", nome: "Bola de Fogo", icone: "☄️", dano: 20, tipo: "distancia", proj: { cor: "#f97316", qtd: 1 },
      efeitos: [{ efeito: "queimadura", turnos: 2, chance: 0.6 }] },
    { id: "aquecer", nome: "Aquecer", icone: "♨️", dano: 0, tipo: "suporte", alvoTipo: "proprio",
      efeitos: [{ efeito: "acelerado", turnos: 2 }] },
    { id: "erupcao", nome: "Erupção", icone: "🌋", dano: 30, ultimate: true, tipo: "distancia", area: true, proj: { cor: "#ea580c", qtd: 1 },
      efeitos: [{ efeito: "queimadura", turnos: 2 }] },
  ],
  Ventania: [
    { id: "laminavento", nome: "Lâmina de Vento", icone: "🌀", dano: 20, tipo: "distancia", proj: { cor: "#ccfbf1", qtd: 1 },
      efeitos: [{ efeito: "sangramento", turnos: 2, chance: 0.5 }] },
    { id: "rajadavento", nome: "Rajada", icone: "💨", dano: 16, tipo: "distancia", area: true, proj: { cor: "#99f6e4", qtd: 1 },
      efeitos: [{ efeito: "imprecisao", turnos: 2, v: 20 }] },
    { id: "ventofavor", nome: "Vento a Favor", icone: "🍃", dano: 0, tipo: "suporte", alvoTipo: "aliado",
      efeitos: [{ efeito: "acelerado", turnos: 2 }] },
    { id: "furacao", nome: "Furacão", icone: "🌪️", dano: 28, ultimate: true, tipo: "distancia", area: true, proj: { cor: "#5eead4", qtd: 1 },
      efeitos: [{ efeito: "zonzo", turnos: 1 }, { efeito: "lentidao", turnos: 1 }] },
  ],
  Gaia: [
    { id: "brotar", nome: "Brotar", icone: "🌱", dano: 0, tipo: "suporte", alvoTipo: "aliado", cura: 22 },
    { id: "raizes", nome: "Raízes Presas", icone: "🌿", dano: 16, tipo: "distancia", proj: { cor: "#65a30d", qtd: 1 },
      efeitos: [{ efeito: "lentidao", turnos: 2 }, { efeito: "atordoado", turnos: 1, chance: 0.3 }] },
    { id: "muralha", nome: "Muralha de Terra", icone: "🧱", dano: 0, tipo: "suporte", alvoTipo: "aliado",
      efeitos: [{ efeito: "escudo", turnos: 2, v: 25 }] },
    { id: "renascer", nome: "Renascer da Floresta", icone: "🌳", dano: 0, ultimate: true, tipo: "suporte", alvoTipo: "aliado", cura: 30, remove: "um" },
  ],
  "Maré": [
    { id: "jatoagua", nome: "Jato d'Água", icone: "💦", dano: 20, tipo: "distancia", proj: { cor: "#38bdf8", qtd: 1 },
      efeitos: [{ efeito: "imprecisao", turnos: 2, v: 20 }] },
    { id: "chicoteagua", nome: "Chicote d'Água", icone: "🌊", dano: 22, tipo: "corpo", seq: ["jab", "direto"],
      efeitos: [{ efeito: "lentidao", turnos: 1 }] },
    { id: "ressaca", nome: "Ressaca", icone: "🫧", dano: 18, tipo: "distancia", area: true, proj: { cor: "#0ea5e9", qtd: 1 },
      efeitos: [{ efeito: "lentidao", turnos: 1 }] },
    { id: "tsunami", nome: "Tsunami", icone: "🌊", dano: 30, ultimate: true, tipo: "distancia", area: true, proj: { cor: "#0284c7", qtd: 1 },
      efeitos: [{ efeito: "atordoado", turnos: 1, chance: 0.4 }] },
  ],
  Caldeira: [
    { id: "escaldante", nome: "Jato Escaldante", icone: "♨️", dano: 18, tipo: "distancia", proj: { cor: "#f5f5f4", qtd: 1 },
      efeitos: [{ efeito: "queimadura", turnos: 2 }] },
    { id: "pressao", nome: "Soco de Pressão", icone: "🥊", dano: 24, tipo: "corpo", seq: ["direto", "gancho"],
      efeitos: [{ efeito: "defesaBaixa", turnos: 2, v: 20 }] },
    { id: "nevoaquente", nome: "Névoa Quente", icone: "🌫️", dano: 14, tipo: "distancia", area: true, proj: { cor: "#e7e5e4", qtd: 1 },
      efeitos: [{ efeito: "cego", turnos: 1 }] },
    { id: "explosaocaldeira", nome: "Explosão da Caldeira", icone: "💥", dano: 32, ultimate: true, tipo: "distancia", area: true, proj: { cor: "#fb923c", qtd: 1 },
      efeitos: [{ efeito: "queimadura", turnos: 2 }], proprio: { efeito: "exausto", turnos: 1 } },
  ],
  Gosma: [
    { id: "cuspeacido", nome: "Cuspe Ácido", icone: "🤮", dano: 16, tipo: "distancia", proj: { cor: "#a3e635", qtd: 1 },
      efeitos: [{ efeito: "veneno", turnos: 2 }] },
    { id: "grude", nome: "Grude", icone: "🫠", dano: 14, tipo: "distancia", proj: { cor: "#84cc16", qtd: 1 },
      efeitos: [{ efeito: "lentidao", turnos: 2 }, { efeito: "enfraquecido", turnos: 2, v: 20 }] },
    { id: "corpomole", nome: "Corpo Mole", icone: "🛡️", dano: 0, tipo: "suporte", alvoTipo: "proprio",
      efeitos: [{ efeito: "escudo", turnos: 2, v: 25 }] },
    { id: "engolir", nome: "Engolir", icone: "🟢", dano: 34, ultimate: true, tipo: "corpo", seq: ["queda"],
      efeitos: [{ efeito: "veneno", turnos: 2 }, { efeito: "atordoado", turnos: 1, chance: 0.5 }] },
  ],
  Fuligem: [
    { id: "cortina", nome: "Cortina de Fumaça", icone: "🌫️", dano: 12, tipo: "distancia", area: true, proj: { cor: "#6b7280", qtd: 1 },
      efeitos: [{ efeito: "cego", turnos: 1 }] },
    { id: "golpesombra", nome: "Golpe na Fumaça", icone: "🗡️", dano: 24, tipo: "corpo", seq: ["jab", "gancho"],
      efeitos: [{ efeito: "sangramento", turnos: 2 }] },
    { id: "sufocar", nome: "Sufocar", icone: "😶‍🌫️", dano: 16, tipo: "distancia", proj: { cor: "#4b5563", qtd: 1 },
      efeitos: [{ efeito: "enfraquecido", turnos: 2, v: 25 }] },
    { id: "cinzas", nome: "Tempestade de Cinzas", icone: "🌋", dano: 28, ultimate: true, tipo: "distancia", area: true, proj: { cor: "#374151", qtd: 1 },
      efeitos: [{ efeito: "cego", turnos: 1 }, { efeito: "queimadura", turnos: 2 }] },
  ],
  Lunar: [
    { id: "luar", nome: "Raio de Luar", icone: "🌙", dano: 18, tipo: "distancia", proj: { cor: "#fde68a", qtd: 1 },
      efeitos: [{ efeito: "cego", turnos: 1 }] },
    { id: "ninar", nome: "Canção de Ninar", icone: "💤", dano: 10, tipo: "distancia", proj: { cor: "#c4b5fd", qtd: 3 },
      efeitos: [{ efeito: "atordoado", turnos: 1, chance: 0.5 }] },
    { id: "veu", nome: "Véu de Estrelas", icone: "✨", dano: 0, tipo: "suporte", alvoTipo: "aliado",
      efeitos: [{ efeito: "escudo", turnos: 2, v: 20 }] },
    { id: "eclipse", nome: "Eclipse", icone: "🌑", dano: 28, ultimate: true, tipo: "distancia", area: true, proj: { cor: "#1e1b4b", qtd: 1 },
      efeitos: [{ efeito: "cego", turnos: 1 }, { efeito: "zonzo", turnos: 1 }] },
  ],
  Rochedo: [
    { id: "socopedra", nome: "Soco de Pedra", icone: "🪨", dano: 24, tipo: "corpo", seq: ["direto"] },
    { id: "pelerocha", nome: "Pele de Rocha", icone: "🛡️", dano: 0, tipo: "suporte", alvoTipo: "proprio",
      efeitos: [{ efeito: "escudo", turnos: 2, v: 30 }] },
    { id: "terremoto", nome: "Terremoto", icone: "🌍", dano: 20, tipo: "distancia", area: true, proj: { cor: "#78716c", qtd: 1 },
      efeitos: [{ efeito: "atordoado", turnos: 1, chance: 0.3 }] },
    { id: "avalanche", nome: "Avalanche", icone: "🏔️", dano: 36, ultimate: true, tipo: "distancia", proj: { cor: "#a8a29e", qtd: 1 },
      efeitos: [{ efeito: "atordoado", turnos: 1 }] },
  ],
};

// Habilidades passivas (funcionam sozinhas, sem gastar a vez)
const PASSIVAS = {
  Lunar: { nome: "Passo Lunar", icone: "🌙", recarga: 3, chance: 0.25, danoMinimo: 18,
    desc: "Quando vai levar um golpe de 18 ou mais de dano, tem 25% de chance de flutuar para longe e esquivar. Só ativa uma vez a cada 3 turnos." },
  Fuligem: { nome: "Corpo de Fumaça", icone: "💨", recarga: 3, chance: 0.25, danoMinimo: 18,
    desc: "Quando vai levar um golpe de 18 ou mais de dano, tem 25% de chance de virar fumaça e o golpe atravessar. Só ativa uma vez a cada 3 turnos." },
};

// Papel de cada um (aparece no aviso da vez)
const PAPEIS = {
  Faísca: "Controle", Geleira: "Controle", Brasa: "Ofensivo", Ventania: "Controle", Gaia: "Suporte",
  "Maré": "Ofensivo", Caldeira: "Ofensivo", Gosma: "Defensivo", Fuligem: "Ofensivo", Lunar: "Controle", Rochedo: "Defensivo",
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
