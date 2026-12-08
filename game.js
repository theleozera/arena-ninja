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

  // 2) golpeia
  const sequencia =
    golpe === "combo" ? ["pose-soco", "pose-soco2", "pose-soco", "pose-chute"] :
    golpe === "chute" ? ["pose-chute"] : ["pose-soco"];

  for (let i = 0; i < sequencia.length; i++) {
    const ultimo = i === sequencia.length - 1;
    fA.classList.add(sequencia[i]);
    await esperar(70);
    impacto(cardB, fB, dir, ultimo);
    if (ultimo) aplicarDano(atk, alvo, golpe);
    await esperar(golpe === "combo" && !ultimo ? 110 : 260);
    fA.classList.remove(sequencia[i]);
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

function impacto(cardB, fB, dir, forte) {
  fB.classList.remove("pose-dano");
  void fB.offsetWidth;
  fB.classList.add("pose-dano");
  setTimeout(() => fB.classList.remove("pose-dano"), 260);
  fB.animate(
    [{ transform: "translateX(0)" }, { transform: `translateX(${dir * (forte ? 22 : 10)}px)` }, { transform: "translateX(0)" }],
    { duration: 260, easing: "ease-out" }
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
