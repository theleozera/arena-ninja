"use strict";

const VIDA_MAX = REGRAS.vidaMax;
const ESPERA_RIVAL = 700;

const golpesDe = p => GOLPES[p.nome];
const golpeDisponivel = (p, g) => !(g.ultimate && p.recarga > 0);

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
let ultimosTimes = null;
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

// Começa uma luta com os times escolhidos (sem times: sorteia)
function novaLuta(timeAzul, timeRival) {
  if (!timeAzul) {
    const sorteio = embaralhar(LUTADORES);
    timeAzul = sorteio.slice(0, 5);
    timeRival = sorteio.slice(5, 10);
  }
  ultimosTimes = [timeAzul, timeRival];
  const criar = (lista, lado) =>
    lista.map((p, i) => ({ ...p, id: `${lado}-${i}`, lado, vida: VIDA_MAX, pos: i, efeitos: {}, pendentes: [], recarga: 0 }));

  estado = {
    azul: criar(timeAzul, "azul"),
    vermelho: criar(embaralhar(timeRival), "vermelho"),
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
  Particulas.ambiente(true);
  registrar("Times prontos! A luta começou.", "sistema");
  proximoTurno();
}

const vivos = lado => estado[lado].filter(p => p.vida > 0);
const todos = () => [...estado.azul, ...estado.vermelho];
const elDe = p => document.querySelector(`.lutador[data-id="${p.id}"]`);
const figuraDe = p => elDe(p).querySelector(".figura");
const inimigoDe = lado => (lado === "azul" ? "vermelho" : "azul");

// ---------- Efeitos de status ----------

const tem = (p, ef) => !!p.efeitos[ef];
const valorDe = (p, ef) => (p.efeitos[ef] ? p.efeitos[ef].v || 0 : 0);
const nomeCor = p => `<b style="color:${p.cor}">${p.nome}</b>`;
function nomeEfeito(nome, v) {
  const d = EFEITOS[nome];
  return d.rotulo && v ? d.rotulo(v) : d.nome;
}
const textoEfeito = e =>
  `${EFEITOS[e.efeito].icone} <b style="color:${EFEITOS[e.efeito].cor}">${nomeEfeito(e.efeito, e.v)}</b> (${e.turnos} turno${e.turnos > 1 ? "s" : ""})`;

// Aplica um efeito. Efeitos iguais não acumulam: só renovam o tempo (e o valor).
function aplicarEfeito(p, e) {
  if (p.vida <= 0) return false;
  if (e.chance && Math.random() >= e.chance) return false;
  if (e.efeito === "atordoado" && p.imuneAtordoar) {
    flutuar(p, "RESISTIU!", "#e5e7eb");
    registrar(`${nomeCor(p)} acabou de perder uma vez e não pode ser atordoado de novo seguido.`, "sistema");
    return false;
  }
  const v = e.efeito === "escudo" ? Math.min(REGRAS.escudoMax, e.v) : e.v;
  p.efeitos[e.efeito] = { t: e.turnos, v, estilo: e.estilo };
  const d = EFEITOS[e.efeito];
  flutuar(p, `${d.icone} ${nomeEfeito(e.efeito, v).toUpperCase()}`, d.cor);
  if (e.efeito === "atordoado") setTimeout(() => Som.tocar("atordoado"), 200);
  if (e.efeito === "surdo") setTimeout(() => Som.tocar("zumbido"), 250);
  return true;
}

function gastarEfeitos(p, fase) {
  for (const nome of Object.keys(p.efeitos)) {
    if (EFEITOS[nome].gasta !== fase) continue;
    p.efeitos[nome].t--;
    if (p.efeitos[nome].t <= 0) delete p.efeitos[nome];
  }
}

// Remove um efeito negativo (o pior primeiro) ou um efeito específico. Devolve o nome removido.
function limparEfeito(p, qual) {
  const nome = qual === "um" ? PRIORIDADE_LIMPEZA.find(n => tem(p, n)) : tem(p, qual) ? qual : null;
  if (!nome) return null;
  delete p.efeitos[nome];
  return nome;
}

// Velocidade: lentidão −30%, aceleração +30%. Quem é mais rápido joga antes na rodada;
// empatados seguem a ordem alternada (azul, rival, azul, rival...).
const velocidade = p => 100 * (tem(p, "lentidao") ? 0.7 : 1) * (tem(p, "acelerado") ? 1.3 : 1);
function calcularOrdem() {
  const base = [];
  for (let i = 0; i < 5; i++) base.push(estado.azul[i], estado.vermelho[i]);
  return base.sort((a, b) => velocidade(b) - velocidade(a));
}

// ---------- Turnos ----------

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
  const pularVez = msg => {
    estado.bloqueado = true;
    avisar(msg, p.lado === "vermelho");
    atualizar();
    setTimeout(() => idLuta === estado.id && encerrarTurno(p, false), 1300);
  };

  // começo da vez: dano por turno (sangramento, veneno, queimadura)
  for (const dot of DOTS) {
    if (!tem(p, dot) || p.vida <= 0) continue;
    sofrer(p, REGRAS.danoPorTurno, EFEITOS[dot].cor);
    Som.tocar(dot);
    Particulas.status(figuraDe(p), dot);
    if (p.vida === 0) setTimeout(() => Som.tocar("ko"), 250);
    registrar(`${EFEITOS[dot].icone} ${nomeCor(p)} sofreu ${EFEITOS[dot].nome.toLowerCase()} e perdeu ${REGRAS.danoPorTurno} de vida → ${p.vida}/${VIDA_MAX}` +
      (p.vida === 0 ? ` · <b class="ko">${p.nome} foi nocauteado!</b>` : ""), p.lado);
  }
  const atordoado = tem(p, "atordoado");
  p.zonzoAgora = tem(p, "zonzo");
  gastarEfeitos(p, "inicio");

  if (p.vida === 0) return pularVez(`${nomeCor(p)} caiu por causa dos efeitos!`);
  if (atordoado) {
    p.imuneAtordoar = true; // não pode perder a vez duas vezes seguidas
    flutuar(p, "💫 PERDEU A VEZ", EFEITOS.atordoado.cor);
    Particulas.status(figuraDe(p), "atordoado");
    registrar(`💫 ${nomeCor(p)} está atordoado e perdeu a vez.`, p.lado);
    return pularVez(`${nomeCor(p)} está atordoado e perdeu a vez!`);
  }

  if (p.lado === "azul") {
    estado.bloqueado = false;
    const golpes = golpesDe(p);
    if (!golpes.some(g => g.id === golpeEscolhido && golpeDisponivel(p, g))) golpeEscolhido = golpes.find(g => golpeDisponivel(p, g)).id;
    avisoDaVez();
  } else {
    estado.bloqueado = true;
    avisar(`${nomeCor(p)} <small>(${PAPEIS[p.nome]})</small> está pensando...`, true);
    setTimeout(() => idLuta === estado.id && turnoRival(), ESPERA_RIVAL);
  }
  atualizar();
}

