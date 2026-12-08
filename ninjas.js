"use strict";

// Elenco original de 10 ninjas, estilo sombrio. Cada um é desenhado em SVG a partir destas características.
//  cabelo: espetado | baguncado | rabo | longo | curto | careca | capuz | coque | selvagem | moicano
//  olhos:  normal | brancos | oculos | tapa | brilho
//  extras: mascara, cachecol, colete, manto, detalhe (desenho dourado no manto), ombreira, regata + tatuagem,
//          marcaRosto, corvo, oni, faixa (bandana ninja), espada, cicatriz, grande, bandana (cor, p/ careca)
//  simbolo: kanji do clã mostrado no card
const NINJAS = [
  { nome: "Hayate",   titulo: "Dragão Escarlate",  simbolo: "龍", cor: "#ef4444", pele: "#e8c09a", cabelo: "moicano"  , corCabelo: "#52525b", roupa: "#18181b", calca: "#0a0a0a", olhos: "normal", mascara: "#0a0a0a", cachecol: "#991b1b", regata: true, tatuagem: "#dc2626", espada: true },
  { nome: "Yumi",     titulo: "Flor de Cerejeira", simbolo: "桜", cor: "#f472b6", pele: "#f7d9c4", cabelo: "rabo",      corCabelo: "#d4d4d8", roupa: "#1c0a0f", calca: "#0a0a0a", olhos: "normal", mascara: "#0a0a0a", regata: true, tatuagem: "#be123c" },
  { nome: "Tetsu",    titulo: "Serpente Dourada",  simbolo: "蛇", cor: "#eab308", pele: "#c98b5e", cabelo: "curto",     corCabelo: "#0a0a0a", roupa: "#0c0a09", calca: "#0a0a0a", olhos: "normal", manto: "#141110", detalhe: "#ca8a04", faixa: true, espada: true, cicatriz: true },
  { nome: "Kaito",    titulo: "Chama Rubra",       simbolo: "炎", cor: "#f97316", pele: "#f1c7a1", cabelo: "baguncado", corCabelo: "#dc2626", roupa: "#0c0a09", calca: "#0a0a0a", olhos: "normal", manto: "#1c1917", marcaRosto: "#b91c1c" },
  { nome: "Goro",     titulo: "Lobo Dourado",      simbolo: "狼", cor: "#f59e0b", pele: "#a86b45", cabelo: "longo",     corCabelo: "#0a0a0a", roupa: "#1c1917", calca: "#0c0a09", olhos: "normal", regata: true, tatuagem: "#d97706", grande: true },
  { nome: "Ren",      titulo: "Corvo Sombrio",     simbolo: "鴉", cor: "#a855f7", pele: "#d6b39a", cabelo: "capuz",     corCabelo: "#1e1b2e", roupa: "#0f0d17", calca: "#07060b", olhos: "brilho", mascara: "#0a0a0a", manto: "#1e1b2e", corvo: true },
  { nome: "Raiden",   titulo: "Trovão Negro",      simbolo: "雷", cor: "#facc15", pele: "#e8b48a", cabelo: "baguncado", corCabelo: "#111827", roupa: "#0a0a0a", calca: "#0a0a0a", olhos: "normal", colete: "#1f1f23", cachecol: "#facc15", ombreira: "#27272a", faixa: true },
  { nome: "Mizuki",   titulo: "Lótus Vermelha",    simbolo: "蓮", cor: "#fb7185", pele: "#f3d0b5", cabelo: "coque",     corCabelo: "#0a0a0a", roupa: "#1a0606", calca: "#0a0a0a", olhos: "normal", regata: true, tatuagem: "#b91c1c" },
  { nome: "Kurogane", titulo: "Máscara Oni",       simbolo: "鬼", cor: "#b91c1c", pele: "#d6b39a", cabelo: "longo"    , corCabelo: "#e5e7eb", roupa: "#111111", calca: "#0a0a0a", olhos: "normal", colete: "#27272a", ombreira: "#1f1f1f", oni: true, espada: true },
  { nome: "Daichi",   titulo: "Maré Azul",         simbolo: "水", cor: "#3b82f6", pele: "#c98b5e", cabelo: "selvagem",  corCabelo: "#0f172a", roupa: "#0b1220", calca: "#050a14", olhos: "normal", regata: true, tatuagem: "#3b82f6" },
];

