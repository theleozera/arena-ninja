"use strict";
// Personalizar a aparência de lutadores dentro do jogo (por enquanto, o Rubro).
// As escolhas ficam salvas no navegador e valem no menu, na galeria, na seleção e na luta.

const CHAVE_APARENCIA = "arena-aparencia";
// sobe este número quando o visual padrão de alguém mudar: aparências salvas antes disso são descartadas
const VERSAO_APARENCIA = 2;

// Cada grupo tem opções; cada opção muda algumas propriedades do desenho.
//  cor: mostra uma bolinha de cor no botão (senão mostra o texto)
const PERSONALIZACAO = {
  Rubro: [
    { id: "penteado", nome: "Penteado", opcoes: [
      { id: "coque", nome: "Coque alto", muda: { penteado: "coque" } },
      { id: "rabo", nome: "Rabo baixo", muda: { penteado: "rabo" } },
      { id: "curto", nome: "Curto", muda: { penteado: "curto" } },
      { id: "longo", nome: "Longo solto", muda: { penteado: "longo" } },
    ] },
    { id: "cabelo", nome: "Cor do cabelo", opcoes: [
      { id: "preto", nome: "Preto", cor: "#101014", muda: { cabelo: "#101014" } },
      { id: "castanho", nome: "Castanho", cor: "#4a2c1a", muda: { cabelo: "#4a2c1a" } },
      { id: "ruivo", nome: "Ruivo", cor: "#9a3412", muda: { cabelo: "#9a3412" } },
      { id: "grisalho", nome: "Grisalho", cor: "#9ca3af", muda: { cabelo: "#9ca3af" } },
      { id: "azul", nome: "Azul-noite", cor: "#1e2a4a", muda: { cabelo: "#1e2a4a" } },
    ] },
    { id: "pele", nome: "Tom de pele", padrao: "media", opcoes: [
      { id: "clara", nome: "Clara", cor: "#f1c9a5", muda: { pele: "#f1c9a5" } },
      { id: "media", nome: "Média", cor: "#e8b48a", muda: { pele: "#e8b48a" } },
      { id: "morena", nome: "Morena", cor: "#c68642", muda: { pele: "#c68642" } },
      { id: "escura", nome: "Escura", cor: "#8d5524", muda: { pele: "#8d5524" } },
      { id: "retinta", nome: "Retinta", cor: "#5c3a21", muda: { pele: "#5c3a21" } },
    ] },
    { id: "armadura", nome: "Armadura", padrao: "carmesim", opcoes: [
      { id: "carmesim", nome: "Carmesim", cor: "#8b1720", muda: { armadura: "#8b1720" } },
      { id: "vinho", nome: "Vinho", cor: "#7a1a1f", muda: { armadura: "#7a1a1f" } },
      { id: "aco", nome: "Aço azul", cor: "#1e3a5f", muda: { armadura: "#1e3a5f" } },
      { id: "esmeralda", nome: "Esmeralda", cor: "#14532d", muda: { armadura: "#14532d" } },
      { id: "onix", nome: "Ônix", cor: "#26262c", muda: { armadura: "#26262c" } },
      { id: "purpura", nome: "Púrpura", cor: "#4c1d95", muda: { armadura: "#4c1d95" } },
      { id: "areia", nome: "Areia", cor: "#8a6a3a", muda: { armadura: "#8a6a3a" } },
    ] },
    { id: "detalhes", nome: "Detalhes", padrao: "ourovelho", opcoes: [
      { id: "ourovelho", nome: "Ouro velho", cor: "#b58a42", muda: { ouro: "#b58a42" } },
      { id: "ouro", nome: "Ouro", cor: "#d4a72c", muda: { ouro: "#d4a72c" } },
      { id: "prata", nome: "Prata", cor: "#cbd5e1", muda: { ouro: "#cbd5e1" } },
      { id: "bronze", nome: "Bronze", cor: "#b86b2a", muda: { ouro: "#b86b2a" } },
      { id: "jade", nome: "Jade", cor: "#34d399", muda: { ouro: "#34d399" } },
    ] },
    { id: "capa", nome: "Capa", padrao: "sem", opcoes: [
      { id: "vinho", nome: "Vinho", cor: "#6b1d2a", muda: { capa: "#6b1d2a" } },
      { id: "noite", nome: "Azul-noite", cor: "#1e1b4b", muda: { capa: "#1e1b4b" } },
      { id: "preta", nome: "Preta", cor: "#111114", muda: { capa: "#111114" } },
      { id: "verde", nome: "Verde", cor: "#14532d", muda: { capa: "#14532d" } },
      { id: "branca", nome: "Branca", cor: "#e5e7eb", muda: { capa: "#e5e7eb" } },
      { id: "sem", nome: "Sem capa", muda: { capa: null } },
    ] },
    { id: "expressao", nome: "Expressão", opcoes: [
      { id: "seria", nome: "Séria", muda: { olhos: "bravo", boca: "brava" } },
      { id: "confiante", nome: "Confiante", muda: { olhos: "sorriso", boca: "sorriso" } },
      { id: "grito", nome: "Grito de guerra", muda: { olhos: "bravo", boca: "risada" } },
    ] },
    { id: "cicatriz", nome: "Cicatriz", opcoes: [
      { id: "com", nome: "Com cicatriz", muda: { cicatriz: true } },
      { id: "sem", nome: "Sem cicatriz", muda: { cicatriz: false } },
    ] },
  ],
};

