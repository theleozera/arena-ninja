"use strict";

const VIDA_MAX = 100;
const DANO = 20;
const ESPERA_RIVAL = 700;

const GOLPES = {
  soco:  { nome: "Soco",            icone: "👊" },
  chute: { nome: "Chute voador",    icone: "🦶" },
  combo: { nome: "Combo relâmpago", icone: "⚡" },
};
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
let golpeEscolhido = "soco";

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
  const sorteio = embaralhar(LUTADORES).slice(0, 10);
  const criar = (lista, lado) =>
    lista.map((p, i) => ({ ...p, id: `${lado}-${i}`, lado, vida: VIDA_MAX, pos: i }));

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
  for (let i = 0; i < 5; i++) estado.ordem.push(estado.azul[i], estado.vermelho[i]);

  $("#log").innerHTML = "";
  $("#fim").classList.add("escondido");
  montar();
  registrar("Times sorteados! A luta começou.", "sistema");
  proximoTurno();
}

const vivos = lado => estado[lado].filter(p => p.vida > 0);
const elDe = p => document.querySelector(`.lutador[data-id="${p.id}"]`);

function proximoTurno() {
  if (verificarFim()) return;

  for (let t = 0; t < estado.ordem.length; t++) {
    estado.indice++;
    if (estado.indice >= estado.ordem.length) {
      estado.indice = 0;
      estado.rodada++;
      registrar(`— Rodada ${estado.rodada} —`, "sistema");
    }
    if (estado.ordem[estado.indice].vida > 0) {
      estado.atual = estado.ordem[estado.indice];
      break;
    }
  }

  if (estado.atual.lado === "azul") {
    estado.bloqueado = false;
    avisar(`Vez de <b style="color:${estado.atual.cor}">${estado.atual.nome}</b> — escolha o golpe e clique num rival na arena.`);
  } else {
    estado.bloqueado = true;
    avisar(`<b style="color:${estado.atual.cor}">${estado.atual.nome}</b> vai atacar...`, true);
    const idLuta = estado.id;
    setTimeout(() => idLuta === estado.id && turnoRival(), ESPERA_RIVAL);
  }
  atualizar();
}

function turnoRival() {
  if (estado.acabou) return;
  const alvos = vivos("azul");
  const alvo = alvos[Math.floor(Math.random() * alvos.length)];
  const golpe = Object.keys(GOLPES)[Math.floor(Math.random() * 3)];
  atacar(estado.atual, alvo, golpe);
}

function escolherAlvo(id) {
  if (estado.bloqueado || estado.acabou || estado.atual.lado !== "azul") return;
  const alvo = estado.vermelho.find(p => p.id === id);
  if (!alvo || alvo.vida <= 0) return;
  atacar(estado.atual, alvo, golpeEscolhido);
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
};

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
  const sequencia =
    golpe === "combo" ? ["jab", "direto", "gancho", "chute"] :
    golpe === "chute" ? ["chute"] : ["soco"];

  for (let i = 0; i < sequencia.length; i++) {
    const ultimo = i === sequencia.length - 1;
    const mov = MOVIMENTOS[sequencia[i]];
    const fim = animarPartes(fA, mov.trilhas(dir), mov.duracao);
    await esperar(mov.duracao * mov.acerto);
    impacto(fB, dir, ultimo);
    if (ultimo) aplicarDano(atk, alvo, golpe);
    await fim;
  }

  // 3) volta para o lugar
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

  if (idLuta !== estado.id) return;
  await esperar(180);
  proximoTurno();
}

function impacto(fB, dir, forte) {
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
}

function posicionarNoPalco(el, ref, fx, fy) {
  const rP = $("#lutadores").getBoundingClientRect();
  const r = ref.getBoundingClientRect();
  el.style.left = `${r.left - rP.left + r.width * fx}px`;
  el.style.top = `${r.top - rP.top + r.height * fy}px`;
}

function aplicarDano(atk, alvo, golpe) {
  alvo.vida = Math.max(0, alvo.vida - DANO);
  const numero = document.createElement("div");
  numero.className = "dano";
  numero.textContent = `-${DANO}`;
  posicionarNoPalco(numero, elDe(alvo).querySelector(".figura"), 0.5, 0.05);
  $("#lutadores").appendChild(numero);
  setTimeout(() => numero.remove(), 900);

  registrar(
    `<b style="color:${atk.cor}">${atk.nome}</b> usou ${GOLPES[golpe].icone} <b>${GOLPES[golpe].nome}</b> em ` +
      `<b style="color:${alvo.cor}">${alvo.nome}</b> (−${DANO}) → ${alvo.vida}/${VIDA_MAX}` +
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
      <div class="figura${p.grande ? " grande" : ""}"><div class="boneco">${bonecoSVG(p)}</div></div>
      <div class="placa">
        <div class="placa-nome">${p.nome}</div>
        <div class="barra"><div class="barra-vida"></div></div>
        <div class="vida-num"></div>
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
  let i = Math.max(estado.indice, 0);
  for (let passos = 0; lista.length < qtd && passos < 40; passos++) {
    const p = estado.ordem[i % estado.ordem.length];
    if (p.vida > 0) lista.push(p);
    i++;
  }
  return lista;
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
  });

  $("#ordem").innerHTML = proximosTurnos(8)
    .map((p, i) => `<div class="ordem-item ${p.lado}${i === 0 ? " atual" : ""}" style="--cor:${p.cor}" title="${p.nome}">${retratoSVG(p)}</div>`)
    .join("");

  $("#golpes").classList.toggle("escondido", !vezDoJogador);
  document.querySelectorAll(".golpe").forEach(b => b.classList.toggle("ativo", b.dataset.golpe === golpeEscolhido));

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
  if (!b) return;
  golpeEscolhido = b.dataset.golpe;
  atualizar();
});
$("#reiniciar").addEventListener("click", novaLuta);
$("#jogar-de-novo").addEventListener("click", novaLuta);

montarCenario();
novaLuta();