// Mistura uma cor com preto (q<0) ou branco (q>0)
function tom(hex, q) {
  const n = parseInt(hex.slice(1), 16);
  let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const alvo = q < 0 ? 0 : 255, k = Math.abs(q);
  r = Math.round(r + (alvo - r) * k);
  g = Math.round(g + (alvo - g) * k);
  b = Math.round(b + (alvo - b) * k);
  return `rgb(${r},${g},${b})`;
}

const CABELO = {
  espetado: {
    frente: "M31 36 L26 22 L36 25 L34 9 L45 18 L50 3 L56 17 L67 8 L64 22 L75 21 L68 31 L69 35 Q50 27 31 36 Z",
  },
  baguncado: {
    frente: "M31 38 L27 27 Q29 12 47 12 Q58 5 69 12 L79 9 L73 20 L78 27 L69 28 L69 33 Q50 26 31 38 Z",
  },
  rabo: {
    tras: "M35 25 Q14 26 10 50 Q20 42 33 36 Z",
    frente: "M32 35 Q31 18 50 17 Q69 17 69 33 Q52 26 32 35 Z",
  },
  longo: {
    tras: "M34 26 Q22 50 28 82 L42 80 Q36 54 40 34 Z",
    frente: "M32 35 Q31 18 50 17 Q69 17 69 33 L69 44 Q66 32 58 29 Q44 28 32 35 Z",
  },
  curto: {
    frente: "M30 52 L30 36 Q29 16 50 16 Q71 16 70 36 L70 47 L66 47 L66 31 Q50 27 37 32 L37 52 Z",
  },
  careca: {},
  capuz: {
    tras: "M27 52 Q22 12 50 12 Q78 12 73 52 L67 60 L33 60 Z",
    frente: "M31 34 Q31 14 50 14 Q69 14 70 34 Q60 25 50 25 Q40 25 31 34 Z",
  },
  coque: {
    tras: "M31 18 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0 Z M55 15 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0 Z",
    frente: "M32 35 Q31 18 50 17 Q69 17 69 33 Q52 27 32 35 Z",
  },
  selvagem: {
    tras: "M30 46 L20 40 L28 33 L18 25 L31 22 L28 9 L41 16 L47 3 L55 15 L66 6 L65 19 L78 17 L71 28 L74 36 L66 36 L34 38 Z",
    frente: "M32 34 Q31 18 50 17 Q69 17 69 32 Q50 26 32 34 Z",
  },
  moicano: {
    frente: "M44 22 L45 5 L51 13 L54 2 L58 13 L63 7 L61 24 Q52 19 44 22 Z",
  },
};

function olhosSVG(tipo, cor) {
  const sobrancelhas =
    '<path d="M52 33.5 L58 35" stroke="#1f1720" stroke-width="1.6" stroke-linecap="round"/>' +
    '<path d="M61 35 L66 33.5" stroke="#1f1720" stroke-width="1.6" stroke-linecap="round"/>';
  const normal = (x) =>
    `<ellipse cx="${x}" cy="39" rx="1.9" ry="2.5" fill="#111"/><circle cx="${x + 0.6}" cy="38.2" r="0.6" fill="#fff"/>`;
  switch (tipo) {
    case "brancos":
      return sobrancelhas +
        '<ellipse cx="55" cy="39" rx="2.6" ry="2.4" fill="#eef2ff" stroke="#a5b4fc" stroke-width=".6"/>' +
        '<ellipse cx="63.5" cy="39" rx="2.6" ry="2.4" fill="#eef2ff" stroke="#a5b4fc" stroke-width=".6"/>';
    case "oculos":
      return '<rect x="50.5" y="35" width="17.5" height="7" rx="3" fill="#0b0b0f"/>' +
        '<path d="M53 37 L57 37" stroke="#60a5fa" stroke-width="1" stroke-linecap="round" opacity=".8"/>' +
        '<path d="M50.5 37 L34 33" stroke="#0b0b0f" stroke-width="1.4"/>';
    case "brilho":
      return `<path d="M51.5 39.5 L58 38 M61 38 L67 39.5" stroke="${cor}" stroke-width="2.4" stroke-linecap="round" style="filter:drop-shadow(0 0 2px ${cor}) drop-shadow(0 0 4px ${cor})"/>`;
    case "tapa":
      return sobrancelhas + normal(63.5) +
        '<circle cx="55" cy="39" r="3.4" fill="#111"/><path d="M52 37 L33 30" stroke="#111" stroke-width="1.4"/>';
    default:
      return sobrancelhas + normal(55) + normal(63.5);
  }
}

