"use strict";

const VIDA_MAX = 100;
const DANO = 20;
const ESPERA_RIVAL = 700;

const DANO_SANGRAMENTO = 8;

// Efeitos de status. "gasta" diz quando o contador de turnos diminui:
//  - "inicio": no começo da vez de quem está com o efeito
//  - "fim": no fim da vez (vale para o golpe daquela vez)
const EFEITOS = {
  sangramento: { nome: "Sangramento", icone: "🩸", cor: "#ef4444", gasta: "inicio", desc: `perde ${DANO_SANGRAMENTO} de vida no começo de cada vez` },
  atordoado:   { nome: "Atordoado",   icone: "💫", cor: "#facc15", gasta: "inicio", desc: "perde a próxima vez" },
  zonzo:       { nome: "Zonzo",       icone: "😵", cor: "#c084fc", gasta: "fim",    desc: "50% de chance de errar o próximo golpe" },
  lentidao:    { nome: "Lentidão",    icone: "🐌", cor: "#38bdf8", gasta: "inicio", desc: "perde 30% da velocidade e joga por último na rodada" },
  vulneravel:  { nome: "Vulnerável",  icone: "💔", cor: "#fb7185", gasta: "inicio", desc: "recebe 25% a mais de dano" },
  exausto:     { nome: "Exausto",     icone: "🥵", cor: "#a3a3a3", gasta: "fim",    desc: "causa 30% menos dano" },
};

// Golpes de quem ainda não tem golpes próprios
const GOLPES_PADRAO = [
  { id: "soco",  nome: "Soco",            icone: "👊", dano: 20, seq: ["soco"] },
  { id: "chute", nome: "Chute voador",    icone: "🦶", dano: 20, seq: ["chute"] },
  { id: "combo", nome: "Combo relâmpago", icone: "⚡", dano: 20, seq: ["jab", "direto", "gancho", "chute"] },
];

// Golpes próprios de cada lutador (pelo nome)
const GOLPES_PROPRIOS = {
  Morango: [
    { id: "semente", nome: "Soco de Semente", icone: "🍓", dano: 18, seq: ["soco"], fx: "sementes",
      alvo: { efeito: "sangramento", turnos: 2 } },
    { id: "giro", nome: "Giro Morangoso", icone: "🌀", dano: 24, precisao: 0.75, seq: ["giro"],
      alvo: { efeito: "atordoado", turnos: 1 }, seErrar: { efeito: "vulneravel", turnos: 1 } },
    { id: "geleia", nome: "Queda de Geleia", icone: "🍯", dano: 28, seq: ["queda"], fx: "geleia",
      alvo: { efeito: "lentidao", turnos: 2 }, proprio: { efeito: "vulneravel", turnos: 1 } },
    { id: "furia", nome: "Fúria do Morangão", icone: "🔥", dano: 36, ultimate: true, seq: ["jab", "direto", "gancho", "queda"], fx: "furia",
      alvo: { efeito: "zonzo", turnos: 1 }, proprio: { efeito: "exausto", turnos: 2 } },
  ],
};
// Enquanto só o Morango tem golpes próprios, ele sempre cai no seu time para testar
const SEMPRE_NO_SEU_TIME = "Morango";

const golpesDe = p => GOLPES_PROPRIOS[p.nome] || GOLPES_PADRAO;
const golpeDisponivel = (p, g) => !(g.ultimate && p.ultimateUsada);

function descricaoGolpe(g) {
  const ef = e => `${EFEITOS[e.efeito].icone} ${EFEITOS[e.efeito].nome} ${e.turnos}t`;
  const partes = [`${g.dano} de dano`];
  if (g.precisao) partes.push(`${Math.round(g.precisao * 100)}% de acerto`);
  if (g.alvo) partes.push(`Inimigo: ${ef(g.alvo)}`);
  if (g.seErrar) partes.push(`Se errar: você fica ${ef(g.seErrar)}`);
  if (g.proprio) partes.push(`Você: ${ef(g.proprio)}`);
  if (g.ultimate) partes.push("ULTIMATE · 1x por luta");
  return partes;
}

const ONOMATOPEIAS = ["POW!", "PÁ!", "TUM!", "BAM!", "KRAK!"];

// Posições na arena (em % da largura/altura). y = onde ficam os pés; quanto maior, mais perto da câmera.
// O time rival usa as mesmas posições espelhadas.
const POSICOES = [
  { x: 15, y: 56 },
  { x: 33, y: 61 },
  { x: 10, y: 71 },
  { x: 28, y: 76 },
  { x: 19, y: 87 },
];

let estado;
let golpeEscolhido = null;

