"use strict";
// Heróis com proporções de adulto (uns 7,5 cabeças de altura) e acabamento de quadrinho:
// contorno escuro, sombra de um lado e luz do outro, traje com detalhes e efeito do elemento no corpo.
// Mantém as mesmas partes do desenho antigo (corpo, braco-frente/tras, perna-frente/tras, sombra),
// então todos os golpes e animações continuam funcionando.

const HEROIS = {
  Faísca:   { corpo: "normal", pele: "#d9a77f", cabelo: "#e2e8f0", penteado: "espetado", brilhoCabelo: "#fde047", olhos: "#fde047", brilhoOlhos: true, sobrancelha: "brava",
              traje: "#1e1b4b", traje2: "#312e81", faixa: "#facc15", luvas: "#facc15", botas: "#facc15", sola: "#1e1b4b", bota: true, capa: "#312e81", forro: "#facc15", emblema: "raio", fx: "faiscas" },
  Geleira:  { corpo: "fem", pele: "#f3dccf", cabelo: "#bae6fd", penteado: "longo", olhos: "#0ea5e9", brilhoOlhos: true, cilios: true,
              traje: "#e0f2fe", traje2: "#38bdf8", faixa: "#0284c7", luvas: "#38bdf8", botas: "#e0f2fe", sola: "#0369a1", bota: true, capa: "#bae6fd", forro: "#38bdf8", ombreira: "#7dd3fc", coroa: "gelo", emblema: "floco", fx: "gelo" },
  Brasa:    { corpo: "forte", pele: "#8d5524", cabelo: "#f97316", penteado: "chamas", olhos: "#fde047", brilhoOlhos: true, sobrancelha: "brava",
              traje: "#1c1917", traje2: "#292524", faixa: "#f97316", semManga: true, luvas: "#292524", luvaCurta: true, botas: "#292524", sola: "#0c0a09", bota: true, emblema: "chama", fx: "lava" },
  Ventania: { corpo: "fem", pele: "#e8b48a", cabelo: "#f0fdfa", penteado: "longo", olhos: "#14b8a6", brilhoOlhos: true, cilios: true,
              traje: "#0f766e", traje2: "#134e4a", faixa: "#5eead4", luvas: "#134e4a", botas: "#134e4a", sola: "#042f2e", bota: true, cachecol: "#f0fdfa", emblema: "espiral", fx: "vento" },
  Gaia:     { corpo: "fem", pele: "#a46a3d", cabelo: "#3f2a14", penteado: "tranca", olhos: "#65a30d", cilios: true,
              traje: "#3f6212", traje2: "#78350f", faixa: "#a3e635", luvas: "#78350f", luvaCurta: true, botas: "#57341b", sola: "#1c1007", bota: true, ombreira: "#65a30d", folhas: true, emblema: "folha", fx: "folhas" },
  Maré:     { corpo: "forte", pele: "#c68642", cabelo: "#0c4a6e", penteado: "molhado", olhos: "#38bdf8", brilhoOlhos: true, sobrancelha: "brava",
              traje: "#0c4a6e", traje2: "#075985", faixa: "#38bdf8", luvas: "#e0f2fe", botas: "#e0f2fe", sola: "#0369a1", bota: true, capa: "#0369a1", forro: "#7dd3fc", emblema: "onda", fx: "agua" },
  Caldeira: { corpo: "forte", pele: "#f1c9a5", cabelo: "#57534e", penteado: "curto", olhos: "#78350f", barba: true, sobrancelha: "brava",
              traje: "#44403c", traje2: "#78350f", colete: "#78350f", faixa: "#f59e0b", luvas: "#c2410c", luvaGrande: true, botas: "#1c1917", sola: "#0c0a09", bota: true, oculos: true, emblema: "engrenagem", fx: "vapor" },
  Gosma:    { corpo: "normal", pele: "#8bc34a", cabelo: "#365314", penteado: "moicano", olhos: "#facc15", brilhoOlhos: true, sobrancelha: "brava",
              traje: "#1a2e05", traje2: "#3f6212", faixa: "#a3e635", luvas: "#3f6212", botas: "#3f6212", sola: "#1a2e05", bota: true, emblema: "gota", fx: "gosma" },
  Fuligem:  { corpo: "normal", pele: "#9ca3af", cabelo: "#111827", penteado: "capuz", capuz: "#1f2937", mascara: "#111827", olhos: "#f97316", brilhoOlhos: true, sobrancelha: "brava",
              traje: "#111827", traje2: "#1f2937", faixa: "#4b5563", luvas: "#030712", botas: "#030712", sola: "#000", bota: true, cachecol: "#4b5563", emblema: "nenhum", fx: "fumaca" },
  Lunar:    { corpo: "fem", pele: "#fdf1e0", cabelo: "#e0e7ff", penteado: "longo", olhos: "#6366f1", brilhoOlhos: true, cilios: true,
              traje: "#312e81", traje2: "#1e1b4b", faixa: "#c7d2fe", luvas: "#c7d2fe", botas: "#c7d2fe", sola: "#312e81", bota: true, capa: "#1e1b4b", forro: "#818cf8", coroa: "lua", emblema: "lua", fx: "estrelas" },
  Rochedo:  { corpo: "forte", pele: "#8a817c", cabelo: "#57534e", penteado: "pedra", olhos: "#f97316", brilhoOlhos: true, sobrancelha: "brava",
              traje: "#292524", traje2: "#44403c", faixa: "#f97316", semManga: true, semCamisa: true, luvas: "#57534e", luvaCurta: true, botas: "#1c1917", sola: "#0c0a09", bota: true, emblema: "nenhum", fx: "rachaduras" },
};

