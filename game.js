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

let estado;
let golpeEscolhido = "soco";

const esperar = ms => new Promise(r => setTimeout(r, ms));
const embaralhar = lista => {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// ---------- Início da luta ----------

function novaLuta() {
  const sorteio = embaralhar(LUTADORES).slice(0, 10);
  const criar = (lista, lado) =>
    lista.map((p, i) => ({ ...p, id: `${lado}-${i}`, lado, vida: VIDA_MAX }));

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

  document.getElementById("log").innerHTML = "";
  document.getElementById("fim").classList.add("escondido");
  montar();
  registrar("Times sorteados! A luta começou.", "sistema");
  proximoTurno();
}

const vivos = lado => estado[lado].filter(p => p.vida > 0);
const cardDe = p => document.querySelector(`[data-id="${p.id}"]`);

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
    avisar(`Vez de <b style="color:${estado.atual.cor}">${estado.atual.nome}</b>.<br>Escolha o golpe e clique num rival.`);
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

// ---------- Golpe animado ----------

async function atacar(atk, alvo, golpe) {
  estado.bloqueado = true;
  atualizar();
  const idLuta = estado.id;

  const cardA = cardDe(atk), cardB = cardDe(alvo);
  const fA = cardA.querySelector(".figura");
  const fB = cardB.querySelector(".figura");
  const rA = fA.getBoundingClientRect();
  const rB = fB.getBoundingClientRect();
  const dir = atk.lado === "azul" ? 1 : -1;
  const dx = rB.left - rA.left - dir * rA.width * 0.6;
  const dy = rB.top - rA.top;
  const longe = `translate(${dx}px, ${dy}px)`;

  // 1) corre até o alvo
  cardA.classList.add("atacando");
  fA.classList.add("pose-corrida");
  const ida = fA.animate(
    [{ transform: "translate(0,0)" }, { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 30}px)` }, { transform: longe }],
    { duration: 380, easing: "ease-in", fill: "forwards" }
  );
  await ida.finished;
  fA.classList.remove("pose-corrida");

  // 2) golpeia: cada movimento é uma animação contínua (preparação → investida → volta)
  const sequencia =
    golpe === "combo" ? ["jab", "direto", "jab", "chute"] :
    golpe === "chute" ? ["chute"] : ["soco"];

  const imgA = fA.querySelector("img");
  for (let i = 0; i < sequencia.length; i++) {
    const ultimo = i === sequencia.length - 1;
    const mov = MOVIMENTOS[sequencia[i]];
    const anim = imgA.animate(mov.quadros(dir), { duration: mov.duracao, easing: "linear" });
    await esperar(mov.duracao * mov.acerto - 70);
    soltarGolpe(fA, dir, mov.efeito, atk.cor);
    await esperar(70);
    impacto(cardB, fB, dir, ultimo);
    if (ultimo) aplicarDano(atk, alvo, golpe);
    await anim.finished;
  }

  // 3) volta para o lugar
  fA.classList.add("pose-corrida");
  const volta = fA.animate([{ transform: longe }, { transform: "translate(0,0)" }], {
    duration: 320, easing: "ease-out", fill: "forwards",
  });
  await volta.finished;
  ida.cancel();
  volta.cancel();
  fA.classList.remove("pose-corrida");
  cardA.classList.remove("atacando");

  if (idLuta !== estado.id) return;
  await esperar(200);
  proximoTurno();
}

// Movimentos do corpo. d = direção (1 ataca para a direita, -1 para a esquerda).
// "acerto" é o momento (0 a 1) em que o golpe encosta no rival.
const NEUTRO = "translate(0px, 0px) rotate(0deg) scale(1, 1)";
const MOVIMENTOS = {
  soco: {
    duracao: 460, acerto: 0.5, efeito: "punho",
    quadros: d => [
      { transform: NEUTRO, offset: 0, easing: "ease-out" },
      { transform: `translate(${-10 * d}px, 3px) rotate(${-12 * d}deg) scale(0.92, 1.05)`, offset: 0.35, easing: "cubic-bezier(.2,.9,.3,1)" },
      { transform: `translate(${30 * d}px, -2px) rotate(${14 * d}deg) scale(1.14, 0.94)`, offset: 0.5, easing: "ease-out" },
      { transform: `translate(${24 * d}px, 0px) rotate(${10 * d}deg) scale(1.06, 0.98)`, offset: 0.7, easing: "ease-in-out" },
      { transform: NEUTRO, offset: 1 },
    ],
  },
  jab: {
    duracao: 260, acerto: 0.45, efeito: "punho",
    quadros: d => [
      { transform: NEUTRO, offset: 0, easing: "ease-out" },
      { transform: `translate(${-4 * d}px, 1px) rotate(${-5 * d}deg) scale(0.96, 1.02)`, offset: 0.25, easing: "cubic-bezier(.2,.9,.3,1)" },
      { transform: `translate(${20 * d}px, 0px) rotate(${8 * d}deg) scale(1.08, 0.97)`, offset: 0.45, easing: "ease-in-out" },
      { transform: NEUTRO, offset: 1 },
    ],
  },
  direto: {
    duracao: 300, acerto: 0.45, efeito: "punho",
    quadros: d => [
      { transform: NEUTRO, offset: 0, easing: "ease-out" },
      { transform: `translate(${-6 * d}px, 2px) rotate(${6 * d}deg) scale(0.95, 1.03)`, offset: 0.25, easing: "cubic-bezier(.2,.9,.3,1)" },
      { transform: `translate(${24 * d}px, -1px) rotate(${-9 * d}deg) scale(1.1, 0.96)`, offset: 0.45, easing: "ease-in-out" },
      { transform: NEUTRO, offset: 1 },
    ],
  },
  chute: {
    duracao: 620, acerto: 0.6, efeito: "bota",
    quadros: d => [
      { transform: NEUTRO, offset: 0, easing: "ease-out" },
      { transform: `translate(${-6 * d}px, 8px) rotate(${-4 * d}deg) scale(1.08, 0.86)`, offset: 0.22, easing: "cubic-bezier(.3,1.4,.5,1)" },
      { transform: `translate(${8 * d}px, -30px) rotate(${-20 * d}deg) scale(0.95, 1.07)`, offset: 0.45, easing: "ease-in" },
      { transform: `translate(${30 * d}px, -14px) rotate(${-38 * d}deg) scale(1.06, 1)`, offset: 0.6, easing: "ease-out" },
      { transform: `translate(${16 * d}px, 2px) rotate(${-6 * d}deg) scale(1.06, 0.9)`, offset: 0.82, easing: "ease-in-out" },
      { transform: NEUTRO, offset: 1 },
    ],
  },
};

const DESENHO_GOLPE = {
  punho: cor => `
    <svg viewBox="0 0 64 40">
      <path d="M2 12 H18 M0 20 H20 M2 28 H18" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".75"/>
      <rect x="16" y="11" width="9" height="18" rx="3" fill="#1f2937" stroke="#0b0b0f" stroke-width="2"/>
      <rect x="23" y="5" width="34" height="30" rx="11" fill="${cor}" stroke="#0b0b0f" stroke-width="2.5"/>
      <path d="M45 6 Q53 7 54 13 M44 14 Q53 15 55 20 M44 22 Q53 23 54 28" stroke="#0b0b0f" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      <path d="M26 25 Q34 20 42 26" stroke="#0b0b0f" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M30 10 Q36 8 40 10" stroke="#fff" stroke-width="2" fill="none" opacity=".45" stroke-linecap="round"/>
    </svg>`,
  bota: cor => `
    <svg viewBox="0 0 64 40">
      <path d="M2 10 H16 M0 18 H18 M2 26 H16" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".75"/>
      <path d="M16 6 H36 L38 18 Q56 18 60 28 L60 33 H16 Z" fill="#141418" stroke="#0b0b0f" stroke-width="2"/>
      <path d="M16 30 H60" stroke="${cor}" stroke-width="4"/>
      <path d="M22 11 H32 M22 17 H33" stroke="${cor}" stroke-width="2" stroke-linecap="round" opacity=".9"/>
    </svg>`,
};

// O punho (ou a bota) sai voando do lutador na direção do rival
function soltarGolpe(fA, dir, tipo, cor) {
  const el = document.createElement("div");
  el.className = `golpe-voando ${tipo}`;
  el.innerHTML = DESENHO_GOLPE[tipo](cor);
  el.style.left = dir > 0 ? "62%" : "38%";
  el.style.top = tipo === "bota" ? "64%" : "40%";
  fA.appendChild(el);
  const base = `translate(-50%, -50%) scaleX(${dir})`;
  el.animate(
    [
      { transform: `${base} translateX(-6px) scale(0.35)`, opacity: 0 },
      { transform: `${base} translateX(14px) scale(1)`, opacity: 1, offset: 0.35 },
      { transform: `${base} translateX(36px) scale(1.3)`, opacity: 1, offset: 0.7 },
      { transform: `${base} translateX(40px) scale(1.15)`, opacity: 0 },
    ],
    { duration: 240, easing: "cubic-bezier(.2,.8,.3,1)" }
  ).finished.then(() => el.remove());
}

function impacto(cardB, fB, dir, forte) {
  fB.classList.remove("pose-dano");
  void fB.offsetWidth;
  fB.classList.add("pose-dano");
  setTimeout(() => fB.classList.remove("pose-dano"), 280);
  const imgB = fB.querySelector("img");
  const f = forte ? 1 : 0.55;
  imgB.animate(
    [
      { transform: NEUTRO },
      { transform: `translate(${18 * dir * f}px, -2px) rotate(${14 * dir * f}deg) scale(0.94, 1.04)`, offset: 0.25, easing: "ease-out" },
      { transform: `translate(${-4 * dir * f}px, 0px) rotate(${-4 * dir * f}deg) scale(1.02, 0.98)`, offset: 0.65, easing: "ease-in-out" },
      { transform: NEUTRO },
    ],
    { duration: forte ? 420 : 260 }
  );

  const boom = document.createElement("div");
  boom.className = "boom" + (forte ? " forte" : "");
  boom.textContent = ONOMATOPEIAS[Math.floor(Math.random() * ONOMATOPEIAS.length)];
  const rF = fB.getBoundingClientRect(), rC = cardB.getBoundingClientRect();
  boom.style.left = `${rF.left - rC.left + rF.width / 2 + (Math.random() * 30 - 15)}px`;
  boom.style.top = `${rF.top - rC.top + 20 + Math.random() * 25}px`;
  cardB.appendChild(boom);
  setTimeout(() => boom.remove(), 600);
}

function aplicarDano(atk, alvo, golpe) {
  alvo.vida = Math.max(0, alvo.vida - DANO);
  const cardB = cardDe(alvo);
  const numero = document.createElement("div");
  numero.className = "dano";
  numero.textContent = `-${DANO}`;
  cardB.appendChild(numero);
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
  const titulo = document.getElementById("fim-titulo");
  titulo.textContent = venceu ? "VITÓRIA!" : "DERROTA";
  titulo.className = venceu ? "vitoria" : "derrota";
  document.getElementById("fim-texto").textContent = venceu
    ? `Seu time venceu em ${estado.rodada} rodada(s) com ${azuis} lutador(es) de pé.`
    : `O time rival venceu em ${estado.rodada} rodada(s). Tente de novo!`;
  setTimeout(() => document.getElementById("fim").classList.remove("escondido"), 700);
  return true;
}

// ---------- Tela ----------

function cardHTML(p) {
  return `
    <div class="lutador" data-id="${p.id}" style="--cor:${p.cor};--dir:${p.lado === "azul" ? 1 : -1}">
      <span class="selo-vez">${p.lado === "azul" ? "SUA VEZ" : "VEZ DELE"}</span>
      <div class="retrato">
        <div class="figura"><img src="${p.arte}" alt="${p.nome}" draggable="false"></div>
        <span class="cla" title="Clã">${p.simbolo}</span>
      </div>
      <div class="info">
        <div class="nome">${p.nome}</div>
        <div class="titulo">${p.titulo}</div>
        <div class="barra"><div class="barra-vida"></div></div>
        <div class="vida-num"></div>
      </div>
      <div class="ko-marca">K.O.</div>
      <div class="mira">🎯 ATACAR</div>
    </div>`;
}

function montar() {
  document.getElementById("time-azul").innerHTML = estado.azul.map(cardHTML).join("");
  document.getElementById("time-vermelho").innerHTML = estado.vermelho.map(cardHTML).join("");
  atualizar();
}

function atualizar() {
  const vezDoJogador = estado.atual && estado.atual.lado === "azul" && !estado.bloqueado && !estado.acabou;

  [...estado.azul, ...estado.vermelho].forEach(p => {
    const card = cardDe(p);
    const pct = (p.vida / VIDA_MAX) * 100;
    const barra = card.querySelector(".barra-vida");
    barra.style.width = `${pct}%`;
    barra.style.background = pct > 50 ? "var(--vida-alta)" : pct > 20 ? "var(--vida-media)" : "var(--vida-baixa)";
    card.querySelector(".vida-num").textContent = `${p.vida} / ${VIDA_MAX}`;
    card.classList.toggle("caido", p.vida === 0);
    card.classList.toggle("na-vez", !!estado.atual && estado.atual.id === p.id);
    card.classList.toggle("alvo", vezDoJogador && p.lado === "vermelho" && p.vida > 0);
  });

  document.getElementById("golpes").classList.toggle("escondido", !vezDoJogador);
  document.querySelectorAll(".golpe").forEach(b => b.classList.toggle("ativo", b.dataset.golpe === golpeEscolhido));

  document.getElementById("placar").innerHTML =
    `De pé: <span class="p-azul">${vivos("azul").length}</span> × <span class="p-vermelho">${vivos("vermelho").length}</span>` +
    ` <em>Rodada ${estado.rodada}</em>`;
}

function avisar(html, rival = false) {
  const el = document.getElementById("aviso");
  el.innerHTML = html;
  el.classList.toggle("rival", rival);
}

function registrar(html, tipo) {
  const li = document.createElement("li");
  li.className = `log-${tipo}`;
  li.innerHTML = html;
  document.getElementById("log").prepend(li);
}

// ---------- Eventos ----------

document.getElementById("time-vermelho").addEventListener("click", e => {
  const card = e.target.closest(".lutador");
  if (card) escolherAlvo(card.dataset.id);
});
document.getElementById("golpes").addEventListener("click", e => {
  const b = e.target.closest(".golpe");
  if (!b) return;
  golpeEscolhido = b.dataset.golpe;
  atualizar();
});
document.getElementById("reiniciar").addEventListener("click", novaLuta);
document.getElementById("jogar-de-novo").addEventListener("click", novaLuta);

avisar("Preparando os lutadores...");
artesProntas.then(novaLuta);