const $ = sel => document.querySelector(sel);
const esperar = ms => new Promise(r => setTimeout(r, ms));
const embaralhar = lista => {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// ---------- Cenário (desenhado uma vez) ----------

function montarCenario() {
  let predios = "", janelas = "";
  let x = -20;
  let semente = 7;
  const aleatorio = () => (semente = (semente * 9301 + 49297) % 233280) / 233280;
  while (x < 1620) {
    const w = 70 + aleatorio() * 110;
    const h = 120 + aleatorio() * 220;
    const topo = 400 - h;
    predios += `<rect x="${x}" y="${topo}" width="${w}" height="${h}" fill="#0c0e18"/>`;
    for (let jy = topo + 14; jy < 390; jy += 18) {
      for (let jx = x + 10; jx < x + w - 10; jx += 16) {
        if (aleatorio() < 0.28) janelas += `<rect x="${jx}" y="${jy}" width="7" height="9" fill="${aleatorio() < 0.7 ? "#f5c45a" : "#7dd3fc"}" opacity="${(0.35 + aleatorio() * 0.5).toFixed(2)}"/>`;
      }
    }
    x += w + 6;
  }

  let linhasChao = "";
  for (let i = -12; i <= 12; i++) {
    linhasChao += `<line x1="800" y1="300" x2="${800 + i * 170}" y2="900" stroke="#ffffff" stroke-opacity=".05" stroke-width="2"/>`;
  }
  [470, 520, 590, 680, 800].forEach(y => {
    linhasChao += `<line x1="0" y1="${y}" x2="1600" y2="${y}" stroke="#ffffff" stroke-opacity=".05" stroke-width="2"/>`;
  });

  $("#cenario").innerHTML = `
  <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="ceu" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#070914"/><stop offset=".55" stop-color="#1a1236"/><stop offset="1" stop-color="#4a1d3d"/>
      </linearGradient>
      <linearGradient id="chao" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#2b2733"/><stop offset="1" stop-color="#121117"/>
      </linearGradient>
      <radialGradient id="luz" cx=".5" cy=".5" r=".5">
        <stop offset="0" stop-color="#ffd58a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd58a" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="holofote" cx=".5" cy=".5" r=".5">
        <stop offset="0" stop-color="#ffffff" stop-opacity=".09"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
      </radialGradient>
      <clipPath id="recorteChao"><rect x="0" y="440" width="1600" height="460"/></clipPath>
    </defs>
    <rect width="1600" height="900" fill="url(#ceu)"/>
    <circle cx="1270" cy="110" r="46" fill="#f5efd9" opacity=".9"/>
    <circle cx="1270" cy="110" r="110" fill="#f5efd9" opacity=".06"/>
    ${predios}${janelas}
    <rect x="0" y="396" width="1600" height="48" fill="#17151f"/>
    <path d="M0 404 H1600 M0 420 H1600" stroke="#3a3446" stroke-width="3"/>
    ${Array.from({ length: 41 }, (_, i) => `<line x1="${i * 40}" y1="404" x2="${i * 40}" y2="444" stroke="#3a3446" stroke-width="3"/>`).join("")}
    <rect x="0" y="440" width="1600" height="460" fill="url(#chao)"/>
    <g clip-path="url(#recorteChao)">${linhasChao}</g>
    <ellipse cx="800" cy="670" rx="560" ry="150" fill="url(#holofote)"/>
    <ellipse cx="800" cy="670" rx="300" ry="80" fill="none" stroke="#f97316" stroke-opacity=".12" stroke-width="4"/>
    <g>
      <rect x="96" y="210" width="8" height="240" fill="#1f1d27"/><rect x="80" y="200" width="40" height="12" rx="4" fill="#2a2734"/>
      <circle cx="100" cy="214" r="90" fill="url(#luz)"/>
      <rect x="1496" y="210" width="8" height="240" fill="#1f1d27"/><rect x="1480" y="200" width="40" height="12" rx="4" fill="#2a2734"/>
      <circle cx="1500" cy="214" r="90" fill="url(#luz)"/>
    </g>
  </svg>`;
}

// ---------- Início da luta ----------

function novaLuta() {
  let sorteio = embaralhar(LUTADORES).slice(0, 10);
  // garante o lutador em teste no seu time
  const iTeste = sorteio.findIndex(p => p.nome === SEMPRE_NO_SEU_TIME);
  if (iTeste >= 5) {
    const troca = Math.floor(Math.random() * 5);
    [sorteio[troca], sorteio[iTeste]] = [sorteio[iTeste], sorteio[troca]];
  }
  const criar = (lista, lado) =>
    lista.map((p, i) => ({ ...p, id: `${lado}-${i}`, lado, vida: VIDA_MAX, pos: i, efeitos: {}, pendentes: [] }));

  estado = {
    azul: criar(sorteio.slice(0, 5), "azul"),
    vermelho: criar(sorteio.slice(5), "vermelho"),
    ordem: [],
    indice: -1,
    atual: null,
    bloqueado: true,
    acabou: false,
    rodada: 1,
    id: Date.now(),
  };
  estado.ordem = calcularOrdem();

  $("#log").innerHTML = "";
  $("#fim").classList.add("escondido");
  montar();
  registrar("Times sorteados! A luta começou.", "sistema");
  proximoTurno();
}

const vivos = lado => estado[lado].filter(p => p.vida > 0);
const elDe = p => document.querySelector(`.lutador[data-id="${p.id}"]`);

// ---------- Efeitos de status ----------

const tem = (p, efeito) => (p.efeitos[efeito] || 0) > 0;
const nomeCor = p => `<b style="color:${p.cor}">${p.nome}</b>`;
const textoEfeito = e => `${EFEITOS[e.efeito].icone} <b style="color:${EFEITOS[e.efeito].cor}">${EFEITOS[e.efeito].nome}</b> (${e.turnos} turno${e.turnos > 1 ? "s" : ""})`;

function aplicarEfeito(p, e) {
  if (p.vida <= 0) return;
  p.efeitos[e.efeito] = Math.max(p.efeitos[e.efeito] || 0, e.turnos);
  flutuar(p, `${EFEITOS[e.efeito].icone} ${EFEITOS[e.efeito].nome.toUpperCase()}`, EFEITOS[e.efeito].cor);
}

function gastarEfeitos(p, fase) {
  for (const nome of Object.keys(p.efeitos)) {
    if (EFEITOS[nome].gasta === fase && p.efeitos[nome] > 0) p.efeitos[nome]--;
    if (!p.efeitos[nome]) delete p.efeitos[nome];
  }
}

// Velocidade: lentidão tira 30%. Quem é mais rápido joga antes na rodada;
// empatados seguem a ordem alternada (azul, rival, azul, rival...).
const velocidade = p => (tem(p, "lentidao") ? 70 : 100);
function calcularOrdem() {
  const base = [];
  for (let i = 0; i < 5; i++) base.push(estado.azul[i], estado.vermelho[i]);
  return base.sort((a, b) => velocidade(b) - velocidade(a));
}

function proximoTurno() {
  if (verificarFim()) return;

  for (;;) {
    estado.indice++;
    if (estado.indice >= estado.ordem.length) {
      estado.indice = 0;
      estado.rodada++;
      estado.ordem = calcularOrdem();
      registrar(`— Rodada ${estado.rodada} —`, "sistema");
    }
    if (estado.ordem[estado.indice].vida > 0) {
      estado.atual = estado.ordem[estado.indice];
      break;
    }
  }

  const p = estado.atual;
  const idLuta = estado.id;
  const pularVez = (msg, espera = 1300) => {
    estado.bloqueado = true;
    avisar(msg, p.lado === "vermelho");
    atualizar();
    setTimeout(() => idLuta === estado.id && encerrarTurno(p), espera);
  };

  // começo da vez: sangramento, atordoado, zonzo
  if (tem(p, "sangramento")) {
    sofrer(p, DANO_SANGRAMENTO, "#ef4444");
    registrar(`🩸 ${nomeCor(p)} sangrou e perdeu ${DANO_SANGRAMENTO} de vida → ${p.vida}/${VIDA_MAX}` +
      (p.vida === 0 ? ` · <b class="ko">${p.nome} foi nocauteado!</b>` : ""), p.lado);
  }
  const atordoado = tem(p, "atordoado");
  p.zonzoAgora = tem(p, "zonzo");
  gastarEfeitos(p, "inicio");

  if (p.vida === 0) return pularVez(`${nomeCor(p)} caiu por causa do sangramento!`);
  if (atordoado) {
    flutuar(p, "💫 PERDEU A VEZ", EFEITOS.atordoado.cor);
    registrar(`💫 ${nomeCor(p)} está atordoado e perdeu a vez.`, p.lado);
    return pularVez(`${nomeCor(p)} está atordoado e perdeu a vez!`);
  }

  if (p.lado === "azul") {
    estado.bloqueado = false;
    const golpes = golpesDe(p);
    if (!golpes.some(g => g.id === golpeEscolhido && golpeDisponivel(p, g))) golpeEscolhido = golpes[0].id;
    avisar(`Vez de ${nomeCor(p)} — escolha o golpe e clique num rival na arena.` +
      (p.zonzoAgora ? ` <span style="color:${EFEITOS.zonzo.cor}">😵 Zonzo: 50% de chance de errar.</span>` : ""));
  } else {
    estado.bloqueado = true;
    avisar(`${nomeCor(p)} vai atacar...`, true);
    setTimeout(() => idLuta === estado.id && turnoRival(), ESPERA_RIVAL);
  }
  atualizar();
}

function encerrarTurno(p) {
  gastarEfeitos(p, "fim");
  p.zonzoAgora = false;
  // penalidades do próprio golpe começam a valer só depois da vez dele
  p.pendentes.forEach(e => aplicarEfeito(p, e));
  p.pendentes = [];
  atualizar();
  proximoTurno();
}

function turnoRival() {
  if (estado.acabou) return;
  const atk = estado.atual;
  const alvos = vivos("azul");
  const alvo = alvos[Math.floor(Math.random() * alvos.length)];
  const disponiveis = golpesDe(atk).filter(g => golpeDisponivel(atk, g));
  const ult = disponiveis.find(g => g.ultimate);
  const normais = disponiveis.filter(g => !g.ultimate);
  const golpe = ult && Math.random() < 0.35 ? ult : normais[Math.floor(Math.random() * normais.length)];
  atacar(atk, alvo, golpe);
}

function escolherAlvo(id) {
  if (estado.bloqueado || estado.acabou || estado.atual.lado !== "azul") return;
  const alvo = estado.vermelho.find(p => p.id === id);
  if (!alvo || alvo.vida <= 0) return;
  const golpe = golpesDe(estado.atual).find(g => g.id === golpeEscolhido);
  if (!golpe || !golpeDisponivel(estado.atual, golpe)) return;
  atacar(estado.atual, alvo, golpe);
}

// ---------- Animação quadro a quadro ----------
// Cada golpe tem uma "trilha" para cada parte do corpo. As rotações dos braços/pernas são no
// sentido do próprio boneco (o rival é espelhado, então funciona dos dois lados).
// "boneco" é o corpo inteiro se deslocando na tela e usa d (1 = ataca para a direita, -1 = para a esquerda).

const EASE_PREPARA = "cubic-bezier(.3,0,.4,1)";
const EASE_GOLPE = "cubic-bezier(.12,1.3,.35,1)";
const EASE_SEGURA = "cubic-bezier(.4,0,.6,1)";
const EASE_VOLTA = "cubic-bezier(.45,0,.2,1)";

// monta quadros a partir de [offset, transform, easing]
const q = lista => lista.map(([offset, transform, easing]) => ({ offset, transform, easing: easing || "linear" }));
const R = (g, extra = "") => `rotate(${g}deg) ${extra}`.trim();
const T = (x, y, extra = "") => `translate(${x}px, ${y}px) ${extra}`.trim();

const MOVIMENTOS = {
  soco: {
    duracao: 620, acerto: 0.42,
    trilhas: d => ({
      boneco:         q([[0, T(0, 0), EASE_PREPARA], [0.3, T(-8 * d, 2), EASE_GOLPE], [0.42, T(18 * d, -1), EASE_SEGURA], [0.66, T(14 * d, 0), EASE_VOLTA], [1, T(0, 0)]]),
      corpo:          q([[0, R(0), EASE_PREPARA], [0.3, R(-9), EASE_GOLPE], [0.42, R(11), EASE_SEGURA], [0.66, R(8), EASE_VOLTA], [1, R(0)]]),
      "braco-frente": q([[0, R(0), EASE_PREPARA], [0.3, R(55, "scaleY(.82)"), EASE_GOLPE], [0.42, R(-96, "scaleY(1.24)"), EASE_SEGURA], [0.66, R(-90, "scaleY(1.18)"), EASE_VOLTA], [1, R(0)]]),
      "braco-tras":   q([[0, R(0), EASE_PREPARA], [0.3, R(-35), EASE_GOLPE], [0.42, R(48), EASE_SEGURA], [0.66, R(40), EASE_VOLTA], [1, R(0)]]),
      "perna-frente": q([[0, R(0), EASE_PREPARA], [0.3, R(12), EASE_GOLPE], [0.42, R(-22), EASE_SEGURA], [0.66, R(-18), EASE_VOLTA], [1, R(0)]]),
      "perna-tras":   q([[0, R(0), EASE_PREPARA], [0.3, R(-8), EASE_GOLPE], [0.42, R(16), EASE_SEGURA], [0.66, R(12), EASE_VOLTA], [1, R(0)]]),
    }),
  },
  jab: {
    duracao: 360, acerto: 0.4,
    trilhas: d => ({
      boneco:         q([[0, T(0, 0), EASE_PREPARA], [0.25, T(-3 * d, 1), EASE_GOLPE], [0.4, T(12 * d, 0), EASE_SEGURA], [0.6, T(10 * d, 0), EASE_VOLTA], [1, T(0, 0)]]),
      corpo:          q([[0, R(0), EASE_PREPARA], [0.25, R(-4), EASE_GOLPE], [0.4, R(7), EASE_SEGURA], [0.6, R(5), EASE_VOLTA], [1, R(0)]]),
      "braco-frente": q([[0, R(0), EASE_PREPARA], [0.25, R(35, "scaleY(.88)"), EASE_GOLPE], [0.4, R(-92, "scaleY(1.2)"), EASE_SEGURA], [0.6, R(-88, "scaleY(1.15)"), EASE_VOLTA], [1, R(0)]]),
      "braco-tras":   q([[0, R(0), EASE_PREPARA], [0.25, R(-25)], [0.4, R(-40), EASE_VOLTA], [1, R(0)]]),
      "perna-frente": q([[0, R(0)], [0.4, R(-14), EASE_VOLTA], [1, R(0)]]),
      "perna-tras":   q([[0, R(0)], [0.4, R(10), EASE_VOLTA], [1, R(0)]]),
    }),
  },
  direto: {
    duracao: 400, acerto: 0.42,
    trilhas: d => ({
      boneco:         q([[0, T(0, 0), EASE_PREPARA], [0.28, T(-4 * d, 1), EASE_GOLPE], [0.42, T(16 * d, 0), EASE_SEGURA], [0.62, T(13 * d, 0), EASE_VOLTA], [1, T(0, 0)]]),
      corpo:          q([[0, R(0), EASE_PREPARA], [0.28, R(-6), EASE_GOLPE], [0.42, R(12), EASE_SEGURA], [0.62, R(9), EASE_VOLTA], [1, R(0)]]),
      "braco-tras":   q([[0, R(0), EASE_PREPARA], [0.28, R(50, "scaleY(.84)"), EASE_GOLPE], [0.42, R(-94, "scaleY(1.28)"), EASE_SEGURA], [0.62, R(-90, "scaleY(1.22)"), EASE_VOLTA], [1, R(0)]]),
      "braco-frente": q([[0, R(0), EASE_PREPARA], [0.28, R(-30), EASE_GOLPE], [0.42, R(45), EASE_SEGURA], [0.62, R(38), EASE_VOLTA], [1, R(0)]]),
      "perna-frente": q([[0, R(0)], [0.42, R(-20), EASE_VOLTA], [1, R(0)]]),
      "perna-tras":   q([[0, R(0)], [0.42, R(18), EASE_VOLTA], [1, R(0)]]),
    }),
  },
  gancho: {
    duracao: 480, acerto: 0.45,
    trilhas: d => ({
      boneco:         q([[0, T(0, 0), EASE_PREPARA], [0.3, T(-4 * d, 7), EASE_GOLPE], [0.45, T(12 * d, -12), EASE_SEGURA], [0.66, T(9 * d, -6), EASE_VOLTA], [1, T(0, 0)]]),
      corpo:          q([[0, R(0), EASE_PREPARA], [0.3, R(10, "scaleY(.94)"), EASE_GOLPE], [0.45, R(-10, "scaleY(1.04)"), EASE_SEGURA], [0.66, R(-6), EASE_VOLTA], [1, R(0)]]),
      "braco-frente": q([[0, R(0), EASE_PREPARA], [0.3, R(25, "scaleY(.8)"), EASE_GOLPE], [0.45, R(-165, "scaleY(1.12)"), EASE_SEGURA], [0.66, R(-150), EASE_VOLTA], [1, R(0)]]),
      "braco-tras":   q([[0, R(0)], [0.3, R(-40)], [0.45, R(30), EASE_VOLTA], [1, R(0)]]),
      "perna-frente": q([[0, R(0)], [0.3, R(-25, "scaleY(.9)")], [0.45, R(0), EASE_VOLTA], [1, R(0)]]),
      "perna-tras":   q([[0, R(0)], [0.3, R(20, "scaleY(.9)")], [0.45, R(5), EASE_VOLTA], [1, R(0)]]),
    }),
  },
  chute: {
    duracao: 780, acerto: 0.55,
    trilhas: d => ({
      boneco:         q([[0, T(0, 0), EASE_PREPARA], [0.2, T(-5 * d, 7), "cubic-bezier(.2,.9,.4,1)"], [0.42, T(6 * d, -26), "ease-in"], [0.55, T(16 * d, -14), EASE_SEGURA], [0.8, T(10 * d, 2), EASE_VOLTA], [1, T(0, 0)]]),
      corpo:          q([[0, R(0), EASE_PREPARA], [0.2, R(5, "scaleY(.9)"), "cubic-bezier(.2,.9,.4,1)"], [0.42, R(-8)], [0.55, R(-20), EASE_SEGURA], [0.8, R(-4), EASE_VOLTA], [1, R(0)]]),
      "perna-frente": q([[0, R(0), EASE_PREPARA], [0.2, R(-20)], [0.42, R(-70, "scaleY(.72)"), EASE_GOLPE], [0.55, R(-104, "scaleY(1.15)"), EASE_SEGURA], [0.7, R(-96, "scaleY(1.1)"), EASE_VOLTA], [0.86, R(-8)], [1, R(0)]]),
      "perna-tras":   q([[0, R(0)], [0.2, R(16)], [0.42, R(28, "scaleY(.85)")], [0.55, R(12)], [0.86, R(0)], [1, R(0)]]),
      "braco-frente": q([[0, R(0)], [0.2, R(20)], [0.42, R(-60)], [0.55, R(-140), EASE_SEGURA], [0.86, R(-20), EASE_VOLTA], [1, R(0)]]),
      "braco-tras":   q([[0, R(0)], [0.2, R(-20)], [0.42, R(50)], [0.55, R(65), EASE_SEGURA], [0.86, R(10), EASE_VOLTA], [1, R(0)]]),
    }),
  },
  // Giro: o corpo inteiro dá uma volta (achata e espelha) e acerta com a perna esticada
  giro: {
    duracao: 900, acerto: 0.64,
    trilhas: d => ({
      boneco: q([
        [0, T(0, 0, "scaleX(1)"), EASE_PREPARA], [0.14, T(-6 * d, 5, "scaleX(1)"), "ease-in"],
        [0.26, T(0, -8, "scaleX(.08)")], [0.38, T(6 * d, -12, "scaleX(-1)")], [0.5, T(12 * d, -10, "scaleX(.08)")],
        [0.64, T(18 * d, -4, "scaleX(1)"), EASE_SEGURA], [0.8, T(14 * d, 0, "scaleX(1)"), EASE_VOLTA], [1, T(0, 0, "scaleX(1)")],
      ]),
      corpo:          q([[0, R(0), EASE_PREPARA], [0.14, R(8, "scaleY(.9)")], [0.38, R(-6)], [0.64, R(-22), EASE_SEGURA], [0.8, R(-8), EASE_VOLTA], [1, R(0)]]),
      "braco-frente": q([[0, R(0), EASE_PREPARA], [0.14, R(30)], [0.3, R(-100, "scaleY(1.15)")], [0.64, R(-120, "scaleY(1.1)"), EASE_SEGURA], [0.84, R(-20), EASE_VOLTA], [1, R(0)]]),
      "braco-tras":   q([[0, R(0)], [0.14, R(-30)], [0.3, R(90)], [0.64, R(70), EASE_SEGURA], [0.84, R(10), EASE_VOLTA], [1, R(0)]]),
      "perna-frente": q([[0, R(0), EASE_PREPARA], [0.14, R(-15)], [0.38, R(-40, "scaleY(.85)")], [0.64, R(-108, "scaleY(1.15)"), EASE_SEGURA], [0.78, R(-96, "scaleY(1.1)"), EASE_VOLTA], [0.9, R(-8)], [1, R(0)]]),
      "perna-tras":   q([[0, R(0)], [0.14, R(15)], [0.38, R(20)], [0.64, R(14)], [0.9, R(0)], [1, R(0)]]),
    }),
  },
  // Queda: agacha, pula alto com os punhos juntos acima da cabeça e despenca em cima do alvo
  queda: {
    duracao: 1000, acerto: 0.6,
    trilhas: d => ({
      boneco:         q([[0, T(0, 0), EASE_PREPARA], [0.18, T(-6 * d, 7), "cubic-bezier(.15,.8,.35,1)"], [0.44, T(6 * d, -78), "cubic-bezier(.6,0,.9,.4)"], [0.6, T(12 * d, 5), EASE_SEGURA], [0.74, T(12 * d, 0), EASE_VOLTA], [1, T(0, 0)]]),
      corpo:          q([[0, R(0, "scaleY(1)"), EASE_PREPARA], [0.18, R(6, "scaleY(.8)")], [0.44, R(-12, "scaleY(1.06)")], [0.6, R(14, "scaleY(.8)"), EASE_SEGURA], [0.76, R(6, "scaleY(.95)"), EASE_VOLTA], [1, R(0, "scaleY(1)")]]),
      "braco-frente": q([[0, R(0), EASE_PREPARA], [0.18, R(40)], [0.44, R(-170, "scaleY(1.1)"), "ease-in"], [0.6, R(-55, "scaleY(1.15)"), EASE_SEGURA], [0.8, R(-30), EASE_VOLTA], [1, R(0)]]),
      "braco-tras":   q([[0, R(0), EASE_PREPARA], [0.18, R(40)], [0.44, R(-165, "scaleY(1.1)"), "ease-in"], [0.6, R(-50, "scaleY(1.1)"), EASE_SEGURA], [0.8, R(-20), EASE_VOLTA], [1, R(0)]]),
      "perna-frente": q([[0, R(0)], [0.18, R(-30, "scaleY(.85)")], [0.44, R(-55, "scaleY(.75)")], [0.6, R(-25)], [0.8, R(-8)], [1, R(0)]]),
      "perna-tras":   q([[0, R(0)], [0.18, R(25, "scaleY(.85)")], [0.44, R(40, "scaleY(.75)")], [0.6, R(25)], [0.8, R(6)], [1, R(0)]]),
    }),
  },
};

// Esquiva de quem não foi atingido
function trilhasEsquiva(d) {
  return {
    boneco: q([[0, T(0, 0), "cubic-bezier(.2,.9,.3,1)"], [0.35, T(22 * d, -6), EASE_SEGURA], [0.65, T(20 * d, 0), EASE_VOLTA], [1, T(0, 0)]]),
    corpo:  q([[0, R(0), "cubic-bezier(.2,.9,.3,1)"], [0.35, R(-24)], [0.65, R(-18), EASE_VOLTA], [1, R(0)]]),
  };
}

// Reação de quem apanha. d = direção do atacante (empurra para longe dele); f = força.
function trilhasDano(d, f) {
  return {
    boneco:         q([[0, T(0, 0), "ease-out"], [0.2, T(16 * d * f, -3 * f), EASE_VOLTA], [0.6, T(-3 * d * f, 0), EASE_VOLTA], [1, T(0, 0)]]),
    corpo:          q([[0, R(0), "ease-out"], [0.2, R(-17 * f), EASE_VOLTA], [0.6, R(4 * f), EASE_VOLTA], [1, R(0)]]),
    "braco-frente": q([[0, R(0), "ease-out"], [0.2, R(45 * f)], [0.6, R(-12 * f), EASE_VOLTA], [1, R(0)]]),
    "braco-tras":   q([[0, R(0), "ease-out"], [0.2, R(60 * f)], [0.6, R(-6 * f), EASE_VOLTA], [1, R(0)]]),
    "perna-frente": q([[0, R(0)], [0.2, R(14 * f)], [1, R(0)]]),
    "perna-tras":   q([[0, R(0)], [0.2, R(-8 * f)], [1, R(0)]]),
  };
}

function animarPartes(figura, trilhas, duracao) {
  const anims = [];
  for (const [parte, quadros] of Object.entries(trilhas)) {
    const el = parte === "boneco" ? figura.querySelector(".boneco") : figura.querySelector(`.${parte}`);
    if (el) anims.push(el.animate(quadros, { duration: duracao, easing: "linear" }));
  }
  return Promise.all(anims.map(a => a.finished.catch(() => {})));
}

async function atacar(atk, alvo, golpe) {
  estado.bloqueado = true;
  atualizar();
  const idLuta = estado.id;
  if (golpe.ultimate) atk.ultimateUsada = true;

  // acerta ou erra? (precisão do golpe e zonzo)
  let errou = false;
  if (golpe.precisao && Math.random() > golpe.precisao) errou = true;
  if (atk.zonzoAgora && Math.random() < 0.5) errou = true;

  const elA = elDe(atk), elB = elDe(alvo);
  const fA = elA.querySelector(".figura");
  const fB = elB.querySelector(".figura");
  const rA = fA.getBoundingClientRect();
  const rB = fB.getBoundingClientRect();
  const dir = atk.lado === "azul" ? 1 : -1;
  // para na frente do alvo, no mesmo tamanho (profundidade) que ele
  const escala = rB.height / rA.height;
  const dx = (rB.left + rB.width / 2) - (rA.left + rA.width / 2) - dir * rB.width * 0.62;
  const dy = rB.bottom - rA.bottom;
  const longe = `translate(${dx}px, ${dy}px) scale(${escala})`;

  if (golpe.fx === "furia") {
    fA.classList.add("furia");
    flutuar(atk, `🔥 ${golpe.nome.toUpperCase()}!`, "#f97316");
    clarao("rgba(239, 68, 68, .35)");
    await esperar(450);
  }

  // 1) corre até o alvo
  elA.classList.add("atacando");
  elA.style.zIndex = 200 + Number(elB.style.zIndex || 0);
  fA.classList.add("pose-corrida");
  const ida = fA.animate(
    [
      { transform: "translate(0px, 0px) scale(1)" },
      { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 22}px) scale(${(1 + escala) / 2})`, offset: 0.5 },
      { transform: longe },
    ],
    { duration: 460, easing: "cubic-bezier(.45,0,.55,1)", fill: "forwards" }
  );
  await ida.finished;
  fA.classList.remove("pose-corrida");

  // 2) golpeia
  for (let i = 0; i < golpe.seq.length; i++) {
    const ultimo = i === golpe.seq.length - 1;
    const mov = MOVIMENTOS[golpe.seq[i]];
    const fim = animarPartes(fA, mov.trilhas(dir), mov.duracao);
    await esperar(mov.duracao * mov.acerto);
    if (errou) {
      if (ultimo) esquiva(atk, alvo, fB, dir, golpe);
    } else {
      impacto(fB, dir, ultimo || golpe.ultimate, golpe);
      if (ultimo) aplicarDano(atk, alvo, golpe);
    }
    await fim;
  }

  // penalidades para quem atacou (valem a partir do fim da vez)
  if (golpe.proprio) atk.pendentes.push(golpe.proprio);
  if (errou && golpe.seErrar) atk.pendentes.push(golpe.seErrar);
  const penal = atk.pendentes.map(textoEfeito).join(" e ");
  if (penal) registrar(`${nomeCor(atk)} ficou ${penal}.`, atk.lado);

  // 3) volta para o lugar
  fA.classList.add("pose-corrida");
  const volta = fA.animate([{ transform: longe }, { transform: "translate(0px, 0px) scale(1)" }], {
    duration: 420, easing: "cubic-bezier(.3,0,.3,1)", fill: "forwards",
  });
  await volta.finished;
  ida.cancel();
  volta.cancel();
  fA.classList.remove("pose-corrida", "furia");
  elA.classList.remove("atacando");
  elA.style.zIndex = POSICOES[atk.pos].y;

  if (idLuta !== estado.id) return;
  await esperar(180);
  encerrarTurno(atk);
}

function esquiva(atk, alvo, fB, dir, golpe) {
  animarPartes(fB, trilhasEsquiva(dir), 520);
  flutuar(alvo, "ERROU!", "#e5e7eb");
  registrar(`${nomeCor(atk)} usou ${golpe.icone} <b>${golpe.nome}</b> em ${nomeCor(alvo)} e <b>errou</b>!` +
    (atk.zonzoAgora ? " (estava zonzo)" : ""), atk.lado);
}

function impacto(fB, dir, forte, golpe) {
  fB.classList.remove("pose-dano");
  void fB.offsetWidth;
  fB.classList.add("pose-dano");
  setTimeout(() => fB.classList.remove("pose-dano"), 260);
  animarPartes(fB, trilhasDano(dir, forte ? 1 : 0.6), forte ? 460 : 300);

  if (forte) {
    $("#palco").animate(
      [{ transform: "translate(0,0)" }, { transform: "translate(-5px,3px)" }, { transform: "translate(4px,-3px)" }, { transform: "translate(-2px,1px)" }, { transform: "translate(0,0)" }],
      { duration: 260 }
    );
  }

  const boom = document.createElement("div");
  boom.className = "boom" + (forte ? " forte" : "");
  boom.textContent = ONOMATOPEIAS[Math.floor(Math.random() * ONOMATOPEIAS.length)];
  posicionarNoPalco(boom, fB, 0.5 - dir * 0.15, 0.3 + Math.random() * 0.15);
  $("#lutadores").appendChild(boom);
  setTimeout(() => boom.remove(), 600);

  if (!forte || !golpe) return;
  if (golpe.fx === "sementes") particulas(fB, dir, 0.5, 0.4, 9, () => `<span class="semente"></span>`, 70);
  if (golpe.fx === "geleia" || golpe.fx === "furia") geleia(fB);
  if (golpe.fx === "furia") {
    clarao("rgba(255, 255, 255, .5)");
    particulas(fB, dir, 0.5, 0.35, 8, () => "🍓", 110);
  }
}

// partículas que voam a partir de um ponto do alvo
function particulas(ref, dir, fx, fy, qtd, html, alcance) {
  for (let i = 0; i < qtd; i++) {
    const el = document.createElement("div");
    el.className = "particula";
    el.innerHTML = html();
    posicionarNoPalco(el, ref, fx, fy);
    $("#lutadores").appendChild(el);
    const ang = (Math.random() - 0.5) * Math.PI * 1.2;
    const dist = alcance * (0.5 + Math.random() * 0.6);
    const x = Math.cos(ang) * dist * dir, y = Math.sin(ang) * dist - 20;
    el.animate(
      [{ transform: "translate(-50%,-50%) scale(1) rotate(0deg)", opacity: 1 },
       { transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y + 40}px)) scale(.6) rotate(${Math.random() * 360}deg)`, opacity: 0 }],
      { duration: 650 + Math.random() * 300, easing: "cubic-bezier(.2,.7,.4,1)" }
    ).finished.then(() => el.remove());
  }
}