// tipos de corpo (meias-larguras a partir do centro): ombro, peito, cintura, quadril, braço, coxa
const CORPOS = {
  normal: { o: 13.5, p: 12, c: 8.6, q: 10.2, w: 3.1, coxa: 5.4 },
  fem:    { o: 11.2, p: 10.4, c: 7, q: 10.4, w: 2.6, coxa: 5.2 },
  forte:  { o: 16.5, p: 14.8, c: 10.2, q: 11.2, w: 4.1, coxa: 6.2 },
};

const CX = 50; // centro do corpo
const SEM_LINHA = ' stroke="none"';

// degradês próprios dos heróis (luz quente da frente/direita, sombra fria atrás/esquerda)
const DEFS_HEROIS = `
  <linearGradient id="hr-lado" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#05060f" stop-opacity=".55"/><stop offset=".42" stop-color="#05060f" stop-opacity=".05"/>
    <stop offset=".7" stop-color="#fff" stop-opacity=".1"/><stop offset=".9" stop-color="#ffe7c2" stop-opacity=".28"/><stop offset="1" stop-color="#05060f" stop-opacity=".15"/>
  </linearGradient>
  <linearGradient id="hr-cima" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fff" stop-opacity=".14"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#05060f" stop-opacity=".35"/>
  </linearGradient>
  <radialGradient id="hr-rosto" cx=".68" cy=".42" r=".75">
    <stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/>
    <stop offset=".78" stop-color="#05060f" stop-opacity=".18"/><stop offset="1" stop-color="#05060f" stop-opacity=".45"/>
  </radialGradient>
  <radialGradient id="hr-brilho" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".3" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="hr-chama" x1="0" y1="1" x2="0" y2="0">
    <stop offset="0" stop-color="#fef08a"/><stop offset=".35" stop-color="#fb923c"/><stop offset=".75" stop-color="#ea580c"/><stop offset="1" stop-color="#7f1d1d" stop-opacity=".6"/>
  </linearGradient>
  <linearGradient id="hr-gelo" x1="0" y1="0" x2=".6" y2="1">
    <stop offset="0" stop-color="#f0f9ff"/><stop offset=".5" stop-color="#7dd3fc"/><stop offset="1" stop-color="#0369a1"/>
  </linearGradient>`;
if (typeof document !== "undefined" && document.body) {
  document.body.insertAdjacentHTML("afterbegin", `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${DEFS_HEROIS}</defs></svg>`);
}

// a mesma forma, pintada só com luz e sombra por cima (sem contorno)
const sombreado = (d, grad = "hr-lado") => `<path d="${d}" fill="url(#${grad})"${SEM_LINHA}/>`;
const forma = (d, cor, extra = "") => `<path d="${d}" fill="${cor}"${extra}/>`;

// ---------- partes do corpo ----------
function tronco(b) {
  return `M${CX - b.o} 30.5 Q${CX - b.o + 3} 27.3 ${CX} 26.9 Q${CX + b.o - 3} 27.3 ${CX + b.o} 30.5 ` +
    `Q${CX + b.o + 1.2} 35 ${CX + b.p} 41 Q${CX + b.c + 1.6} 48 ${CX + b.c} 54 Q${CX + b.q} 58 ${CX + b.q} 64 ` +
    `L${CX - b.q} 64 Q${CX - b.q} 58 ${CX - b.c} 54 Q${CX - b.c - 1.6} 48 ${CX - b.p} 41 Q${CX - b.o - 1.2} 35 ${CX - b.o} 30.5 Z`;
}

function perna(classe, hx, b, h, ang = 0) {
  const k = b.coxa;
  const d = `M${hx - k} 60 L${hx + k} 60 Q${hx + k + 0.6} 76 ${hx + 3.4} 93 Q${hx + 4.7} 100 ${hx + 3.1} 110 L${hx + 2.4} 120 ` +
    `L${hx - 2.4} 120 L${hx - 3} 110 Q${hx - 4.5} 100 ${hx - 3.3} 93 Q${hx - k - 0.4} 76 ${hx - k} 60 Z`;
  const topo = h.bota ? 103.5 : 116;
  const bota = `M${hx - 3.6} ${topo} L${hx + 3.8} ${topo} L${hx + 3.3} 119.4 Q${hx + 9.6} 120.4 ${hx + 10.6} 124.2 L${hx + 10.4} 126 L${hx - 3.7} 126 Z`;
  const sola = `M${hx - 3.7} 124.4 L${hx + 10.5} 124.4 L${hx + 10.4} 126 L${hx - 3.7} 126 Z`;
  // faixa lateral do traje e joelheira
  const faixa = h.faixa ? `<path d="M${hx + k - 1.4} 61 Q${hx + k - 0.6} 77 ${hx + 2.4} 93 Q${hx + 3.6} 99 ${hx + 2.2} 104" stroke="${h.faixa}" stroke-width="1.1" fill="none" opacity=".9"/>` : "";
  const joelho = `<path d="M${hx - 2.6} 91 Q${hx + 0.6} 89.4 ${hx + 3.6} 91.4" stroke="#05060f" stroke-opacity=".35" stroke-width=".6" fill="none"/>`;
  return `<g class="perna ${classe}" style="transform-box:view-box;transform-origin:${hx}px 61px"><g transform="rotate(${ang} ${hx} 61)">
    ${forma(d, h.traje)}${sombreado(d)}${sombreado(d, "hr-cima")}
    <g stroke="none">${faixa}${joelho}</g>
    <g transform="rotate(${-ang} ${hx} 120)">${forma(bota, h.botas)}${sombreado(bota)}
    ${forma(sola, h.sola || "#111")}
    ${h.bota ? `<path d="M${hx - 3.6} ${topo + 1.6} L${hx + 3.8} ${topo + 1.6}" stroke="${tom(h.botas, 0.35)}" stroke-width=".8"/>` : ""}</g>
  </g></g>`;
}

