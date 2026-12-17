"use strict";

// Elenco atual (Arena dos Elementos): 11 heróis elementais com acabamento realista (luz, sombra e textura).
// O elenco antigo (frutas, Rubro, Julia, Comando) está guardado em frutas/ e na tag git "frutas".
// A aparência segue as imagens de referência do usuário.
//  cabeca: pimentao | tomate | mamao | limao | tangerina | milho | abacate | laranja | mirtilo | morango
//  manga: curta | longa | nenhuma      sapato: { cor, sola, bota }
//  extras: distintivo, cinto, relogio, estampa, corrente (prata|ouro), numero, jaqueta, colete, texto,
//          coleteTatico, shorts, tatuagem, sementes, mascara, oculos (sol|aviador|redondo), gorro, barba,
//          musculoso, grande, olhos (bravo|sorriso), boca (brava|sorriso|risada)
const LUTADORES = [
  { nome: "Faísca",       titulo: "Mago do Trovão",       simbolo: "⚡", cor: "#facc15", elemento: "faisca", cabeca: "nuvem",    real: true, contorno: true, pele: "#a3b1c6", cabelo: "#334155", olhosCor: "#facc15", camisa: "#1e293b", manga: "longa", jaqueta: "#3730a3", calca: "#1e1b4b", sapato: { cor: "#facc15", sola: "#1e1b4b" }, capa: "#312e81", olhos: "bravo", boca: "sorriso" },
  { nome: "Geleira",      titulo: "Guardiã do Gelo",      simbolo: "❄️", cor: "#38bdf8", elemento: "gelo", cabeca: "gelo",     real: true, contorno: true, pele: "#cfeefe", cabelo: "#0369a1", olhosCor: "#0284c7", camisa: "#38bdf8", manga: "curta", mangaBufante: true, vestido: "#0ea5e9", calca: "#cfeefe", sapato: { cor: "#e0f2fe", laco: true }, capa: "#e0f2fe", cilios: true, brinco: false, olhos: "sorriso", boca: "sorriso" },
  { nome: "Brasa",        titulo: "Chama Viva",           simbolo: "🔥", cor: "#f97316", elemento: "fogo", cabeca: "fogo",     real: true, contorno: true, pele: "#f59e0b", cabelo: "#7c2d12", olhosCor: "#fde047", camisa: "#292524", manga: "nenhuma", regata: true, calca: "#1c1917", sapato: { cor: "#44403c", bota: true, fivela: "#f97316" }, maos: "#292524", luvasSemDedo: true, musculoso: true, olhos: "bravo", boca: "risada" },
  { nome: "Ventania",     titulo: "Senhora dos Ventos",   simbolo: "🌪️", cor: "#2dd4bf", elemento: "vento",  cabeca: "vento",    real: true, contorno: true, pele: "#d5f5ef", cabelo: "#0f766e", olhosCor: "#14b8a6", camisa: "#ccfbf1", manga: "longa", jaqueta: "#0d9488", calca: "#134e4a", sapato: { cor: "#99f6e4", sola: "#134e4a" }, capa: "#5eead4", cachecol: "#f0fdfa", cilios: true, olhos: "sorriso", boca: "sorriso" },
  { nome: "Gaia",         titulo: "Guardiã da Terra",     simbolo: "🌱", cor: "#a3e635", elemento: "terra",  cabeca: "terra",    real: true, contorno: true, pele: "#b07a48", cabelo: "#3f2a14", olhosCor: "#65a30d", camisa: "#4d7c0f", manga: "curta", colete: "#78350f", calca: "#57341b", sapato: { cor: "#3f2a14", bota: true, fivela: "#a3e635" }, cachecol: "#65a30d", cilios: true, olhos: "sorriso", boca: "sorriso" },
  { nome: "Maré",         titulo: "Senhor das Águas",     simbolo: "💧", cor: "#0ea5e9", elemento: "agua",   cabeca: "agua",     real: true, contorno: true, pele: "#bfe6fb", cabelo: "#075985", olhosCor: "#0284c7", camisa: "#0369a1", manga: "nenhuma", regata: true, calca: "#0c4a6e", sapato: { cor: "#e0f2fe", sola: "#0369a1" }, capa: "#38bdf8", musculoso: true, olhos: "bravo", boca: "sorriso" },
  { nome: "Caldeira",     titulo: "Mestre do Vapor",      simbolo: "♨️", cor: "#fb923c", elemento: "vapor",  cabeca: "vapor",    real: true, contorno: true, pele: "#d6d3d1", cabelo: "#57534e", olhosCor: "#ea580c", camisa: "#44403c", manga: "longa", colete: "#b45309", calca: "#292524", sapato: { cor: "#1c1917", bota: true, fivela: "#f59e0b" }, maos: "#78350f", luvasSemDedo: true, musculoso: true, olhos: "bravo", boca: "neutra" },
  { nome: "Gosma",        titulo: "Geleca Ácida",         simbolo: "🟢", cor: "#84cc16", elemento: "gosma",  cabeca: "gosma",    real: true, contorno: true, pele: "#9ad63a", cabelo: "#365314", olhosCor: "#facc15", camisa: "#3f6212", manga: "curta", calca: "#1a2e05", shorts: true, sapato: { cor: "#4d7c0f", sola: "#1a2e05" }, olhos: "sorriso", boca: "risada" },
  { nome: "Fuligem",      titulo: "Sombra de Fumaça",     simbolo: "💨", cor: "#9ca3af", elemento: "fumaca", cabeca: "fumaca",   real: true, contorno: true, pele: "#6b7280", cabelo: "#111827", olhosCor: "#f97316", camisa: "#1f2937", manga: "longa", jaqueta: "#111827", calca: "#030712", sapato: { cor: "#111827", bota: true }, capa: "#374151", cachecol: "#4b5563", mascara: true, olhos: "bravo" },
  { nome: "Lunar",        titulo: "Sonhadora da Lua",     simbolo: "🌙", cor: "#818cf8", elemento: "lua", cabeca: "lua",      real: true, contorno: true, pele: "#fdf1c7", cabelo: "#a16207", olhosCor: "#6366f1", camisa: "#312e81", manga: "longa", vestido: "#312e81", calca: "#fdf1c7", sapato: { cor: "#a5b4fc", laco: true }, capa: "#1e1b4b", cilios: true, olhos: "sorriso", boca: "sorriso" },
  { nome: "Rochedo",      titulo: "Gigante de Pedra",     simbolo: "🪨", cor: "#a8a29e", elemento: "pedra", cabeca: "pedra",    real: true, contorno: true, pele: "#8a817c", cabelo: "#292524", olhosCor: "#f97316", camisa: "#44403c", manga: "nenhuma", calca: "#292524", fivela: "#a8a29e", sapato: { cor: "#1c1917", bota: true }, musculoso: true, grande: true, olhos: "bravo", boca: "brava" },
];

// Mistura uma cor com preto (q<0) ou branco (q>0)
function tom(hex, q) {
  const n = parseInt(hex.slice(1).padEnd(6, hex.slice(1)), 16);
  let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const alvo = q < 0 ? 0 : 255, k = Math.abs(q);
  r = Math.round(r + (alvo - r) * k);
  g = Math.round(g + (alvo - g) * k);
  b = Math.round(b + (alvo - b) * k);
  return `rgb(${r},${g},${b})`;
}

// Pontinhos de textura (casca de laranja, sementes, pintas)
function pontos(lista, cor, r = 0.7, opacidade = 0.5) {
  return lista.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${cor}" opacity="${opacidade}"/>`).join("");
}
// ---------- Sombra e luz dos personagens humanos ----------
// Degradês neutros (preto/branco transparentes) colocados por cima das partes do corpo:
// servem para qualquer cor. A luz vem da frente (lado direito do desenho).
const DEFS_VOLUME = `
  <linearGradient id="g-vol-h" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#000" stop-opacity=".38"/><stop offset=".38" stop-color="#000" stop-opacity="0"/>
    <stop offset=".72" stop-color="#fff" stop-opacity=".13"/><stop offset="1" stop-color="#000" stop-opacity=".1"/>
  </linearGradient>
  <linearGradient id="g-vol-v" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/>
    <stop offset="1" stop-color="#000" stop-opacity=".3"/>
  </linearGradient>
  <radialGradient id="g-vol-rosto" cx=".64" cy=".42" r=".72">
    <stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/>
    <stop offset=".8" stop-color="#000" stop-opacity=".16"/><stop offset="1" stop-color="#000" stop-opacity=".32"/>
  </radialGradient>
  <linearGradient id="g-vol-cabelo" x1="0" y1="0" x2=".35" y2="1">
    <stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".16" stop-color="#fff" stop-opacity=".24"/>
    <stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/>
  </linearGradient>
  <radialGradient id="gh-esfera" cx=".66" cy=".28" r=".85">
    <stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".32" stop-color="#fff" stop-opacity="0"/>
    <stop offset=".72" stop-color="#000" stop-opacity=".1"/><stop offset="1" stop-color="#000" stop-opacity=".5"/>
  </radialGradient>
  <linearGradient id="gh-gelo" x1="0" y1="0" x2=".55" y2="1">
    <stop offset="0" stop-color="#f0f9ff"/><stop offset=".45" stop-color="#93d8fb"/><stop offset="1" stop-color="#0284c7"/>
  </linearGradient>
  <radialGradient id="gh-brasa" cx=".55" cy=".55" r=".6">
    <stop offset="0" stop-color="#fef3c7"/><stop offset=".45" stop-color="#fbbf24"/><stop offset="1" stop-color="#ea580c"/>
  </radialGradient>
  <linearGradient id="gh-chama" x1="0" y1="1" x2="0" y2="0">
    <stop offset="0" stop-color="#fde047"/><stop offset=".45" stop-color="#f97316"/><stop offset="1" stop-color="#b91c1c" stop-opacity=".9"/>
  </linearGradient>
  <linearGradient id="gh-metal" x1="0" y1="0" x2=".4" y2="1">
    <stop offset="0" stop-color="#f1f5f9"/><stop offset=".35" stop-color="#cbd5e1"/><stop offset=".7" stop-color="#94a3b8"/><stop offset="1" stop-color="#475569"/>
  </linearGradient>
  <radialGradient id="gh-chapeu" cx=".6" cy=".3" r=".8">
    <stop offset="0" stop-color="#fca5a5"/><stop offset=".4" stop-color="#dc2626"/><stop offset="1" stop-color="#7f1d1d"/>
  </radialGradient>
  <radialGradient id="gh-lua" cx=".7" cy=".4" r=".75">
    <stop offset="0" stop-color="#fffbeb"/><stop offset=".5" stop-color="#fde68a"/><stop offset="1" stop-color="#d97706"/>
  </radialGradient>
  <radialGradient id="gh-pedra" cx=".6" cy=".3" r=".9">
    <stop offset="0" stop-color="#d6d3d1"/><stop offset=".5" stop-color="#8a817c"/><stop offset="1" stop-color="#44403c"/>
  </radialGradient>
  <radialGradient id="gh-vento" cx=".62" cy=".32" r=".85">
    <stop offset="0" stop-color="#f0fdfa"/><stop offset=".45" stop-color="#99f6e4" stop-opacity=".92"/><stop offset="1" stop-color="#0d9488" stop-opacity=".85"/>
  </radialGradient>
  <radialGradient id="gh-terra" cx=".6" cy=".3" r=".9">
    <stop offset="0" stop-color="#c79a63"/><stop offset=".5" stop-color="#8a5a2b"/><stop offset="1" stop-color="#3f2a14"/>
  </radialGradient>
  <linearGradient id="gh-agua" x1=".2" y1="0" x2=".7" y2="1">
    <stop offset="0" stop-color="#e0f2fe"/><stop offset=".35" stop-color="#7dd3fc" stop-opacity=".95"/><stop offset=".75" stop-color="#0284c7" stop-opacity=".95"/><stop offset="1" stop-color="#0c4a6e"/>
  </linearGradient>
  <radialGradient id="gh-vapor" cx=".62" cy=".3" r=".85">
    <stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#e7e5e4"/><stop offset="1" stop-color="#a8a29e"/>
  </radialGradient>
  <linearGradient id="gh-cobre" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fdba74"/><stop offset=".45" stop-color="#c2410c"/><stop offset="1" stop-color="#7c2d12"/>
  </linearGradient>
  <radialGradient id="gh-gosma" cx=".6" cy=".3" r=".85">
    <stop offset="0" stop-color="#ecfccb"/><stop offset=".4" stop-color="#a3e635" stop-opacity=".95"/><stop offset="1" stop-color="#3f6212" stop-opacity=".95"/>
  </radialGradient>
  <radialGradient id="gh-fumaca" cx=".6" cy=".3" r=".9">
    <stop offset="0" stop-color="#9ca3af"/><stop offset=".55" stop-color="#4b5563"/><stop offset="1" stop-color="#111827"/>
  </radialGradient>`;
