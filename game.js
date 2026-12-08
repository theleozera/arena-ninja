"use strict";

const VIDA_MAX = 100;
const DANO_SOCO = 20;
const ESPERA_RIVAL = 900; // ms antes do rival atacar

// Personagens originais. Cada um tem nome, apelido, cor e símbolo.
const ELENCO_AZUL = [
  { nome: "Kaito",  titulo: "Punho do Vento",   cor: "#f97316", simbolo: "風" },
  { nome: "Ren",    titulo: "Sombra Rápida",    cor: "#3b82f6", simbolo: "影" },
  { nome: "Hayate", titulo: "Lâmina Prateada",  cor: "#94a3b8", simbolo: "刃" },
  { nome: "Sora",   titulo: "Olho do Céu",      cor: "#a78bfa", simbolo: "空" },
  { nome: "Daichi", titulo: "Muralha de Pedra", cor: "#84cc16", simbolo: "岩" },
];

const ELENCO_VERMELHO = [
  { nome: "Kurogane", titulo: "Névoa Assassina", cor: "#64748b", simbolo: "霧" },
  { nome: "Akane",    titulo: "Areia Rubra",     cor: "#ef4444", simbolo: "砂" },
  { nome: "Ryuuji",   titulo: "Dragão de Ferro", cor: "#eab308", simbolo: "龍" },
  { nome: "Shin",     titulo: "Enxame Silencioso", cor: "#14b8a6", simbolo: "虫" },
  { nome: "Tetsu",    titulo: "Gigante de Aço",  cor: "#ec4899", simbolo: "鉄" },
];

let estado;

function novaLuta() {
  const criar = (lista, lado) =>
    lista.map((p, i) => ({ ...p, id: `${lado}-${i}`, lado, vida: VIDA_MAX }));

  estado = {
    azul: criar(ELENCO_AZUL, "azul"),
    vermelho: criar(ELENCO_VERMELHO, "vermelho"),
    ordem: [],        // fila de turnos: azul0, verm0, azul1, verm1...
    indice: -1,
    atual: null,
    bloqueado: false,
    acabou: false,
    rodada: 1,
  };
  for (let i = 0; i < 5; i++) {
    estado.ordem.push(estado.azul[i], estado.vermelho[i]);
  }

  document.getElementById("log").innerHTML = "";
  document.getElementById("fim").classList.add("escondido");
  registrar("A luta começou! Cada ninja ataca na sua vez.", "sistema");
  render();
  proximoTurno();
}

const vivos = lado => estado[lado].filter(p => p.vida > 0);

function proximoTurno() {
  if (verificarFim()) return;

  // Avança na fila pulando quem já caiu
  for (let tentativas = 0; tentativas < estado.ordem.length; tentativas++) {
    estado.indice++;
    if (estado.indice >= estado.ordem.length) {
      estado.indice = 0;
      estado.rodada++;
      registrar(`— Rodada ${estado.rodada} —`, "sistema");
    }
    const candidato = estado.ordem[estado.indice];
    if (candidato.vida > 0) {
      estado.atual = candidato;
      break;
    }
  }

  render();

  if (estado.atual.lado === "azul") {
    estado.bloqueado = false;
    avisar(`Vez de <b style="color:${estado.atual.cor}">${estado.atual.nome}</b>: escolha um rival para socar`);
  } else {
    estado.bloqueado = true;
    avisar(`<b style="color:${estado.atual.cor}">${estado.atual.nome}</b> está escolhendo o alvo...`, true);
    setTimeout(turnoRival, ESPERA_RIVAL);
  }
}

function turnoRival() {
  if (estado.acabou) return;
  const alvos = vivos("azul");
  const alvo = alvos[Math.floor(Math.random() * alvos.length)];
  socar(estado.atual, alvo);
}

function escolherAlvo(id) {
  if (estado.bloqueado || estado.acabou || estado.atual.lado !== "azul") return;
  const alvo = estado.vermelho.find(p => p.id === id);
  if (!alvo || alvo.vida <= 0) return;
  estado.bloqueado = true;
  socar(estado.atual, alvo);
}