function braco(classe, sx, b, h, frente, ang = 0) {
  const w = b.w;
  // braço em duas partes: o antebraço dobra no cotovelo (punho em guarda) e estica na hora do golpe
  const ombro = `M${sx - w} 29.4 Q${sx} 26.6 ${sx + w + 0.4} 29.8 Q${sx + w + 0.9} 38 ${sx + w - 0.4} 46 Q${sx} 49 ${sx - w + 0.2} 46 Q${sx - w - 0.8} 38 ${sx - w} 29.4 Z`;
  const ante = `M${sx - w + 0.2} 45.4 Q${sx} 43 ${sx + w - 0.4} 45.4 Q${sx + w - 0.2} 54 ${sx + w - 1.1} 61 L${sx - w + 1.1} 61 Q${sx - w + 0.3} 54 ${sx - w + 0.2} 45.4 Z`;
  const corBraco = h.semManga ? h.pele : h.traje;
  const cor = frente ? corBraco : tom(corBraco, -0.18);
  // luva (do punho até o meio do antebraço, ou só a mão)
  const topoLuva = h.luvaGrande ? 47 : h.luvaCurta ? 57.5 : 52;
  const larg = h.luvaGrande ? 1.3 : 0.5;
  const luva = `M${sx - w + 0.2 - larg} ${topoLuva} L${sx + w - 0.3 + larg} ${topoLuva} L${sx + w - 1.1 + larg * 0.6} 61.2 L${sx - w + 1.1 - larg * 0.6} 61.2 Z`;
  const mao = `<ellipse cx="${sx + 0.3}" cy="64" rx="${(w * 0.8 + 0.4).toFixed(2)}" ry="3.5" fill="${h.luvaCurta ? h.pele : h.luvas}"/>
    <path d="M${sx - w * 0.5} 63 Q${sx + 0.4} 62 ${sx + w * 0.7} 63.2" stroke="#05060f" stroke-opacity=".4" stroke-width=".5" fill="none"/>`;
  const om = `M${sx - w - 1.6} 32 Q${sx - w - 1} 25.6 ${sx + 0.4} 25.4 Q${sx + w + 2} 25.8 ${sx + w + 2.2} 32 Q${sx} 29.6 ${sx - w - 1.6} 32 Z`;
  const ombreira = h.ombreira ? forma(om, h.ombreira) + sombreado(om) : "";
  const faixa = h.faixa && !h.semManga ? `<path d="M${sx + w - 0.6} 31 Q${sx + w + 0.2} 39 ${sx + w - 0.9} 46" stroke="${h.faixa}" stroke-width=".9" fill="none" stroke-linecap="round"/>` : "";
  const musculo = h.semManga ? `<path d="M${sx - w * 0.3} 36 Q${sx + w * 0.8} 39 ${sx - w * 0.2} 44" stroke="#05060f" stroke-opacity=".28" stroke-width=".6" fill="none"/>` : "";
  return `<g class="braco ${classe}" style="transform-box:view-box;transform-origin:${sx}px 30px"><g transform="rotate(${ang} ${sx} 30)">
    <g class="antebraco" style="transform-box:view-box;transform-origin:${sx}px 46px">
      ${forma(ante, cor)}${sombreado(ante)}
      <g stroke="none">${efeitoBraco(h, sx, w)}</g>
      ${forma(luva, h.luvas)}${sombreado(luva)}
      ${mao}
    </g>
    ${forma(ombro, cor)}${sombreado(ombro)}
    <g stroke="none">${faixa}${musculo}</g>
  </g>${ombreira}</g>`;
}

// ---------- cabeça ----------
const ROSTO = "M44.6 14.2 Q44.4 7.6 51 7.3 Q57.6 7.3 58.4 13.6 Q59.3 15.6 58.8 17.6 L59.5 18.7 L58.6 19.3 Q58.2 22.3 55.4 23.6 Q52.6 24.6 49.6 23.4 Q46.6 21.8 45.6 18.6 Q44.7 16.8 44.6 14.2 Z";

function olho(x, w, cor, brilho) {
  return `<path d="M${x - w} 15.35 Q${x} 14.15 ${x + w} 15.1 Q${x} 16.25 ${x - w} 15.35 Z" fill="${brilho ? tom(cor, 0.75) : "#f8fafc"}"/>
    <circle cx="${x + 0.25}" cy="15.25" r=".62" fill="${cor}"/>${brilho ? `<circle cx="${x + 0.25}" cy="15.25" r="2.4" fill="${cor}" opacity=".35"/>` : `<circle cx="${x + 0.25}" cy="15.25" r=".26" fill="#05060f"/>`}`;
}