// onda de geleia no chão, nos pés do alvo
function geleia(ref) {
  const poca = document.createElement("div");
  poca.className = "geleia";
  posicionarNoPalco(poca, ref, 0.5, 0.97);
  poca.style.width = `${ref.getBoundingClientRect().width * 2.2}px`;
  $("#lutadores").appendChild(poca);
  setTimeout(() => poca.remove(), 1300);
  particulas(ref, 1, 0.5, 0.95, 10, () => `<span class="gota"></span>`, 80);
}

function clarao(cor) {
  const el = document.createElement("div");
  el.className = "clarao";
  el.style.background = cor;
  $("#palco").appendChild(el);
  el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: "ease-out" }).finished.then(() => el.remove());
}

function posicionarNoPalco(el, ref, fx, fy) {
  const rP = $("#lutadores").getBoundingClientRect();
  const r = ref.getBoundingClientRect();
  el.style.left = `${r.left - rP.left + r.width * fx}px`;
  el.style.top = `${r.top - rP.top + r.height * fy}px`;
}

// texto curto que sobe da cabeça do lutador (efeitos, "ERROU!")
function flutuar(p, texto, cor) {
  const el = document.createElement("div");
  el.className = "flutua";
  el.style.color = cor;
  el.textContent = texto;
  const fig = elDe(p).querySelector(".figura");
  const ja = document.querySelectorAll(`.flutua[data-de="${p.id}"]`).length;
  el.dataset.de = p.id;
  posicionarNoPalco(el, fig, 0.5, -0.05 - ja * 0.16);
  $("#lutadores").appendChild(el);
  setTimeout(() => el.remove(), 1400);
}