function ninjaSVG(n) {
  const pele = n.pele;
  const pele2 = tom(pele, -0.15);
  const roupa = n.roupa;
  const roupa2 = tom(roupa, -0.3);
  const calca = n.calca || tom(roupa, -0.5);
  const calca2 = tom(calca, -0.25);
  const cab = CABELO[n.cabelo] || {};
  const corCab = n.corCabelo || "#111";
  const bandana = n.faixa && n.cabelo !== "capuz";
  const corBraco = n.regata ? pele : roupa;
  const corBraco2 = n.regata ? pele2 : roupa2;
  const tatuagem = x => n.regata && n.tatuagem
    ? `<path d="M${x + 2} 62 q5 3 1 6.5 q-4 3.5 2 6.5 q5 2.5 1.5 6" stroke="${n.tatuagem}" stroke-width="1.5" fill="none" stroke-linecap="round"/>` +
      `<circle cx="${x + 6.5}" cy="65" r="1" fill="${n.tatuagem}"/><circle cx="${x + 2.5}" cy="77" r=".9" fill="${n.tatuagem}"/>`
    : "";

  const perna = (classe, x, cor) => `
    <g class="perna ${classe}">
      <rect x="${x}" y="93" width="9.5" height="28" rx="3.5" fill="${cor}"/>
      <rect x="${x}" y="111" width="9.5" height="5" fill="#e5e7eb"/>
      <rect x="${x - 1}" y="119" width="14" height="6" rx="2.5" fill="#111827"/>
    </g>`;

  const braco = (classe, x, cor, maoCor) => `
    <g class="braco ${classe}">
      <rect x="${x}" y="59" width="9" height="27" rx="4.5" fill="${cor}"/>
      ${tatuagem(x)}
      <rect x="${x}" y="81" width="9" height="5" fill="#27272a"/>
      <rect x="${x - 0.5}" y="84" width="10" height="5" rx="2" fill="#18181b"/>
      <circle cx="${x + 4.5}" cy="90" r="5.2" fill="${maoCor}"/>
      ${n.ombreira ? `<path d="M${x - 3} 64 Q${x + 4.5} 53 ${x + 12} 64 L${x + 10} 68 L${x - 1} 68 Z" fill="${n.ombreira}" stroke="${tom(n.ombreira, -0.4)}" stroke-width=".8"/>` : ""}
    </g>`;

  return `
<svg class="ninja" viewBox="0 0 100 132" aria-hidden="true">
  <ellipse class="sombra" cx="50" cy="126" rx="25" ry="4" fill="rgba(0,0,0,.5)"/>
  <g class="corpo">
    ${n.espada ? '<g><rect x="45" y="40" width="5" height="58" rx="1.5" fill="#94a3b8" transform="rotate(-35 47 69)"/><rect x="44" y="34" width="7" height="12" rx="2" fill="#3f2a1d" transform="rotate(-35 47 69)"/></g>' : ""}
    ${n.cachecol ? `<path d="M40 56 L20 62 L23 70 L42 61 Z" fill="${tom(n.cachecol, -0.15)}"/>` : ""}
    ${cab.tras ? `<path d="${cab.tras}" fill="${tom(corCab, -0.12)}"/>` : ""}
    ${n.manto ? `<path d="M36 56 Q28 90 20 121 Q34 117 42 121 Q50 116 58 121 Q68 117 80 121 Q72 90 64 56 Z" fill="${tom(n.manto, -0.2)}"/>` : ""}
    ${perna("perna-tras", 40, calca2)}
    ${braco("braco-tras", 33.5, corBraco2, pele2)}
    <rect x="36" y="56" width="28" height="40" rx="9" fill="${roupa}"/>
    ${n.colete ? `<path d="M37 60 Q50 55 63 60 L63 87 L37 87 Z" fill="${n.colete}"/><path d="M50 58 L50 87" stroke="${tom(n.colete, -0.35)}" stroke-width="1.2"/><rect x="40" y="70" width="7" height="6" rx="1.5" fill="${tom(n.colete, -0.2)}"/><rect x="53" y="70" width="7" height="6" rx="1.5" fill="${tom(n.colete, -0.2)}"/>` : ""}
    <rect x="36" y="86" width="28" height="5" fill="${tom(roupa, -0.55)}"/>
    ${perna("perna-frente", 51, calca)}
    ${n.manto ? `<path d="M36 58 Q50 54 64 58 L62 96 L54 96 L50 66 L46 96 L38 96 Z" fill="${n.manto}"/>` : ""}
    ${n.detalhe ? `<path d="M41 93 Q47 86 41 80 Q35 74 42 68 Q47 64 44 59" stroke="${n.detalhe}" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="44" cy="59" r="1.8" fill="${n.detalhe}"/><path d="M56 70 Q60 75 56 80 Q52 85 57 91" stroke="${n.detalhe}" stroke-width="1.4" fill="none" opacity=".8"/>` : ""}
    ${n.corvo ? `<g><path d="M27 55 L19 60 L28 58 Z" fill="#050505"/><ellipse cx="33" cy="55" rx="6.5" ry="4.5" fill="#0a0a0a"/><circle cx="37.5" cy="49.5" r="3.6" fill="#0a0a0a"/><path d="M40.5 49 L45 50.2 L40.5 51.2 Z" fill="#a16207"/><circle cx="38.6" cy="48.8" r=".9" fill="${n.cor}"/></g>` : ""}
    <rect x="46" y="50" width="8" height="9" fill="${pele2}"/>
    ${n.manto ? `<path d="M39 49 L61 49 L65 60 Q50 55 35 60 Z" fill="${tom(n.manto, 0.08)}"/>` : ""}
    <circle cx="50" cy="38" r="18" fill="${pele}"/>
    <path d="M40 38 Q41 50 50 55" stroke="${pele2}" stroke-width="1.2" fill="none" opacity=".6"/>
    ${cab.frente ? `<path d="${cab.frente}" fill="${corCab}"/>` : ""}
    ${n.cabelo === "careca" ? `<path d="M32 32 Q32 18 50 18 Q68 18 68 31 Z" fill="${n.bandana}"/><path d="M33 27 L21 22 L23 31 Z M33 29 L19 35 L25 38 Z" fill="${tom(n.bandana, -0.2)}"/>` : ""}
    ${bandana ? `<rect x="31.5" y="24" width="37" height="7" rx="2" fill="#1f2937"/><path d="M33 26 L23 23 L25 30 Z M33 28 L22 33 L28 35 Z" fill="#111827"/><rect x="51" y="23" width="14" height="9" rx="1.5" fill="#cbd5e1" stroke="#64748b" stroke-width=".8"/><path d="M54 27.5 Q58 24.5 62 27.5 Q58 30.5 54 27.5 Z" fill="none" stroke="#475569" stroke-width="1"/>` : ""}
    ${olhosSVG(n.olhos, n.cor)}
    ${n.marcaRosto ? `<path d="M66 34 Q69 39 65 44 Q66 40 63 38 Q65 37 66 34 Z" fill="${n.marcaRosto}"/>` : ""}
    ${n.oni ? `<g transform="rotate(-18 34 32)"><path d="M27 26 Q34 20 41 26 L40 38 Q34 42 28 38 Z" fill="#f5f5f4" stroke="#7f1d1d" stroke-width=".8"/><path d="M28 26 L25.5 18 L31 23.5 Z M40 26 L42.5 18 L37 23.5 Z" fill="#dc2626"/><path d="M29.5 29 L33 30.5 M38.5 29 L35 30.5" stroke="#b91c1c" stroke-width="1.6"/><path d="M29.5 35 Q34 38 38.5 35" stroke="#7f1d1d" stroke-width="1.2" fill="none"/><path d="M31 35.5 L31.5 37.5 M37 35.5 L36.5 37.5" stroke="#fff" stroke-width=".8"/></g>` : ""}
    ${n.mascara ? `<path d="M37 43 Q52 41 68 40 Q68 54 56 56 Q42 57 37 48 Z" fill="${n.mascara}"/>` : '<path d="M59 48 Q62 49.5 65 47.5" stroke="#7c2d12" stroke-width="1.3" fill="none" stroke-linecap="round"/>'}
    ${n.cicatriz ? '<path d="M54 44 L64 41" stroke="#9f1239" stroke-width="1.2" stroke-linecap="round"/><path d="M57 41.5 L58 44 M61 40.7 L62 43" stroke="#9f1239" stroke-width=".8"/>' : ""}
    ${n.cachecol ? `<rect x="38" y="53" width="25" height="7" rx="3.5" fill="${n.cachecol}"/>` : ""}
    ${braco("braco-frente", 57, corBraco, pele)}
  </g>
</svg>`;
}