function rosto(h) {
  const bravo = h.sobrancelha === "brava";
  const sobr = bravo
    ? `<path d="M50 12.9 L53.6 13.9 M55 13.8 L58.2 12.6" stroke="${tom(h.cabelo, -0.45)}" stroke-width=".85" stroke-linecap="round"/>`
    : `<path d="M50.2 13.4 Q51.9 12.5 53.5 13.1 M55.1 13.1 Q56.6 12.3 58.1 13" stroke="${tom(h.cabelo, -0.45)}" stroke-width=".7" fill="none" stroke-linecap="round"/>`;
  const cilios = h.cilios ? `<path d="M50.2 14.9 L49.6 14.3 M58.2 14.8 L58.8 14.2" stroke="#05060f" stroke-width=".45"/>` : "";
  const boca = h.mascara ? "" : `<path d="M54.6 21 Q56 21.5 57.4 20.8" stroke="${tom(h.pele, -0.5)}" stroke-width=".55" fill="none" stroke-linecap="round"/>`;
  const nariz = h.mascara ? "" : `<path d="M57.2 15.9 Q58.9 18.1 58.5 18.7 Q57.8 19.1 57.1 18.8" stroke="${tom(h.pele, -0.4)}" stroke-width=".45" fill="none"/>`;
  return `<g stroke="none">${olho(51.9, 1.25, h.olhos, h.brilhoOlhos)}${olho(56.3, 1.45, h.olhos, h.brilhoOlhos)}${sobr}${cilios}${nariz}${boca}</g>`;
}

const CABELOS = {
  curto: { frente: "M44.4 15.5 Q43.6 6.4 51.2 5.8 Q58.6 5.6 59.4 12.4 Q57 9.6 53 10.4 Q49.8 11 48.6 14 Q47.6 12.6 46.6 13.4 Q45.6 14.4 45.8 17 Z" },
  espetado: { frente: "M44.6 16 L40.6 11.6 L44.4 10.6 L42 5 L47.2 7.2 L47.8 1.2 L51.8 5.8 L55.2 0.8 L56.2 6.2 L61.4 4.2 L59.2 8.8 L63 10.4 L59.2 12.4 Q56.4 9.8 52.4 10.6 Q49.4 11.3 48.2 14.6 Q47 13 46.2 14 Z" },
  longo: {
    tras: "M44.2 12 Q42.4 6.4 50.6 5.4 Q57.6 5.2 59 11 Q56 9 52 9.8 L49.8 22 Q49.6 33 47 43 Q42.6 46 38.2 43.6 Q41.6 36 41.6 28 Q41 19 44.2 12 Z",
    frente: "M44.6 15.8 Q43.4 6.6 51 6 Q58.6 5.8 59.4 12.8 Q55.6 9.2 52 11.2 Q50.2 12.4 49.4 15.2 Q48.2 13.2 46.8 13.8 Q45.6 15 45.8 19.6 Z",
  },
  tranca: { frente: "M44.4 15.5 Q43.6 6.4 51.2 5.8 Q58.6 5.6 59.4 12.4 Q56.4 9.2 52.6 10 Q49.4 10.8 48.4 14 Q47.4 12.6 46.4 13.4 Q45.4 14.6 45.6 17.4 Z" },
  molhado: { frente: "M44.6 15.4 Q43 7.4 50.4 6.2 Q57 5.4 59 10.6 Q55.6 8.4 51.6 9.2 Q47.6 10 47.4 14.8 Q46.4 12.8 45.4 13.6 Z", tras: "M44.8 11 Q42 16 43.2 23.4 L47 21.4 Z" },
  moicano: { frente: "M46.6 10.4 Q47.4 1.4 52.4 0.6 Q56.4 1.6 58.4 7.6 Q55.4 6.4 52.8 7.2 Q50 8 49.4 11.4 Z" },
  chamas: { frente: "M44.8 15 Q40.6 8.8 44 2.6 Q45.6 7.2 47.6 7 Q46.2 1 51 -4 Q51.8 2.8 54.4 4 Q55.6 -0.8 60 -1.4 Q57.6 3.8 60 7.6 Q63.2 10.8 59.2 14.4 Q56 9.8 52 10.6 Q48.6 11.4 47.8 15 Z" },
};

