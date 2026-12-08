"use strict";

// As 10 frutas lutadoras, desenhadas como bonecos articulados (braços e pernas se mexem).
// A aparência segue as imagens de referência do usuário.
//  cabeca: pimentao | tomate | mamao | limao | tangerina | milho | abacate | laranja | mirtilo | morango
//  manga: curta | longa | nenhuma      sapato: { cor, sola, bota }
//  extras: distintivo, cinto, relogio, estampa, corrente (prata|ouro), numero, jaqueta, colete, texto,
//          coleteTatico, shorts, tatuagem, sementes, mascara, oculos (sol|aviador|redondo), gorro, barba,
//          musculoso, grande, olhos (bravo|sorriso), boca (brava|sorriso|risada)
const LUTADORES = [
  { nome: "Pimentão",   titulo: "O Policial",          simbolo: "🫑", cor: "#22c55e", cabeca: "pimentao",  pele: "#3fa535", camisa: "#1f2b4d", manga: "curta",   calca: "#1f2b4d", sapato: { cor: "#111", bota: true }, distintivo: true, cinto: true, relogio: true, olhos: "bravo", boca: "brava" },
  { nome: "Tomate",     titulo: "Surfista Bravo",      simbolo: "🍅", cor: "#ef4444", cabeca: "tomate",    pele: "#c8361d", camisa: "#d4d4d8", manga: "curta",   calca: "#141414", sapato: { cor: "#1a1a1a", sola: "#e5e7eb" }, estampa: true, corrente: "prata", olhos: "bravo", boca: "brava" },
  { nome: "Mamão 69",   titulo: "O Presidiário",       simbolo: "🥭", cor: "#f97316", cabeca: "mamao",     pele: "#ee8a3a", camisa: "#e8732a", manga: "longa",   calca: "#e8732a", sapato: { cor: "#6b3f1f", bota: true }, numero: "69", barba: true, musculoso: true, grande: true, olhos: "bravo", boca: "risada" },
  { nome: "Limão",      titulo: "Cara Fechada",        simbolo: "🍋", cor: "#eab308", cabeca: "limao",     pele: "#e6c619", camisa: "#4a3a2a", manga: "longa",   calca: "#2f4466", sapato: { cor: "#141414" }, jaqueta: "#4b4638", olhos: "bravo", boca: "brava" },
  { nome: "Tangerina",  titulo: "Tatuado da Quebrada", simbolo: "🍊", cor: "#ea580c", cabeca: "tangerina", pele: "#e0451f", camisa: "#5b1a2a", manga: "nenhuma", calca: "#3a3a3a", sapato: { cor: "#b91c1c", sola: "#f5f5f5" }, colete: "#151515", tatuagem: "#7a2410", corrente: "prata", oculos: "sol", musculoso: true, boca: "brava" },
  { nome: "Milho",      titulo: "O Estiloso",          simbolo: "🌽", cor: "#facc15", cabeca: "milho",     pele: "#6b9a3a", camisa: "#121212", manga: "curta",   calca: "#121212", sapato: { cor: "#f3f4f6", sola: "#cbd5e1" }, corrente: "ouro", olhos: "sorriso", boca: "sorriso" },
  { nome: "Abacate",    titulo: "Gangster Marombeiro", simbolo: "🥑", cor: "#84cc16", cabeca: "abacate",   pele: "#4a6a22", camisa: "#6b5560", manga: "nenhuma", calca: "#111111", sapato: { cor: "#1f1f1f" }, texto: "GANGSTER", shorts: true, musculoso: true, grande: true, olhos: "sorriso", boca: "sorriso" },
  { nome: "Laranja",    titulo: "Boa Pinta",           simbolo: "🍊", cor: "#fb923c", cabeca: "laranja",   pele: "#f59a10", camisa: "#f5f5f5", manga: "longa",   calca: "#1c1c1c", sapato: { cor: "#f3f4f6", sola: "#cbd5e1" }, jaqueta: "#121212", corrente: "prata", oculos: "aviador", boca: "sorriso" },
  { nome: "Berry King", titulo: "Rei da Rua",          simbolo: "🫐", cor: "#3b82f6", cabeca: "mirtilo",   pele: "#5a6fbf", camisa: "#f5f5f5", manga: "longa",   calca: "#141414", sapato: { cor: "#1d4ed8", sola: "#f5f5f5" }, jaqueta: "#1e3a8a", detalheJaqueta: "#d4a72c", corrente: "ouro", gorro: true, oculos: "redondo", boca: "sorriso" },
  { nome: "Morango",    titulo: "Morango Fighter",     simbolo: "🍓", cor: "#e11d48", cabeca: "morango",   pele: "#d0262b", camisa: "#d0262b", manga: "nenhuma", calca: "#1a1414", sapato: { cor: "#141010", bota: true }, peitoNu: true, cachecol: "#121212", luvas: "#d61f2b", fivela: "#d4a72c", sementes: true, musculoso: true, olhos: "bravo", boca: "brava" },
  { nome: "Rubro",      titulo: "Guerreiro Carmesim", olhosCor: "#3b2314", simbolo: "🔥", cor: "#8b1018", cabeca: "humano", pele: "#e8b48a", cabelo: "#101014", camisa: "#171923", manga: "longa", calca: "#171923", sapato: { cor: "#171923", bota: false, fivela: "#777777" }, armadura: "#8b1720", ouro: "#b58a42", capa: null, maos: "#171923", contorno: true, musculoso: true, olhos: "bravo", boca: "brava" },
  { nome: "Julia",      titulo: "A Dona dos Gatos", sprite: "julia", olhosCor: "#3f9a55", simbolo: "🐈", cor: "#ec4899", cabeca: "humano", penteado: "raboTranca", pele: "#fde8dc", cabelo: "#8a5230", ouro: "#e7559b", camisa: "#e75a9c", manga: "curta", mangaBufante: true, calca: "#fde8dc", sapato: { cor: "#b8235f", laco: true }, vestido: "#e75a9c", brinco: true, pulseira: true, maos: null, cicatriz: false, cilios: true, contorno: true, olhos: "sorriso", boca: "sorriso" },
  { nome: "Comando",    titulo: "Soldado de Elite", olhosCor: "#5a3b22", simbolo: "🎖️", cor: "#526b36", cabeca: "humano", penteado: "raboAlto", oculosCabeca: true, pele: "#e8b48a", cabelo: "#65452f", camisa: "#536b3c", manga: "nenhuma", regata: true, alcas: "#2f2a24", plaquinhas: true, cintoTatico: true, calca: "#806b4d", camuflado: true, joelheiras: "#596744", sapato: { cor: "#493b2d", bota: true, fivela: "#77715c" }, ouro: "#a58b50", maos: "#302b25", luvasSemDedo: true, faixaBraco: "#8a7a5c", capa: null, cicatriz: false, cilios: true, contorno: true, musculoso: true, olhos: "bravo", boca: "neutra" },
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
  </linearGradient>`;
if (typeof document !== "undefined" && document.body) {
  document.body.insertAdjacentHTML("afterbegin", `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${DEFS_VOLUME}</defs></svg>`);
}
// repete um desenho (mesma forma) pintado com um degradê de volume, sem contorno
const volume = (forma, grad = "g-vol-h") => forma.replace(/ fill="[^"]*"/, ` fill="url(#${grad})" stroke="none"`).replace(/class="[^"]*"/, "");

const TEXTURA = [[40, 27], [45, 23], [57, 22], [62, 28], [38, 35], [66, 36], [41, 45], [47, 50], [56, 52], [63, 46], [52, 25], [36, 41]];

// ---------- Cabeças de fruta ----------
const CABECAS = {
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
  if (n.oculos === "sol") {
    olhos = `<rect x="50" y="34" width="8.5" height="7" rx="2.5" fill="#1b1410" stroke="#a87b3f" stroke-width="1.1"/>
             <rect x="60" y="34" width="8.5" height="7" rx="2.5" fill="#1b1410" stroke="#a87b3f" stroke-width="1.1"/>
             <path d="M58.5 36 L60 36 M50 36 L33 33" stroke="#a87b3f" stroke-width="1.1"/>`;
  } else if (n.oculos === "aviador") {
    olhos = `<path d="M50 35 L58.5 35 Q59 42 54.5 42 Q50 42 50 35 Z M60 35 L68.5 35 Q68.5 42 64 42 Q60 42 60 35 Z" fill="#141414" stroke="#cbd5e1" stroke-width=".9"/>
             <path d="M58.5 35.5 L60 35.5 M50 35.5 L33 32" stroke="#cbd5e1" stroke-width=".9"/>
             <path d="M52 37 L55 36.5" stroke="#64748b" stroke-width="1" stroke-linecap="round"/>`;
  } else {
    const humano = n.cabeca === "humano";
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
  if (n.mascara) {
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
  <ellipse class="sombra" cx="50" cy="126" rx="25" ry="4" fill="rgba(0,0,0,.5)"/>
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
  const real = n.cabeca === "humano"; // acabamento mais realista (sombra, luz e detalhes)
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
  <ellipse class="sombra" cx="50" cy="126" rx="25" ry="4" fill="rgba(0,0,0,.5)"/>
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