// tira vida e mostra o número
function sofrer(p, dano, cor) {
  p.vida = Math.max(0, p.vida - dano);
  const numero = document.createElement("div");
  numero.className = "dano";
  if (cor) numero.style.color = cor;
  numero.textContent = `-${dano}`;
  posicionarNoPalco(numero, elDe(p).querySelector(".figura"), 0.5, 0.05);
  $("#lutadores").appendChild(numero);
  setTimeout(() => numero.remove(), 900);
  atualizar();
}

function aplicarDano(atk, alvo, golpe) {
  let mult = 1;
  const notas = [];
  if (tem(atk, "exausto")) { mult *= 0.7; notas.push("exausto −30%"); }
  if (tem(alvo, "vulneravel")) { mult *= 1.25; notas.push("vulnerável +25%"); }
  const dano = Math.round(golpe.dano * mult);
  sofrer(alvo, dano);
  if (golpe.alvo && alvo.vida > 0) aplicarEfeito(alvo, golpe.alvo);

  registrar(
    `${nomeCor(atk)} usou ${golpe.icone} <b>${golpe.nome}</b> em ${nomeCor(alvo)} ` +
      `(−${dano}${notas.length ? `, ${notas.join(", ")}` : ""}) → ${alvo.vida}/${VIDA_MAX}` +
      (golpe.alvo && alvo.vida > 0 ? ` · ${textoEfeito(golpe.alvo)}` : "") +
      (alvo.vida === 0 ? ` · <b class="ko">${alvo.nome} foi nocauteado!</b>` : ""),
    atk.lado
  );
  atualizar();
}