function cabeca(h) {
  const pele = h.pele;
  let tras = "", frente = "", extra = "";
  const cab = CABELOS[h.penteado];
  if (cab && cab.tras) tras = forma(cab.tras, tom(h.cabelo, -0.15)) + sombreado(cab.tras);

  if (h.penteado === "chamas") {
    frente = `<g class="chama-viva">${forma(CABELOS.chamas.frente, "url(#hr-chama)")}
      <path d="M48.4 12 Q47 7 49.6 3.4 Q50.4 7 52.2 7.6 Q53.6 4 56.4 3.2 Q55.4 6.8 57.8 10.2 Q54.4 8.8 51.4 9.8 Z" fill="#fef9c3" opacity=".85"${SEM_LINHA}/></g>`;
  } else if (h.penteado === "capuz") {
    tras = `<path d="M43 19.4 Q41.2 5.6 51 4.2 Q60.8 3.8 61.6 13.4 Q61.8 16.4 60.4 17.8 Q59.6 26 52 27.6 Q45 27.4 43 19.4 Z" fill="${h.capuz}"/>`;
    frente = `<path d="M43 19.4 Q41.2 5.6 51 4.2 Q60.8 3.8 61.6 13.4 Q61.8 16.4 60.4 17.8 L58.8 13.6 Q57.4 9.4 51.6 9.4 Q46.6 9.8 46.4 16 Q46.4 21.6 49 25.6 Q44.6 24.8 43 19.4 Z" fill="${h.capuz}"/>` +
      sombreado("M43 19.4 Q41.2 5.6 51 4.2 Q60.8 3.8 61.6 13.4 Q61.8 16.4 60.4 17.8 L58.8 13.6 Q57.4 9.4 51.6 9.4 Q46.6 9.8 46.4 16 Q46.4 21.6 49 25.6 Q44.6 24.8 43 19.4 Z");
  } else if (h.penteado === "pedra") {
    extra = `<g stroke="none" fill="none"><path d="M47 9.4 L49.6 12 L48.6 14.6 M55.6 8 L54 10.6 L56.2 12.4" stroke="#44403c" stroke-width=".55"/>
      <path d="M46 18 L48 19.6 M52.6 23.4 L53.4 21.4" stroke="#44403c" stroke-width=".5"/></g>`;
  } else if (cab) {
    frente = forma(cab.frente, h.cabelo) + sombreado(cab.frente, "hr-lado") +
      `<path d="${cab.frente}" fill="none" stroke="${tom(h.cabelo, 0.45)}" stroke-width=".5" stroke-opacity=".5" stroke-dasharray="2 3"/>`;
    if (h.brilhoCabelo) frente = `<g class="luz-pisca" style="filter:drop-shadow(0 0 1.2px ${h.brilhoCabelo})">${frente}</g>`;
  }
  if (h.penteado === "tranca") {
    let tranca = "";
    for (let i = 0; i < 9; i++) {
      const t = i / 8, x = 45.4 - t * 6.4 + Math.sin(i * 1.3) * 0.5, y = 16 + t * 30;
      tranca += `<ellipse cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" rx="${(2.3 - t * 0.7).toFixed(2)}" ry="2.2" fill="${i % 2 ? tom(h.cabelo, 0.12) : h.cabelo}" transform="rotate(${(20 - i * 2).toFixed(0)} ${x.toFixed(2)} ${y.toFixed(2)})"/>`;
    }
    tras += tranca + `<circle cx="38.8" cy="48.6" r="1.3" fill="${h.faixa}"/>`;
  }
  if (h.penteado === "moicano") {
    extra += `<g class="gosma-pinga"${SEM_LINHA}><path d="M51.6 6.4 Q51.2 9.6 52 10.6 Q52.9 9.6 52.4 6.4 Z" fill="#a3e635"/></g>`;
  }

  let acessorio = "";
  if (h.coroa === "gelo") {
    acessorio = `<path d="M46 8.6 L45.6 3 L48.2 6.6 L49.6 0.4 L51.6 6 L54 1.6 L54.8 6.4 L57.8 3.2 L57.4 8.4 Q52 6.6 46 8.6 Z" fill="url(#hr-gelo)" stroke="#0369a1" stroke-width=".5"/>`;
  } else if (h.coroa === "lua") {
    acessorio = `<path d="M46.4 9.6 Q52 7.4 57.8 9.2" stroke="#fde68a" stroke-width=".8" fill="none"/>
      <path d="M52.6 4.2 A3 3 0 1 0 55 9 A2.3 2.3 0 1 1 52.6 4.2 Z" fill="#fde68a" stroke="#a16207" stroke-width=".4"/>`;
  }
  if (h.oculos) {
    acessorio += `<path d="M44.6 10.4 Q52 8.2 59.4 9.6" stroke="#292524" stroke-width="1.4" fill="none"/>
      <circle cx="50.4" cy="9.4" r="2" fill="#c2410c" stroke="#292524" stroke-width=".5"/><circle cx="50.4" cy="9.4" r="1.2" fill="#fbbf24" opacity=".8"/>
      <circle cx="55.6" cy="9.2" r="2" fill="#c2410c" stroke="#292524" stroke-width=".5"/><circle cx="55.6" cy="9.2" r="1.2" fill="#fbbf24" opacity=".8"/>`;
  }
  const barba = h.barba ? forma("M47.4 19.4 Q48.6 25 54.4 25 Q58.4 24 58.8 19.4 Q56.2 21.6 53.4 21.6 Q50 21.4 47.4 19.4 Z", h.cabelo) + `<path d="M53.4 21.8 Q55.6 22.6 57.2 21.4" stroke="${tom(h.cabelo, -0.4)}" stroke-width=".5" fill="none"/>` : "";
  const mascara = h.mascara ? forma("M45.6 17.4 Q52 19.2 59.3 17.6 L58.6 19.3 Q58.2 22.3 55.4 23.6 Q52.6 24.6 49.6 23.4 Q46.6 21.8 45.6 17.4 Z", h.mascara) : "";
  const orelha = h.penteado === "capuz" ? "" : `<ellipse cx="47.2" cy="16.2" rx="1.2" ry="2" fill="${tom(pele, -0.2)}"/>`;

  return `${tras}
    <path d="M${CX - 2.6} 21 L${CX + 2.8} 21 L${CX + 3.3} 28.6 L${CX - 3} 28.6 Z" fill="${tom(pele, -0.15)}"/>
    ${forma(ROSTO, pele)}${sombreado(ROSTO, "hr-rosto")}
    <path d="M47 21.4 Q51.6 25.4 57.6 21.6" stroke="#05060f" stroke-opacity=".18" stroke-width="1.2" fill="none"/>
    ${orelha}${barba}${mascara}${rosto(h)}${extra}${frente}${acessorio}`;
}