function avisoDaVez() {
  const p = estado.atual;
  const g = golpesDe(p).find(x => x.id === golpeEscolhido);
  const instrucao =
    g.alvoTipo === "proprio" ? "clique no seu lutador (ou no botão de novo) para usar" :
    g.alvoTipo === "aliado" ? "clique num aliado (pode ser ele mesmo)" :
    g.area ? "clique num rival: o golpe acerta todos" : "clique num rival na arena";
  avisar(`Vez de ${nomeCor(p)} <small>(${PAPEIS[p.nome]})</small> — <b>${g.icone} ${g.nome}</b>: ${instrucao}.` +
    (p.zonzoAgora ? ` <span style="color:${EFEITOS.zonzo.cor}">😵 Zonzo: 50% de chance de errar.</span>` : ""));
}

function encerrarTurno(p, jogou = true) {
  gastarEfeitos(p, "fim");
  p.zonzoAgora = false;
  if (jogou) p.imuneAtordoar = false;
  if (p.recarga > 0) p.recarga--;
  if (p.recargaPassiva > 0) p.recargaPassiva--;
  // penalidades do próprio golpe começam a valer só depois da vez dele
  p.pendentes.forEach(e => aplicarEfeito(p, e));
  p.pendentes = [];
  atualizar();
  proximoTurno();
}

function alvosValidos(p, g) {
  if (g.alvoTipo === "proprio") return [p];
  if (g.alvoTipo === "aliado") return vivos(p.lado);
  return vivos(inimigoDe(p.lado));
}

// O golpe faz sentido agora? (não cura quem está cheio, não renova escudo/aceleração à toa)
function golpeUtil(p, g) {
  const alvos = alvosValidos(p, g);
  if (g.cura) return alvos.some(a => a.vida <= VIDA_MAX - 15 || (g.remove && PRIORIDADE_LIMPEZA.some(n => tem(a, n))));
  const buff = (g.efeitos || []).find(e => EFEITOS[e.efeito].bom);
  if (buff) return alvos.some(a => !tem(a, buff.efeito));
  return true;
}

function escolherAlvoIA(p, g) {
  const alvos = alvosValidos(p, g);
  const maisFerido = lista => lista.reduce((a, b) => (b.vida < a.vida ? b : a));
  if (g.cura) return maisFerido(alvos);
  const buff = (g.efeitos || []).find(e => EFEITOS[e.efeito].bom);
  if (buff) return maisFerido(alvos.filter(a => !tem(a, buff.efeito)));
  return Math.random() < 0.4 ? maisFerido(alvos) : alvos[Math.floor(Math.random() * alvos.length)];
}

function turnoRival() {
  if (estado.acabou) return;
  const p = estado.atual;
  const opcoes = golpesDe(p).filter(g => golpeDisponivel(p, g) && golpeUtil(p, g));
  const ult = opcoes.find(g => g.ultimate);
  const cura = opcoes.find(g => g.cura && !g.ultimate);
  const aperto = vivos(p.lado).some(a => a.vida <= 50);
  const normais = opcoes.filter(g => !g.ultimate);
  let golpe;
  if (ult && Math.random() < 0.4) golpe = ult;
  else if (cura && aperto && Math.random() < 0.7) golpe = cura;
  else golpe = normais[Math.floor(Math.random() * normais.length)] || ult;
  executarGolpe(p, escolherAlvoIA(p, golpe), golpe);
}

