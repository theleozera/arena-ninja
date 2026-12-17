"use strict";
// Menu inicial, galeria de personagens e seleção do time.

const TIPOS = { corpo: "Corpo a corpo", distancia: "À distância", suporte: "Suporte" };
const CORES_PAPEL = { Ofensivo: "#ef4444", Defensivo: "#38bdf8", Controle: "#a78bfa", Suporte: "#4ade80", Equilibrado: "#f59e0b" };

// Texto do glossário (os efeitos com valor variam de golpe para golpe)
const GLOSSARIO = {
  imprecisao: "Diminui a chance de acertar (20% a 30%, depende do golpe).",
  enfraquecido: "Causa 20% menos dano.",
  defesaBaixa: "Recebe mais dano (20% a 30%, depende do golpe).",
  escudo: `Segura o dano antes da vida (20 a 25 HP, no máximo ${REGRAS.escudoMax}).`,
};

let escolhidos = [];
let rivalSorteado = null; // o time rival: 5 sorteados entre os que sobraram

function mostrarTela(nome) {
  document.querySelectorAll(".tela").forEach(t => t.classList.toggle("ativa", t.id === `tela-${nome}`));
  $("#fundo-menu").classList.toggle("escondido", nome === "jogo");
  if (nome !== "jogo" && typeof Som !== "undefined") Som.ambiente(false);
  $("#fim").classList.add("escondido");
  window.scrollTo(0, 0);
}

// encerra a luta em andamento (os timers pendentes conferem estado.id)
function abandonarLuta() {
  if (!estado) return;
  estado.acabou = true;
  estado.id = -1;
}

const papelHTML = p => {
  const papel = PAPEIS[p.nome];
  return `<span class="papel" style="--c:${CORES_PAPEL[papel]}">${papel}</span>`;
};
const figuraHTML = p => `<div class="carta-figura" style="--cor:${p.cor}">${bonecoSVG(p)}</div>`;

// ---------- Menu ----------