if (typeof document !== "undefined" && document.body) {
  document.body.insertAdjacentHTML("afterbegin", `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${DEFS_VOLUME}</defs></svg>`);
}
// repete um desenho (mesma forma) pintado com um degradê de volume, sem contorno
const volume = (forma, grad = "g-vol-h") => forma.replace(/ fill="[^"]*"/, ` fill="url(#${grad})" stroke="none"`).replace(/class="[^"]*"/, "");

const TEXTURA = [[40, 27], [45, 23], [57, 22], [62, 28], [38, 35], [66, 36], [41, 45], [47, 50], [56, 52], [63, 46], [52, 25], [36, 41]];

// ---------- Cabeças de fruta ----------
// luz e sombra por cima de uma forma qualquer (recortada na própria forma)
// id único por desenho: um clipPath dentro de uma tela escondida (display:none) não funciona em quem o referencia
let contaClip = 0;
const luzCabeca = (id, forma) => { const u = `ch-${id}-${++contaClip}`; return `<clipPath id="${u}">${forma}</clipPath><rect x="22" y="0" width="56" height="66" fill="url(#gh-esfera)" clip-path="url(#${u})" stroke="none"/>`; };
// estrelinha de 4 pontas (brilho)
const brilhoEstrela = (x, y, r, cor = "#fff") => `<path d="M${x} ${y - r} Q${x + r * 0.2} ${y - r * 0.2} ${x + r} ${y} Q${x + r * 0.2} ${y + r * 0.2} ${x} ${y + r} Q${x - r * 0.2} ${y + r * 0.2} ${x - r} ${y} Q${x - r * 0.2} ${y - r * 0.2} ${x} ${y - r} Z" fill="${cor}" stroke="none"/>`;

const CABECAS = {
  // nuvem de tempestade com um raio
  nuvem: () => {
    const f = `<circle cx="37" cy="31" r="10"/><circle cx="50" cy="23" r="12"/><circle cx="63" cy="29" r="10"/><circle cx="39" cy="44" r="12.5"/><circle cx="61" cy="43" r="12"/><circle cx="50" cy="47" r="12"/><rect x="34" y="28" width="32" height="20"/>`;
    return `<g fill="#1f2937" stroke="#141019" stroke-width="2.4">${f}</g><g fill="#a9b6ca" stroke="none">${f}</g>
    ${luzCabeca("nuvem", f)}
    <g fill="none" stroke="#7b8aa3" stroke-width="1" stroke-linecap="round" opacity=".8"><path d="M30 38 Q35 35 40 37"/><path d="M44 31 Q49 28 54 30"/><path d="M35 52 Q41 55 47 52"/></g>
    <g fill="#fff" opacity=".55" stroke="none"><ellipse cx="54" cy="17" rx="6" ry="2.4"/><ellipse cx="66" cy="25" rx="3.6" ry="1.6"/></g>
    <g class="raio-pisca"><path d="M33 4 L41 17 L36.5 18 L43 30 L29.5 16 L34 15 Z" fill="#fde047" stroke="#a16207" stroke-width=".9" stroke-linejoin="round"/>
    <path d="M34.5 8 L38.6 15.4" stroke="#fffbeb" stroke-width=".8" stroke-linecap="round"/></g>`;
  },
  // cubo de gelo translúcido, com face de cima clara, rachaduras e brilho
  gelo: () => {
    const f = `<rect x="32" y="16" width="37" height="42" rx="7"/>`;
    return `<rect x="32" y="16" width="37" height="42" rx="7" fill="url(#gh-gelo)"/>
    <rect x="37" y="23" width="27" height="30" rx="5" fill="#e0f2fe" opacity=".28" stroke="none"/>
    <path d="M35 21 Q36 18 40 18 L62 18 Q67 18 66.5 21.5 L61 25 L40 25 Z" fill="#fff" opacity=".55" stroke="none"/>
    ${luzCabeca("gelo", f)}
    <path d="M37 29 L41 34 L39.5 39 M41 34 L45 35.5 M64 49 L60 45 L61 41" stroke="#f0f9ff" stroke-width=".8" fill="none" stroke-linecap="round" opacity=".9"/>
    <path d="M34 30 L34 46" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>
    <path d="M33 54 Q38 58 46 56.5 Q52 59 58 56.5 Q64 58 68 54" fill="#fff" opacity=".7" stroke="none"/>
    ${brilhoEstrela(66, 19, 3)}${brilhoEstrela(36, 50, 1.8)}`;
  },
  // cabeça de brasa com chamas que tremulam
  fogo: () => {
    const f = `<ellipse cx="50" cy="42" rx="17" ry="17"/>`;
    return `<g class="chama-viva"><path d="M33 42 Q27 25 35 14 Q36 24 41 26 Q39 11 49 1 Q50 15 55 18 Q57 7 65 5 Q61 17 66 24 Q73 31 67 42 Z" fill="url(#gh-chama)"/>
    <path d="M38 34 Q36 24 40 19 Q42 26 45 27 Q45 17 50 11 Q52 20 55 22 Q57 15 61 13 Q59 22 62 27 Q64 31 62 36 Z" fill="#fde047" opacity=".85" stroke="none"/></g>
    <ellipse cx="50" cy="42" rx="17" ry="17" fill="url(#gh-brasa)"/>
    ${luzCabeca("fogo", f)}
    <path d="M37 33 Q41 27 45 30 Q48 24 52 29 Q56 23 59 30 Q63 27 64 33" fill="#fef3c7" opacity=".55" stroke="none"/>
    <g fill="#fde047" stroke="none"><circle cx="30" cy="20" r=".9"/><circle cx="70" cy="16" r="1.1"/><circle cx="66" cy="8" r=".7"/></g>`;
  },
  // cacto com gomos, espinhos e uma flor
  cacto: () => {
    const f = `<path d="M36 58 L35 25 Q35 12 50 12 Q65 12 65 25 L64 58 Z"/>`;
    let espinhos = "";
    for (const x of [38, 45.5, 54.5, 62]) for (let y = 20; y < 56; y += 7) espinhos += `<path d="M${x} ${y} l-1.6 -1.4 M${x} ${y} l1.6 -1.4 M${x} ${y} l0 -1.9" stroke="#fef9c3" stroke-width=".55" stroke-linecap="round"/>`;
    return `<path d="M36 58 L35 25 Q35 12 50 12 Q65 12 65 25 L64 58 Z" fill="#4f8f27"/>
    <g fill="none" stroke="#2f5f17" stroke-width="1.1" opacity=".85"><path d="M41.5 14 Q40 35 41.5 58"/><path d="M50 12 L50 58"/><path d="M58.5 14 Q60 35 58.5 58"/></g>
    <g fill="none" stroke="#8fd052" stroke-width="1" opacity=".55"><path d="M44 15 Q43 35 44 57"/><path d="M61 17 Q62 35 61 56"/></g>
    ${luzCabeca("cacto", f)}
    <g opacity=".9">${espinhos}</g>
    <g stroke="#9d174d" stroke-width=".7"><path d="M50 11 Q44 3 47.5 1 Q50 5 50 9 Q50 4 53 1.5 Q56 4 50 11 Z" fill="#f472b6"/>
    <path d="M50 10.5 Q43 8 42 4.5 Q47 5 50 9.5 M50 10.5 Q57 8 58 4.5 Q53 5 50 9.5" fill="#ec4899"/></g><circle cx="50" cy="9.5" r="1.3" fill="#fde047" stroke="none"/>`;
  },
  // coruja: penas marrons, tufos nas orelhas e disco claro no rosto
  coruja: () => {
    const f = `<ellipse cx="50" cy="37" rx="20" ry="20.5"/>`;
    let penas = "";
    for (let y = 22; y < 56; y += 5) for (let x = 34 + (y % 2) * 2.5; x < 50; x += 5) penas += `<path d="M${x} ${y} q2 2.2 4 0" stroke="#5b3a1a" stroke-width=".6" fill="none" opacity=".7"/>`;
    return `<path d="M33 27 L29 8 L42 20 Z M67 27 L71 8 L58 20 Z" fill="#6b4421"/>
    <ellipse cx="50" cy="37" rx="20" ry="20.5" fill="#8b5a2b"/>
    ${penas}
    <path d="M47 29 Q58 22 70 30 Q73 44 66 52 Q58 57 50 51 Q44 42 47 29 Z" fill="#f3e5c8"/>
    <path d="M49 32 Q58 27 67 32" stroke="#d6bf94" stroke-width=".8" fill="none"/>
    ${luzCabeca("coruja", f)}
    <path d="M38 17 Q46 13 54 15" stroke="#c08a52" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".7"/>`;
  },
  // robô de metal com antena, parafusos e visor
  robo: () => {
    const f = `<rect x="33" y="16" width="35" height="38" rx="5"/>`;
    return `<path d="M50 16 L50 7" stroke="#64748b" stroke-width="2"/><circle class="luz-pisca" cx="50" cy="5.5" r="2.6" fill="#ef4444"/>
    <rect x="29" y="30" width="5" height="12" rx="2" fill="#64748b"/><rect x="67" y="30" width="5" height="12" rx="2" fill="#64748b"/>
    <rect x="33" y="16" width="35" height="38" rx="5" fill="url(#gh-metal)"/>
    ${luzCabeca("robo", f)}
    <path d="M33.5 27 H67.5 M33.5 47 H67.5" stroke="#64748b" stroke-width=".7" opacity=".8"/>
    <g fill="#475569" stroke="none"><circle cx="36" cy="19.5" r="1"/><circle cx="65" cy="19.5" r="1"/><circle cx="36" cy="51" r="1"/><circle cx="65" cy="51" r="1"/></g>
    <rect x="49" y="33.5" width="20.5" height="10.5" rx="3" fill="#0f172a"/>
    <path d="M37 22 H45" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".7"/>`;
  },
  // cogumelo: chapéu vermelho de bolinhas e rosto no pé
  cogumelo: () => {
    const pe = `<path d="M37 30 L36 52 Q38 60 50 60 Q62 60 64 52 L63 30 Z"/>`, chapeu = `<path d="M23 32 Q23 5 50 5 Q77 5 77 32 Q66 36.5 50 35.5 Q34 36.5 23 32 Z"/>`;
    return `<path d="M37 30 L36 52 Q38 60 50 60 Q62 60 64 52 L63 30 Z" fill="#f1dfbd"/>
    ${luzCabeca("cogumelo-pe", pe)}
    <path d="M23 32 Q23 5 50 5 Q77 5 77 32 Q66 36.5 50 35.5 Q34 36.5 23 32 Z" fill="url(#gh-chapeu)"/>
    <path d="M27 32 Q50 39 73 32 Q50 35.5 27 32 Z" fill="#e7d3a8" stroke="none"/>
    <g fill="#fff7ed" stroke="none"><ellipse cx="38" cy="16" rx="4.6" ry="3.4"/><ellipse cx="55" cy="11" rx="3.6" ry="2.6"/><ellipse cx="67" cy="22" rx="3.8" ry="3"/><ellipse cx="47" cy="26" rx="3" ry="2.2"/><ellipse cx="30" cy="27" rx="2.4" ry="1.8"/></g>
    ${luzCabeca("cogumelo-chapeu", chapeu)}
    <ellipse cx="60" cy="12" rx="7" ry="2.6" fill="#fff" opacity=".35" stroke="none"/>`;
  },
  // tubarão: focinho para a frente, barriga clara, nadadeira e guelras
  tubarao: () => {
    const f = `<path d="M30 44 Q28 26 42 19 Q56 13 66 22 Q75 30 75 38 Q74 46 67 50 Q56 58 42 57 Q31 54 30 44 Z"/>`;
    return `<path d="M40 21 Q41 4 53 1 Q48 10 51 18 Z" fill="#4a5f73"/>
    <path d="M30 44 Q28 26 42 19 Q56 13 66 22 Q75 30 75 38 Q74 46 67 50 Q56 58 42 57 Q31 54 30 44 Z" fill="#6b8196"/>
    <path d="M32 47 Q48 52 74 40 Q72 49 64 53 Q53 59 41 56.5 Q33 53 32 47 Z" fill="#e8eef4" stroke="none"/>
    ${luzCabeca("tubarao", f)}
    <path d="M37 33 Q35 38 37 43 M40.5 32 Q38.5 38 40.5 44 M44 32 Q42 38 44 44" stroke="#3b4d5f" stroke-width=".9" fill="none" stroke-linecap="round"/>
    <path d="M46 21 Q58 17 67 24" stroke="#a9bccd" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".8"/>`;
  },
  // lua crescente brilhante com crateras
  lua: () => {
    const k = ++contaClip;
    const f = `<circle cx="50" cy="37" r="20"/>`;
    return `<circle cx="50" cy="37" r="24" fill="#fef9c3" opacity=".16" stroke="none"/>
    <mask id="mk-lua-${k}"><circle cx="50" cy="37" r="20" fill="#fff"/><circle cx="34" cy="28" r="16" fill="#000"/></mask>
    <clipPath id="ch-lua-fora-${k}"><circle cx="50" cy="37" r="20"/></clipPath>
    <g mask="url(#mk-lua-${k})"><circle cx="50" cy="37" r="20" fill="url(#gh-lua)"/>
      <g fill="#d97706" opacity=".25" stroke="none"><circle cx="64" cy="27" r="2.6"/><circle cx="60" cy="52" r="2"/><circle cx="68" cy="45" r="1.5"/><circle cx="48" cy="52" r="1.6"/></g></g>
    <circle cx="34" cy="28" r="16" fill="none" stroke="#141019" stroke-width="1.1" clip-path="url(#ch-lua-fora-${k})"/>
    ${brilhoEstrela(30, 46, 2.6, "#fef08a")}${brilhoEstrela(24, 34, 1.6, "#fef9c3")}${brilhoEstrela(36, 12, 1.9, "#fef08a")}`;
  },
  // pedra com faces de luz e sombra, rachaduras e musgo
  pedra: () => {
    const f = `<path d="M31 31 L35 17 L47 10 L61 12 L69 22 L70 41 L64 55 L50 60 L36 56 L30 44 Z"/>`;
    return `<path d="M31 31 L35 17 L47 10 L61 12 L69 22 L70 41 L64 55 L50 60 L36 56 L30 44 Z" fill="url(#gh-pedra)"/>
    <g stroke="none"><path d="M35 17 L47 10 L61 12 L55 21 L41 22 Z" fill="#d6d3d1" opacity=".55"/>
    <path d="M30 44 L36 56 L50 60 L45 50 Z" fill="#292524" opacity=".4"/><path d="M69 22 L70 41 L63 33 Z" fill="#57534e" opacity=".45"/></g>
    ${luzCabeca("pedra", f)}
    <path d="M44 22 L47 28 L45 33 M64 46 L60 50 L61 55 M38 36 L35 40" stroke="#292524" stroke-width=".9" fill="none" stroke-linecap="round"/>
    <path d="M36 18 Q41 13 48 12 Q45 17 40 18 Q38 21 35 22 Z" fill="#4d7c0f" opacity=".85" stroke="none"/>`;
  },
  // redemoinho de vento translúcido, com correntes de ar girando e folhas
  vento: () => {
    const f = `<path d="M31 40 Q30 21 47 16 Q65 12 70 29 Q73 45 63 54 Q51 62 40 56 Q31 50 31 40 Z"/>`;
    return `<g class="vento-gira"><path d="M24 30 Q30 10 52 8 Q72 8 77 26" stroke="#ccfbf1" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".75"/>
      <path d="M76 44 Q74 62 52 64 Q34 64 26 52" stroke="#99f6e4" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".7"/></g>
    <path d="M31 40 Q30 21 47 16 Q65 12 70 29 Q73 45 63 54 Q51 62 40 56 Q31 50 31 40 Z" fill="url(#gh-vento)"/>
    ${luzCabeca("vento", f)}
    <g fill="none" stroke="#f0fdfa" stroke-linecap="round" opacity=".85"><path d="M35 27 Q47 19 60 23 Q67 26 66 33" stroke-width="1.6"/><path d="M34 37 Q40 31 48 32" stroke-width="1.1"/><path d="M38 51 Q48 56 60 51" stroke-width="1.3"/></g>
    <path d="M44 9 Q47 4 52 5 Q49 9 44 9 Z M70 14 Q75 12 78 15 Q74 17 70 14 Z" fill="#4ade80" stroke="#166534" stroke-width=".5"/>
    ${brilhoEstrela(64, 20, 2.2)}`;
  },
  // torrão de terra com grama no alto, broto e pedrinhas
  terra: () => {
    const f = `<path d="M31 34 Q31 19 50 17 Q69 19 69 34 L68 48 Q64 59 50 60 Q36 59 32 48 Z"/>`;
    let grama = "";
    for (let x = 31; x <= 69; x += 2.6) grama += `<path d="M${x} 23 Q${x + 1} ${16 - (x % 5)} ${x + 2.2} ${13 + (x % 4)}" stroke="${x % 2 ? "#4d7c0f" : "#65a30d"}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
    return `<path d="M31 34 Q31 19 50 17 Q69 19 69 34 L68 48 Q64 59 50 60 Q36 59 32 48 Z" fill="url(#gh-terra)"/>
    <g fill="#2a1b0c" opacity=".55" stroke="none"><circle cx="38" cy="44" r="1.2"/><circle cx="45" cy="52" r=".9"/><circle cx="62" cy="54" r="1.1"/><circle cx="36" cy="33" r=".8"/></g>
    <g stroke="none"><ellipse cx="41" cy="55" rx="2.4" ry="1.6" fill="#a8a29e"/><ellipse cx="66" cy="44" rx="1.8" ry="1.3" fill="#78716c"/></g>
    ${luzCabeca("terra", f)}
    <path d="M31 27 Q50 18 69 27 Q69 22 50 17 Q31 19 31 27 Z" fill="#4d7c0f" stroke="none"/>
    ${grama}
    <path d="M51 15 Q50 7 52 2" stroke="#3f6212" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <path d="M52 6 Q58 0 64 3 Q59 9 52 6 Z" fill="#84cc16" stroke="#365314" stroke-width=".6"/><path d="M51.5 9 Q45 4 40 7.5 Q45 12 51.5 9 Z" fill="#65a30d" stroke="#365314" stroke-width=".6"/>
    <g stroke="none"><circle cx="37" cy="19" r="1.8" fill="#fde047"/><circle cx="37" cy="19" r=".7" fill="#ea580c"/><circle cx="64" cy="21" r="1.5" fill="#f472b6"/><circle cx="64" cy="21" r=".6" fill="#fef9c3"/></g>`;
  },
  // gota d'água gigante, transparente, com bolhas e reflexos
  agua: () => {
    const f = `<path d="M50 4 Q60 18 67 28 Q73 38 70 47 Q65 60 50 60 Q35 60 30 47 Q27 38 33 28 Q40 18 50 4 Z"/>`;
    return `<path d="M50 4 Q60 18 67 28 Q73 38 70 47 Q65 60 50 60 Q35 60 30 47 Q27 38 33 28 Q40 18 50 4 Z" fill="url(#gh-agua)"/>
    ${luzCabeca("agua", f)}
    <g class="agua-ondula" fill="none" stroke="#e0f2fe" stroke-linecap="round" opacity=".7"><path d="M33 47 Q41 44 50 47 Q59 50 68 46" stroke-width="1.2"/><path d="M36 53 Q44 51 51 53 Q58 55 64 52" stroke-width=".9"/></g>
    <path d="M39 26 Q36 33 36 40" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".75"/>
    <g fill="#f0f9ff" stroke="#bae6fd" stroke-width=".5" opacity=".8" class="bolhas-sobem"><circle cx="45" cy="50" r="1.4"/><circle cx="60" cy="31" r="1"/><circle cx="66" cy="41" r="1.6"/><circle cx="42" cy="38" r=".8"/></g>
    ${brilhoEstrela(44, 17, 2.4)}`;
  },
  // nuvem de vapor quente com uma válvula de cobre soltando fumacinha
  vapor: () => {
    const f = `<circle cx="37" cy="33" r="10"/><circle cx="50" cy="26" r="12"/><circle cx="63" cy="32" r="10"/><circle cx="38" cy="46" r="11.5"/><circle cx="62" cy="45" r="11.5"/><circle cx="50" cy="49" r="11"/><rect x="34" y="30" width="32" height="18"/>`;
    return `<g class="vapor-sobe" fill="#fff" opacity=".6" stroke="none"><circle cx="45" cy="6" r="3.4"/><circle cx="41" cy="1" r="2.4"/><circle cx="49" cy="2" r="2"/></g>
    <rect x="44" y="9" width="7" height="8" rx="1.2" fill="url(#gh-cobre)"/><rect x="42" y="8" width="11" height="2.6" rx="1" fill="#9a3412"/>
    <g fill="#d6d3d1" stroke="#141019" stroke-width="2.2">${f}</g><g fill="url(#gh-vapor)" stroke="none">${f}</g>
    ${luzCabeca("vapor", f)}
    <g fill="none" stroke="#a8a29e" stroke-width=".9" stroke-linecap="round" opacity=".8"><path d="M31 38 Q36 35 41 37"/><path d="M45 32 Q50 29 55 31"/><path d="M38 54 Q44 57 50 54"/></g>
    <path d="M28 46 Q22 44 21 39 M72 41 Q78 38 79 33" stroke="#fdba74" stroke-width="1" fill="none" opacity=".7" stroke-linecap="round"/>
    <g fill="#fff" opacity=".7" stroke="none"><ellipse cx="55" cy="20" rx="6" ry="2.2"/><ellipse cx="67" cy="27" rx="3" ry="1.4"/></g>`;
  },
  // bolha de gosma verde, mole, com pingos escorrendo e bolhas dentro
  gosma: () => {
    const f = `<path d="M30 42 Q28 22 44 16 Q58 11 67 21 Q73 29 71 41 Q71 50 67 55 Q66 61 63 58 Q60 57 57 59 Q55 64 52 59 Q46 61 41 58 Q38 63 36 57 Q30 53 30 42 Z"/>`;
    return `<g class="gosma-balanca"><path d="M30 42 Q28 22 44 16 Q58 11 67 21 Q73 29 71 41 Q71 50 67 55 Q66 61 63 58 Q60 57 57 59 Q55 64 52 59 Q46 61 41 58 Q38 63 36 57 Q30 53 30 42 Z" fill="url(#gh-gosma)"/>
    ${luzCabeca("gosma", f)}
    <g fill="#d9f99d" opacity=".55" stroke="#4d7c0f" stroke-width=".4"><circle cx="40" cy="45" r="2.4"/><circle cx="45" cy="26" r="1.4"/><circle cx="64" cy="49" r="1.7"/><circle cx="36" cy="33" r="1.1"/></g>
    <path d="M38 22 Q45 17 54 17" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".7"/>
    <ellipse cx="62" cy="22" rx="3" ry="1.6" fill="#fff" opacity=".6" stroke="none"/>
    <path class="gosma-pinga" d="M53 59 Q52.5 66 54 68 Q55.5 66 55 59 Z" fill="#84cc16" stroke="none"/></g>`;
  },
  // nuvem de fumaça escura com fiapos subindo e brasas acesas
  fumaca: () => {
    const f = `<circle cx="38" cy="32" r="11"/><circle cx="52" cy="24" r="12"/><circle cx="64" cy="33" r="9.5"/><circle cx="37" cy="46" r="11"/><circle cx="62" cy="46" r="11"/><circle cx="49" cy="50" r="11"/><rect x="35" y="29" width="30" height="20"/>`;
    return `<g class="fumaca-sobe" fill="#4b5563" opacity=".55" stroke="none"><circle cx="40" cy="12" r="5"/><circle cx="58" cy="9" r="4"/><circle cx="48" cy="4" r="3"/></g>
    <g fill="#374151" stroke="#0b0f17" stroke-width="2.2">${f}</g><g fill="url(#gh-fumaca)" stroke="none">${f}</g>
    ${luzCabeca("fumaca", f)}
    <g fill="none" stroke="#9ca3af" stroke-width=".9" stroke-linecap="round" opacity=".6"><path d="M30 38 Q36 34 42 37"/><path d="M47 28 Q53 25 58 28"/><path d="M40 56 Q46 59 53 56"/></g>
    <g class="brasa-pisca" stroke="none"><circle cx="34" cy="50" r="1" fill="#fb923c"/><circle cx="68" cy="38" r=".8" fill="#fdba74"/><circle cx="44" cy="21" r=".7" fill="#f97316"/></g>`;
  },
  pimentao: () => `
    <path d="M31 30 Q29 17 40 16 Q45 13 50 17 Q55 13 60 16 Q71 17 69 30 L69 47 Q68 57 59 57 Q54 59 50 56 Q46 59 41 57 Q32 57 31 47 Z" fill="#3fa535"/>
    <path d="M50 18 Q49 32 50 55" stroke="#2d7d25" stroke-width="1.3" fill="none" opacity=".6"/>
    <path d="M37 21 Q34 35 36 50" stroke="#8ee07a" stroke-width="2.2" fill="none" opacity=".45" stroke-linecap="round"/>
    <path d="M50 17 Q49 9 55 5" stroke="#2f6b22" stroke-width="3.4" fill="none" stroke-linecap="round"/>`,
  tomate: () => `
    <circle cx="50" cy="38" r="19" fill="#d63a1f"/>
    <path d="M37 27 Q35 37 38 47" stroke="#f3937a" stroke-width="2.4" opacity=".45" fill="none" stroke-linecap="round"/>
    <path d="M31.5 33 Q32 19 50 18.5 Q68 19 68.5 31 L65 30 L62 27 L55 29.5 L49 27 L42 29.5 L36 28 L34 33 Z" fill="#141414"/>
    <path d="M50 20 L42 13 L48.5 16.5 L49.5 8 L52 16 L59 11 L53.5 18 L63 17 Z" fill="#3f8a2c"/>`,
  mamao: () => `
    <path d="M35 24 Q39 11 50 11 Q61 11 65 24 L67 46 Q66 58 50 58 Q34 58 33 46 Z" fill="#f08a2a"/>
    <path d="M36 22 Q40 12 50 12 Q60 12 64 22 Q50 17 36 22 Z" fill="#a8c43c"/>
    <path d="M50 12 L50 6" stroke="#6b5a2a" stroke-width="2"/>
    <path d="M50 8 Q40 0 34 7 Q42 10 50 9 Z M50 8 Q60 0 66 7 Q58 10 50 9 Z" fill="#4c9a2a"/>`,
  limao: () => `
    <path d="M50 13 Q52 15 55 16 Q68 20 68 38 Q68 58 50 59 Q32 58 32 38 Q32 20 45 16 Q48 15 50 13 Z" fill="#e6c619"/>
    ${pontos(TEXTURA, "#b89a0c", 0.6)}
    <path d="M50 13 L51 8" stroke="#5b4a1a" stroke-width="1.5"/>
    <path d="M51 9 Q61 2 68 7 Q59 12 51 9 Z" fill="#5f7a3a"/>`,
  tangerina: () => `
    <circle cx="50" cy="38" r="19" fill="#e0451f"/>
    ${pontos(TEXTURA, "#9a2a10", 0.7)}
    <path d="M50 19 L50 12" stroke="#5b4a1a" stroke-width="1.8"/>
    <path d="M50 14 Q40 7 34 12 Q42 16 50 14 Z M50 14 Q60 7 66 12 Q58 16 50 14 Z" fill="#4e7a2a"/>`,
  milho: () => {
    let graos = "";
    for (let y = 12; y <= 54; y += 4.2) {
      for (let x = 38; x <= 62; x += 4.2) {
        const dentro = Math.abs(x - 50) < 12 - Math.max(0, 22 - y) * 0.45;
        if (dentro) graos += `<rect x="${x - 1.8}" y="${y - 1.7}" width="3.6" height="3.4" rx="1.4" fill="#f6cd2a" stroke="#d9a30f" stroke-width=".6"/>`;
      }
    }
    return `
    <path d="M37 56 L36 24 Q38 9 50 8 Q62 9 64 24 L63 56 Z" fill="#efb918"/>
    ${graos}
    <path d="M44 31 Q50 27 60 30 L61 49 Q52 53 44 49 Z" fill="#f8d54a"/>
    <path d="M50 8 Q46 0 39 2 Q46 4 48 9 Z" fill="#a1763a"/>
    <path d="M37 57 Q25 46 27 29 Q34 44 43 57 Z M63 57 Q75 46 73 29 Q66 44 57 57 Z" fill="#5c9a35"/>`;
  },
  abacate: () => `
    <path d="M50 12 Q61 12 63 28 Q70 44 63 55 Q50 63 37 55 Q30 44 37 28 Q39 12 50 12 Z" fill="#3b561c"/>
    ${pontos(TEXTURA, "#24360f", 1, 0.6)}
    <path d="M44 27 Q53 23 61 30 Q66 44 60 52 Q51 57 43 52 Q38 42 44 27 Z" fill="#7d9a38"/>`,
  laranja: () => `
    <circle cx="50" cy="38" r="19" fill="#f59a10"/>
    ${pontos(TEXTURA, "#c46d06", 0.7)}
    <path d="M51 19 L52 13" stroke="#4a3a1a" stroke-width="1.8"/>
    <path d="M52 15 Q46 6 38 10 Q45 16 52 15 Z" fill="#3f9a3a"/>`,
  mirtilo: () => `
    <circle cx="50" cy="39" r="19" fill="#4f63b0"/>
    ${pontos(TEXTURA.map(([x, y]) => [x, y + 4]), "#2c3a7a", 0.8, 0.6)}
    <ellipse cx="42" cy="47" rx="4" ry="2.5" fill="#c084fc" opacity=".35"/>`,
  // Guerreiro humano: cabelo escuro volumoso puxado para trás num coque alto com rabo grosso
  //  penteado: coque (padrão) | rabo (rabo baixo) | curto | longo (solto)
  humano: (n) => {
    const c = n.cabelo, brilho = tom(c, 0.3), ouro = n.ouro || "#d4a72c";
    const penteado = n.penteado || "coque";
    const atras = {
      coque: `<path d="M31 11 Q17 17 18 36 Q19 51 26 61 Q26 47 30 39 Q32 28 38 19 Z" fill="${c}"/>`,
      rabo: `<path d="M33 34 Q21 40 20 56 Q21 66 26 72 Q27 60 31 52 Q34 44 37 40 Z" fill="${c}"/>`,
      curto: "",
      longo: `<path d="M36 16 Q22 20 21 42 Q21 58 27 68 L45 66 Q38 52 39 34 Z" fill="${c}"/>`,
      tranca: `<path d="M37 15 Q20 19 19 44 Q18 66 24 84 Q32 88 41 83 Q35 62 38 36 Z" fill="${c}"/>`,
      raboTranca: `<path d="M35 16 Q23 22 24 42 Q25 54 31 60 Q37 58 40 55 Q36 45 37 32 Z" fill="${c}"/>`,
      raboAlto: `<path d="M38 15 Q27 7 18 15 Q11 25 15 40 Q17 49 24 55 Q21 45 24 35 Q26 27 34 23 Z" fill="${c}"/>
        <path d="M22 18 Q16 28 19 42 M28 15 Q22 26 23 38" stroke="${tom(c, -0.3)}" stroke-width=".9" fill="none"/>`,
    }[penteado] || "";
    const frente = {
      coque: `<ellipse cx="32" cy="12" rx="6.5" ry="5.2" fill="${c}"/>
        <rect x="35" y="11" width="3.2" height="7" rx="1" fill="${ouro}" transform="rotate(-38 36.6 14.5)"/>`,
      rabo: `<rect x="31.5" y="37" width="6.5" height="3.2" rx="1" fill="${ouro}" transform="rotate(-30 34.7 38.6)"/>`,
      curto: `<path d="M38 16 L40 9 L44.5 13.5 L48 6.5 L52.5 12.5 L57.5 7.5 L59 13.5 L64 11 L63 16 Z" fill="${c}"/>`,
      longo: "",
      raboAlto: `<rect x="33.5" y="12.5" width="4.2" height="5.5" rx="1" fill="${tom(c, -0.45)}" transform="rotate(-30 35.6 15.2)"/>
        <path d="M45 19 Q58 14 67 26 Q61 23.5 56.5 25.5 Q60 30 60.5 36 Q55 30 52 28 Q48 30 46 35 Z" fill="${c}"/>
        <path d="M64.5 26 Q69.5 34 66.5 43 Q65.5 35.5 62.5 30 Z" fill="${c}"/>`,
      tranca: [0, 1, 2, 3, 4, 5].map(i => `<ellipse cx="${40.5 - i * 0.3}" cy="${47 + i * 5.2}" rx="${3.6 - i * 0.2}" ry="3.3" fill="${i % 2 ? c : tom(c, 0.12)}" transform="rotate(${i % 2 ? 18 : -18} ${40.5 - i * 0.3} ${47 + i * 5.2})"/>`).join("")
        + `<path d="M37 79 L39 74 L41 79 Z" fill="${c}"/><path d="M36.3 76.5 Q34 73 36.5 72.5 Q38.5 74 39.2 75.5 Q41 73 43 74 Q42.5 76.8 39.2 76.3 Z" fill="${ouro}"/>
        <path d="M44 20 Q57 14 67 27 Q58 23.5 51 27.5 Q46.5 30 45 35 Z" fill="${c}"/>`,
      // rabo alto (o comprimento fica em cabeloCostas) + trança na frente do ombro + franja de lado
      raboTranca: `<ellipse cx="35.5" cy="13.5" rx="2.6" ry="3.6" fill="${tom(c, -0.45)}" transform="rotate(-35 35.5 13.5)"/>
        ${[0, 1, 2, 3, 4, 5, 6].map(i => { const x = 40.8 - i * 0.35, y = 48 + i * 4.6; return `<ellipse cx="${x}" cy="${y}" rx="${3.5 - i * 0.18}" ry="3" fill="${i % 2 ? c : tom(c, 0.14)}" transform="rotate(${i % 2 ? 20 : -20} ${x} ${y})"/>`; }).join("")}
        <rect x="36.6" y="79" width="4.6" height="2.4" rx="1" fill="${ouro}"/>
        <path d="M37 81 Q35.5 85 36.5 88 Q38.8 85.5 39 82.5 Q40 86 42 87.5 Q42.3 84 41 81 Z" fill="${c}"/>
        <path d="M43.5 19 Q56 11 68.5 24 Q69.5 30 66.5 35 Q64 28.5 59 26.5 Q61.5 31 60.5 37 Q56 30.5 51.5 28.5 Q48 31 46.5 35.5 Q44 27 43.5 19 Z" fill="${c}"/>
        <path d="M65.5 24.5 Q71.5 33 68.3 46.5 Q67 37.5 63.5 31 Z" fill="${c}"/>
        <path d="M49 21 Q56 18.5 63 22.5 M55 25.5 Q59 28 60.5 33" stroke="${brilho}" stroke-width=".9" fill="none" stroke-linecap="round"/>`,
    }[penteado] || "";
    const rostoForma = `<path d="M34 36 Q33 19 50 17 Q67 18 67 34 L67 45 Q66 56 55 59 Q45 60 39 55 Q34 50 34 42 Z" fill="${n.pele}"/>`;
    const capForma = `<path d="M31 43 Q27 22 41 14 Q53 8 64 14 Q70 19 68 29 Q61 24 54 26 Q47 27 45.5 31 Q44 37 43 45 L37 47 Q32 47 31 43 Z" fill="${c}"/>`;
    const escuroCabelo = tom(c, -0.4);
    return `
    ${atras}
    ${atras ? volume(atras.split("/>")[0] + "/>", "g-vol-cabelo") : ""}
    ${rostoForma}
    ${volume(rostoForma, "g-vol-rosto")}
    <path d="M38 52 Q46 58.5 55 57.8 Q47 60.5 40 55.5 Z" fill="#000" fill-opacity=".14" stroke="none"/>
    ${capForma}
    ${volume(capForma, "g-vol-cabelo")}
    <path d="M38.5 20 Q46 14.5 57 15.5 M35.5 28 Q39 20.5 48 18.6 M33.6 37 Q34.5 29 41 24 M50 13.2 Q58 12.5 65 17" stroke="${escuroCabelo}" stroke-width=".7" fill="none" stroke-linecap="round" opacity=".85"/>
    <path d="M43 15 Q53 11 62 15 M46 21 Q53 18 60 20" stroke="${brilho}" stroke-width="1.3" fill="none" stroke-linecap="round"/>
    ${frente}
    ${n.oculosCabeca ? `<path d="M43.5 18 Q49 13.5 55.5 15.2 L55.8 20.2 Q50 22.5 45.5 21.5 Z M57.2 15.2 Q62.5 14 66.5 17.5 L65.5 21.5 Q61 22.5 57.3 20.4 Z" fill="#1d1d22"/>
      <path d="M55.5 16.5 L57.2 16.5 M43.5 18 L39 20" stroke="#1d1d22" stroke-width="1.2"/>
      <path d="M46 17.5 L50 16.2 M59 16.6 L62 16.2" stroke="#9ca3af" stroke-width=".8" stroke-linecap="round"/>` : ""}
    <ellipse cx="43.5" cy="41" rx="2.6" ry="3.4" fill="${tom(n.pele, -0.08)}"/>
    <path d="M44.2 38.6 Q42.2 40.6 43.8 43.4 M43.4 40.4 Q44.6 41.2 43.6 42.2" stroke="${tom(n.pele, -0.35)}" stroke-width=".7" fill="none" stroke-linecap="round"/>
    ${n.brinco ? `<circle cx="44" cy="45.6" r="1.5" fill="#fbfaf5" stroke="#9ca3af" stroke-width=".5"/><circle cx="43.6" cy="45.1" r=".45" fill="#fff" stroke="none"/>` : ""}
    ${n.cicatriz === false ? "" : `<path d="M60.5 43 L64.5 46.5" stroke="${tom(n.pele, -0.35)}" stroke-width=".9" stroke-linecap="round"/>`}`;
  },
  morango: () => `
    <path d="M31 28 Q31 18 50 18 Q69 18 69 28 Q69 46 50 61 Q31 46 31 28 Z" fill="#d0262b"/>
    ${pontos([[38, 26], [45, 23], [55, 23], [62, 27], [36, 34], [64, 35], [41, 31], [59, 31], [40, 42], [60, 42], [46, 50], [54, 50], [50, 56]], "#f6d27a", 0.8, 0.9)}
    <path d="M50 20 L39 14 L45.5 19.5 L35 21 L46 22.5 L50 26 L54 22.5 L65 21 L54.5 19.5 L61 14 Z" fill="#4e8a2a"/>
    <rect x="48.8" y="11" width="2.4" height="7" rx="1" fill="#3f6b22"/>`,
};

// ---------- Rosto ----------
function rosto(n) {
  const sob = n.cabelo || tom(n.pele, -0.6);
  let olhos = "";
  if (n.olhosRobo) {
    olhos = [53, 62].map(x => `<rect x="${x - 2.6}" y="35.6" width="6.4" height="4.6" rx="1.6" fill="#22d3ee" opacity=".35"/>
      <rect class="olho-robo" x="${x - 1.8}" y="36.4" width="4.8" height="3" rx="1.2" fill="#67e8f9"/><rect x="${x - 0.8}" y="36.9" width="1.6" height="1" rx=".4" fill="#ecfeff"/>`).join("");
  } else if (n.oculos === "sol") {
    olhos = `<rect x="50" y="34" width="8.5" height="7" rx="2.5" fill="#1b1410" stroke="#a87b3f" stroke-width="1.1"/>
             <rect x="60" y="34" width="8.5" height="7" rx="2.5" fill="#1b1410" stroke="#a87b3f" stroke-width="1.1"/>
             <path d="M58.5 36 L60 36 M50 36 L33 33" stroke="#a87b3f" stroke-width="1.1"/>`;
  } else if (n.oculos === "aviador") {
    olhos = `<path d="M50 35 L58.5 35 Q59 42 54.5 42 Q50 42 50 35 Z M60 35 L68.5 35 Q68.5 42 64 42 Q60 42 60 35 Z" fill="#141414" stroke="#cbd5e1" stroke-width=".9"/>
             <path d="M58.5 35.5 L60 35.5 M50 35.5 L33 32" stroke="#cbd5e1" stroke-width=".9"/>
             <path d="M52 37 L55 36.5" stroke="#64748b" stroke-width="1" stroke-linecap="round"/>`;
  } else {
    const humano = n.cabeca === "humano" || n.real;
    const iris = n.olhosCor || "#4a2e1a";
    // humanos: branco do olho, íris colorida, pupila, brilho e pálpebra
    const pupila = humano
      ? (x) => `<ellipse cx="${x}" cy="39" rx="2.9" ry="2.3" fill="#fbfaf7"/>
          <circle cx="${x + 0.7}" cy="39.3" r="1.75" fill="${iris}"/><circle cx="${x + 0.7}" cy="39.3" r="1.75" fill="url(#g-vol-v)"/>
          <circle cx="${x + 0.8}" cy="39.4" r=".8" fill="#0d0907"/><circle cx="${x + 1.3}" cy="38.6" r=".5" fill="#fff"/>
          <path d="M${x - 3} 38.6 Q${x} 36.1 ${x + 3} 38.4" stroke="#2a1a12" stroke-width=".95" fill="none" stroke-linecap="round"/>`
      : (x) => `<ellipse cx="${x}" cy="39" rx="2.7" ry="2.4" fill="#fff"/><circle cx="${x + 0.8}" cy="39.3" r="1.5" fill="#1a120b"/>`;
    const sobrancelhas = humano
      ? (n.olhos === "sorriso"
        ? `<path d="M51.4 35 Q55 32.2 58.6 34 L58.3 35.1 Q55 33.7 51.7 36 Z M60.5 34 Q64 32 67.3 34.3 L66.9 35.3 Q63.8 33.5 60.8 35.1 Z" fill="${sob}"/>`
        : `<path d="M51.2 33.1 Q55 33.4 58.9 35.5 L58.4 36.9 Q54.8 35.3 51.4 34.7 Z M60.3 35.8 Q63.5 33.6 67.3 32.9 L67.5 34.4 Q64 35 60.8 37.1 Z" fill="${sob}"/>`)
      : n.olhos === "sorriso"
      ? `<path d="M51.5 34.5 Q55 33 58 34.5 M60.5 34.5 Q63.5 33 67 34.5" stroke="${sob}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`
      : `<path d="M51.5 33.5 L58.5 36 M60.5 36 L67 33.5" stroke="${sob}" stroke-width="2" stroke-linecap="round"/>`;
    olhos = sobrancelhas + pupila(55) + pupila(63.5);
    if (n.cilios) olhos += `<path d="M52.6 37.2 L51.3 35.9 M53.8 36.4 L53.2 35 M61.2 36.6 L60.4 35.1 M62.4 36.3 L62 34.9" stroke="#2a1a12" stroke-width=".7" stroke-linecap="round"/>
      <ellipse cx="53" cy="45" rx="2.6" ry="1.4" fill="#fb7185" opacity=".45"/><ellipse cx="65" cy="44.5" rx="2" ry="1.3" fill="#fb7185" opacity=".45"/>`;
    if (n.oculos === "redondo") {
      olhos += `<circle cx="55" cy="39" r="4.2" fill="#93c5fd" fill-opacity=".18" stroke="#e5e7eb" stroke-width=".8"/>
                <circle cx="63.8" cy="39" r="4.2" fill="#93c5fd" fill-opacity=".18" stroke="#e5e7eb" stroke-width=".8"/>
                <path d="M59.2 39 L59.6 39 M50.8 38.5 L33 35" stroke="#e5e7eb" stroke-width=".8"/>`;
    }
  }

  let boca = "";
  if (n.bocaRobo) {
    boca = `<rect x="53" y="47" width="13" height="4.4" rx="1.4" fill="#1e293b"/><path d="M55.6 47.4 V51 M58.2 47.4 V51 M60.8 47.4 V51 M63.4 47.4 V51" stroke="#64748b" stroke-width=".7"/>`;
  } else if (n.bico) {
    boca = `<path d="M57.5 42.5 Q63 41.5 66.5 45 Q62.5 49.5 58 47.5 Q56.5 45 57.5 42.5 Z" fill="#f59e0b" stroke="#78350f" stroke-width=".7"/><path d="M58.4 45.4 Q62 46 66 45.2" stroke="#b45309" stroke-width=".6" fill="none"/>`;
  } else if (n.dentes) {
    boca = `<path d="M52 46.5 Q62 52.5 72.5 42.5 Q63 47.5 52 46.5 Z" fill="#7f1d1d" stroke="#141019" stroke-width=".7"/>
      <path d="M53.5 46.9 L55 49.2 L56.5 47.4 L58 50 L59.5 47.6 L61 50.1 L62.6 47.4 L64.2 49.5 L65.8 46.6 L67.4 48.2 L69 45.2 L70.4 46.2 L71.5 43.6" fill="#fff" stroke="#9ca3af" stroke-width=".35"/>`;
  } else if (n.mascara) {
    boca = `<path d="M33 40 Q50 45 68 38 Q68 47 50 61 Q35 50 33 40 Z" fill="#111"/><path d="M36 44 Q50 48 66 42" stroke="#2a2a2a" stroke-width="1" fill="none"/>`;
  } else if (n.boca === "neutra") {
    boca = `<path d="M56.5 49.3 L64.5 49.3" stroke="#3b1f0a" stroke-width="1.5" stroke-linecap="round"/>`;
  } else if (n.boca === "risada") {
    boca = `<path d="M54 47 Q60 53 66 46 Z" fill="#fff" stroke="#5a2a0a" stroke-width="1"/>`;
  } else if (n.boca === "sorriso") {
    boca = `<path d="M55 48 Q60 51.5 66 47" stroke="#3b1f0a" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
  } else {
    boca = `<path d="M56 49.5 Q60 47.5 65 49.5" stroke="#3b1f0a" stroke-width="1.5" fill="none" stroke-linecap="round"/>`;
  }

  const barba = n.barba
    ? `<path d="M35 44 Q37 61 50 64 Q63 61 65 44 Q61 51 57 50 Q50 55 43 50 Q39 51 35 44 Z" fill="#4f8f2a"/>
       <path d="M39 52 L42 57 M45 55 L47 61 M53 56 L54 62 M59 53 L61 58" stroke="#3a6e1e" stroke-width="1"/>
       <path d="M53 46.5 Q58 44 64 46 Q59 48.5 53 46.5 Z" fill="#4f8f2a"/>`
    : "";

  const gorro = n.gorro
    ? `<path d="M30 33 Q29 13 50 13 Q71 13 70 33 Z" fill="#121212"/><rect x="29" y="28" width="42" height="7" rx="3" fill="#1c1c1c"/>
       <path d="M53 31.5 L54.5 29 L56 31 L57.5 29 L59 31.5 Z" fill="#d4a72c"/>`
    : "";

  // humanos: nariz, lábios e leve sombra embaixo do lábio
  let detalhesRosto = "";
  if (n.cabeca === "humano" && !n.mascara) {
    const linha = tom(n.pele, -0.32);
    detalhesRosto = `<ellipse cx="65.2" cy="44" rx="1.6" ry="2.8" fill="${tom(n.pele, -0.12)}" opacity=".55"/>
      <path d="M65 41.2 Q66.4 44.6 65.6 46 Q64.6 46.6 63.2 46.1" stroke="${linha}" stroke-width=".8" fill="none" stroke-linecap="round" opacity=".75"/>
      <path d="M57.5 52.4 Q60.5 53.4 63.5 52.2" stroke="${linha}" stroke-width=".6" fill="none" opacity=".6"/>`;
    if (n.cilios && n.boca !== "risada") {
      const y = n.boca === "sorriso" ? 50.6 : 50.3;
      detalhesRosto += `<path d="M57 ${y} Q60.5 ${y + 1.9} 64.3 ${y - 0.3}" stroke="#d9777f" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".8"/>`;
    }
  }

  return gorro + olhos + detalhesRosto + boca + barba;
}

// ---------- Lutadores desenhados com imagem (ilustração em vez de boneco) ----------
// A imagem é dividida em camadas para mexer de forma natural:
//  rabo de cavalo (balança, atrás), corpo (respira, inclina) e olhos (piscam).
// Coordenadas em pixels da imagem; x/y/escala encaixam a imagem no quadro 100x132 do jogo.
const SPRITES = {
  julia: {
    arquivo: "sprites/julia.png?v=1", w: 364, h: 536, x: 12.6, y: 6, escala: 0.2239,
    // contorno do rabo de cavalo (o resto é corpo); "largo" avança por baixo do corpo para não abrir fresta
    rabo: "0,0 126,0 120,23 105,53 96,88 97,129 99,164 96,205 92,234 94,275 90,300 84,327 81,348 0,348",
    raboLargo: "0,0 138,0 132,23 117,53 108,88 104,129 102,164 99,205 96,234 98,275 94,300 88,327 84,348 0,348",
    olhos: [[195, 135, 13, 11], [239, 134, 10.5, 11]],
    pele: "#fbd5b8",
    // braço da frente separado: corpo sem o braço (saia completada) + braço sozinho, girando no ombro
    corpoSemBraco: "sprites/julia-corpo.png?v=1",
    braco: "sprites/julia-braco.png?v=1", ombro: [126, 240],
    // trança e manga voltam por cima do braço para esconder a junta do ombro
    cobre: ["115,180 151,180 151,198 155,223 152,249 152,270 147,289 139,299 133,298 126,287 121,271 119.5,249 117,224 115.5,198",
            "96,215 104,204 121,199 123,257 119,268 108,267 102,259 96,250"],
  },
};

function spriteSVG(n) {
  const atraso = t => (Math.random() * t).toFixed(2); // cada um respira/pisca num tempo diferente
  const s = SPRITES[n.sprite], id = `sp-${n.sprite}`;
  const img = (clip, arq = s.arquivo) => `<image href="${arq}" width="${s.w}" height="${s.h}"${clip ? ` clip-path="url(#${id}-${clip})"` : ""}/>`;
  const respira = atraso(2.6);
  const fechados = s.olhos.map(([cx, cy, rx, ry]) => `<ellipse cx="${cx}" cy="${cy + 0.5}" rx="${rx + 2.2}" ry="${ry + 1.8}" fill="${s.pele}"/>
      <path d="M${cx - rx + 1} ${cy + 1} Q${cx} ${cy + ry * 0.6} ${cx + rx - 1} ${cy}" stroke="#2b1a12" stroke-width="2.6" fill="none" stroke-linecap="round"/>`).join("");
  return `
<svg class="ninja ninja-sprite" viewBox="0 0 100 132" aria-hidden="true">
  <defs>
    <clipPath id="${id}-rabo"><polygon points="${s.raboLargo}"/></clipPath>
    ${s.cobre ? `<clipPath id="${id}-cobre">${s.cobre.map(p => `<polygon points="${p}"/>`).join("")}</clipPath>` : ""}
    <clipPath id="${id}-corpo"><path clip-rule="evenodd" d="M-5 -5 H${s.w + 5} V${s.h + 5} H-5 Z M${s.rabo.replace(/ /g, " L")} Z"/></clipPath>
  </defs>
  <g class="sombra"><ellipse cx="50" cy="126" rx="31" ry="6.5" fill="rgba(0,0,0,.3)"/><ellipse cx="50" cy="126" rx="18" ry="3.2" fill="rgba(0,0,0,.62)"/></g>
  <g class="corpo">
    <g class="sprite-flex">
      <g transform="translate(${s.x} ${s.y}) scale(${s.escala})">
        <g class="sprite-respira" style="animation-delay:-${respira}s">
          <g class="sprite-rabo"><g class="sprite-rabo-idle" style="transform-origin:${(100 / s.w * 100).toFixed(1)}% ${(30 / s.h * 100).toFixed(1)}%;animation-delay:-${atraso(3.4)}s">${img("rabo")}</g></g>
          ${img("corpo", s.corpoSemBraco || s.arquivo)}
          ${s.braco ? `<g class="sprite-braco" style="transform-origin:${(s.ombro[0] / s.w * 100).toFixed(1)}% ${(s.ombro[1] / s.h * 100).toFixed(1)}%"><g class="sprite-braco-idle" style="transform-origin:${(s.ombro[0] / s.w * 100).toFixed(1)}% ${(s.ombro[1] / s.h * 100).toFixed(1)}%;animation-delay:-${respira}s">${img("", s.braco)}</g></g>${img("cobre")}` : ""}
          <g class="sprite-piscar" style="animation-delay:-${atraso(4.6)}s">${fechados}</g>
        </g>
      </g>
    </g>
  </g>
</svg>`;
}

// ---------- Boneco completo ----------
function bonecoSVG(n) {
  if (n.sprite && SPRITES[n.sprite]) return spriteSVG(n);
  const pele = n.pele, pele2 = tom(pele, -0.18);
  const largura = n.musculoso ? 11 : 9;
  const SAIA = `<path d="M37 81 L63 81 Q69.5 91 71 106 Q50 111 29 106 Q30.5 91 37 81 Z" fill="x"/>`; // saia rodada do vestido
  const real = n.cabeca === "humano" || n.real; // acabamento mais realista (sombra, luz e detalhes)
  const mangaCor = n.jaqueta || n.camisa;

  const braco = (classe, x, frente) => {
    const sombra = frente ? 0 : -0.25;
    const manga = n.manga === "longa" ? 27 : n.manga === "curta" ? 11 : 0;
    const cx = x + largura / 2;
    let detalhes = "";
    if (n.tatuagem) detalhes += `<path d="M${x + 2} 62 l${largura - 4} 3 l-${largura - 4} 3 l${largura - 4} 3 l-${largura - 4} 3 l${largura - 4} 3" stroke="${n.tatuagem}" stroke-width="1.3" fill="none"/><path d="M${x + 1.5} 77 h${largura - 3}" stroke="${n.tatuagem}" stroke-width="1.6"/>`;
    if (n.sementes) detalhes += pontos([[x + 3, 63], [x + 7, 67], [x + 3.5, 72], [x + 7.5, 76], [x + 4, 81]], "#f6d27a", 0.7, 0.9);
    if (n.detalheJaqueta) detalhes += `<rect x="${x}" y="80" width="${largura}" height="2" fill="${n.detalheJaqueta}"/><rect x="${x}" y="83" width="${largura}" height="1.4" fill="#111"/>`;
    if (n.armadura) {
      const a = tom(n.armadura, sombra), o = tom(n.ouro, sombra);
      detalhes += `<rect x="${x - 0.7}" y="75" width="${largura + 1.4}" height="8.5" rx="2" fill="${a}"/>
        <rect x="${x - 0.7}" y="75.6" width="${largura + 1.4}" height="1.3" fill="${o}" stroke="none"/>
        <path d="M${x - 2.5} 66 Q${x - 2.5} 55.5 ${cx} 55.5 Q${x + largura + 2.5} 55.5 ${x + largura + 2.5} 66 Z" fill="${a}"/>
        <path d="M${x - 2} 66 Q${cx} 62.5 ${x + largura + 2} 66 L${x + largura + 1.5} 70 Q${cx} 67 ${x - 1.5} 70 Z" fill="${tom(n.armadura, sombra - 0.2)}"/>
        <path d="M${x - 2.3} 65.6 Q${cx} 62.2 ${x + largura + 2.3} 65.6" stroke="${o}" stroke-width="1.2" fill="none"/>`;
    }
    if (n.faixaBraco && !frente) detalhes += `<rect x="${x - 0.5}" y="66" width="${largura + 1}" height="3.6" rx="1" fill="${n.faixaBraco}"/>
        <path d="M${x} 67.5 L${x - 5} 65 L${x - 4} 69 Z M${x} 68 L${x - 4.5} 71.5 L${x - 1} 72 Z" fill="${tom(n.faixaBraco, -0.15)}"/>`;
    if (n.luvasSemDedo) detalhes += `<rect x="${x - 0.6}" y="81" width="${largura + 1.2}" height="5" rx="1.5" fill="${tom(n.maos, sombra)}"/>`;
    if (n.relogio && frente) detalhes += `<rect x="${x - 0.3}" y="83" width="${largura + 0.6}" height="3" rx="1" fill="#d4a72c"/>`;
    // humanos: braço que afina até o pulso, com ombro, cotovelo e volume
    let bracoBase, mangaForma = manga ? `<rect x="${x - 0.4}" y="58.5" width="${largura + 0.8}" height="${manga}" rx="${largura / 2}" fill="${tom(mangaCor, sombra)}"/>` : "";
    if (real) {
      const d = largura * 0.13;
      bracoBase = `<path d="M${x} 63.5 Q${x} 59 ${cx} 59 Q${x + largura} 59 ${x + largura} 63.5 L${x + largura - d} 86 Q${cx} 88.5 ${x + d} 86 Z" fill="${tom(pele, sombra)}"/>`;
      bracoBase += volume(bracoBase);
      if (!manga || manga < 20) {
        const linha = tom(pele, sombra - 0.3);
        bracoBase += `<path d="M${x + 1.2} ${manga ? 71 : 67} Q${cx} ${manga ? 73 : 69.5} ${x + largura - 1.2} ${manga ? 71 : 67}" stroke="${linha}" stroke-width=".6" fill="none" opacity=".55"/>
          <path d="M${cx - 1.6} 74.5 Q${cx} 75.4 ${cx + 1.6} 74.5" stroke="${linha}" stroke-width=".6" fill="none" opacity=".6"/>`;
      }
      if (n.mangaBufante) {
        const m = tom(mangaCor, sombra);
        mangaForma = `<path d="M${x - 2.2} 64.5 Q${x - 2.8} 56.5 ${cx} 56.5 Q${x + largura + 2.8} 56.5 ${x + largura + 2.2} 64.5 Q${x + largura + 1.6} 70 ${cx} 69.5 Q${x - 1.6} 70 ${x - 2.2} 64.5 Z" fill="${m}"/>`;
        mangaForma += `<path d="M${x - 1.4} 67.6 Q${cx} 70.6 ${x + largura + 1.4} 67.6" stroke="${tom(mangaCor, sombra + 0.3)}" stroke-width="1.3" fill="none"/>
          <path d="M${cx - 2} 58.5 Q${cx - 2.6} 63 ${cx - 1.6} 67 M${cx + 2} 58.5 Q${cx + 2.6} 63 ${cx + 1.6} 67" stroke="${tom(mangaCor, sombra - 0.25)}" stroke-width=".6" fill="none" opacity=".7"/>`;
      }
      if (mangaForma) mangaForma += volume(mangaForma);
      if (n.pulseira && frente) detalhes += [-3.3, -1.1, 1.1, 3.3].map(o => `<circle cx="${cx + o}" cy="84.6" r="1.15" fill="#fbfaf5" stroke="#9ca3af" stroke-width=".4"/>`).join("");
    } else {
      bracoBase = `<rect x="${x}" y="59" width="${largura}" height="28" rx="${largura / 2}" fill="${tom(pele, sombra)}"/>`;
    }
    const corMao = n.maos ? tom(n.maos, sombra) : frente ? pele : pele2;
    const raioMao = n.musculoso ? 6 : 5.2;
    const dedos = real
      ? `<circle cx="${cx}" cy="90" r="${raioMao}" fill="url(#g-vol-h)" stroke="none"/>
         <path d="M${cx - 3.6} 87.6 Q${cx - 0.2} 86.6 ${cx + 3.8} 87.8 M${cx - 4.4} 90.2 Q${cx} 89.3 ${cx + 4.6} 90.4 M${cx - 3.9} 92.7 Q${cx} 92 ${cx + 4} 92.9" stroke="${tom(n.maos || pele, sombra - 0.35)}" stroke-width=".65" fill="none" stroke-linecap="round"/>
         <path d="M${cx + raioMao - 1.5} 85.8 Q${cx + raioMao + 1} 88.5 ${cx + raioMao - 0.8} 91.5" stroke="${tom(n.maos || pele, sombra - 0.35)}" stroke-width=".7" fill="none" stroke-linecap="round"/>`
      : "";
    return `
    <g class="braco ${classe}">
      ${bracoBase}
      ${mangaForma}
      ${detalhes}
      ${n.luvas
        ? `<rect x="${cx - 6.5}" y="82.5" width="13" height="5" rx="1.5" fill="#f3f4f6"/>
           <rect x="${cx - 7.2}" y="85.5" width="14.4" height="12.5" rx="6" fill="${tom(n.luvas, sombra)}"/>
           <path d="M${cx - 4} 88 Q${cx} 86.5 ${cx + 3.5} 88.5" stroke="#fff" stroke-opacity=".35" stroke-width="1.4" fill="none" stroke-linecap="round"/>`
        : `<circle cx="${cx}" cy="90" r="${raioMao}" fill="${corMao}"/>${dedos}${n.luvasSemDedo ? `<path d="M${cx - 3.5} 94.2 Q${cx} 96.8 ${cx + 3.5} 94.2" stroke="${frente ? pele : pele2}" stroke-width="2.2" fill="none" stroke-linecap="round"/>` : ""}`}
    </g>`;
  };

  const perna = (classe, x, frente) => {
    const calca = tom(n.calca, frente ? 0 : -0.25);
    const s = n.sapato;
    const comprimento = n.shorts ? 13 : 26;
    return `
    <g class="perna ${classe}">
      ${n.shorts ? `<rect x="${x}" y="100" width="9.5" height="20" rx="3.5" fill="${tom(pele, frente ? 0 : -0.25)}"/>` : ""}
      <rect x="${x - 0.5}" y="93" width="10.5" height="${comprimento}" rx="3.5" fill="${calca}"/>
      ${real ? volume(`<rect x="${x - 0.5}" y="93" width="10.5" height="${comprimento}" rx="3.5" fill="x"/>`) : ""}
      ${real && !n.camuflado ? `<path d="M${x + 1.5} 106 Q${x + 4.5} 107.5 ${x + 8} 105.8" stroke="${tom(n.calca, -0.35)}" stroke-width=".6" fill="none" opacity=".7"/>` : ""}
      ${s.bota ? `<rect x="${x - 0.5}" y="112" width="11" height="9" rx="2" fill="${s.cor}"/>` : ""}
      ${s.bota && real ? volume(`<rect x="${x - 0.5}" y="112" width="11" height="9" rx="2" fill="x"/>`) : ""}
      ${s.fivela ? `<rect x="${x + 2}" y="114" width="6.5" height="2.4" rx=".6" fill="${s.fivela}"/>` : ""}
      ${n.camuflado ? `<ellipse cx="${x + 3}" cy="98" rx="2.8" ry="1.7" fill="${tom(n.calca, -0.3)}" stroke="none"/><ellipse cx="${x + 7}" cy="103" rx="2.4" ry="1.5" fill="${tom(n.calca, 0.25)}" stroke="none"/>
        <ellipse cx="${x + 2.6}" cy="108" rx="2.2" ry="1.5" fill="${tom(n.calca, 0.2)}" stroke="none"/><ellipse cx="${x + 7.2}" cy="110" rx="2.6" ry="1.5" fill="${tom(n.calca, -0.3)}" stroke="none"/>` : ""}
      ${n.camuflado && frente ? `<rect x="${x + 5}" y="98.5" width="5" height="6.5" rx="1" fill="${tom(n.calca, -0.15)}"/>` : ""}
      ${n.joelheiras ? `<rect x="${x - 0.3}" y="103.5" width="10.6" height="6.2" rx="2.6" fill="${tom(n.joelheiras, frente ? 0 : -0.25)}"/>` : ""}
      ${n.armadura ? `<rect x="${x}" y="103" width="9.5" height="6" rx="2.5" fill="${tom(n.armadura, frente ? 0 : -0.25)}"/><path d="M${x + 1} 104.3 H${x + 8.5}" stroke="${n.ouro}" stroke-width="1"/>` : ""}
      <rect x="${x - 1}" y="118.5" width="14.5" height="6.5" rx="3" fill="${s.cor}"/>
      ${real ? volume(`<rect x="${x - 1}" y="118.5" width="14.5" height="6.5" rx="3" fill="x"/>`, "g-vol-v") : ""}
      ${s.laco ? `<rect x="${x + 1.5}" y="116.6" width="8" height="2.4" rx="1" fill="${tom(s.cor, -0.1)}"/>
        <path d="M${x + 10} 120.2 L${x + 7.4} 118.4 L${x + 7.4} 122 Z M${x + 10} 120.2 L${x + 12.6} 118.4 L${x + 12.6} 122 Z" fill="${tom(s.cor, 0.2)}"/><circle cx="${x + 10}" cy="120.2" r=".9" fill="${s.cor}"/>` : ""}
      ${s.sola ? `<rect x="${x - 1}" y="123" width="14.5" height="2.2" rx="1" fill="${s.sola}"/>` : ""}
    </g>`;
  };

  // Tronco e roupa
  let roupa = `<rect x="36" y="56" width="28" height="40" rx="9" fill="${n.camisa}"/>`;
  if (n.peitoNu) {
    const p = n.pele, linha = tom(p, -0.35);
    roupa = `<rect x="35" y="56" width="30" height="40" rx="9" fill="${p}"/>
             <path d="M38 67 Q44 71 49.5 66 M50.5 66 Q56 71 62 67" stroke="${linha}" stroke-width="1.3" fill="none" stroke-linecap="round"/>
             <path d="M50 67 L50 88 M44.5 74 H55.5 M44.5 80 H55.5" stroke="${linha}" stroke-width="1" stroke-linecap="round"/>
             <path d="M41 59 Q45 61 47 64" stroke="#fff" stroke-opacity=".18" stroke-width="2" fill="none" stroke-linecap="round"/>
             ${pontos([[40, 73], [58, 75], [41, 83], [59, 84], [53.5, 61], [46, 60]], "#f6d27a", 0.7, 0.9)}`;
  }
  if (n.texto) {
    roupa = `<path d="M38 57 Q50 64 62 57 L64 96 L36 96 Z" fill="${n.camisa}"/>
             <text x="50" y="74" text-anchor="middle" font-family="Arial Black, Arial" font-weight="900" font-size="4.6" fill="#f5f5f5">${n.texto}</text>`;
  }
  if (n.estampa) {
    roupa += `<rect x="43" y="66" width="14" height="12" fill="#38bdf8"/><rect x="43" y="73" width="14" height="5" fill="#f59e0b"/>
              <path d="M45 74 L49 70 L55 70 L56 74 Z" fill="#ea580c"/><path d="M44 66 L46 62 L48 66" stroke="#16a34a" stroke-width="1.5" fill="none"/>
              <text x="44" y="64.5" font-family="Arial" font-weight="700" font-size="2.6" fill="#1f2937">SURFING</text>`;
  }
  if (n.numero) {
    roupa += `<rect x="52" y="62" width="10" height="7.5" rx="1" fill="#d97a3a" stroke="#7c3a10" stroke-width=".7"/>
              <text x="57" y="68" text-anchor="middle" font-family="Arial Black, Arial" font-weight="900" font-size="5.4" fill="#1a1a1a">${n.numero}</text>
              <path d="M50 58 L50 96" stroke="#b9561a" stroke-width="1"/>`;
  }
  if (n.distintivo) {
    roupa += `<path d="M58 62 L61 61 L63.5 62.5 L63 66 L60.5 68 L58 66 Z" fill="#cbd5e1" stroke="#64748b" stroke-width=".6"/>
              <rect x="39" y="62" width="9" height="2.6" rx=".6" fill="#e5e7eb"/>
              <path d="M38 67 H48 M52 67 H62" stroke="#141c33" stroke-width="1"/>
              <path d="M50 57 L50 86" stroke="#141c33" stroke-width=".9"/>`;
  }
  if (n.jaqueta) {
    const j = n.jaqueta;
    roupa += `<path d="M36 58 Q36 56 40 56 L46 56 L45 96 L36 96 Z" fill="${j}"/><path d="M64 58 Q64 56 60 56 L54 56 L55 96 L64 96 Z" fill="${j}"/>
              <rect x="37.5" y="66" width="6" height="5" rx="1" fill="${tom(j, -0.3)}"/><rect x="56.5" y="66" width="6" height="5" rx="1" fill="${tom(j, -0.3)}"/>
              ${n.detalheJaqueta ? `<path d="M46 56 L45 96 M54 56 L55 96" stroke="${n.detalheJaqueta}" stroke-width="1.2"/>
              <text x="40.5" y="80" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="4" fill="${n.detalheJaqueta}">S</text>
              <text x="59.5" y="80" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="4" fill="${n.detalheJaqueta}">K</text>
              <rect x="36" y="92" width="28" height="4" fill="#111"/><rect x="36" y="93" width="28" height="1.2" fill="${n.detalheJaqueta}"/>` : ""}`;
  }
  if (n.colete) {
    roupa += `<path d="M35 56 L46 56 L44 92 L35 92 Z" fill="${n.colete}"/><path d="M65 56 L54 56 L56 92 L65 92 Z" fill="${n.colete}"/>
              <path d="M46 57 L44 70 M54 57 L56 70" stroke="#d4d4d8" stroke-width=".7"/>`;
  }
  if (n.coleteTatico) {
    roupa += `<rect x="36" y="59" width="28" height="29" rx="3" fill="#0d0d0d"/>
              <rect x="40" y="62" width="14" height="5" rx="1" fill="#2a2a2a"/>
              ${[37.5, 44, 50.5, 57].map(x => `<rect x="${x}" y="75" width="5.5" height="9" rx="1" fill="#1c1c1c" stroke="#333" stroke-width=".5"/>`).join("")}
              <rect x="59" y="61" width="3" height="7" rx=".6" fill="#262626"/>`;
  }
  if (n.fivela) {
    roupa += `<rect x="35" y="87" width="30" height="5" fill="#111"/><rect x="46.5" y="86.5" width="7" height="6" rx="1" fill="none" stroke="${n.fivela}" stroke-width="1.4"/>
              <path d="M50 87.5 V91.5" stroke="${n.fivela}" stroke-width="1"/>`;
  }
  if (n.cinto || n.coleteTatico || n.distintivo) {
    roupa += `<rect x="36" y="87" width="28" height="4.5" fill="#0f0f0f"/><rect x="48" y="87.3" width="4" height="3.9" rx=".6" fill="#3a3a3a"/>
              ${n.cinto ? `<rect x="37" y="85" width="5" height="8" rx="1" fill="#1a1a1a"/><rect x="58" y="85" width="5" height="8" rx="1" fill="#1a1a1a"/>` : ""}`;
  }
  let sobrePernas = "";
  if (n.armadura) {
    const a = n.armadura, o = n.ouro, escuro = tom(a, -0.35);
    roupa += `<path d="M42 53.5 Q50 58 58 53.5 L59 59 Q50 62.5 41 59 Z" fill="${tom(a, -0.3)}"/>
      <path d="M35.5 60 Q36 56 41 57 Q50 61 59 57 Q64 56 64.5 60 L63 81 Q50 86 37 81 Z" fill="${a}"/>
      <path d="M38 61.5 Q50 66.5 62 61.5 M38.5 79 Q50 83.5 61.5 79" stroke="${o}" stroke-width="1.2" fill="none"/>
      <path d="M50 64.5 V79" stroke="${escuro}" stroke-width=".9"/>
      <path d="M40 67 Q44 71 47.5 69.5 M60 67 Q56 71 52.5 69.5" stroke="${tom(a, 0.25)}" stroke-width="1" fill="none" stroke-linecap="round"/>
      <path d="M50 66 L54 71 L50 76 L46 71 Z" fill="${o}"/><circle cx="50" cy="71" r="1.3" fill="${escuro}" stroke="none"/>
      <rect x="36" y="81.5" width="28" height="5" rx="1" fill="#1a1012"/>
      <rect x="47" y="81.5" width="6" height="5" rx="1" fill="none" stroke="${o}" stroke-width="1.2"/>
      <circle cx="39.5" cy="58.5" r="1.9" fill="${o}"/>`;
    const placa = (x1, x2) => `<path d="M${x1} 86.5 H${x2} L${x2 - 0.5} 98 Q${(x1 + x2) / 2} 99.5 ${x1 + 0.5} 98 Z" fill="${a}"/>
      <path d="M${x1 + 0.4} 90.5 H${x2 - 0.4} M${x1 + 0.4} 94.3 H${x2 - 0.4}" stroke="${escuro}" stroke-width=".8"/>
      <path d="M${x1 + 0.6} 97.6 Q${(x1 + x2) / 2} 99 ${x2 - 0.6} 97.6" stroke="${o}" stroke-width="1" fill="none"/>`;
    sobrePernas = placa(35.5, 44) + placa(44.5, 55.5) + placa(56, 64.5);
  }
  if (n.vestido) {
    const v = n.vestido, escuro = tom(v, -0.25), claro = tom(v, 0.35);
    roupa = `<path d="M37 57.5 Q50 62 63 57.5 L62.5 84 L37.5 84 Z" fill="${v}"/>
      <path d="M43 57.8 Q50 64 57 57.8" stroke="${claro}" stroke-width="1.4" fill="none"/>
      <path d="M41 66 Q44 70 47 68 M59 66 Q56 70 53 68" stroke="${escuro}" stroke-width=".9" fill="none" stroke-linecap="round"/>`;
    sobrePernas = `<path d="M29 103 L71 103 L72.5 110.5 Q50 115 27.5 110.5 Z" fill="${tom(v, 0.45)}"/>
      <path d="M28.6 109 Q50 113.3 71.4 109" stroke="${tom(v, 0.2)}" stroke-width=".8" fill="none"/>
      ${SAIA.replace('fill="x"', `fill="${v}"`)}
      <path d="M43 84 Q40 95 38.5 106.5 M50 84 L50 109 M57 84 Q60 95 61.5 106.5" stroke="${escuro}" stroke-width=".9" fill="none"/>
      <path d="M29.4 104.2 Q50 109.4 70.6 104.2" stroke="${claro}" stroke-width="1.8" fill="none"/>
      <rect x="37" y="79.3" width="26" height="4.2" rx="1.5" fill="${tom(v, -0.08)}"/>
      <path d="M53 81.4 Q47 75.5 45 78.5 Q44.6 84 53 81.4 Z M53 81.4 Q59 75.5 61 78.5 Q61.4 84 53 81.4 Z" fill="${v}"/>
      <path d="M52 82 L49.5 89 L51.8 88.2 L53 82 Z M54 82 L57 88.6 L54.8 88.4 L53 82 Z" fill="${tom(v, -0.08)}"/>
      <circle cx="53" cy="81.4" r="1.6" fill="${tom(v, -0.15)}"/>`;
  }
  if (n.regata) {
    const cam = n.camisa;
    roupa = `<rect x="35" y="56" width="30" height="40" rx="9" fill="${n.pele}"/>
      <path d="M38.5 58 Q40.5 56 43.5 57 Q50 64.5 56.5 57 Q59.5 56 61.5 58 L63.5 92 L36.5 92 Z" fill="${cam}"/>
      <path d="M41 70 Q44 73 47 72 M59 70 Q56 73 53 72" stroke="${tom(cam, -0.3)}" stroke-width=".9" fill="none" stroke-linecap="round"/>`;
    if (n.alcas) roupa += `<path d="M40.5 57.5 L42.5 82 M59.5 57.5 L57.5 82" stroke="${n.alcas}" stroke-width="2.6" stroke-linecap="round"/>
      <rect x="40.6" y="72" width="3.6" height="3" rx=".6" fill="${tom(n.alcas, 0.3)}"/><rect x="55.8" y="72" width="3.6" height="3" rx=".6" fill="${tom(n.alcas, 0.3)}"/>`;
    if (n.plaquinhas) roupa += `<path d="M44.5 57.5 Q50 67 55.5 57.5" stroke="#9ca3af" stroke-width=".7" fill="none" stroke-dasharray="1 .5"/>
      <rect x="48.4" y="65.5" width="3.4" height="5" rx="1" fill="#cbd5e1" stroke="#475569" stroke-width=".5"/><rect x="50.4" y="66.5" width="3.4" height="5" rx="1" fill="#e2e8f0" stroke="#475569" stroke-width=".5"/>`;
  }
  if (n.cintoTatico) {
    roupa += `<rect x="36" y="86" width="28" height="5" rx="1" fill="#2f2a24"/><rect x="46.5" y="86.3" width="7" height="4.4" rx=".8" fill="none" stroke="${n.ouro}" stroke-width="1.3"/>
      <rect x="37" y="87" width="5" height="6.5" rx="1" fill="#3a332b"/><rect x="58" y="87" width="5" height="6.5" rx="1" fill="#3a332b"/>`;
  }
  if (n.corrente) {
    const c = n.corrente === "ouro" ? "#e0b13a" : "#d4d4d8";
    roupa += `<path d="M42 57 Q50 69 58 57" stroke="${c}" stroke-width="1.4" fill="none" stroke-dasharray="1.2 .6"/>`;
  }

  // humanos: volume no tronco e na saia/placas (por cima da roupa)
  if (real) {
    const tronco = n.vestido ? `<path d="M37 57.5 Q50 62 63 57.5 L62.5 84 L37.5 84 Z" fill="x"/>`
      : n.armadura ? `<path d="M35.5 60 Q36 56 41 57 Q50 61 59 57 Q64 56 64.5 60 L63 81 Q50 86 37 81 Z" fill="x"/>`
      : `<rect x="35.5" y="56.5" width="29" height="35.5" rx="8.5" fill="x"/>`;
    roupa += volume(tronco) + volume(tronco, "g-vol-v");
    if (n.vestido) {
      const saia = SAIA;
      sobrePernas += volume(saia) + volume(saia, "g-vol-v")
        + `<path d="M46.5 84 L44.5 108 M53.5 84 L55.5 108.5" stroke="${tom(n.vestido, 0.3)}" stroke-width=".8" fill="none" opacity=".6"/>`;
    }
    if (n.armadura) sobrePernas += volume(`<rect x="35.5" y="86.5" width="29" height="12.5" rx="1" fill="x"/>`, "g-vol-v");
    if (n.regata) roupa += `<path d="M44 59 Q50 61.5 56 59" stroke="${tom(n.pele, -0.3)}" stroke-width=".6" fill="none" opacity=".7"/>`;
  }

  const cabeca = (CABECAS[n.cabeca] || CABECAS.laranja)(n);

  return `
<svg class="ninja" viewBox="0 0 100 132" aria-hidden="true">
  <g class="sombra"><ellipse cx="50" cy="126" rx="31" ry="6.5" fill="rgba(0,0,0,.3)"/><ellipse cx="50" cy="126" rx="18" ry="3.2" fill="rgba(0,0,0,.62)"/></g>
  <g class="corpo"${n.contorno ? ' stroke="#140b0b" stroke-width="1.1" stroke-linejoin="round"' : ""}>
    ${n.capa ? `<path d="M41 55 Q31 58 27 74 Q22 94 19 120 Q27 116 32 121 Q38 116 45 121 Q47 100 48 80 L58 57 Z" fill="${n.capa}"/>
    <path d="M35 66 Q29 88 27 116 M41 72 Q37 93 37.5 117" stroke="${tom(n.capa, -0.35)}" stroke-width="1.2" fill="none"/>
    ${real ? `<path d="M41 55 Q31 58 27 74 Q22 94 19 120 Q27 116 32 121 Q38 116 45 121 Q47 100 48 80 L58 57 Z" fill="url(#g-vol-h)" stroke="none"/>` : ""}` : ""}
    ${n.penteado === "raboTranca" ? (() => {
      const c = n.cabelo, rabo = `<path d="M37 13 Q31 2 21 7 Q11 14 12 33 Q12 48 17 60 Q13 71 16 83 Q19 92 27 97 Q24 89 26 81 Q29.5 72 27 62 Q32 51 31 39 Q31 27 37 19 Z" fill="${c}"/>`;
      return rabo + volume(rabo, "g-vol-cabelo")
        + `<path d="M21 11 Q15 26 17 44 Q19 58 16.5 72 Q16.5 84 21 91 M28 9 Q21.5 24 23 42 Q25 56 22.5 70 Q22 80 25 88" stroke="${tom(c, -0.35)}" stroke-width=".8" fill="none" stroke-linecap="round"/>
           <path d="M25 9.5 Q17.5 18 17.5 33" stroke="${tom(c, 0.3)}" stroke-width="1.2" fill="none" stroke-linecap="round"/>`;
    })() : ""}
    ${perna("perna-tras", 40, false)}
    ${braco("braco-tras", 33.5 - (largura - 9), false)}
    ${roupa}
    ${perna("perna-frente", 51, true)}
    ${sobrePernas}
    <rect x="46" y="51" width="8" height="8" fill="${pele2}"/>
    ${real ? `<rect x="46" y="51" width="8" height="8" fill="url(#g-vol-h)" stroke="none"/>` : ""}
    ${n.cachecol ? `<path d="M42 56 Q33 63 29 72 L33.5 73 Q37 66 45 60 Z" fill="${tom(n.cachecol, 0.15)}"/>` : ""}
    ${cabeca}
    ${n.cachecol ? `<path d="M37 52 Q50 60 64 52 L65 58.5 Q50 66 36 58.5 Z" fill="${n.cachecol}"/><path d="M40 56 Q50 61 61 56" stroke="#2c2c2c" stroke-width=".8" fill="none"/>` : ""}
    ${n.contorno ? `<g stroke="none">${rosto(n)}</g>` : rosto(n)}
    ${braco("braco-frente", 57, true)}
  </g>
</svg>`;
}