function escolherAlvo(id) {
  if (estado.bloqueado || estado.acabou || estado.atual.lado !== "azul") return;
  const p = estado.atual;
  const golpe = golpesDe(p).find(g => g.id === golpeEscolhido);
  if (!golpe || !golpeDisponivel(p, golpe)) return;
  const alvo = alvosValidos(p, golpe).find(a => a.id === id);
  if (alvo) executarGolpe(p, alvo, golpe);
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

// Lutador desenhado com imagem: não tem braços/pernas separados, então o golpe vira
// inclinação do corpo (curva o tronco em vez de girar duro) e o rabo de cavalo balança com o embalo.
function trilhasSprite(figura, trilhas) {
  const extra = {};
  const d = figura.closest(".vermelho") ? -1 : 1; // a imagem do time vermelho está espelhada
  if (trilhas.corpo) extra["sprite-flex"] = trilhas.corpo.map(k => {
    const a = parseFloat((k.transform.match(/rotate\((-?[\d.]+)deg\)/) || [0, 0])[1]);
    return { ...k, transform: `skewX(${(-a * 0.6).toFixed(2)}deg) scale(${(1 + Math.abs(a) * 0.0015).toFixed(4)}, ${(1 - Math.abs(a) * 0.004).toFixed(4)})` };
  });
  // o braço da imagem segue o braço da frente do golpe (puxa para trás, lança para a frente)
  const braco = trilhas["braco-frente"] || trilhas["braco-tras"];
  if (braco) extra["sprite-braco"] = braco.map(k => {
    const a = parseFloat((k.transform.match(/rotate\((-?[\d.]+)deg\)/) || [0, 0])[1]);
    return { ...k, transform: `rotate(${Math.max(-150, Math.min(95, a * 0.85)).toFixed(1)}deg)` };
  });
  if (trilhas.boneco) extra["sprite-rabo"] = trilhas.boneco.map((k, i, lista) => {
    const m = k.transform.match(/translate\((-?[\d.]+)px, (-?[\d.]+)px\)/);
    const dx = m ? +m[1] * d : 0, dy = m ? +m[2] : 0;
    // o cabelo atrasa: usa o movimento até este quadro e exagera um pouco
    const ant = i ? (lista[i - 1].transform.match(/translate\((-?[\d.]+)px/) || [0, 0])[1] * d : 0;
    const v = Math.max(-12, Math.min(12, (dx - ant) * 0.45 + dx * 0.15 - dy * 0.12));
    return { ...k, transform: `skewY(${v.toFixed(2)}deg) scaleX(${(1 + Math.abs(v) * 0.005).toFixed(3)})` };
  });
  return extra;
}

function animarPartes(figura, trilhas, duracao) {
  if (figura.querySelector(".ninja-sprite")) trilhas = { ...trilhas, ...trilhasSprite(figura, trilhas) };
  const anims = [];
  for (const [parte, quadros] of Object.entries(trilhas)) {
    const el = parte === "boneco" ? figura.querySelector(".boneco") : figura.querySelector(`.${parte}`);
    if (el) anims.push(el.animate(quadros, { duration: duracao, easing: "linear" }));
  }
  return Promise.all(anims.map(a => a.finished.catch(() => {})));
}


// Arremesso (golpes à distância) e concentração de poder (cura, escudo, aceleração)
MOVIMENTOS.arremesso = {
  duracao: 600, acerto: 0.42,
  trilhas: d => ({
    boneco:         q([[0, T(0, 0), EASE_PREPARA], [0.3, T(-7 * d, 2), EASE_GOLPE], [0.42, T(9 * d, 0), EASE_SEGURA], [0.7, T(6 * d, 0), EASE_VOLTA], [1, T(0, 0)]]),
    corpo:          q([[0, R(0), EASE_PREPARA], [0.3, R(-14), EASE_GOLPE], [0.42, R(12), EASE_SEGURA], [0.7, R(7), EASE_VOLTA], [1, R(0)]]),
    "braco-frente": q([[0, R(0), EASE_PREPARA], [0.3, R(140), EASE_GOLPE], [0.42, R(-115), EASE_SEGURA], [0.7, R(-70), EASE_VOLTA], [1, R(0)]]),
    "braco-tras":   q([[0, R(0), EASE_PREPARA], [0.3, R(-45)], [0.42, R(40), EASE_VOLTA], [1, R(0)]]),
    "perna-frente": q([[0, R(0), EASE_PREPARA], [0.3, R(12)], [0.42, R(-22), EASE_SEGURA], [0.7, R(-16), EASE_VOLTA], [1, R(0)]]),
    "perna-tras":   q([[0, R(0)], [0.3, R(-10)], [0.42, R(16), EASE_VOLTA], [1, R(0)]]),
  }),
};
MOVIMENTOS.poder = {
  duracao: 860, acerto: 0.5,
  trilhas: () => ({
    boneco:         q([[0, T(0, 0), EASE_PREPARA], [0.25, T(0, 6), "cubic-bezier(.2,.9,.3,1)"], [0.5, T(0, -10), EASE_SEGURA], [0.75, T(0, -5), EASE_VOLTA], [1, T(0, 0)]]),
    corpo:          q([[0, R(0, "scaleY(1)"), EASE_PREPARA], [0.25, R(0, "scaleY(.88)")], [0.5, R(-4, "scaleY(1.06)"), EASE_SEGURA], [1, R(0, "scaleY(1)")]]),
    "braco-frente": q([[0, R(0), EASE_PREPARA], [0.25, R(30)], [0.5, R(-160), EASE_SEGURA], [0.75, R(-150), EASE_VOLTA], [1, R(0)]]),
    "braco-tras":   q([[0, R(0), EASE_PREPARA], [0.25, R(30)], [0.5, R(-150), EASE_SEGURA], [0.75, R(-140), EASE_VOLTA], [1, R(0)]]),
    "perna-frente": q([[0, R(0)], [0.25, R(-14)], [0.5, R(6)], [1, R(0)]]),
    "perna-tras":   q([[0, R(0)], [0.25, R(14)], [0.5, R(-4)], [1, R(0)]]),
  }),
};

// Acerta ou erra? Precisão do golpe, cegueira, precisão reduzida e zonzo.
function rolarAcerto(atk, golpe) {
  let chance = golpe.precisao || 1;
  if (tem(atk, "cego")) chance *= 0.7;
  if (tem(atk, "imprecisao")) chance *= 1 - valorDe(atk, "imprecisao") / 100;
  if (Math.random() >= chance) return false;
  if (atk.zonzoAgora && Math.random() < 0.5) return false;
  return true;
}

let elementoAtual = "lua"; // elemento de quem está atacando (cor e jeito das partículas)

async function executarGolpe(atk, alvo, golpe) {
  estado.bloqueado = true;
  atualizar();
  const idLuta = estado.id;
  const fA = figuraDe(atk);
  elementoAtual = atk.elemento || "lua";

  if (golpe.ultimate) {
    atk.recarga = REGRAS.recargaUltimate;
    fA.style.setProperty("--aura", atk.cor);
    fA.classList.add("furia");
    flutuar(atk, `${golpe.icone} ${golpe.nome.toUpperCase()}!`, atk.cor);
    Som.tocar("ultimate");
    clarao(`color-mix(in srgb, ${atk.cor} 35%, transparent)`);
    Particulas.carregar(fA, elementoAtual, 0.55);
    await esperar(650);
  }

  const limparFx = fxComecar(atk, golpe);
  if (golpe.tipo === "suporte") await golpeSuporte(atk, alvo, golpe);
  else {
    let acertou = rolarAcerto(atk, golpe);
    if (acertou && !golpe.area && instintoEsquiva(atk, alvo, golpe, 1)) acertou = false;
    if (golpe.tipo === "distancia") await golpeDistancia(atk, alvo, golpe, acertou);
    else await golpeCorpo(atk, alvo, golpe, acertou);
    // penalidades para quem atacou (valem a partir do fim da vez)
    if (golpe.proprio) atk.pendentes.push(golpe.proprio);
    if (!acertou && golpe.seErrar) atk.pendentes.push(golpe.seErrar);
    const penal = atk.pendentes.map(textoEfeito).join(" e ");
    if (penal) registrar(`${nomeCor(atk)} ficou ${penal}.`, atk.lado);
  }

  limparFx();
  Particulas.clarear();
  fA.classList.remove("furia");
  if (idLuta !== estado.id) return;
  await esperar(200);
  encerrarTurno(atk);
}

// fumaça ou fogo saindo dos pés enquanto corre
function rastro(atk, golpe) {
  const tipo = (VISUAIS[golpe.id] || {}).rastro;
  if (!tipo) return () => {};
  const fig = figuraDe(atk);
  const timer = setInterval(() => {
    if (tipo === "fogo") emitir(fig, { fy: 0.85, qtd: 2, arte: ARTE.chama, alcance: 18, gravidade: -30, angulos: [-120, -60], tam: [0.5, 0.9], dur: 500, giro: 20 });
    fumaca(fig, tipo === "fogo" ? "#57534e" : "#a8a29e", 1, 0.95, 25);
  }, 70);
  return () => clearInterval(timer);
}

// corre até o alvo, bate e volta
async function golpeCorpo(atk, alvo, golpe, acertou) {
  const elA = elDe(atk), elB = elDe(alvo);
  const fA = figuraDe(atk), fB = figuraDe(alvo);
  const rA = fA.getBoundingClientRect();
  const rB = fB.getBoundingClientRect();
  const dir = atk.lado === "azul" ? 1 : -1;
  // para na frente do alvo, no mesmo tamanho (profundidade) que ele
  const escala = rB.height / rA.height;
  const dx = (rB.left + rB.width / 2) - (rA.left + rA.width / 2) - dir * rB.width * 0.62;
  const dy = rB.bottom - rA.bottom;
  const longe = `translate(${dx}px, ${dy}px) scale(${escala})`;

  elA.classList.add("atacando");
  elA.style.zIndex = 200 + Number(elB.style.zIndex || 0);
  fA.classList.add("pose-corrida");
  const ida = fA.animate(
    [
      { transform: "translate(0px, 0px) scale(1)" },
      { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 22}px) scale(${(1 + escala) / 2})`, offset: 0.5 },
      { transform: longe },
    ],
    { duration: golpe.empurra ? 360 : 460, easing: "cubic-bezier(.45,0,.55,1)", fill: "forwards" }
  );
  const pararRastro = rastro(atk, golpe);
  await ida.finished;
  pararRastro();
  fA.classList.remove("pose-corrida");

  for (let i = 0; i < golpe.seq.length; i++) {
    const ultimo = i === golpe.seq.length - 1;
    const mov = MOVIMENTOS[golpe.seq[i]];
    const fim = animarPartes(fA, mov.trilhas(dir), mov.duracao);
    await esperar(mov.duracao * mov.acerto);
    if (!acertou) {
      if (ultimo) esquiva(atk, alvo, dir, golpe);
    } else {
      Som.movimento(golpe.seq[i]);
      impacto(fB, dir, ultimo || golpe.ultimate, ultimo ? golpe : null);
      if (ultimo) aplicarGolpeNoAlvo(atk, alvo, golpe, 1);
    }
    await fim;
  }

  fA.classList.add("pose-corrida");
  const volta = fA.animate([{ transform: longe }, { transform: "translate(0px, 0px) scale(1)" }], {
    duration: 420, easing: "cubic-bezier(.3,0,.3,1)", fill: "forwards",
  });
  await volta.finished;
  ida.cancel();
  volta.cancel();
  fA.classList.remove("pose-corrida");
  elA.classList.remove("atacando");
  elA.style.zIndex = POSICOES[atk.pos].y;
}

// arremessa do próprio lugar; em área, um projétil para cada rival
async function golpeDistancia(atk, alvo, golpe, acertou) {
  const fA = figuraDe(atk);
  const dir = atk.lado === "azul" ? 1 : -1;
  const v = VISUAIS[golpe.id] || {};
  const proj = v.proj || golpe.proj;
  const alvos = golpe.area ? [alvo, ...vivos(alvo.lado).filter(p => p !== alvo)] : [alvo];
  const mov = MOVIMENTOS.arremesso;
  const fim = animarPartes(fA, mov.trilhas(dir), mov.duracao);
  await esperar(mov.duracao * mov.acerto);
  Som.lancar(golpe);

  await Promise.all(alvos.map(async (p, i) => {
    await lancar(fA, figuraDe(p), proj, dir, i * 90);
    if (acertou && golpe.area && instintoEsquiva(atk, p, golpe, i === 0 ? 1 : REGRAS.danoArea)) {
      esquiva(atk, p, dir, golpe);
      return;
    }
    if (!acertou) {
      if (i === 0) esquiva(atk, p, dir, golpe);
      else animarPartes(figuraDe(p), trilhasEsquiva(dir), 520);
      return;
    }
    impacto(figuraDe(p), dir, true, golpe);
    aplicarGolpeNoAlvo(atk, p, golpe, i === 0 ? 1 : REGRAS.danoArea);
  }));
  await fim;
  if (acertou && v.espera) await esperar(v.espera); // golpes que continuam no alvo (ex.: gatos arranhando)
  await esperar(250);
}

// cura, escudo ou aceleração
async function golpeSuporte(atk, alvo, golpe) {
  const fA = figuraDe(atk), fB = figuraDe(alvo);
  const dir = atk.lado === "azul" ? 1 : -1;
  const v = VISUAIS[golpe.id] || {};
  const mov = MOVIMENTOS.poder;
  const fim = animarPartes(fA, mov.trilhas(), mov.duracao);
  brilho(fA, golpe.cura ? "#4ade80" : "#60a5fa");
  await esperar(mov.duracao * mov.acerto);
  if (alvo !== atk) await lancar(fA, fB, v.proj || { cor: golpe.cura ? "#4ade80" : "#60a5fa", qtd: 3, tam: 0.9 }, dir, 0);

  Som.suporte(golpe);
  Particulas.suporte(fB, elementoAtual, !!golpe.cura);
  if (v.suporte) v.suporte(fA, fB, dir);
  else brilho(fB, golpe.cura ? "#4ade80" : "#60a5fa");

  const partes = [];
  if (golpe.cura) {
    const ganho = curar(alvo, golpe.cura);
    partes.push(`+${ganho} de vida → ${alvo.vida}/${VIDA_MAX}`);
    if (!v.suporte) particulas(fB, 1, 0.5, 0.6, 8, () => `<span class="faisca"></span>`, 60);
  }
  if (golpe.remove) {
    const removido = limparEfeito(alvo, golpe.remove);
    if (removido) {
      partes.push(`removeu ${EFEITOS[removido].icone} ${EFEITOS[removido].nome}`);
      flutuar(alvo, `✨ SEM ${EFEITOS[removido].nome.toUpperCase()}`, "#4ade80");
    }
  }
  for (const e of golpe.efeitos || []) {
    if (aplicarEfeito(alvo, e)) partes.push(textoEfeito({ ...e, v: e.efeito === "escudo" ? Math.min(REGRAS.escudoMax, e.v) : e.v }));
  }
  registrar(`${nomeCor(atk)} usou ${golpe.icone} <b>${golpe.nome}</b>${alvo !== atk ? ` em ${nomeCor(alvo)}` : ""}` +
    (partes.length ? ` · ${partes.join(" · ")}` : " · sem efeito"), atk.lado);
  atualizar();
  await fim;
}

// Projéteis de uma figura até outra.
//  modo "arco" (padrão): voa em curva · "jato": reto e rápido · "chuva": cai do alto em cima do alvo
function lancar(de, para, proj, dir, atraso) {
  const rP = $("#lutadores").getBoundingClientRect();
  const a = de.getBoundingClientRect(), b = para.getBoundingClientRect();
  const modo = proj.modo || "arco";
  const x1 = b.left - rP.left + b.width * 0.5, y1 = b.top - rP.top + b.height * 0.45;
  const qtd = proj.qtd || 1;
  const u = unidade();
  const voos = [];
  for (let i = 0; i < qtd; i++) {
    let x0 = a.left - rP.left + a.width * (0.5 + 0.35 * dir), y0 = a.top - rP.top + a.height * 0.45;
    if (modo === "chuva") { x0 = x1 + (Math.random() - 0.5) * b.width * 1.2; y0 = -40 - Math.random() * 40; }
    const el = document.createElement("div");
    el.className = "projetil";
    const tam = proj.tam || 1;
    if (proj.arte) {
      el.innerHTML = ARTE[proj.arte](proj.cor, i);
      if (proj.espelhar && dir < 0) el.firstElementChild.style.transform = "scaleX(-1)";
      el.style.width = `${u * 1.5 * tam}px`;
    } else {
      el.innerHTML = proj.emoji
        ? `<span style="font-size:${tam}em">${proj.emoji}</span>`
        : `<span class="orbe" style="--c:${proj.cor};--t:${tam}"></span>`;
    }
    if (proj.brilho) el.style.filter = `drop-shadow(0 0 6px ${proj.brilho}) drop-shadow(0 0 14px ${proj.brilho})`;
    el.style.left = `${x0}px`;
    el.style.top = `${y0}px`;
    $("#lutadores").appendChild(el);
    const pararRastroP = Particulas.rastro(el, elementoAtual, dir);

    const espalha = qtd > 1 ? (Math.random() - 0.5) * (modo === "jato" ? 14 : 26) : 0;
    const dx = (modo === "chuva" ? x1 + (Math.random() - 0.5) * b.width * 0.6 - x0 : x1 - x0), dy = y1 - y0 + espalha;
    const altura = modo === "arco" ? -40 - Math.abs(dx) * 0.12 : modo === "jato" ? -8 : 0;
    const giro = (proj.giro ?? (proj.arte || proj.emoji ? 540 : 0)) * dir;
    const rot = proj.orientar ? (Math.atan2(dy, dx) * 180) / Math.PI + 90 : 0;
    const duracao = modo === "jato" ? 280 : modo === "chuva" ? 520 : 420;
    const anim = el.animate(
      [
        { transform: `translate(-50%,-50%) translate(0px,0px) rotate(${rot}deg) scale(.6)`, opacity: 0 },
        { transform: `translate(-50%,-50%) translate(${dx * 0.1}px,${dy * 0.1 + altura * 0.3}px) rotate(${rot + giro * 0.1}deg) scale(1)`, opacity: 1, offset: 0.1 },
        { transform: `translate(-50%,-50%) translate(${dx * 0.5}px,${dy * 0.5 + altura}px) rotate(${rot + giro * 0.5}deg) scale(1.08)`, opacity: 1, offset: 0.5 },
        { transform: `translate(-50%,-50%) translate(${dx}px,${dy}px) rotate(${rot + giro}deg) scale(1)`, opacity: 1 },
      ],
      { duration: duracao, delay: atraso + i * (proj.intervalo || 70), easing: modo === "chuva" ? "cubic-bezier(.5,0,.9,.6)" : "cubic-bezier(.3,.1,.6,1)", fill: "backwards" }
    );
    voos.push(anim.finished.then(() => { pararRastroP(); el.remove(); if (proj.aoChegar) proj.aoChegar(para); }));
  }
  return voos[voos.length - 1];
}

function brilho(fig, cor) {
  const el = document.createElement("div");
  el.className = "brilho";
  el.style.setProperty("--c", cor);
  fig.appendChild(el);
  setTimeout(() => el.remove(), 900);
}

function esquiva(atk, alvo, dir, golpe) {
  animarPartes(figuraDe(alvo), trilhasEsquiva(dir), 520);
  Particulas.errou(figuraDe(alvo), dir);
  Som.tocar("esquiva");
  if (alvo.instintoAgora) {
    alvo.instintoAgora = false;
    const pas = PASSIVAS[alvo.nome];
    flutuar(alvo, `${pas.icone} ${pas.nome.toUpperCase()}!`, "#fde047");
    linhasVelocidade(figuraDe(alvo), -dir);
    registrar(`${nomeCor(atk)} usou ${golpe.icone} <b>${golpe.nome}</b> em ${nomeCor(alvo)}, mas ${pas.icone} <b>${pas.nome}</b> fez ${alvo.nome} esquivar!`, atk.lado);
    return;
  }
  flutuar(alvo, "ERROU!", "#e5e7eb");
  registrar(`${nomeCor(atk)} usou ${golpe.icone} <b>${golpe.nome}</b> em ${nomeCor(alvo)} e <b>errou</b>!` +
    (atk.zonzoAgora ? " (estava zonzo)" : ""), atk.lado);
}

function impacto(fB, dir, forte, golpe) {
  fB.classList.remove("pose-dano");
  void fB.offsetWidth;
  fB.classList.add("pose-dano");
  setTimeout(() => fB.classList.remove("pose-dano"), 260);
  const forca = golpe && golpe.empurra ? 1.9 : forte ? 1 : 0.6;
  animarPartes(fB, trilhasDano(dir, forca), golpe && golpe.empurra ? 640 : forte ? 460 : 300);

  if (forte) {
    $("#palco").animate(
      [{ transform: "translate(0,0)" }, { transform: "translate(-5px,3px)" }, { transform: "translate(4px,-3px)" }, { transform: "translate(-2px,1px)" }, { transform: "translate(0,0)" }],
      { duration: 260 }
    );
  }

  const visual = golpe && VISUAIS[golpe.id];
  // golpes do meio de um combo: só o "POW!"; o golpe final mostra o poder de verdade
  if (!golpe || (golpe.tipo === "corpo" && golpe.dano > 0)) {
    const boom = document.createElement("div");
    boom.className = "boom" + (forte ? " forte" : "");
    boom.textContent = ONOMATOPEIAS[Math.floor(Math.random() * ONOMATOPEIAS.length)];
    posicionarNoPalco(boom, fB, 0.5 - dir * 0.15, 0.3 + Math.random() * 0.15);
    $("#lutadores").appendChild(boom);
    setTimeout(() => boom.remove(), 600);
  }
  if (golpe) Som.impacto(golpe);
  Particulas.impacto(fB, elementoAtual, dir, golpe && golpe.ultimate ? 1.6 : forte ? 1 : 0.5);
  if (visual && visual.impacto) visual.impacto(fB, dir);
}

function corte(ref, dir, cor = "#fef08a") {
  const el = document.createElement("div");
  el.className = "corte";
  posicionarNoPalco(el, ref, 0.5, 0.42);
  el.style.width = `${ref.getBoundingClientRect().width * 1.2}px`;
  el.style.setProperty("--giro", `${dir * -35}deg`);
  el.style.setProperty("--c", cor);
  $("#lutadores").appendChild(el);
  setTimeout(() => el.remove(), 450);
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
  const ja = document.querySelectorAll(`.flutua[data-de="${p.id}"]`).length;
  el.dataset.de = p.id;
  posicionarNoPalco(el, figuraDe(p), 0.5, -0.05 - ja * 0.16);
  $("#lutadores").appendChild(el);
  setTimeout(() => el.remove(), 1400);
}

// tira vida e mostra o número
function sofrer(p, dano, cor) {
  p.vida = Math.max(0, p.vida - dano);
  numeroFlutuante(p, `-${dano}`, cor);
  atualizar();
}

function curar(p, qtd) {
  const ganho = Math.min(qtd, REGRAS.curaMax, VIDA_MAX - p.vida);
  p.vida += ganho;
  numeroFlutuante(p, `+${ganho}`, "#4ade80");
  atualizar();
  return ganho;
}

function numeroFlutuante(p, texto, cor) {
  const numero = document.createElement("div");
  numero.className = "dano";
  if (cor) numero.style.color = cor;
  numero.textContent = texto;
  posicionarNoPalco(numero, figuraDe(p), 0.5, 0.05);
  $("#lutadores").appendChild(numero);
  setTimeout(() => numero.remove(), 900);
}

// dano (com bônus e penalidades), escudo e efeitos de um golpe num alvo
// dano de um golpe num alvo, com bônus e penalidades (antes do escudo)
function calcularDano(atk, alvo, golpe, mult) {
  const notas = [];
  let m = mult;
  if (mult < 1) notas.push("área 70%");
  if (tem(atk, "exausto")) { m *= 0.7; notas.push("exausto −30%"); }
  if (tem(atk, "enfraquecido")) { m *= 1 - valorDe(atk, "enfraquecido") / 100; notas.push(`enfraquecido −${valorDe(atk, "enfraquecido")}%`); }
  if (tem(alvo, "vulneravel")) { m *= 1.25; notas.push("vulnerável +25%"); }
  if (tem(alvo, "defesaBaixa")) { m *= 1 + valorDe(alvo, "defesaBaixa") / 100; notas.push(`defesa −${valorDe(alvo, "defesaBaixa")}%`); }
  if (tem(alvo, "surdo")) { m *= 1.1; notas.push("surdo +10%"); }
  let dano = Math.round(golpe.dano * m);
  if (alvo.vida === VIDA_MAX) dano = Math.min(dano, VIDA_MAX - 1); // nada mata de uma vez com vida cheia
  return { dano, notas };
}

// Passiva "Instinto de Guerreiro": chance de esquivar de golpes fortes (com recarga)
function instintoEsquiva(atk, alvo, golpe, mult) {
  const pas = PASSIVAS[alvo.nome];
  if (!pas || golpe.dano <= 0 || alvo.recargaPassiva > 0) return false;
  if (calcularDano(atk, alvo, golpe, mult).dano < pas.danoMinimo) return false;
  if (Math.random() >= pas.chance) return false;
  alvo.recargaPassiva = pas.recarga;
  alvo.instintoAgora = true;
  return true;
}

function aplicarGolpeNoAlvo(atk, alvo, golpe, mult) {
  let notas = [];
  let dano = 0;
  if (golpe.dano > 0) {
    ({ dano, notas } = calcularDano(atk, alvo, golpe, mult));
    if (tem(alvo, "surdo")) delete alvo.efeitos.surdo; // surdo vale só para o próximo golpe recebido

    if (tem(alvo, "escudo")) {
      const escudo = alvo.efeitos.escudo;
      const absorvido = Math.min(escudo.v, dano);
      escudo.v -= absorvido;
      dano -= absorvido;
      if (escudo.v <= 0) delete alvo.efeitos.escudo;
      notas.push(`🛡️ escudo segurou ${absorvido}`);
      flutuar(alvo, `🛡️ −${absorvido}`, EFEITOS.escudo.cor);
      Som.tocar("escudoBate");
    }
    if (dano > 0) sofrer(alvo, dano);
    if (alvo.vida === 0) setTimeout(() => Som.tocar("ko"), 250);
  }

  const aplicados = (golpe.efeitos || []).filter(e => alvo.vida > 0 && aplicarEfeito(alvo, e));
  registrar(
    `${nomeCor(atk)} usou ${golpe.icone} <b>${golpe.nome}</b> em ${nomeCor(alvo)}` +
      (golpe.dano > 0 ? ` (−${dano}${notas.length ? `, ${notas.join(", ")}` : ""}) → ${alvo.vida}/${VIDA_MAX}` : "") +
      aplicados.map(e => ` · ${textoEfeito(e)}`).join("") +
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
  setTimeout(() => Som.tocar(venceu ? "vitoria" : "derrota"), 300);
  avisar(venceu ? "Vitória!" : "Derrota...");
  registrar(venceu ? "Seu time venceu a luta!" : "O time rival venceu a luta.", "sistema");
  const titulo = $("#fim-titulo");
  titulo.textContent = venceu ? "VITÓRIA!" : "DERROTA";
  titulo.className = venceu ? "vitoria" : "derrota";
  $("#fim-texto").textContent = venceu
    ? `Seu time venceu em ${estado.rodada} rodada(s) com ${azuis} lutador(es) de pé.`
    : `O time rival venceu em ${estado.rodada} rodada(s). Tente de novo!`;
  const idLuta = estado.id;
  setTimeout(() => idLuta === estado.id && $("#fim").classList.remove("escondido"), 900);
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
      <div class="figura${p.grande ? " grande" : ""}"><div class="fx-gosma"></div><div class="boneco">${bonecoSVG(p)}${overlaysStatusHTML()}</div><div class="estrelas">💫</div></div>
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


// selo da passiva: aceso quando está pronta, apagado com o número de turnos que faltam
function chipPassiva(p) {
  const pas = PASSIVAS[p.nome];
  if (!pas) return "";
  const falta = p.recargaPassiva || 0;
  return `<span class="efeito${falta ? " apagado" : ""}" style="--c:#fde047" title="${pas.nome}: ${pas.desc}${falta ? ` (volta em ${falta})` : " (pronta)"}">${pas.icone}${falta ? `<small>${falta}</small>` : ""}</span>`;
}

function atualizar() {
  const vezDoJogador = estado.atual && estado.atual.lado === "azul" && !estado.bloqueado && !estado.acabou;
  const golpeAtual = vezDoJogador ? golpesDe(estado.atual).find(g => g.id === golpeEscolhido) : null;
  const validos = golpeAtual ? alvosValidos(estado.atual, golpeAtual) : [];

  todos().forEach(p => {
    const el = elDe(p);
    const pct = (p.vida / VIDA_MAX) * 100;
    const barra = el.querySelector(".barra-vida");
    barra.style.width = `${pct}%`;
    barra.style.background = pct > 50 ? "var(--vida-alta)" : pct > 20 ? "var(--vida-media)" : "var(--vida-baixa)";
    el.querySelector(".vida-num").textContent = `${p.vida}`;
    el.classList.toggle("caido", p.vida === 0);
    el.classList.toggle("na-vez", !!estado.atual && estado.atual.id === p.id);
    el.classList.toggle("alvo", validos.includes(p));
    el.classList.toggle("alvo-aliado", validos.includes(p) && p.lado === "azul");
    for (const nome of Object.keys(EFEITOS)) el.classList.toggle(`st-${nome}`, p.vida > 0 && tem(p, nome));
    for (const estilo of ["laranja", "abacate", "tomate", "espectral"]) el.classList.toggle(`escudo-${estilo}`, tem(p, "escudo") && p.efeitos.escudo.estilo === estilo);
    el.querySelector(".efeitos").innerHTML = p.vida > 0
      ? Object.entries(p.efeitos).map(([nome, { t, v }]) => {
          const d = EFEITOS[nome];
          return `<span class="efeito" style="--c:${d.cor}" title="${nomeEfeito(nome, v)}: ${d.desc(v)} (${t} turno${t > 1 ? "s" : ""})">${d.icone}<small>${nome === "escudo" ? v : t}</small></span>`;
        }).join("") + chipPassiva(p)
      : "";
  });

  $("#ordem").innerHTML = proximosTurnos(8)
    .map((p, i) => `<div class="ordem-item ${p.lado}${i === 0 ? " atual" : ""}" style="--cor:${p.cor}" title="${p.nome}">${retratoSVG(p)}</div>`)
    .join("");

  $("#golpes").classList.toggle("escondido", !vezDoJogador);
  if (vezDoJogador) {
    const p = estado.atual;
    $("#golpes").innerHTML = golpesDe(p).map(g => {
      const travada = !golpeDisponivel(p, g);
      const [principal, ...resto] = descricaoGolpe(g);
      return `<button class="golpe${g.id === golpeEscolhido ? " ativo" : ""}${g.ultimate ? " ultimate" : ""}" data-golpe="${g.id}" ${travada ? "disabled" : ""}>
        <span class="golpe-icone">${g.icone}</span>
        <span class="golpe-texto">
          <b>${g.nome}${travada ? ` · volta em ${p.recarga}` : ""}</b>
          <em>${principal}</em>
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
  const el = e.target.closest(".lutador.alvo");
  if (el) escolherAlvo(el.dataset.id);
});
$("#golpes").addEventListener("click", e => {
  const b = e.target.closest(".golpe");
  if (!b || b.disabled || estado.bloqueado) return;
  const p = estado.atual;
  const g = golpesDe(p).find(x => x.id === b.dataset.golpe);
  // golpe em si mesmo: clicar de novo no botão já usa
  if (golpeEscolhido === g.id && g.alvoTipo === "proprio") return escolherAlvo(p.id);
  golpeEscolhido = g.id;
  avisoDaVez();
  atualizar();
});
montarCenario();