// ---------- detalhes do traje ----------
const EMBLEMAS = {
  raio: c => `<path d="M51.4 33.4 L48.6 38.6 L51 38.6 L49.6 43 L53.6 37.2 L51.2 37.2 L52.8 33.4 Z" fill="${c}"/>`,
  floco: c => `<g stroke="${c}" stroke-width=".7" stroke-linecap="round"><path d="M51 34 V42 M47.6 36 L54.4 40 M47.6 40 L54.4 36"/></g>`,
  chama: c => `<path d="M51 33.6 Q54.6 37.4 53.6 40.6 Q52.8 43 51 43 Q48.4 43 48.2 40.4 Q48 38.2 49.6 36.6 Q49.8 38.6 50.8 38.6 Q50 36 51 33.6 Z" fill="${c}"/>`,
  espiral: c => `<path d="M51 38 m0 -.8 a.8 .8 0 1 1 -.8 .8 a1.8 1.8 0 1 1 1.8 1.8 a2.9 2.9 0 1 1 -2.9 -2.9 a4 4 0 1 1 4 4" stroke="${c}" stroke-width=".7" fill="none"/>`,
  folha: c => `<path d="M48 42 Q47.4 35 54.4 34 Q54.2 41 48 42 Z M48.4 41.6 L53.4 35" fill="${c}" stroke="${tom(c, -0.4)}" stroke-width=".4"/>`,
  onda: c => `<path d="M46.8 40 Q48.4 36.4 50.4 38.4 Q52.2 40.2 53.6 37 Q54.6 35 55.4 36.8 M46.8 42.4 Q48.4 39.2 50.4 41 Q52.2 42.6 53.6 39.8" stroke="${c}" stroke-width=".8" fill="none" stroke-linecap="round"/>`,
  engrenagem: c => `<circle cx="51" cy="38" r="2.6" fill="none" stroke="${c}" stroke-width="1.4" stroke-dasharray="1 .7"/><circle cx="51" cy="38" r="1" fill="${c}"/>`,
  gota: c => `<path d="M51 33.4 Q54.4 38.4 54.2 40 A3.2 3.2 0 0 1 47.8 40 Q47.6 38.4 51 33.4 Z" fill="${c}"/>`,
  lua: c => `<path d="M50 33.8 A4.2 4.2 0 1 0 54.6 40.4 A3.3 3.3 0 1 1 50 33.8 Z" fill="${c}"/>`,
  nenhum: () => "",
};

function detalhesTronco(h, b) {
  const t = tronco(b);
  let s = "";
  if (h.semCamisa) {
    // peito à mostra (pedra): placas e rachaduras que brilham
    s += `<g stroke="none"><path d="M${CX - 9} 38.6 Q${CX - 4.5} 42.4 ${CX} 39.6 Q${CX + 4.5} 42.4 ${CX + 9} 38.6" stroke="#44403c" stroke-width=".7" fill="none"/>
      <path d="M${CX} 41 V55 M${CX - 4.4} 46 H${CX + 4.4} M${CX - 4} 50.4 H${CX + 4}" stroke="#44403c" stroke-width=".6" fill="none"/></g>`;
  } else if (h.corpo === "forte") {
    s += `<path d="M${CX - 9} 38.6 Q${CX - 4.5} 42 ${CX} 39.4 Q${CX + 4.5} 42 ${CX + 9} 38.6 M${CX} 41.4 V54" stroke="#05060f" stroke-opacity=".35" stroke-width=".6" fill="none"/>`;
  } else if (h.corpo === "fem") {
    s += `<path d="M${CX - 7} 36.6 Q${CX - 3.6} 41.2 ${CX} 38.6 Q${CX + 3.6} 41.2 ${CX + 7} 36.6" stroke="#05060f" stroke-opacity=".3" stroke-width=".6" fill="none"/>`;
  }
  if (h.semManga && !h.semCamisa) {
    // regata: ombros e axilas à mostra
    s += `<path d="M${CX - b.o} 30.5 Q${CX - b.o + 3} 27.3 ${CX - 4.6} 27.2 Q${CX - 5.4} 33 ${CX - b.p + 2} 38 L${CX - b.p} 41 Q${CX - b.o - 1.2} 35 ${CX - b.o} 30.5 Z" fill="${h.pele}"/>
      <path d="M${CX + b.o} 30.5 Q${CX + b.o - 3} 27.3 ${CX + 4.6} 27.2 Q${CX + 5.4} 33 ${CX + b.p - 2} 38 L${CX + b.p} 41 Q${CX + b.o + 1.2} 35 ${CX + b.o} 30.5 Z" fill="${h.pele}"/>`;
  }
  if (h.colete) {
    s += `<path d="M${CX - b.p + 0.6} 33 Q${CX - 4} 31 ${CX - 2.2} 36 L${CX - 1.2} 60 L${CX - b.q + 0.4} 61 Q${CX - b.c} 50 ${CX - b.p + 0.6} 33 Z" fill="${h.colete}"/>
      <path d="M${CX + b.p - 0.6} 33 Q${CX + 4} 31 ${CX + 2.2} 36 L${CX + 1.2} 60 L${CX + b.q - 0.4} 61 Q${CX + b.c} 50 ${CX + b.p - 0.6} 33 Z" fill="${h.colete}"/>
      <g stroke="none" fill="#fbbf24"><circle cx="${CX + 2.8}" cy="42" r=".6"/><circle cx="${CX + 2.6}" cy="47" r=".6"/><circle cx="${CX + 2.4}" cy="52" r=".6"/></g>`;
  }
  // faixa em V no peito e cinto
  if (h.faixa && !h.semCamisa && !h.colete) {
    s += `<path d="M${CX - b.o + 1.6} 30 L${CX} 44.6 L${CX + b.o - 1.6} 30" stroke="${h.faixa}" stroke-width="1" fill="none" stroke-linejoin="round"/>`;
  }
  const cinto = `M${CX - b.c - 0.6} 56.4 Q${CX} 58 ${CX + b.c + 0.6} 56.4 L${CX + b.q - 0.2} 60.6 Q${CX} 62.4 ${CX - b.q + 0.2} 60.6 Z`;
  s += forma(cinto, h.traje2) + `<rect x="${CX - 1.8}" y="57.2" width="3.6" height="3.4" rx=".6" fill="${h.faixa || "#a8a29e"}"/>`;
  s += `<g stroke="none">${(EMBLEMAS[h.emblema] || EMBLEMAS.nenhum)(h.faixa || "#fff")}</g>`;
  return s;
}