function socar(atacante, alvo) {
  const cardAtacante = document.querySelector(`[data-id="${atacante.id}"]`);
  cardAtacante?.classList.add(atacante.lado === "azul" ? "golpe-dir" : "golpe-esq");

  setTimeout(() => {
    alvo.vida = Math.max(0, alvo.vida - DANO_SOCO);
    registrar(
      `<b style="color:${atacante.cor}">${atacante.nome}</b> socou <b style="color:${alvo.cor}">${alvo.nome}</b> (−${DANO_SOCO}) → ${alvo.vida}/${VIDA_MAX}` +
        (alvo.vida === 0 ? ` · <b class="ko">${alvo.nome} foi nocauteado!</b>` : ""),
      atacante.lado
    );
    render();

    const cardAlvo = document.querySelector(`[data-id="${alvo.id}"]`);
    if (cardAlvo) {
      cardAlvo.classList.add("atingido");
      const numero = document.createElement("div");
      numero.className = "dano";
      numero.textContent = `-${DANO_SOCO}`;
      cardAlvo.appendChild(numero);
      setTimeout(() => numero.remove(), 900);
    }

    setTimeout(proximoTurno, 450);
  }, 250);
}

function verificarFim() {
  const azuisVivos = vivos("azul").length;
  const vermelhosVivos = vivos("vermelho").length;
  if (azuisVivos && vermelhosVivos) return false;

  estado.acabou = true;
  estado.atual = null;
  render();
  const venceu = azuisVivos > 0;
  avisar(venceu ? "Vitória!" : "Derrota...");
  registrar(venceu ? "Seu time venceu a luta!" : "O time rival venceu a luta.", "sistema");
  document.getElementById("fim-titulo").textContent = venceu ? "VITÓRIA!" : "DERROTA";
  document.getElementById("fim-titulo").className = venceu ? "vitoria" : "derrota";
  document.getElementById("fim-texto").textContent = venceu
    ? `Seu time venceu em ${estado.rodada} rodada(s) com ${azuisVivos} ninja(s) de pé.`
    : `O time rival venceu em ${estado.rodada} rodada(s). Tente de novo!`;
  setTimeout(() => document.getElementById("fim").classList.remove("escondido"), 600);
  return true;
}

// ---------- Desenho na tela ----------

function cardHTML(p) {
  const pct = (p.vida / VIDA_MAX) * 100;
  const corVida = pct > 50 ? "var(--vida-alta)" : pct > 20 ? "var(--vida-media)" : "var(--vida-baixa)";
  const ehVez = estado.atual && estado.atual.id === p.id;
  const alvoValido =
    p.lado === "vermelho" && p.vida > 0 && !estado.acabou &&
    estado.atual && estado.atual.lado === "azul" && !estado.bloqueado;

  const classes = [
    "lutador",
    p.vida === 0 ? "caido" : "",
    ehVez ? "na-vez" : "",
    alvoValido ? "alvo" : "",
  ].join(" ");

  return `
    <div class="${classes}" data-id="${p.id}" style="--cor:${p.cor}">
      ${ehVez ? '<span class="selo-vez">SUA VEZ</span>' : ""}
      <div class="avatar"><span>${p.simbolo}</span></div>
      <div class="info">
        <div class="nome">${p.nome}</div>
        <div class="titulo">${p.titulo}</div>
        <div class="barra"><div class="barra-vida" style="width:${pct}%;background:${corVida}"></div></div>
        <div class="vida-num">${p.vida} / ${VIDA_MAX}</div>
      </div>
      ${p.vida === 0 ? '<div class="ko-marca">K.O.</div>' : ""}
      ${alvoValido ? '<div class="mira">👊 SOCAR</div>' : ""}
    </div>`;
}

function render() {
  document.getElementById("time-azul").innerHTML = estado.azul.map(cardHTML).join("");
  document.getElementById("time-vermelho").innerHTML = estado.vermelho.map(cardHTML).join("");

  // Ajusta o selo: no time rival não é "SUA VEZ"
  document.querySelectorAll(".time-vermelho .selo-vez").forEach(s => (s.textContent = "VEZ DELE"));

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
  const log = document.getElementById("log");
  log.prepend(li);
}

document.getElementById("time-vermelho").addEventListener("click", e => {
  const card = e.target.closest(".lutador");
  if (card) escolherAlvo(card.dataset.id);
});
document.getElementById("reiniciar").addEventListener("click", novaLuta);
document.getElementById("jogar-de-novo").addEventListener("click", novaLuta);

novaLuta();