function verificarFim() {
  const azuis = vivos("azul").length;
  const vermelhos = vivos("vermelho").length;
  if (azuis && vermelhos) return false;

  estado.acabou = true;
  estado.atual = null;
  atualizar();
  const venceu = azuis > 0;
  avisar(venceu ? "Vitória!" : "Derrota...");
  registrar(venceu ? "Seu time venceu a luta!" : "O time rival venceu a luta.", "sistema");
  const titulo = $("#fim-titulo");
  titulo.textContent = venceu ? "VITÓRIA!" : "DERROTA";
  titulo.className = venceu ? "vitoria" : "derrota";
  $("#fim-texto").textContent = venceu
    ? `Seu time venceu em ${estado.rodada} rodada(s) com ${azuis} lutador(es) de pé.`
    : `O time rival venceu em ${estado.rodada} rodada(s). Tente de novo!`;
  setTimeout(() => $("#fim").classList.remove("escondido"), 900);
  return true;
}

// ---------- Tela ----------

// Retrato pequeno (só a cabeça) para a fila de turnos
function retratoSVG(p) {
  return bonecoSVG(p).replace('viewBox="0 0 100 132"', 'viewBox="27 0 48 64"').replace('class="ninja"', 'class="mini"');
}

function lutadorHTML(p) {
  const pos = POSICOES[p.pos];
  const x = p.lado === "azul" ? pos.x : 100 - pos.x;
  const escala = 0.8 + ((pos.y - 56) / 31) * 0.3;
  return `
    <div class="lutador ${p.lado}" data-id="${p.id}"
         style="left:${x}%;top:${pos.y}%;z-index:${pos.y};--esc:${escala.toFixed(3)};--cor:${p.cor};--dir:${p.lado === "azul" ? 1 : -1}">
      <div class="anel"></div>
      <div class="seta">▼</div>
      <div class="figura${p.grande ? " grande" : ""}"><div class="boneco">${bonecoSVG(p)}</div><div class="estrelas">💫</div></div>
      <div class="placa">
        <div class="placa-nome">${p.nome}</div>
        <div class="barra"><div class="barra-vida"></div></div>
        <div class="vida-num"></div>
        <div class="efeitos"></div>
      </div>
      <div class="ko-marca">K.O.</div>
    </div>`;
}