// escolhas salvas: { Rubro: { penteado: "coque", cabelo: "preto", ... } }
function lerAparencias() {
  try {
    const dados = JSON.parse(localStorage.getItem(CHAVE_APARENCIA)) || {};
    if (dados.versao !== VERSAO_APARENCIA) return {}; // salvo com o visual antigo
    delete dados.versao;
    return dados;
  } catch { return {}; }
}
function salvarAparencias(dados) {
  try { localStorage.setItem(CHAVE_APARENCIA, JSON.stringify({ ...dados, versao: VERSAO_APARENCIA })); } catch { /* navegador sem armazenamento */ }
}

const padraoDe = nome => Object.fromEntries(PERSONALIZACAO[nome].map(g => [g.id, g.padrao || g.opcoes[0].id]));

// aplica as escolhas no lutador (o mesmo objeto é usado em todo o jogo)
function aplicarAparencia(nome, escolhas) {
  const p = LUTADORES.find(l => l.nome === nome);
  if (!p) return; // lutador não está no elenco atual
  for (const grupo of PERSONALIZACAO[nome]) {
    const opcao = grupo.opcoes.find(o => o.id === (escolhas[grupo.id] || grupo.padrao)) || grupo.opcoes[0];
    Object.assign(p, opcao.muda);
  }
}

// ao abrir o jogo, usa o que estava salvo
(() => {
  const salvas = lerAparencias();
  for (const nome of Object.keys(PERSONALIZACAO)) aplicarAparencia(nome, { ...padraoDe(nome), ...(salvas[nome] || {}) });
})();

// ---------- Janela de personalizar ----------

document.body.insertAdjacentHTML("beforeend", `
  <div id="personalizar" class="fim escondido">
    <div class="fim-caixa personalizar-caixa">
      <div class="personalizar-previa">
        <div id="personalizar-figura" class="personalizar-figura"></div>
        <h2 id="personalizar-nome"></h2>
        <div class="personalizar-acoes">
          <button id="personalizar-sortear" class="btn btn-secundario">🎲 Sortear</button>
          <button id="personalizar-padrao" class="btn btn-secundario">↺ Padrão</button>
        </div>
      </div>
      <div class="personalizar-opcoes">
        <div id="personalizar-grupos"></div>
        <div class="personalizar-rodape">
          <button id="personalizar-cancelar" class="btn btn-secundario">Cancelar</button>
          <button id="personalizar-pronto" class="btn">✔ Pronto</button>
        </div>
      </div>
    </div>
  </div>`);

let editando = null; // { nome, escolhas, original }

function abrirPersonalizar(nome) {
  const salvas = lerAparencias();
  const escolhas = { ...padraoDe(nome), ...(salvas[nome] || {}) };
  editando = { nome, escolhas, original: { ...escolhas } };
  $("#personalizar-nome").textContent = nome;
  $("#personalizar-nome").style.color = LUTADORES.find(l => l.nome === nome).cor;
  desenharPersonalizar();
  $("#personalizar").classList.remove("escondido");
}

function desenharPersonalizar() {
  const { nome, escolhas } = editando;
  aplicarAparencia(nome, escolhas);
  $("#personalizar-figura").innerHTML = bonecoSVG(LUTADORES.find(l => l.nome === nome));
  $("#personalizar-grupos").innerHTML = PERSONALIZACAO[nome].map(g => `
    <div class="personalizar-grupo">
      <h4>${g.nome}</h4>
      <div class="personalizar-lista">
        ${g.opcoes.map(o => `
          <button class="opcao${escolhas[g.id] === o.id ? " ativa" : ""}${o.cor ? " opcao-cor" : ""}" data-grupo="${g.id}" data-opcao="${o.id}" title="${o.nome}">
            ${o.cor ? `<span class="amostra" style="background:${o.cor}"></span>` : ""}${o.nome}
          </button>`).join("")}
      </div>
    </div>`).join("");
}

// redesenha as telas que mostram os lutadores
function atualizarTelasComAparencia() {
  montarMenu();
  montarGaleria();
  montarSelecao();
}

function fecharPersonalizar(salvar) {
  if (!editando) return;
  const { nome, escolhas, original } = editando;
  if (salvar) {
    const salvas = lerAparencias();
    salvas[nome] = escolhas;
    salvarAparencias(salvas);
  } else {
    aplicarAparencia(nome, original);
  }
  editando = null;
  $("#personalizar").classList.add("escondido");
  atualizarTelasComAparencia();
}

$("#personalizar-grupos").addEventListener("click", e => {
  const b = e.target.closest(".opcao");
  if (!b || !editando) return;
  editando.escolhas[b.dataset.grupo] = b.dataset.opcao;
  desenharPersonalizar();
});
$("#personalizar-sortear").addEventListener("click", () => {
  for (const g of PERSONALIZACAO[editando.nome]) editando.escolhas[g.id] = g.opcoes[Math.floor(Math.random() * g.opcoes.length)].id;
  desenharPersonalizar();
});
$("#personalizar-padrao").addEventListener("click", () => {
  editando.escolhas = padraoDe(editando.nome);
  desenharPersonalizar();
});
$("#personalizar-pronto").addEventListener("click", () => fecharPersonalizar(true));
$("#personalizar-cancelar").addEventListener("click", () => fecharPersonalizar(false));
$("#personalizar").addEventListener("click", e => { if (e.target.id === "personalizar") fecharPersonalizar(false); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && editando) fecharPersonalizar(false); });

// botões "Mudar aparência" (na galeria e na seleção) chamam isto
document.addEventListener("click", e => {
  const b = e.target.closest("[data-personalizar]");
  if (!b) return;
  e.stopPropagation();
  abrirPersonalizar(b.dataset.personalizar);
}, true);