function efeitoBraco(h, sx, w) {
  switch (h.fx) {
    case "lava": return `<g class="brasa-pisca"><path d="M${sx - 1} 33 L${sx + 0.6} 37 L${sx - 0.6} 41 L${sx + 1} 45 M${sx + 0.4} 49 L${sx - 0.8} 53" stroke="#fb923c" stroke-width=".7" fill="none"/></g>`;
    case "rachaduras": return `<path d="M${sx - 1.2} 33 L${sx + 0.8} 37.4 L${sx - 0.4} 42 M${sx + 0.6} 48 L${sx - 1} 53" stroke="#f97316" stroke-width=".6" fill="none" class="brasa-pisca"/>`;
    default: return "";
  }
}

// efeito do elemento em volta do herói (por cima de tudo)
function aura(h, b) {
  const xm = CX + b.o + 1.4; // mão da frente
  switch (h.fx) {
    case "faiscas": return `<g class="raio-pisca" stroke="none"><path d="M${xm + 1} 58 L${xm + 4} 61 L${xm + 2.4} 62 L${xm + 5.4} 66.4 L${xm + 0.6} 62.6 L${xm + 2.2} 61.6 Z" fill="#fde047"/>
      <path d="M${CX - b.o - 2} 56 L${CX - b.o - 4.6} 60 L${CX - b.o - 3} 60.4 L${CX - b.o - 5.4} 64" stroke="#fef08a" stroke-width=".6" fill="none"/></g>`;
    case "gelo": return `<g class="luz-pisca" stroke="none" fill="#e0f2fe">${brilhoEstrela(xm + 2, 60, 1.6)}${brilhoEstrela(CX - 14, 46, 1.1)}${brilhoEstrela(CX + 8, 100, 1.3)}</g>`;
    case "vento": return `<g class="vento-gira" style="transform-origin:50px 121px" stroke="none" fill="none"><path d="M33 121 Q50 113 67 121" stroke="#ccfbf1" stroke-width="1" opacity=".6"/><path d="M36 124 Q52 128 66 123" stroke="#99f6e4" stroke-width=".8" opacity=".5"/></g>`;
    case "agua": return `<g class="agua-ondula" stroke="none" fill="none"><path d="M${xm - 3} 54 Q${xm + 4} 57 ${xm + 1} 62 Q${xm - 3} 66 ${xm + 3} 69" stroke="#7dd3fc" stroke-width="1" opacity=".75"/></g>`;
    case "vapor": return `<g class="vapor-sobe" fill="#fff" opacity=".55" stroke="none"><circle cx="${CX - b.o + 1}" cy="27" r="2.2"/><circle cx="${CX - b.o - 1}" cy="23.6" r="1.6"/><circle cx="${CX + b.o - 1}" cy="26.6" r="1.8"/></g>`;
    case "gosma": return `<g stroke="none"><path class="gosma-pinga" d="M${xm} 66 Q${xm - 0.6} 71 ${xm + 0.4} 72.6 Q${xm + 1.6} 71 ${xm + 1} 66 Z" fill="#a3e635"/>
      <ellipse cx="${CX + 6}" cy="125.2" rx="5" ry="1.1" fill="#84cc16" opacity=".7"/></g>`;
    case "fumaca": return `<g class="fumaca-sobe" fill="#6b7280" opacity=".55" stroke="none"><circle cx="${CX - 8}" cy="120" r="3"/><circle cx="${CX + 9}" cy="118" r="2.4"/><circle cx="${CX - 12}" cy="112" r="2"/></g>`;
    case "estrelas": return `<g class="luz-pisca" stroke="none" fill="#e0e7ff">${brilhoEstrela(CX - 15, 30, 1.2)}${brilhoEstrela(xm + 3, 54, 1.4)}${brilhoEstrela(CX + 14, 12, 1)}</g>`;
    case "folhas": return `<g stroke="none"><path d="M${CX - b.o - 2} 28 Q${CX - b.o - 6} 22 ${CX - b.o + 1} 21.4 Q${CX - b.o + 1.6} 26 ${CX - b.o - 2} 28 Z" fill="#65a30d"/>
      <path d="M${CX + b.o + 1} 27 Q${CX + b.o + 5.6} 21.6 ${CX + b.o - 1} 20.6 Q${CX + b.o - 2} 25 ${CX + b.o + 1} 27 Z" fill="#84cc16"/></g>`;
    case "lava": return `<g class="brasa-pisca" stroke="none"><circle cx="${CX - 12}" cy="16" r=".8" fill="#fb923c"/><circle cx="${CX + 13}" cy="8" r=".7" fill="#fde047"/><circle cx="${CX + 6}" cy="2" r=".6" fill="#f97316"/></g>`;
    default: return "";
  }
}