function montar() {
  $("#lutadores").innerHTML = [...estado.azul, ...estado.vermelho].map(lutadorHTML).join("");
  atualizar();
}

function proximosTurnos(qtd) {
  const lista = [];
  if (estado.acabou) return lista;
  const resto = estado.ordem.slice(Math.max(estado.indice, 0)).filter(p => p.vida > 0);
  lista.push(...resto);
  const proxima = calcularOrdem().filter(p => p.vida > 0);
  while (lista.length < qtd && proxima.length) lista.push(...proxima);
  return lista.slice(0, qtd);
}

function atualizar() {
  const vezDoJogador = estado.atual && estado.atual.lado === "azul" && !estado.bloqueado && !estado.acabou;

  [...estado.azul, ...estado.vermelho].forEach(p => {
    const el = elDe(p);
    const pct = (p.vida / VIDA_MAX) * 100;
    const barra = el.querySelector(".barra-vida");
    barra.style.width = `${pct}%`;
    barra.style.background = pct > 50 ? "var(--vida-alta)" : pct > 20 ? "var(--vida-media)" : "var(--vida-baixa)";
    el.querySelector(".vida-num").textContent = `${p.vida}`;
    el.classList.toggle("caido", p.vida === 0);
    el.classList.toggle("na-vez", !!estado.atual && estado.atual.id === p.id);
    el.classList.toggle("alvo", vezDoJogador && p.lado === "vermelho" && p.vida > 0);
    for (const nome of Object.keys(EFEITOS)) el.classList.toggle(`st-${nome}`, p.vida > 0 && tem(p, nome));
    el.querySelector(".efeitos").innerHTML = p.vida > 0
      ? Object.entries(p.efeitos).map(([nome, t]) =>
          `<span class="efeito" style="--c:${EFEITOS[nome].cor}" title="${EFEITOS[nome].nome}: ${EFEITOS[nome].desc} (${t} turno${t > 1 ? "s" : ""})">${EFEITOS[nome].icone}<small>${t}</small></span>`).join("")
      : "";
  });

  $("#ordem").innerHTML = proximosTurnos(8)
    .map((p, i) => `<div class="ordem-item ${p.lado}${i === 0 ? " atual" : ""}" style="--cor:${p.cor}" title="${p.nome}">${retratoSVG(p)}</div>`)
    .join("");

  $("#golpes").classList.toggle("escondido", !vezDoJogador);
  if (vezDoJogador) {
    const p = estado.atual;
    $("#golpes").innerHTML = golpesDe(p).map(g => {
      const usada = !golpeDisponivel(p, g);
      const [dano, ...resto] = descricaoGolpe(g);
      return `<button class="golpe${g.id === golpeEscolhido ? " ativo" : ""}${g.ultimate ? " ultimate" : ""}" data-golpe="${g.id}" ${usada ? "disabled" : ""}>
        <span class="golpe-icone">${g.icone}</span>
        <span class="golpe-texto">
          <b>${g.nome}${usada ? " · usada" : ""}</b>
          <em>${dano}</em>
          ${resto.map(t => `<small>${t}</small>`).join("")}
        </span>
      </button>`;
    }).join("");
  }

  $("#placar").innerHTML =
    `De pé: <span class="p-azul">${vivos("azul").length}</span> × <span class="p-vermelho">${vivos("vermelho").length}</span>` +
    ` <em>Rodada ${estado.rodada}</em>`;
}

function avisar(html, rival = false) {
  const el = $("#aviso");
  el.innerHTML = html;
  el.classList.toggle("rival", rival);
}

function registrar(html, tipo) {
  const li = document.createElement("li");
  li.className = `log-${tipo}`;
  li.innerHTML = html;
  $("#log").prepend(li);
}

// ---------- Eventos ----------

$("#lutadores").addEventListener("click", e => {
  const el = e.target.closest(".lutador.vermelho");
  if (el) escolherAlvo(el.dataset.id);
});
$("#golpes").addEventListener("click", e => {
  const b = e.target.closest(".golpe");
  if (!b || b.disabled) return;
  golpeEscolhido = b.dataset.golpe;
  atualizar();
});
$("#reiniciar").addEventListener("click", novaLuta);
$("#jogar-de-novo").addEventListener("click", novaLuta);

montarCenario();
novaLuta();