function montarMenu() {
  // cópia do cenário da arena com ids próprios (ids repetidos quebram os degradês quando um dos dois está escondido)
  $("#fundo-menu").innerHTML = $("#cenario").innerHTML
    .replace(/id="([^"]+)"/g, 'id="menu-$1"')
    .replace(/url\(#([^)]+)\)/g, "url(#menu-$1)");
  $("#menu-desfile").innerHTML = LUTADORES.map((p, i) =>
    `<div class="desfile-item" style="--cor:${p.cor};--i:${i}">${bonecoSVG(p)}<span>${p.nome}</span></div>`).join("");
}

// ---------- Personagens ----------

function golpeCartaHTML(g) {
  const tipo = g.area ? "Em área" : TIPOS[g.tipo];
  return `
    <li class="carta-golpe${g.ultimate ? " ultimate" : ""}">
      <div class="carta-golpe-topo">
        <span class="carta-golpe-icone">${g.icone}</span>
        <b>${g.nome}</b>
        ${g.ultimate ? `<span class="selo-ult">ULTIMATE</span>` : ""}
        <span class="tipo">${tipo}</span>
      </div>
      <ul>${descricaoGolpe(g).map((l, i) => `<li${i === 0 ? ' class="principal"' : ""}>${l}</li>`).join("")}</ul>
      ${g.desc ? `<p class="carta-golpe-desc">${g.desc}</p>` : ""}
    </li>`;
}

function montarGaleria() {
  $("#galeria").innerHTML = LUTADORES.map(p => `
    <article class="carta" style="--cor:${p.cor}">
      <div class="carta-cabeca">
        ${figuraHTML(p)}
        <div>
          <h3>${p.simbolo} ${p.nome}</h3>
          <p class="carta-titulo">${p.titulo}</p>
          ${papelHTML(p)}
          <p class="carta-vida">❤️ ${VIDA_MAX} de vida</p>
          ${PERSONALIZACAO[p.nome] ? `<button class="btn btn-secundario btn-aparencia" data-personalizar="${p.nome}">🎨 Mudar aparência</button>` : ""}
        </div>
      </div>
      <ul class="carta-golpes">${GOLPES[p.nome].map(golpeCartaHTML).join("")}</ul>
      ${PASSIVAS[p.nome] ? `<div class="carta-passiva"><b>${PASSIVAS[p.nome].icone} Passiva · ${PASSIVAS[p.nome].nome}</b><p>${PASSIVAS[p.nome].desc}</p></div>` : ""}
    </article>`).join("");

  $("#lista-efeitos").innerHTML = Object.entries(EFEITOS).map(([nome, d]) => `
    <div class="item-efeito" style="--c:${d.cor}">
      <span class="item-efeito-icone">${d.icone}</span>
      <div><b>${d.nome}</b>${d.bom ? ` <small class="bom">positivo</small>` : ""}
        <p>${GLOSSARIO[nome] || d.desc(0).replace(/^./, c => c.toUpperCase()) + "."}</p></div>
    </div>`).join("");

  $("#lista-regras").innerHTML = [
    `Todos começam com ${REGRAS.vidaMax} de vida.`,
    "A ordem da rodada alterna os times; quem está mais rápido joga antes e quem está lento, depois.",
    `Cura de no máximo ${REGRAS.curaMax} por habilidade, sem passar de ${REGRAS.vidaMax}.`,
    `Escudo de no máximo ${REGRAS.escudoMax}.`,
    `Sangramento, veneno e queimadura tiram ${REGRAS.danoPorTurno} de vida no começo de cada vez.`,
    "Efeitos iguais não acumulam: só renovam o tempo.",
    `A ultimate pode ser usada de novo depois de ${REGRAS.recargaUltimate} turnos.`,
    "Nenhum golpe derruba de uma vez quem está com a vida cheia.",
    "Quem acabou de perder a vez não pode ser atordoado de novo em seguida.",
    `Golpes em área causam ${Math.round(REGRAS.danoArea * 100)}% do dano nos alvos que não foram clicados.`,
  ].map(t => `<li>${t}</li>`).join("");
}

// ---------- Seleção ----------

function montarSelecao() {
  $("#grade-selecao").innerHTML = LUTADORES.map(p => `
    <button class="carta-sel" data-nome="${p.nome}" style="--cor:${p.cor}">
      <span class="sel-numero"></span>
      ${PERSONALIZACAO[p.nome] ? `<span class="sel-aparencia" role="button" tabindex="0" title="Mudar aparência" data-personalizar="${p.nome}">🎨</span>` : ""}
      ${figuraHTML(p)}
      <b>${p.nome}</b>
      ${papelHTML(p)}
      <span class="sel-golpes">${GOLPES[p.nome].map(g => `<span title="${g.nome}">${g.icone}</span>`).join("")}</span>
    </button>`).join("");
  atualizarSelecao();
}

function atualizarSelecao() {
  document.querySelectorAll(".carta-sel").forEach(b => {
    const i = escolhidos.indexOf(b.dataset.nome);
    b.classList.toggle("escolhido", i >= 0);
    b.classList.toggle("bloqueado", i < 0 && escolhidos.length >= 5);
    b.querySelector(".sel-numero").textContent = i >= 0 ? i + 1 : "";
  });
  const meu = escolhidos.map(n => LUTADORES.find(p => p.nome === n));
  if (escolhidos.length < 5) rivalSorteado = null;
  else if (!rivalSorteado || rivalSorteado.some(p => escolhidos.includes(p.nome)))
    rivalSorteado = embaralhar(LUTADORES.filter(p => !escolhidos.includes(p.nome))).slice(0, 5);
  const rival = rivalSorteado || [];
  const mini = p => `<div class="previa-item" style="--cor:${p.cor}" title="${p.nome}">${retratoSVG(p)}</div>`;
  const vazio = n => Array.from({ length: n }, () => `<div class="previa-item vazio">?</div>`).join("");
  $("#previa-azul").innerHTML = meu.map(mini).join("") + vazio(5 - meu.length);
  $("#previa-vermelho").innerHTML = rival.length ? rival.map(mini).join("") : vazio(5);
  $("#contador-time").textContent = `${escolhidos.length}/5`;
  $("#btn-lutar").disabled = escolhidos.length !== 5;
}

function comecarLuta() {
  const meu = escolhidos.map(n => LUTADORES.find(p => p.nome === n));
  const rival = rivalSorteado;
  mostrarTela("jogo");
  novaLuta(meu, rival);
}

// ---------- Eventos ----------

$("#btn-iniciar").addEventListener("click", () => { escolhidos = []; atualizarSelecao(); mostrarTela("selecao"); });
$("#btn-personagens").addEventListener("click", () => mostrarTela("personagens"));
document.querySelectorAll("[data-ir]").forEach(b => b.addEventListener("click", () => mostrarTela(b.dataset.ir)));

$("#grade-selecao").addEventListener("click", e => {
  const b = e.target.closest(".carta-sel");
  if (!b) return;
  const nome = b.dataset.nome;
  if (escolhidos.includes(nome)) escolhidos = escolhidos.filter(n => n !== nome);
  else if (escolhidos.length < 5) escolhidos.push(nome);
  atualizarSelecao();
});
$("#btn-sortear-time").addEventListener("click", () => {
  escolhidos = embaralhar(LUTADORES).slice(0, 5).map(p => p.nome);
  atualizarSelecao();
});
$("#btn-lutar").addEventListener("click", comecarLuta);

$("#reiniciar").addEventListener("click", () => novaLuta(...ultimosTimes));
$("#jogar-de-novo").addEventListener("click", () => novaLuta(...ultimosTimes));
$("#trocar-time").addEventListener("click", () => { abandonarLuta(); mostrarTela("selecao"); });
$("#btn-sair").addEventListener("click", () => { abandonarLuta(); mostrarTela("menu"); });

montarMenu();
montarGaleria();
montarSelecao();
mostrarTela("menu");