function capa(h, b) {
  if (!h.capa) return "";
  const d = `M${CX - b.o + 1} 28.6 Q${CX - b.o - 5} 52 ${CX - b.o - 13} 106 Q${CX - b.o - 6} 110 ${CX - b.o + 1} 106 Q${CX - 6} 111 ${CX + 1} 104 Q${CX + 2} 66 ${CX + b.o - 4} 28.6 Z`;
  return `<g class="capa-onda">${forma(d, h.capa)}${sombreado(d)}
    <path d="M${CX - b.o - 1} 44 Q${CX - b.o - 7} 74 ${CX - b.o - 9} 104 M${CX - 6} 50 Q${CX - 7} 80 ${CX - 6} 106" stroke="${tom(h.capa, -0.35)}" stroke-width=".8" fill="none"/>
    <path d="M${CX - b.o - 13} 106 Q${CX - b.o - 6} 110 ${CX - b.o + 1} 106" stroke="${h.forro || tom(h.capa, 0.3)}" stroke-width="1.4" fill="none"/></g>`;
}

function cachecol(h, b) {
  if (!h.cachecol) return { tras: "", frente: "" };
  return {
    tras: `<g class="capa-onda"><path d="M${CX - 4} 26 Q${CX - 16} 29 ${CX - 27} 25 Q${CX - 21} 31 ${CX - 30} 36 Q${CX - 14} 35 ${CX - 4} 30.6 Z" fill="${tom(h.cachecol, -0.12)}"/>${sombreado(`M${CX - 4} 26 Q${CX - 16} 29 ${CX - 27} 25 Q${CX - 21} 31 ${CX - 30} 36 Q${CX - 14} 35 ${CX - 4} 30.6 Z`)}</g>`,
    frente: `<path d="M${CX - 5.4} 24.6 Q${CX} 27.4 ${CX + 5.8} 24.4 L${CX + 6.4} 29 Q${CX} 31.6 ${CX - 6} 29 Z" fill="${h.cachecol}"/>${sombreado(`M${CX - 5.4} 24.6 Q${CX} 27.4 ${CX + 5.8} 24.4 L${CX + 6.4} 29 Q${CX} 31.6 ${CX - 6} 29 Z`)}`,
  };
}

function heroiSVG(n) {
  const base = HEROIS[n.nome];
  if (!base) return null;
  const h = { ...base, ...(n.visual || {}) };
  const b = CORPOS[h.corpo] || CORPOS.normal;
  const t = tronco(b);
  const cc = cachecol(h, b);
  const corTronco = h.semCamisa ? h.pele : h.traje;
  return `
<svg class="ninja heroi" viewBox="0 0 100 132" aria-hidden="true">
  <g class="sombra"><ellipse cx="50" cy="126" rx="24" ry="5" fill="rgba(0,0,0,.32)"/><ellipse cx="50" cy="126" rx="14" ry="2.6" fill="rgba(0,0,0,.6)"/></g>
  <g class="corpo" style="transform-box:view-box;transform-origin:50px 124px" stroke="#0a0a12" stroke-width=".7" stroke-linejoin="round" stroke-linecap="round">
    ${capa(h, b)}
    ${cc.tras}
    ${braco("braco-tras", CX - b.o + 2.6, b, h, false, -6)}
    ${perna("perna-tras", CX - 4.6, b, { ...h, traje: tom(h.traje, -0.15), botas: tom(h.botas, -0.15) }, 10)}
    ${perna("perna-frente", CX + 4.6, b, h, -8)}
    <path d="M${CX - b.q} 60 L${CX + b.q} 60 L${CX + b.q - 1.4} 67 Q${CX} 69.4 ${CX - b.q + 1.4} 67 Z" fill="${h.semCamisa ? h.traje : tom(h.traje, -0.08)}"/>
    ${forma(t, corTronco)}
    <g stroke="none">${detalhesTronco(h, b)}</g>
    ${sombreado(t)}${sombreado(t, "hr-cima")}
    ${cabeca(h)}
    ${cc.frente}
    ${braco("braco-frente", CX + b.o - 2.6, b, h, true, -10)}
    <g stroke="none">${aura(h, b)}</g>
  </g>
</svg>`;
}

// troca o desenho dos heróis atuais (os antigos continuam com o desenho de antes)
const bonecoSVGAntigo = bonecoSVG;
bonecoSVG = n => heroiSVG(n) || bonecoSVGAntigo(n);
