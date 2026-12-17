"use strict";
// Efeitos visuais dos poderes: objetos desenhados (limão, gomos, milho...), respingos, fogo,
// gás, explosões, armas na mão, auras e os efeitos de status aparecendo no corpo.

// ---------- Degradês usados pelos desenhos (um só lugar, para não repetir ids) ----------
document.body.insertAdjacentHTML("afterbegin", `
<svg class="defs-globais" width="0" height="0" aria-hidden="true" style="position:absolute">
  <defs>
    <radialGradient id="g-limao" cx=".35" cy=".35" r=".75"><stop offset="0" stop-color="#fef9c3"/><stop offset=".45" stop-color="#facc15"/><stop offset="1" stop-color="#a16207"/></radialGradient>
    <radialGradient id="g-tomate" cx=".35" cy=".35" r=".75"><stop offset="0" stop-color="#fca5a5"/><stop offset=".45" stop-color="#dc2626"/><stop offset="1" stop-color="#7f1d1d"/></radialGradient>
    <radialGradient id="g-mirtilo" cx=".35" cy=".35" r=".75"><stop offset="0" stop-color="#a5b4fc"/><stop offset=".45" stop-color="#4338ca"/><stop offset="1" stop-color="#1e1b4b"/></radialGradient>
    <radialGradient id="g-orbe" cx=".4" cy=".4" r=".7"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="#e9d5ff"/><stop offset=".6" stop-color="#9333ea"/><stop offset="1" stop-color="#3b0764" stop-opacity=".6"/></radialGradient>
    <radialGradient id="g-semente-preta" cx=".35" cy=".35" r=".7"><stop offset="0" stop-color="#57534e"/><stop offset="1" stop-color="#0c0a09"/></radialGradient>
    <radialGradient id="g-seiva" cx=".35" cy=".35" r=".75"><stop offset="0" stop-color="#fde68a"/><stop offset=".5" stop-color="#f59e0b"/><stop offset="1" stop-color="#b45309"/></radialGradient>
    <radialGradient id="g-caroco" cx=".35" cy=".35" r=".75"><stop offset="0" stop-color="#d6a35c"/><stop offset=".5" stop-color="#92400e"/><stop offset="1" stop-color="#451a03"/></radialGradient>
    <radialGradient id="g-nevoa" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#bfdbfe" stop-opacity=".9"/><stop offset="1" stop-color="#60a5fa" stop-opacity="0"/></radialGradient>
    <linearGradient id="g-chama" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fde047"/><stop offset=".45" stop-color="#f97316"/><stop offset="1" stop-color="#dc2626" stop-opacity=".85"/></linearGradient>
  </defs>
</svg>`);

// ---------- Desenhos ----------
const ARTE = {
  gota: (cor = "#fde047") => `<svg viewBox="0 0 20 28"><path d="M10 1 Q18 14 18 19 A8 8 0 0 1 2 19 Q2 14 10 1Z" fill="${cor}" fill-opacity=".9"/><ellipse cx="7" cy="18" rx="2" ry="3.2" fill="#fff" opacity=".6"/></svg>`,
  limao: () => `<svg viewBox="0 0 44 32"><path d="M2 16 Q2 12 6 11 Q14 3 24 4 Q36 5 40 12 Q44 16 40 20 Q36 27 24 28 Q12 29 6 21 Q2 20 2 16Z" fill="url(#g-limao)"/><ellipse cx="18" cy="10" rx="8" ry="2.6" fill="#fff" opacity=".5"/><g fill="#a16207" opacity=".35"><circle cx="28" cy="18" r=".9"/><circle cx="22" cy="22" r=".9"/><circle cx="33" cy="13" r=".9"/><circle cx="14" cy="18" r=".9"/></g></svg>`,
  fatiaLimao: () => `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#eab308"/><circle cx="20" cy="20" r="15.6" fill="#fefce8"/><circle cx="20" cy="20" r="14" fill="#fde047"/>${Array.from({ length: 8 }, (_, i) => `<path d="M20 20 L${20 + 14 * Math.cos(i * Math.PI / 4)} ${20 + 14 * Math.sin(i * Math.PI / 4)}" stroke="#fefce8" stroke-width="1.6"/>`).join("")}<circle cx="20" cy="20" r="2.2" fill="#fefce8"/></svg>`,
  gomo: (cor = "#fb923c", claro = "#fed7aa") => `<svg viewBox="0 0 40 30"><path d="M1 27 Q20 -10 39 27 Q20 24 1 27Z" fill="${cor}"/><path d="M5 25 Q20 -3 35 25 Q20 22 5 25Z" fill="${claro}" opacity=".75"/><path d="M12 20 Q16 11 20 8 M20 8 Q24 11 28 20" stroke="#fff" stroke-opacity=".55" stroke-width="1" fill="none"/></svg>`,
  grao: () => `<svg viewBox="0 0 20 22"><path d="M3 5 Q10 0 17 5 L15 17 Q10 22 5 17Z" fill="#facc15" stroke="#ca8a04" stroke-width=".8"/><path d="M5 6 Q10 3 15 6 L14 9 Q10 7 6 9Z" fill="#fef9c3"/></svg>`,
  pipoca: () => `<svg viewBox="0 0 30 28"><g fill="#fffbeb" stroke="#fcd34d" stroke-width=".8"><circle cx="10" cy="12" r="7"/><circle cx="19" cy="9" r="7"/><circle cx="15" cy="18" r="7"/><circle cx="23" cy="17" r="5"/></g><path d="M12 21 Q15 25 19 21" fill="#f59e0b"/></svg>`,
  espiga: () => {
    let graos = "";
    for (let y = 8; y < 48; y += 4.2) for (let x = 6; x < 19; x += 4.2) graos += `<ellipse cx="${x}" cy="${y}" rx="1.9" ry="1.7" fill="#fde047" stroke="#ca8a04" stroke-width=".5"/>`;
    return `<svg viewBox="0 0 24 62"><path d="M4 50 Q0 30 4 10 Q12 -3 20 10 Q24 30 20 50 Z" fill="#eab308"/>${graos}<path d="M3 38 Q-3 54 9 61 Q6 50 10 42Z" fill="#65a30d"/><path d="M21 38 Q27 54 15 61 Q18 50 14 42Z" fill="#4d7c0f"/></svg>`;
  },
  tomate: () => `<svg viewBox="0 0 40 38"><circle cx="20" cy="21" r="16" fill="url(#g-tomate)"/><ellipse cx="13" cy="15" rx="5" ry="3" fill="#fff" opacity=".45"/><path d="M20 5 l3 4 5-1 -3 4 3 4 -5-1 -3 4 -3-4 -5 1 3-4 -3-4 5 1Z" fill="#15803d"/></svg>`,
  mirtilo: () => `<svg viewBox="0 0 30 30"><circle cx="15" cy="16" r="12" fill="url(#g-mirtilo)"/><path d="M11 5 l4 3 4-3 -1 4 3 2 -4 0 -2 3 -2-3 -4 0 3-2Z" fill="#1e1b4b"/><ellipse cx="10" cy="13" rx="3.5" ry="2" fill="#e0e7ff" opacity=".45"/></svg>`,
  orbe: () => `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="url(#g-orbe)"/><path d="M9 21 Q20 7 31 19 Q22 31 13 23" stroke="#f5f3ff" stroke-width="2" fill="none" opacity=".75"/><path d="M14 13 Q24 12 27 22" stroke="#c4b5fd" stroke-width="1.4" fill="none" opacity=".8"/></svg>`,
  nevoa: () => `<svg viewBox="0 0 60 40"><ellipse cx="20" cy="22" rx="18" ry="13" fill="url(#g-nevoa)"/><ellipse cx="38" cy="18" rx="20" ry="15" fill="url(#g-nevoa)"/><ellipse cx="30" cy="27" rx="22" ry="11" fill="url(#g-nevoa)"/></svg>`,
  sementeMamao: () => `<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="9" fill="#fde68a" opacity=".35"/><circle cx="10" cy="10" r="6" fill="url(#g-semente-preta)"/><circle cx="8" cy="8" r="1.7" fill="#fff" opacity=".85"/></svg>`,
  seiva: () => `<svg viewBox="0 0 40 34"><path d="M6 18 Q4 6 16 5 Q24 1 32 8 Q40 14 34 24 Q30 32 20 30 Q8 32 6 18Z" fill="url(#g-seiva)"/><ellipse cx="15" cy="11" rx="5" ry="2.5" fill="#fff" opacity=".6"/><path d="M14 30 Q15 36 17 30" fill="#d97706"/></svg>`,
  sementeMorango: () => `<svg viewBox="0 0 12 16"><path d="M6 1 Q11 8 10 11 A4 4 0 0 1 2 11 Q1 8 6 1Z" fill="#fde047" stroke="#ca8a04" stroke-width=".6"/></svg>`,
  casca: () => `<svg viewBox="0 0 40 18"><path d="M2 13 Q20 -5 38 11 Q20 3 2 13Z" fill="#ea580c" stroke="#fdba74" stroke-width="1.2"/><g fill="#c2410c" opacity=".6"><circle cx="14" cy="7" r=".8"/><circle cx="22" cy="5" r=".8"/><circle cx="29" cy="7" r=".8"/></g></svg>`,
  cascaVerde: () => `<svg viewBox="0 0 40 18"><path d="M2 13 Q20 -5 38 11 Q20 3 2 13Z" fill="#365314" stroke="#65a30d" stroke-width="1.2"/><g fill="#1a2e05" opacity=".7"><circle cx="14" cy="7" r="1"/><circle cx="22" cy="5" r="1"/><circle cx="29" cy="7" r="1"/></g></svg>`,
  folha: (cor = "#22c55e") => `<svg viewBox="0 0 24 24"><path d="M3 21 Q2 6 21 3 Q20 20 3 21Z" fill="${cor}"/><path d="M4 20 L18 6" stroke="#dcfce7" stroke-width="1"/></svg>`,
  chama: () => `<svg viewBox="0 0 30 44"><path d="M15 2 Q22 14 26 22 Q30 34 22 40 Q15 45 8 40 Q0 33 5 22 Q8 28 11 27 Q8 16 15 2Z" fill="url(#g-chama)"/><path d="M15 20 Q20 28 19 34 Q17 40 15 40 Q11 40 11 34 Q11 28 15 20Z" fill="#fef9c3" opacity=".9"/></svg>`,
  caroco: () => `<svg viewBox="0 0 30 32"><ellipse cx="15" cy="17" rx="12" ry="13" fill="url(#g-caroco)"/><ellipse cx="10" cy="11" rx="4" ry="2.5" fill="#fff" opacity=".3"/></svg>`,
  pedacoMamao: () => `<svg viewBox="0 0 30 26"><path d="M3 20 L14 3 L27 18 Q15 26 3 20Z" fill="#f97316"/><path d="M7 18 L14 7 L23 17 Q15 22 7 18Z" fill="#fdba74"/><circle cx="14" cy="15" r="1.6" fill="#1c1917"/><circle cx="18" cy="17" r="1.4" fill="#1c1917"/></svg>`,
  morango: () => `<svg viewBox="0 0 30 34"><path d="M3 12 Q15 5 27 12 Q29 24 15 33 Q1 24 3 12Z" fill="#e11d48"/><path d="M7 10 l4-7 4 5 4-5 4 7Z" fill="#16a34a"/><g fill="#fde047"><circle cx="10" cy="16" r=".9"/><circle cx="17" cy="15" r=".9"/><circle cx="22" cy="19" r=".9"/><circle cx="13" cy="22" r=".9"/><circle cx="18" cy="26" r=".9"/></g><ellipse cx="9" cy="14" rx="3" ry="1.6" fill="#fff" opacity=".35"/></svg>`,
  vitamina: () => `<svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="13" fill="#fb923c" stroke="#fed7aa" stroke-width="2"/><text x="15" y="21" text-anchor="middle" font-family="Arial Black, Arial" font-weight="900" font-size="16" fill="#fff">C</text></svg>`,
  estilhaco: () => `<svg viewBox="0 0 20 20"><path d="M2 4 L18 2 L10 18Z" fill="#bfdbfe" stroke="#fff" stroke-width=".8" opacity=".9"/></svg>`,
  pedra: () => `<svg viewBox="0 0 20 16"><path d="M2 10 L6 3 L14 2 L19 8 L15 15 L5 14Z" fill="#57534e" stroke="#292524" stroke-width=".8"/></svg>`,
  mancha: cor => `<svg viewBox="0 0 60 60"><path d="M30 6 Q36 18 45 11 Q42 23 54 26 Q42 32 49 43 Q38 38 32 52 Q28 40 17 47 Q20 36 7 32 Q18 26 11 15 Q22 20 30 6Z" fill="${cor}"/><path d="M33 50 Q34 58 36 50" fill="${cor}"/></svg>`,
  // gato pulando, de lado (o 1º é preto de olhos amarelos, o 2º é cinza de olhos verdes)
  gato: (cor, i = 0) => {
    const c = i % 2 ? "#9ca3af" : "#1f1f24", olho = i % 2 ? "#4ade80" : "#facc15", borda = "#0b0b0e";
    return `<svg viewBox="0 0 48 32"><g stroke="${borda}" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round">
      <path d="M8 15 Q1 9 4 2" stroke="${c}" stroke-width="3.4" fill="none"/>
      <path d="M11 21 L4 28 M15 22 L13 29 M28 22 L35 28 M31 20 L39 24" stroke="${c}" stroke-width="3.2"/>
      <ellipse cx="21" cy="17" rx="13" ry="7" fill="${c}"/>
      <path d="M31 8 L32 0.5 L36.5 6 Z M38.5 6 L43 0.5 L43.5 9 Z" fill="${c}"/>
      <circle cx="37" cy="12" r="7.2" fill="${c}"/></g>
      <ellipse cx="38.3" cy="11" rx="1.5" ry="2" fill="${olho}"/><ellipse cx="41.8" cy="11.4" rx="1.3" ry="1.8" fill="${olho}"/>
      <path d="M38.3 9.6 V12.4 M41.8 10.1 V12.7" stroke="#000" stroke-width=".7"/>
      <path d="M44 14 L47 13.4 M44 15.2 L47 15.6" stroke="#e5e7eb" stroke-width=".5"/>
      <path d="M39 26 L40.5 27.5 M40.5 24 L42 25" stroke="#fff" stroke-width=".8"/></svg>`;
  },
  // ondas do grito (a curva vai na frente)
  ondaSom: () => `<svg viewBox="0 0 40 40"><path d="M6 26 Q20 6 34 26" stroke="#f9a8d4" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M11 32 Q20 18 29 32" stroke="#fbcfe8" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".8"/></svg>`,
  // bola de fogo do sopro: a cabeça arredondada vai na frente e a cauda fica para trás
  rajadaFogo: () => `<svg viewBox="0 0 30 44"><g transform="rotate(180 15 22)"><path d="M15 2 Q22 14 26 22 Q30 34 22 40 Q15 45 8 40 Q0 33 5 22 Q8 28 11 27 Q8 16 15 2Z" fill="url(#g-chama)"/><path d="M15 20 Q20 28 19 34 Q17 40 15 40 Q11 40 11 34 Q11 28 15 20Z" fill="#fef9c3" opacity=".9"/></g></svg>`,
  // espiral dourada do olhar hipnótico
  espiral: () => `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#fde047" opacity=".18"/><path d="M20 20 m0 -2 a2 2 0 1 1 -2 2 a4 4 0 1 1 4 4 a6 6 0 1 1 -6 -6 a8 8 0 1 1 8 8 a10 10 0 1 1 -10 -10 a12 12 0 1 1 12 12" stroke="#fde047" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="20" cy="20" r="2.4" fill="#fff"/></svg>`,
  // corte em meia-lua da espada do gigante (a curva vai na frente)
  lamina: () => `<svg viewBox="0 0 40 80"><path d="M3 76 Q20 -14 37 76 Q20 24 3 76Z" fill="#e11d48" fill-opacity=".85" stroke="#fecdd3" stroke-width="2"/><path d="M10 64 Q20 12 30 64" stroke="#fff" stroke-width="1.6" fill="none" opacity=".8"/></svg>`,
  // placa de energia da armadura espectral
  placaEspectral: () => `<svg viewBox="0 0 30 34"><path d="M15 1 L29 9 L29 25 L15 33 L1 25 L1 9Z" fill="#be123c" fill-opacity=".55" stroke="#fda4af" stroke-width="1.6"/><path d="M15 6 L24 11 L24 23 L15 28 L6 23 L6 11Z" fill="none" stroke="#fde68a" stroke-width="1" opacity=".8"/></svg>`,
  // gigante espectral de armadura com uma espada enorme (aparece atrás de quem invoca)
  gigante: () => `<svg viewBox="0 0 120 150"><g fill="#be123c" fill-opacity=".5" stroke="#fda4af" stroke-width="2" stroke-linejoin="round">
    <path d="M30 150 L36 92 Q60 84 84 92 L90 150Z"/>
    <path d="M28 96 Q24 62 40 52 L80 52 Q96 62 92 96 Q60 106 28 96Z"/>
    <path d="M22 62 Q22 46 40 46 L44 66 Z M98 62 Q98 46 80 46 L76 66 Z"/>
    <path d="M44 46 Q42 20 60 16 Q78 20 76 46 Q60 54 44 46Z"/>
    <path d="M60 4 L66 18 L54 18Z"/>
    <path d="M84 62 Q100 58 104 40 L96 36 Q92 50 80 54Z"/></g>
    <path d="M50 34 H57 M63 34 H70" stroke="#fde68a" stroke-width="3" stroke-linecap="round"/>
    <g class="espada-gigante"><rect x="98" y="-40" width="9" height="80" rx="2" fill="#fecdd3" fill-opacity=".75" stroke="#fff" stroke-width="1.5"/>
    <rect x="90" y="36" width="25" height="5" rx="2" fill="#fde68a"/><rect x="99.5" y="40" width="6" height="12" rx="2" fill="#7f1d1d"/></g></svg>`,
};

// ---------- Projéteis dos heróis elementais ----------
// cada elemento vira algo com forma de verdade (em vez de uma bolinha): o desenho aponta para cima
// e é girado na direção do voo quando "orientar" está ligado.
Object.assign(ARTE, {
  estacaGelo: () => `<svg viewBox="0 0 16 48"><path d="M8 0 L14 16 L11.5 46 L4.5 46 L2 16 Z" fill="url(#hr-gelo)" stroke="#e0f2fe" stroke-width=".8"/><path d="M8 0 L8 46 M8 3 L11.6 16" stroke="#fff" stroke-width=".8" opacity=".85"/><path d="M4 22 L2 30 M12 26 L14 33" stroke="#bae6fd" stroke-width=".8"/></svg>`,
  laminaVento: () => `<svg viewBox="0 0 48 30"><path d="M2 26 Q24 -10 46 26 Q24 8 2 26 Z" fill="#ccfbf1" fill-opacity=".75" stroke="#fff" stroke-width="1"/><path d="M8 24 Q24 -2 40 24" stroke="#5eead4" stroke-width="1.4" fill="none" opacity=".8"/><path d="M14 25 Q24 10 34 25" stroke="#fff" stroke-width=".8" fill="none" opacity=".7"/></svg>`,
  rocha: () => `<svg viewBox="0 0 30 26"><path d="M3 15 L8 4 L19 2 L28 10 L26 21 L14 25 L4 22 Z" fill="#78716c" stroke="#292524" stroke-width="1.2"/><path d="M8 4 L13 12 L19 2 M13 12 L26 21 M13 12 L4 22" stroke="#44403c" stroke-width=".9" fill="none"/><path d="M9 6 L17 4 L20 8" stroke="#d6d3d1" stroke-width="1" fill="none" opacity=".7"/></svg>`,
  bolhaAcida: () => `<svg viewBox="0 0 24 32"><path d="M12 1 Q22 16 21 22 A9 9 0 0 1 3 22 Q2 16 12 1 Z" fill="#84cc16" fill-opacity=".9" stroke="#d9f99d" stroke-width="1"/><ellipse cx="8.5" cy="19" rx="2.4" ry="3.6" fill="#fff" opacity=".55"/><circle cx="15" cy="24" r="1.6" fill="#ecfccb" opacity=".6"/></svg>`,
  bolaFogo: () => `<svg viewBox="0 0 40 40"><defs><radialGradient id="bf" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="#fef08a"/><stop offset=".55" stop-color="#fb923c"/><stop offset=".8" stop-color="#ea580c" stop-opacity=".7"/><stop offset="1" stop-color="#7f1d1d" stop-opacity="0"/></radialGradient></defs><circle cx="20" cy="20" r="19" fill="url(#bf)"/></svg>`,
  nuvemFumaca: () => `<svg viewBox="0 0 44 36"><defs><radialGradient id="nf" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#4b5563"/><stop offset=".6" stop-color="#1f2937" stop-opacity=".85"/><stop offset="1" stop-color="#111827" stop-opacity="0"/></radialGradient></defs><circle cx="16" cy="20" r="14" fill="url(#nf)"/><circle cx="28" cy="16" r="15" fill="url(#nf)"/><circle cx="24" cy="24" r="12" fill="url(#nf)"/><circle cx="30" cy="18" r="2" fill="#f97316" opacity=".8"/></svg>`,
  vapor: () => `<svg viewBox="0 0 30 30"><defs><radialGradient id="vp" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".6" stop-color="#f5f5f4" stop-opacity=".5"/><stop offset="1" stop-color="#e7e5e4" stop-opacity="0"/></radialGradient></defs><circle cx="15" cy="15" r="14" fill="url(#vp)"/></svg>`,
});

// como cada elemento é lançado: feixe (chega na hora), jato (muitas gotas seguidas) ou um objeto em voo
const PROJ_ELEMENTO = {
  faisca: { feixe: true },
  lua: { feixe: true },
  fogo: { arte: "bolaFogo", tam: 1.5, giro: 0, modo: "jato", brilho: "#f97316" },
  gelo: { arte: "estacaGelo", tam: 0.45, giro: 0, modo: "jato", orientar: true, qtd: 3, intervalo: 70, brilho: "#7dd3fc" },
  vento: { arte: "laminaVento", tam: 1.6, giro: 0, modo: "jato", orientar: true, qtd: 2, intervalo: 90 },
  terra: { arte: "rocha", tam: 0.9, giro: 540, modo: "arco", qtd: 3, intervalo: 60 },
  pedra: { arte: "rocha", tam: 1.3, giro: 420, modo: "arco", qtd: 2, intervalo: 80 },
  agua: { arte: "gota", cor: "#7dd3fc", tam: 0.55, giro: 0, modo: "jato", orientar: true, qtd: 14, intervalo: 20, brilho: "#38bdf8" },
  vapor: { arte: "vapor", tam: 1.2, giro: 0, modo: "jato", qtd: 10, intervalo: 26 },
  gosma: { arte: "bolhaAcida", tam: 0.9, giro: 0, modo: "arco", orientar: true, qtd: 2, intervalo: 90 },
  fumaca: { arte: "nuvemFumaca", tam: 1.8, giro: 90, modo: "jato", qtd: 2, intervalo: 110 },
};
function projetilDoElemento(nome, proj) {
  if (proj.arte || proj.emoji) return proj; // golpes com desenho próprio continuam iguais
  const e = PROJ_ELEMENTO[nome];
  return e ? { ...proj, ...e, qtd: Math.max(proj.qtd || 1, e.qtd || 1) } : proj;
}

// ---------- Utilidades de posição ----------
function pontoNoPalco(ref, fx, fy) {
  const rP = $("#lutadores").getBoundingClientRect();
  const r = ref.getBoundingClientRect();
  return { x: r.left - rP.left + r.width * fx, y: r.top - rP.top + r.height * fy, w: r.width, h: r.height };
}
const sortear = (a, b) => a + Math.random() * (b - a);
const unidade = () => Math.max(16, $("#palco").getBoundingClientRect().width * 0.02); // tamanho base dos objetos

function criarNoPalco(classe, html, x, y, z) {
  const el = document.createElement("div");
  el.className = classe;
  el.innerHTML = html;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  if (z) el.style.zIndex = z;
  $("#lutadores").appendChild(el);
  return el;
}

// Solta pedaços (gotas, sementes, chamas...) que voam e caem a partir de um ponto do alvo.
function emitir(ref, o) {
  const { fx = 0.5, fy = 0.45, qtd = 8, arte, alcance = 80, gravidade = 50, dur = 800, dir = 1,
          angulos = [-180, 180], tam = [0.6, 1.1], giro = 360, z = 998, orientar = false } = o;
  const p = pontoNoPalco(ref, fx, fy);
  const u = unidade();
  for (let i = 0; i < qtd; i++) {
    const ang = (sortear(angulos[0], angulos[1]) * Math.PI) / 180;
    const dist = alcance * sortear(0.45, 1.1);
    const vx = Math.cos(ang) * dist * dir, vy = Math.sin(ang) * dist;
    const s = sortear(tam[0], tam[1]);
    const el = criarNoPalco("pedaco", arte(), p.x, p.y, z);
    el.style.width = `${u * s}px`;
    const rot0 = orientar ? (Math.atan2(vy, vx) * 180) / Math.PI - 90 + 180 : sortear(0, 360);
    const rot1 = orientar ? rot0 : rot0 + sortear(-giro, giro);
    el.animate(
      [
        { transform: `translate(-50%,-50%) rotate(${rot0}deg) scale(.4)`, opacity: 1 },
        { transform: `translate(calc(-50% + ${vx * 0.6}px), calc(-50% + ${vy * 0.6 - gravidade * 0.1}px)) rotate(${(rot0 + rot1) / 2}deg) scale(1)`, opacity: 1, offset: 0.45 },
        { transform: `translate(calc(-50% + ${vx}px), calc(-50% + ${vy + gravidade}px)) rotate(${rot1}deg) scale(.85)`, opacity: 0 },
      ],
      { duration: dur * sortear(0.8, 1.2), easing: "cubic-bezier(.15,.7,.4,1)" }
    ).finished.then(() => el.remove());
  }
}

// mancha que gruda no alvo e escorre
function mancha(ref, cor, tam = 1) {
  const p = pontoNoPalco(ref, sortear(0.4, 0.6), sortear(0.3, 0.45));
  const el = criarNoPalco("mancha", ARTE.mancha(cor), p.x, p.y, 996);
  el.style.width = `${p.w * 0.75 * tam}px`;
  el.animate(
    [
      { transform: "translate(-50%,-50%) scale(.2) rotate(0deg)", opacity: 0.95 },
      { transform: "translate(-50%,-50%) scale(1.05) rotate(8deg)", opacity: 0.95, offset: 0.12 },
      { transform: "translate(-50%,-42%) scale(1) rotate(8deg)", opacity: 0.85, offset: 0.6 },
      { transform: "translate(-50%,-30%) scale(.95) rotate(8deg)", opacity: 0 },
    ],
    { duration: 1500, easing: "ease-out" }
  ).finished.then(() => el.remove());
}

function respingo(ref, cor, { qtd = 12, dir = 1, alcance = 75, comMancha = true, tam = 1 } = {}) {
  emitir(ref, { qtd, dir, alcance: alcance * tam, gravidade: 60, angulos: [-150, 60], tam: [0.35 * tam, 0.75 * tam], arte: () => ARTE.gota(cor), orientar: true, dur: 750 });
  if (comMancha) mancha(ref, cor, tam);
}

function fumaca(ref, cor = "#9ca3af", qtd = 6, fy = 0.35, subir = 70) {
  const p = pontoNoPalco(ref, 0.5, fy);
  for (let i = 0; i < qtd; i++) {
    const el = criarNoPalco("fumaca", "", p.x + sortear(-p.w * 0.3, p.w * 0.3), p.y + sortear(-10, 10), 995);
    el.style.setProperty("--c", cor);
    const t = sortear(0.6, 1.2) * p.w * 0.45;
    el.style.width = el.style.height = `${t}px`;
    el.animate(
      [
        { transform: "translate(-50%,-50%) scale(.4)", opacity: 0 },
        { transform: "translate(-50%,-50%) scale(.9)", opacity: 0.75, offset: 0.2 },
        { transform: `translate(calc(-50% + ${sortear(-20, 20)}px), calc(-50% - ${subir * sortear(0.6, 1.2)}px)) scale(1.6)`, opacity: 0 },
      ],
      { duration: sortear(900, 1400), delay: i * 60, easing: "ease-out", fill: "backwards" }
    ).finished.then(() => el.remove());
  }
}

function onda(ref, cor, tam = 1, fy = 0.5) {
  const p = pontoNoPalco(ref, 0.5, fy);
  const el = criarNoPalco("onda", "", p.x, p.y, 994);
  el.style.setProperty("--c", cor);
  el.style.width = el.style.height = `${p.w * 1.6 * tam}px`;
  el.animate([{ transform: "translate(-50%,-50%) scale(.1)", opacity: 1 }, { transform: "translate(-50%,-50%) scale(1)", opacity: 0 }],
    { duration: 520, easing: "cubic-bezier(.2,.8,.3,1)" }).finished.then(() => el.remove());
}

function explosaoFogo(ref, dir, tam = 1) {
  onda(ref, "#f97316", tam);
  emitir(ref, { qtd: Math.round(10 * tam), dir, alcance: 70 * tam, gravidade: -50, tam: [0.6 * tam, 1.3 * tam], arte: ARTE.chama, giro: 40, dur: 700 });
  fumaca(ref, "#57534e", Math.round(4 * tam), 0.3);
  clarao("rgba(253, 186, 116, .35)");
}

// nuvem de gás/névoa que envolve o alvo
function nuvem(ref, cor, dur = 1300, tam = 1) {
  const p = pontoNoPalco(ref, 0.5, 0.42);
  for (let i = 0; i < 7; i++) {
    const el = criarNoPalco("nuvem", "", p.x + sortear(-p.w * 0.45, p.w * 0.45), p.y + sortear(-p.h * 0.3, p.h * 0.3), 997);
    el.style.setProperty("--c", cor);
    const t = p.w * sortear(0.6, 1) * tam;
    el.style.width = el.style.height = `${t}px`;
    el.animate(
      [
        { transform: "translate(-50%,-50%) scale(.2)", opacity: 0 },
        { transform: "translate(-50%,-50%) scale(1)", opacity: 0.8, offset: 0.25 },
        { transform: `translate(calc(-50% + ${sortear(-15, 15)}px), calc(-50% - 12px)) scale(1.35)`, opacity: 0 },
      ],
      { duration: dur * sortear(0.85, 1.15), delay: i * 50, easing: "ease-out", fill: "backwards" }
    ).finished.then(() => el.remove());
  }
}

// redemoinho de vento em volta do alvo
function redemoinho(ref, cor) {
  const p = pontoNoPalco(ref, 0.5, 0.5);
  for (let i = 0; i < 3; i++) {
    const el = criarNoPalco("redemoinho", "", p.x, p.y - i * p.h * 0.18, 998);
    el.style.setProperty("--c", cor);
    el.style.width = `${p.w * (1.5 - i * 0.2)}px`;
    el.style.height = `${p.w * 0.45}px`;
    el.animate(
      [{ transform: "translate(-50%,-50%) rotate(0deg) scale(.4)", opacity: 0 },
       { transform: "translate(-50%,-50%) rotate(260deg) scale(1)", opacity: 1, offset: 0.4 },
       { transform: "translate(-50%,-60%) rotate(620deg) scale(1.1)", opacity: 0 }],
      { duration: 850, delay: i * 70, easing: "ease-out", fill: "backwards" }
    ).finished.then(() => el.remove());
  }
}

// rachadura no chão e poeira
function rachadura(ref) {
  const p = pontoNoPalco(ref, 0.5, 0.98);
  const el = criarNoPalco("rachadura", `<svg viewBox="0 0 120 30"><path d="M60 15 L40 8 L22 12 L6 6 M40 8 L34 22 M60 15 L82 6 L96 14 L116 9 M82 6 L88 24 M60 15 L58 28" stroke="#0c0a09" stroke-width="2.6" fill="none" stroke-linecap="round"/></svg>`, p.x, p.y, 1);
  el.style.width = `${p.w * 2}px`;
  el.animate([{ opacity: 0, clipPath: "inset(0 50% 0 50%)" }, { opacity: 1, clipPath: "inset(0 0 0 0)", offset: 0.15 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], { duration: 1500 }).finished.then(() => el.remove());
  emitir(ref, { fy: 0.95, qtd: 8, alcance: 60, gravidade: 30, angulos: [-170, -10], tam: [0.3, 0.6], arte: ARTE.pedra, dur: 700 });
  fumaca(ref, "#a8a29e", 5, 0.92, 30);
}

// folhas subindo em espiral (cura)
function folhasEspiral(ref, cor = "#22c55e") {
  const p = pontoNoPalco(ref, 0.5, 0.95);
  const u = unidade();
  for (let i = 0; i < 9; i++) {
    const el = criarNoPalco("pedaco", ARTE.folha(cor), p.x, p.y, 999);
    el.style.width = `${u * 0.7}px`;
    const lado = i % 2 ? 1 : -1;
    el.animate(
      [
        { transform: `translate(-50%,-50%) translate(${lado * p.w * 0.5}px, 0) rotate(0deg)`, opacity: 0 },
        { transform: `translate(-50%,-50%) translate(${-lado * p.w * 0.5}px, ${-p.h * 0.35}px) rotate(180deg)`, opacity: 1, offset: 0.4 },
        { transform: `translate(-50%,-50%) translate(${lado * p.w * 0.4}px, ${-p.h * 0.75}px) rotate(320deg)`, opacity: 1, offset: 0.75 },
        { transform: `translate(-50%,-50%) translate(0, ${-p.h * 1.05}px) rotate(420deg)`, opacity: 0 },
      ],
      { duration: 1300, delay: i * 70, easing: "ease-in-out", fill: "backwards" }
    ).finished.then(() => el.remove());
  }
}

// coluna de luz subindo do chão
function colunaLuz(ref, cor) {
  const p = pontoNoPalco(ref, 0.5, 1);
  const el = criarNoPalco("coluna-luz", "", p.x, p.y, 993);
  el.style.setProperty("--c", cor);
  el.style.width = `${p.w * 1.1}px`;
  el.style.height = `${p.h * 1.4}px`;
  el.animate([{ opacity: 0, transform: "translate(-50%,-100%) scaleX(.2)" }, { opacity: 1, transform: "translate(-50%,-100%) scaleX(1)", offset: 0.3 }, { opacity: 0, transform: "translate(-50%,-100%) scaleX(1.2)" }],
    { duration: 1100, easing: "ease-out" }).finished.then(() => el.remove());
}

// riscos de velocidade atrás do lutador
function linhasVelocidade(ref, dir) {
  const p = pontoNoPalco(ref, 0.5, 0.5);
  for (let i = 0; i < 7; i++) {
    const el = criarNoPalco("risco", "", p.x - dir * p.w * 0.3, p.y + sortear(-p.h * 0.4, p.h * 0.4), 997);
    el.style.width = `${p.w * sortear(0.6, 1.3)}px`;
    el.animate([{ transform: "translate(-50%,-50%) translateX(0)", opacity: 0 }, { opacity: 0.9, offset: 0.2 }, { transform: `translate(-50%,-50%) translateX(${-dir * p.w * 1.2}px)`, opacity: 0 }],
      { duration: 420, delay: i * 50, easing: "ease-out", fill: "backwards" }).finished.then(() => el.remove());
  }
}

// pedaços voando até o alvo e formando o escudo
function cascasEnvolvendo(ref, arte) {
  const p = pontoNoPalco(ref, 0.5, 0.5);
  const u = unidade();
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const el = criarNoPalco("pedaco", arte(), p.x, p.y, 999);
    el.style.width = `${u * 1.1}px`;
    const r0 = p.w * 1.6, r1 = p.w * 0.55;
    el.animate(
      [
        { transform: `translate(-50%,-50%) translate(${Math.cos(ang) * r0}px, ${Math.sin(ang) * r0}px) rotate(${ang * 57}deg)`, opacity: 0 },
        { transform: `translate(-50%,-50%) translate(${Math.cos(ang + 1) * r1}px, ${Math.sin(ang + 1) * r1 * 1.3}px) rotate(${ang * 57 + 200}deg)`, opacity: 1, offset: 0.7 },
        { transform: `translate(-50%,-50%) translate(${Math.cos(ang + 1.3) * r1}px, ${Math.sin(ang + 1.3) * r1 * 1.3}px) rotate(${ang * 57 + 240}deg) scale(.6)`, opacity: 0 },
      ],
      { duration: 900, delay: i * 40, easing: "cubic-bezier(.3,.7,.4,1)", fill: "backwards" }
    ).finished.then(() => el.remove());
  }
}

// três riscos de garra aparecendo no alvo
function arranhao(ref, dir, atraso = 0, deslocar = 0, altura = 0.45) {
  const p = pontoNoPalco(ref, 0.5 + deslocar, altura);
  const el = criarNoPalco("arranhao", `<svg viewBox="0 0 40 40"><g stroke="#dc2626" stroke-width="3" stroke-linecap="round" fill="none">
    <path d="M8 6 Q16 20 14 34"/><path d="M18 4 Q26 19 24 36"/><path d="M28 6 Q35 19 33 32"/></g>
    <g stroke="#fff" stroke-width="1" stroke-linecap="round" fill="none" opacity=".7"><path d="M9 8 Q15 18 14 26"/><path d="M19 6 Q25 17 24 28"/></g></svg>`, p.x, p.y, 999);
  el.style.width = `${p.w * 0.9}px`;
  el.animate(
    [{ opacity: 0, clipPath: "inset(0 0 100% 0)", transform: `translate(-50%,-50%) scaleX(${dir}) rotate(-12deg)` },
     { opacity: 1, clipPath: "inset(0 0 0 0)", offset: 0.25, transform: `translate(-50%,-50%) scaleX(${dir}) rotate(-12deg)` },
     { opacity: 1, offset: 0.7, transform: `translate(-50%,-50%) scaleX(${dir}) rotate(-12deg)` },
     { opacity: 0, transform: `translate(-50%,-50%) scaleX(${dir}) rotate(-12deg)` }],
    { duration: 800, delay: atraso, fill: "backwards" }
  ).finished.then(() => el.remove());
}

// os dois gatos agarrados no alvo, arranhando sem parar, e depois pulam fora
function gatosArranhando(ref, dir, dur = 1500) {
  const u = unidade();
  // [lado no alvo (fração da largura), altura (fração), giro, índice do gato]
  const lugares = [[0.5 - dir * 0.28, 0.32, -20, 0], [0.5 - dir * 0.18, 0.66, 15, 1]];
  lugares.forEach(([fx, fy, giro, i], n) => {
    const p = pontoNoPalco(ref, fx, fy);
    const el = criarNoPalco("pedaco gato-agarrado", ARTE.gato(null, i), p.x, p.y, 1000);
    el.style.width = `${u * 2.3}px`;
    const base = `translate(-50%,-50%) scaleX(${dir}) rotate(${giro}deg)`;
    // tremidinhas de arranhar (patas indo e voltando)
    const quadros = [{ transform: `${base} scale(.7)`, opacity: 0 }, { transform: `${base} scale(1)`, opacity: 1, offset: 0.06 }];
    const vezes = 9;
    for (let k = 1; k <= vezes; k++) {
      const o = 0.06 + (k / vezes) * 0.76;
      quadros.push({ transform: `${base} translate(${k % 2 ? 3 : -2}px, ${k % 2 ? -2 : 2}px) rotate(${k % 2 ? 9 : -7}deg)`, opacity: 1, offset: o });
    }
    // pula para trás e some
    quadros.push({ transform: `translate(-50%,-50%) translate(${-dir * u * 3}px, ${-u * 2.5}px) scaleX(${dir}) rotate(${giro - dir * 40}deg)`, opacity: 0 });
    el.animate(quadros, { duration: dur, delay: n * 120, easing: "linear", fill: "backwards" }).finished.then(() => el.remove());
    // arranhões aparecendo enquanto o gato está agarrado
    for (let k = 0; k < 4; k++) {
      setTimeout(() => {
        arranhao(ref, dir, 0, (fx - 0.5) * 0.6 + (Math.random() - 0.5) * 0.12, fy + (Math.random() - 0.5) * 0.12);
        if (typeof Som !== "undefined") Som.tocar(k % 2 ? "arranhao2" : "arranhao");
      }, n * 120 + 150 + k * 300);
    }
  });
}

// gigante espectral que surge atrás de quem invoca e ergue a espada; devolve a função que o desfaz
function invocarGigante(ref, dir) {
  const p = pontoNoPalco(ref, 0.5, 1);
  const el = criarNoPalco("gigante-espectral", ARTE.gigante(), p.x - dir * p.w * 0.35, p.y, 2);
  el.style.width = `${p.h * 2.3}px`;
  el.style.setProperty("--dir", dir);
  el.animate([{ opacity: 0, transform: `translate(-50%,-100%) scaleX(${dir}) scale(.5)` }, { opacity: 1, transform: `translate(-50%,-100%) scaleX(${dir}) scale(1)` }],
    { duration: 450, easing: "cubic-bezier(.2,.8,.3,1.2)", fill: "forwards" });
  colunaLuz(ref, "#e11d48");
  return () => el.animate([{ opacity: 1 }, { opacity: 0, filter: "blur(4px)" }], { duration: 400, fill: "forwards" }).finished.then(() => el.remove());
}

// ---------- Armas na mão (desenhadas dentro do braço da frente, giram junto com ele) ----------
const ARMAS = {
  espiga: () => `<g transform="translate(55 86) scale(.55)">${ARTE.espiga().replace(/<\/?svg[^>]*>/g, "")}</g>`,
  caroco: () => `<g transform="translate(55 84) scale(.5)">${ARTE.caroco().replace(/<\/?svg[^>]*>/g, "")}</g>`,
  punhoFogo: () => {
    const chama = ARTE.chama().replace(/<\/?svg[^>]*>/g, "");
    return `<g class="arma-tremula"><circle cx="62" cy="91" r="13" fill="#f97316" opacity=".35"/><circle cx="62" cy="91" r="8" fill="#fde047" opacity=".35"/>
      <g transform="translate(47 70) rotate(-8 15 44) scale(1)">${chama}</g><g transform="translate(55 76) rotate(18 15 44) scale(.75)">${chama}</g><g transform="translate(50 82) rotate(-30 15 44) scale(.6)">${chama}</g></g>`;
  },
  maoAcida: () => `<g class="arma-tremula"><circle cx="62" cy="91" r="13" fill="#bef264" opacity=".35"/><circle cx="62" cy="91" r="8" fill="#ecfccb" opacity=".45"/><path d="M59 100 Q60.5 107 62 100 M65 99 Q66 104 67 99" fill="#a3e635"/></g>`,
};

function colocarArma(atk, nome) {
  if (!ARMAS[nome]) return () => {};
  const braco = figuraDe(atk).querySelector(".braco-frente");
  if (!braco) return () => {}; // lutador desenhado com imagem não tem braço separado
  const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
  g.setAttribute("class", "arma");
  g.innerHTML = ARMAS[nome]();
  braco.appendChild(g);
  return () => g.remove();
}

// Começa os visuais de um golpe no atacante (aura e arma). Devolve a função que limpa tudo.
function fxComecar(atk, golpe) {
  const v = VISUAIS[golpe.id] || {};
  const fig = figuraDe(atk);
  const limpar = [];
  if (v.aura) {
    fig.classList.add(`aura-${v.aura}`);
    limpar.push(() => fig.classList.remove(`aura-${v.aura}`));
  }
  const heroi = !!fig.querySelector(".heroi");
  // heróis elementais: a energia do elemento sai do corpo em partículas (no lugar de chamas desenhadas)
  if (heroi && v.aura) limpar.push(Particulas.aura(fig, atk.elemento || "lua"));
  if (v.arma && !heroi) limpar.push(colocarArma(atk, v.arma));
  if (v.invocar) limpar.push(v.invocar(fig, atk.lado === "azul" ? 1 : -1));
  return () => limpar.forEach(f => f());
}

// ---------- Visual de cada golpe ----------
// proj: objeto arremessado (arte, qtd, tam, giro, modo arco/jato/chuva, intervalo, aoChegar)
// impacto(figuraDoAlvo, dir): o que acontece quando acerta
// suporte(figuraDeQuemUsa, figuraDoAlvo, dir): visual de cura/escudo/buff
// aura: classe no atacante durante o golpe (fogo, acido, sol, roxo, calor, velocidade, verde)
// arma: objeto na mão (espiga, caroco, punhoFogo, maoAcida); rastro: fumaça enquanto corre
const VISUAIS = {
  // ----- Limão -----
  espirro: { arma: "maoAcida", proj: { arte: "gota", cor: "#fde047", qtd: 16, tam: 0.45, modo: "jato", intervalo: 22, orientar: true },
    impacto: (f, d) => { respingo(f, "#fde047", { dir: d, qtd: 14 }); fumaca(f, "#ecfccb", 4); } },
  acidez: { arma: "maoAcida", aura: "acido",
    impacto: (f, d) => { corte(f, d, "#bef264"); respingo(f, "#a3e635", { dir: d, qtd: 12 }); fumaca(f, "#d9f99d", 5); } },
  rajada: { aura: "acido", proj: { arte: "fatiaLimao", qtd: 5, tam: 0.8, giro: 900 },
    impacto: (f, d) => { redemoinho(f, "#bef264"); respingo(f, "#d9f99d", { dir: d, qtd: 10, comMancha: false }); emitir(f, { qtd: 4, dir: d, arte: ARTE.fatiaLimao, tam: [0.5, 0.8], alcance: 90 }); } },
  explosao: { aura: "acido",
    impacto: (f, d) => { onda(f, "#fde047", 1.5); emitir(f, { qtd: 6, dir: d, arte: ARTE.limao, alcance: 120, tam: [0.8, 1.2] }); emitir(f, { qtd: 6, dir: d, arte: ARTE.fatiaLimao, alcance: 110 }); respingo(f, "#fde047", { dir: d, qtd: 20, tam: 1.4 }); clarao("rgba(254, 240, 138, .5)"); } },

  // ----- Laranja -----
  casca: { suporte: (fA, fB) => { cascasEnvolvendo(fB, ARTE.casca); brilho(fB, "#fb923c"); } },
  gomos: { proj: { arte: "gomo", qtd: 3, tam: 1, giro: 720 },
    impacto: (f, d) => { respingo(f, "#fb923c", { dir: d, qtd: 12 }); } },
  vitamina: { aura: "sol",
    suporte: (fA, fB) => { emitir(fB, { fy: 0.9, qtd: 8, arte: ARTE.vitamina, gravidade: -90, alcance: 40, angulos: [-150, -30], giro: 30, dur: 1200, tam: [0.5, 0.8] }); brilho(fB, "#fb923c"); } },
  supercitrico: { aura: "sol",
    impacto: (f, d) => { onda(f, "#fb923c", 1.4); emitir(f, { qtd: 10, dir: d, arte: ARTE.gomo, alcance: 120, tam: [0.7, 1.1] }); respingo(f, "#fb923c", { dir: d, qtd: 18, tam: 1.3 }); clarao("rgba(253, 186, 116, .45)"); } },

  // ----- Milho -----
  graos: { proj: { arte: "grao", qtd: 12, tam: 0.42, modo: "jato", intervalo: 38, giro: 540 },
    impacto: (f, d) => { emitir(f, { qtd: 8, dir: d, arte: ARTE.grao, alcance: 60, tam: [0.3, 0.5] }); } },
  espiga: { arma: "espiga",
    impacto: (f, d) => { onda(f, "#facc15", 1); emitir(f, { qtd: 12, dir: d, arte: ARTE.grao, alcance: 80, tam: [0.3, 0.55] }); } },
  barragem: { proj: { arte: "espiga", qtd: 1, tam: 1.3, modo: "chuva", giro: 220 },
    impacto: (f, d) => { onda(f, "#facc15", 0.9, 0.95); emitir(f, { fy: 0.6, qtd: 12, dir: d, arte: ARTE.grao, alcance: 80, tam: [0.3, 0.55] }); fumaca(f, "#a8a29e", 4, 0.9, 30); } },
  pipocada: { proj: { arte: "grao", qtd: 10, tam: 0.45, intervalo: 45, giro: 360,
      aoChegar: f => emitir(f, { qtd: 2, arte: ARTE.pipoca, alcance: 40, tam: [0.6, 0.9], gravidade: 10 }) },
    impacto: (f, d) => { emitir(f, { qtd: 16, dir: d, arte: ARTE.pipoca, alcance: 120, tam: [0.6, 1] }); onda(f, "#fef3c7", 1.2); clarao("rgba(255, 251, 235, .45)"); } },

  // ----- Abacate -----
  oleo: { proj: { arte: "gota", cor: "#bef264", qtd: 5, tam: 0.6, orientar: true },
    suporte: (fA, fB) => { brilho(fB, "#d9f99d"); emitir(fB, { qtd: 8, arte: () => ARTE.gota("#d9f99d"), gravidade: 60, alcance: 30, angulos: [-160, -20], tam: [0.3, 0.5], dur: 1000 }); folhasEspiral(fB, "#65a30d"); } },
  cascagrossa: { proj: { arte: "cascaVerde", qtd: 3, tam: 0.9, giro: 540 },
    suporte: (fA, fB) => { cascasEnvolvendo(fB, ARTE.cascaVerde); brilho(fB, "#65a30d"); } },
  esmagadora: { arma: "caroco",
    impacto: (f, d) => { rachadura(f); onda(f, "#92400e", 1.2, 0.9); emitir(f, { qtd: 3, dir: d, arte: ARTE.caroco, alcance: 70, tam: [0.4, 0.6] }); } },
  regeneracao: { aura: "verde", proj: { arte: "folha", qtd: 6, tam: 0.6, giro: 360 },
    suporte: (fA, fB) => { colunaLuz(fB, "#4ade80"); folhasEspiral(fB); brilho(fB, "#4ade80"); } },

  // ----- Tangerina -----
  rapido: { aura: "velocidade",
    impacto: (f, d) => { onda(f, "#fdba74", 0.7); emitir(f, { qtd: 6, dir: d, arte: () => ARTE.gota("#fed7aa"), alcance: 50, tam: [0.25, 0.4], orientar: true }); } },
  cortante: { impacto: (f, d) => { corte(f, d, "#fdba74"); emitir(f, { qtd: 7, dir: d, arte: ARTE.casca, alcance: 100, tam: [0.6, 1], giro: 720 }); respingo(f, "#ef4444", { dir: d, qtd: 6, comMancha: false }); } },
  aceleracao: { aura: "velocidade",
    suporte: (fA, fB, d) => { linhasVelocidade(fB, d); fumaca(fB, "#d6d3d1", 4, 0.95, 20); brilho(fB, "#fde047"); } },
  explosaogomos: { aura: "sol",
    impacto: (f, d) => { onda(f, "#f97316", 1.5); emitir(f, { qtd: 14, dir: d, arte: () => ARTE.gomo("#f97316", "#fdba74"), alcance: 140, tam: [0.6, 1] }); respingo(f, "#f97316", { dir: d, qtd: 16, tam: 1.3 }); clarao("rgba(251, 146, 60, .45)"); } },

  // ----- Berry King (mirtilo) -----
  orbe: { proj: { arte: "orbe", qtd: 1, tam: 1.4, giro: 540, brilho: "#a855f7" },
    impacto: (f, d) => { onda(f, "#a855f7", 1); nuvem(f, "#7c3aed", 1300); respingo(f, "#6d28d9", { dir: d, qtd: 8, comMancha: false }); } },
  nevoa: { proj: { arte: "nevoa", qtd: 3, tam: 1.8, giro: 0, intervalo: 120 },
    impacto: f => { nuvem(f, "#93c5fd", 1700, 1.2); } },
  explosaomirtilo: { proj: { arte: "mirtilo", qtd: 2, tam: 0.9, giro: 540 },
    impacto: (f, d) => { respingo(f, "#4338ca", { dir: d, qtd: 12 }); onda(f, "#818cf8", 1); emitir(f, { qtd: 3, dir: d, arte: ARTE.mirtilo, alcance: 60, tam: [0.4, 0.6] }); } },
  antocianina: { aura: "roxo", proj: { arte: "orbe", qtd: 1, tam: 3, giro: 360, brilho: "#7c3aed" },
    impacto: (f, d) => { onda(f, "#7c3aed", 1.8); nuvem(f, "#1e1b4b", 1600, 1.1); respingo(f, "#7c3aed", { dir: d, qtd: 14, comMancha: false }); clarao("rgba(167, 139, 250, .45)"); } },

  // ----- Tomate -----
  polpa: { proj: { arte: "tomate", qtd: 1, tam: 1.1, giro: 540 },
    impacto: (f, d) => { respingo(f, "#dc2626", { dir: d, qtd: 18, tam: 1.2 }); emitir(f, { qtd: 6, dir: d, arte: () => ARTE.gota("#fde68a"), alcance: 50, tam: [0.2, 0.3] }); } },
  pele: { suporte: (fA, fB) => { brilho(fB, "#ef4444"); cascasEnvolvendo(fB, () => ARTE.gomo("#dc2626", "#fca5a5")); } },
  regenera: { aura: "verde", suporte: (fA, fB) => { folhasEspiral(fB, "#16a34a"); brilho(fB, "#4ade80"); } },
  molho: { proj: { arte: "gota", cor: "#b91c1c", qtd: 9, tam: 0.6, modo: "chuva", intervalo: 50, giro: 0 },
    impacto: (f, d) => { respingo(f, "#b91c1c", { dir: d, qtd: 14, tam: 1.1 }); } },

  // ----- Pimentão -----
  picante: { arma: "punhoFogo", impacto: (f, d) => explosaoFogo(f, d, 0.7) },
  investida: { aura: "calor", rastro: "fumaca",
    impacto: (f, d) => { explosaoFogo(f, d, 0.6); onda(f, "#fca5a5", 1.2); fumaca(f, "#a8a29e", 4, 0.9, 20); } },
  quebra: { arma: "punhoFogo",
    impacto: (f, d) => { onda(f, "#e0f2fe", 1.2); emitir(f, { qtd: 12, dir: d, arte: ARTE.estilhaco, alcance: 100, tam: [0.4, 0.8], giro: 720 }); } },
  furiapimentao: { aura: "fogo", rastro: "fogo", impacto: (f, d) => explosaoFogo(f, d, 1.5) },

  // ----- Morango -----
  semente: { impacto: (f, d) => { emitir(f, { qtd: 14, dir: d, arte: ARTE.sementeMorango, alcance: 80, tam: [0.25, 0.4], angulos: [-120, 60] }); respingo(f, "#e11d48", { dir: d, qtd: 8, comMancha: false }); } },
  giro: { impacto: (f, d) => { redemoinho(f, "#fb7185"); onda(f, "#e11d48", 1); } },
  geleia: { impacto: (f, d) => { geleia(f); respingo(f, "#be123c", { dir: d, qtd: 14, tam: 1.2 }); } },
  furia: { aura: "fogo", rastro: "fogo",
    impacto: (f, d) => { explosaoFogo(f, d, 1.3); emitir(f, { qtd: 8, dir: d, arte: ARTE.morango, alcance: 130, tam: [0.6, 1] }); geleia(f); } },

  // ----- Mamão -----
  sementes: { proj: { arte: "sementeMamao", qtd: 6, tam: 0.55, intervalo: 55, giro: 0 },
    impacto: (f, d) => { respingo(f, "#fde68a", { dir: d, qtd: 8, comMancha: false }); nuvem(f, "#65a30d", 1100, 0.8); } },
  digestao: { aura: "verde", suporte: (fA, fB) => { brilho(fB, "#facc15"); redemoinho(fB, "#bef264"); emitir(fB, { qtd: 8, arte: () => ARTE.gota("#d9f99d"), gravidade: -70, alcance: 30, angulos: [-150, -30], tam: [0.25, 0.4], dur: 1100 }); } },
  seiva: { proj: { arte: "seiva", qtd: 1, tam: 1.4, giro: 200 },
    impacto: (f, d) => { respingo(f, "#f59e0b", { dir: d, qtd: 10, tam: 1.2 }); } },
  tropical: { aura: "sol",
    impacto: (f, d) => { onda(f, "#f97316", 1.5); emitir(f, { qtd: 8, dir: d, arte: ARTE.pedacoMamao, alcance: 130, tam: [0.7, 1.1] }); emitir(f, { qtd: 6, dir: d, arte: () => ARTE.folha("#16a34a"), alcance: 110, tam: [0.6, 0.9] }); respingo(f, "#fb923c", { dir: d, qtd: 14, tam: 1.3 }); clarao("rgba(253, 186, 116, .45)"); } },

  // ----- Julia -----
  presa: { proj: { arte: "gato", qtd: 2, tam: 1.6, modo: "arco", intervalo: 170, giro: 0, espelhar: true },
    espera: 1300,
    impacto: (f, d) => { gatosArranhando(f, d); setTimeout(() => respingo(f, "#dc2626", { dir: d, qtd: 8, comMancha: false }), 500); } },
  grito: { aura: "grito", proj: { arte: "ondaSom", qtd: 9, tam: 1.3, modo: "jato", intervalo: 115, giro: 0, orientar: true },
    impacto: (f, d) => { onda(f, "#f9a8d4", 1.3); onda(f, "#fbcfe8", 1.7); } },

  // ----- Rubro -----
  sopro: { aura: "fogo", proj: { arte: "rajadaFogo", qtd: 18, tam: 1.1, modo: "jato", intervalo: 28, giro: 0, orientar: true },
    impacto: (f, d) => { explosaoFogo(f, d, 1.2); onda(f, "#f97316", 1.3); } },
  espectral: { aura: "espectral",
    suporte: (fA, fB) => { colunaLuz(fB, "#e11d48"); cascasEnvolvendo(fB, ARTE.placaEspectral); brilho(fB, "#fb7185"); } },
  hipnose: { aura: "hipnose", proj: { arte: "espiral", qtd: 3, tam: 0.9, modo: "jato", intervalo: 110, giro: 900, brilho: "#facc15" },
    impacto: (f, d) => { redemoinho(f, "#fde047"); nuvem(f, "#7c3aed", 1500, 0.9); emitir(f, { qtd: 4, dir: d, arte: ARTE.espiral, alcance: 50, gravidade: -20, tam: [0.4, 0.6], giro: 720 }); } },
  gigante: { aura: "espectral", invocar: invocarGigante, proj: { arte: "lamina", qtd: 1, tam: 3.2, modo: "jato", giro: 0, orientar: true, brilho: "#e11d48" },
    impacto: (f, d) => { corte(f, d, "#fecdd3"); onda(f, "#e11d48", 1.9); rachadura(f); emitir(f, { qtd: 10, dir: d, arte: ARTE.placaEspectral, alcance: 120, tam: [0.4, 0.8], giro: 540 }); clarao("rgba(225, 29, 72, .45)"); } },
};

// ---------- Efeitos de status desenhados no corpo ----------
function overlaysStatusHTML() {
  // posições fixas (x%, y% a partir de baixo) das chamas, bolhas e gotas
  const chamas = [[30, 8], [52, 14], [40, 26], [20, 34], [58, 40], [34, 50], [48, 60]];
  const bolhas = [[30, 30], [55, 34], [42, 40], [62, 28], [36, 46], [50, 52]];
  const gotas = [[34, 48], [56, 52], [44, 60], [62, 44]];
  const estilo = (x, y, i) => `--i:${i};--x:${x}%;--y:${y}%`;
  return `
    <div class="fx-chamas">${chamas.map(([x, y], i) => `<span style="${estilo(x, y, i)}">${ARTE.chama()}</span>`).join("")}</div>
    <div class="fx-bolhas">${bolhas.map(([x, y], i) => `<span style="${estilo(x, y, i)}"></span>`).join("")}</div>
    <div class="fx-gotas">${gotas.map(([x, y], i) => `<span style="${estilo(x, y, i)}">${ARTE.gota("#dc2626")}</span>`).join("")}</div>
    <div class="fx-cego"><span></span><span></span><span></span></div>`;
}

// =====================================================================
// Elenco novo (Faísca, Geleira, Brasa, Espinho, Doutora Pena, Bigorna,
// Fungo, Barbatana, Lunar, Rochedo): desenhos com luz e sombra e o visual de cada golpe.
// Objetos com "orientar" apontam para cima no desenho (a ponta vai na frente).
// =====================================================================
Object.assign(ARTE, {
  raio: (cor = "#fde047") => `<svg viewBox="0 0 24 60"><path d="M15 0 L4 27 L11.5 28 L6 60 L21 21 L13.5 20.5 L20 0Z" fill="${cor}" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/><path d="M15.5 4 L8 25" stroke="#fffbeb" stroke-width="1.2" opacity=".9"/></svg>`,
  cristal: () => `<svg viewBox="0 0 20 64"><path d="M10 0 L19 22 L15 62 L5 62 L1 22Z" fill="url(#gh-gelo)" stroke="#e0f2fe" stroke-width="1"/><path d="M10 0 L10 62 M1 22 L19 22" stroke="#fff" stroke-width=".7" opacity=".7"/><path d="M6 24 L7 56" stroke="#fff" stroke-width="1.4" opacity=".8" stroke-linecap="round"/></svg>`,
  floco: () => `<svg viewBox="0 0 30 30"><g stroke="#f0f9ff" stroke-width="1.8" stroke-linecap="round">${[0, 60, 120].map(a => `<path d="M15 2 V28 M15 7 l-3.5 -3 M15 7 l3.5 -3 M15 23 l-3.5 3 M15 23 l3.5 3" transform="rotate(${a} 15 15)"/>`).join("")}</g><circle cx="15" cy="15" r="2" fill="#bae6fd"/></svg>`,
  agulha: () => `<svg viewBox="0 0 8 40"><path d="M4 0 L6.5 34 Q4 40 1.5 34Z" fill="#fef9c3" stroke="#a16207" stroke-width=".7"/><path d="M4 3 L4.6 32" stroke="#fff" stroke-width=".6"/></svg>`,
  pena: () => `<svg viewBox="0 0 16 44"><path d="M8 44 L8 6" stroke="#78350f" stroke-width="1.2"/><path d="M8 2 Q16 10 14 24 Q12 34 8 38 Q4 34 2 24 Q0 10 8 2Z" fill="#c08a52" stroke="#5b3a1a" stroke-width=".7"/><path d="M8 8 L12 14 M8 14 L13 20 M8 20 L12.5 26 M8 10 L4 15 M8 16 L3.5 21 M8 22 L4 27" stroke="#f3e5c8" stroke-width=".6" opacity=".8"/></svg>`,
  laser: () => `<svg viewBox="0 0 16 80"><rect x="3" y="0" width="10" height="80" rx="5" fill="#ef4444" opacity=".55"/><rect x="5.5" y="2" width="5" height="76" rx="2.5" fill="#fecaca"/><rect x="7" y="4" width="2" height="72" rx="1" fill="#fff"/></svg>`,
  esporo: () => `<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="9" fill="#d9f99d" opacity=".35"/><circle cx="10" cy="10" r="5.5" fill="#a3e635" stroke="#4d7c0f" stroke-width=".7"/><circle cx="8" cy="8" r="1.6" fill="#fff" opacity=".8"/></svg>`,
  gas: (cor = "#84cc16") => `<svg viewBox="0 0 60 40"><g fill="${cor}" opacity=".5"><ellipse cx="20" cy="22" rx="18" ry="13"/><ellipse cx="38" cy="18" rx="20" ry="15"/><ellipse cx="30" cy="28" rx="22" ry="10"/></g><g fill="#fff" opacity=".25"><ellipse cx="34" cy="13" rx="9" ry="4"/></g></svg>`,
  cogumeloMini: () => `<svg viewBox="0 0 30 30"><path d="M11 16 L10 27 Q15 30 20 27 L19 16Z" fill="#f1dfbd" stroke="#78350f" stroke-width=".7"/><path d="M2 17 Q2 3 15 3 Q28 3 28 17 Q15 20 2 17Z" fill="url(#gh-chapeu)" stroke="#450a0a" stroke-width=".8"/><g fill="#fff7ed"><circle cx="9" cy="10" r="2"/><circle cx="18" cy="7" r="1.6"/><circle cx="22" cy="13" r="1.8"/></g></svg>`,
  ondaAgua: () => `<svg viewBox="0 0 60 50"><path d="M2 48 Q8 22 30 12 Q46 5 56 16 Q46 13 42 20 Q52 22 54 32 Q44 26 36 32 Q30 40 32 48Z" fill="#0ea5e9" stroke="#e0f2fe" stroke-width="1.4"/><path d="M10 44 Q16 26 32 18" stroke="#bae6fd" stroke-width="2" fill="none" stroke-linecap="round"/><g fill="#fff"><circle cx="54" cy="14" r="1.6"/><circle cx="58" cy="20" r="1.2"/><circle cx="50" cy="9" r="1"/></g></svg>`,
  nota: (cor, i = 0) => `<svg viewBox="0 0 24 30"><path d="M9 24 V4 L21 1 V20" stroke="#ede9fe" stroke-width="2.2" fill="none"/><ellipse cx="6" cy="24" rx="5" ry="3.8" fill="${i % 2 ? "#c4b5fd" : "#a78bfa"}" stroke="#ede9fe" stroke-width="1"/><ellipse cx="18" cy="20.5" rx="5" ry="3.8" fill="${i % 2 ? "#a78bfa" : "#c4b5fd"}" stroke="#ede9fe" stroke-width="1"/></svg>`,
  estrela: () => `<svg viewBox="0 0 30 30"><path d="M15 1 L19 11 L29 11.5 L21 18 L24 28.5 L15 22.5 L6 28.5 L9 18 L1 11.5 L11 11Z" fill="#fde68a" stroke="#fff" stroke-width="1"/><path d="M15 6 L17 12" stroke="#fff" stroke-width="1.2" opacity=".8"/></svg>`,
  luaArte: () => `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="#fef9c3" opacity=".2"/><path d="M26 4 A16 16 0 1 0 26 36 A12.5 12.5 0 1 1 26 4Z" fill="url(#gh-lua)" stroke="#fffbeb" stroke-width="1"/><g fill="#d97706" opacity=".3"><circle cx="12" cy="22" r="1.8"/><circle cx="16" cy="12" r="1.2"/></g></svg>`,
  rocha: (cor = "#8a817c") => `<svg viewBox="0 0 40 34"><path d="M3 20 L8 6 L20 2 L33 6 L38 18 L33 30 L18 33 L6 29Z" fill="${cor}" stroke="#1c1917" stroke-width="1.2"/><path d="M8 6 L20 2 L33 6 L26 13 L13 13Z" fill="#fff" opacity=".22"/><path d="M6 29 L18 33 L16 24Z" fill="#000" opacity=".25"/><path d="M14 17 L18 21 L16 26 M27 18 L30 23" stroke="#1c1917" stroke-width=".8" fill="none"/></svg>`,
  rochaLava: () => ARTE.rocha("#44403c").replace(/stroke="#1c1917" stroke-width=".8"/, 'stroke="#fb923c" stroke-width="1.6"'),
  placaMetal: () => `<svg viewBox="0 0 30 34"><path d="M15 1 L29 8 L29 26 L15 33 L1 26 L1 8Z" fill="url(#gh-metal)" stroke="#475569" stroke-width="1.2"/><g fill="#475569"><circle cx="6" cy="10" r="1.2"/><circle cx="24" cy="10" r="1.2"/><circle cx="6" cy="24" r="1.2"/><circle cx="24" cy="24" r="1.2"/></g></svg>`,
  escamaCacto: () => `<svg viewBox="0 0 30 34"><path d="M15 1 Q29 6 28 20 Q26 31 15 33 Q4 31 2 20 Q1 6 15 1Z" fill="#4f8f27" stroke="#1a3d0c" stroke-width="1"/><path d="M15 3 V31 M8 6 Q6 18 8 30 M22 6 Q24 18 22 30" stroke="#2f5f17" stroke-width=".8" fill="none"/><g stroke="#fef9c3" stroke-width=".6"><path d="M8 12 l-2 -1.5 M22 12 l2 -1.5 M8 22 l-2 -1.5 M22 22 l2 -1.5"/></g></svg>`,
});

// faíscas elétricas soltas em volta do alvo
const faiscas = (f, d, cor = "#fde047", qtd = 10) => Particulas.choque(f, Math.max(4, Math.round(qtd * 0.6)));
const respingoAgua = (f, d, tam = 1) => { respingo(f, "#38bdf8", { dir: d, qtd: 16, tam, comMancha: false }); emitir(f, { qtd: 8, dir: d, arte: () => ARTE.gota("#bae6fd"), alcance: 70 * tam, tam: [0.3, 0.5], orientar: true }); };

Object.assign(VISUAIS, {
  // ----- Faísca -----
  raiocerto: { aura: "eletrico", proj: { arte: "raio", qtd: 3, tam: 0.9, modo: "jato", intervalo: 60, giro: 0, orientar: true, brilho: "#fde047" },
    impacto: (f, d) => { faiscas(f, d); onda(f, "#fde047", 1); clarao("rgba(254, 249, 195, .35)"); } },
  maochoque: { aura: "eletrico", impacto: (f, d) => { faiscas(f, d, "#fde047", 14); onda(f, "#fef08a", 0.9); } },
  corrente: { aura: "eletrico", proj: { arte: "raio", qtd: 2, tam: 1.1, modo: "jato", intervalo: 80, giro: 0, orientar: true, brilho: "#fde047" },
    impacto: (f, d) => { faiscas(f, d, "#fde047", 8); onda(f, "#fde047", 0.8); } },
  tempestade: { aura: "eletrico", proj: { arte: "raio", qtd: 4, tam: 1.7, modo: "chuva", intervalo: 90, giro: 0, brilho: "#fde047" },
    impacto: (f, d) => { faiscas(f, d, "#fef08a", 14); onda(f, "#fde047", 1.5); nuvem(f, "#475569", 1200, 1.1); clarao("rgba(254, 240, 138, .55)"); } },
  // ----- Geleira -----
  estaca: { aura: "gelo", proj: { arte: "cristal", qtd: 1, tam: 1.3, modo: "jato", giro: 0, orientar: true, brilho: "#7dd3fc" },
    impacto: (f, d) => { emitir(f, { qtd: 10, dir: d, arte: ARTE.estilhaco, alcance: 80, tam: [0.3, 0.6], giro: 540 }); onda(f, "#bae6fd", 1); } },
  couraca: { aura: "gelo", suporte: (fA, fB) => { cascasEnvolvendo(fB, ARTE.cristal); brilho(fB, "#7dd3fc"); emitir(fB, { qtd: 8, arte: ARTE.floco, gravidade: 20, alcance: 40, tam: [0.3, 0.5], dur: 1200 }); } },
  nevasca: { aura: "gelo", proj: { arte: "floco", qtd: 12, tam: 0.5, modo: "jato", intervalo: 40, giro: 360 },
    impacto: (f, d) => { nuvem(f, "#e0f2fe", 1300, 1); emitir(f, { qtd: 8, dir: d, arte: ARTE.floco, alcance: 70, gravidade: 15, tam: [0.3, 0.5], dur: 1100 }); } },
  eragelo: { aura: "gelo", proj: { arte: "cristal", qtd: 5, tam: 1.4, modo: "chuva", intervalo: 70, giro: 0, orientar: true, brilho: "#7dd3fc" },
    impacto: (f, d) => { cascasEnvolvendo(f, ARTE.cristal); onda(f, "#7dd3fc", 1.6); emitir(f, { qtd: 12, dir: d, arte: ARTE.estilhaco, alcance: 110, tam: [0.4, 0.8], giro: 720 }); clarao("rgba(186, 230, 253, .5)"); } },
  // ----- Brasa -----
  punhobrasa: { aura: "fogo", arma: "punhoFogo", impacto: (f, d) => { explosaoFogo(f, d, 0.8); fumaca(f, "#57534e", 3); } },
  bolafogo: { aura: "fogo", proj: { arte: "rajadaFogo", qtd: 1, tam: 1.7, modo: "jato", giro: 0, orientar: true, brilho: "#f97316" },
    impacto: (f, d) => { explosaoFogo(f, d, 1); fumaca(f, "#78716c", 4); } },
  aquecer: { aura: "calor", suporte: (fA, fB) => { colunaLuz(fB, "#f97316"); emitir(fB, { fy: 0.9, qtd: 10, arte: ARTE.chama, gravidade: -90, alcance: 30, angulos: [-150, -30], tam: [0.3, 0.5], dur: 1000, giro: 0 }); brilho(fB, "#fb923c"); } },
  erupcao: { aura: "fogo", proj: { arte: "rochaLava", qtd: 4, tam: 1, modo: "chuva", intervalo: 80, giro: 360, brilho: "#f97316" },
    impacto: (f, d) => { explosaoFogo(f, d, 1.4); rachadura(f); fumaca(f, "#44403c", 5, 0.9, 40); clarao("rgba(249, 115, 22, .45)"); } },
  // ----- Espinho -----
  agulhas: { proj: { arte: "agulha", qtd: 10, tam: 0.6, modo: "jato", intervalo: 35, giro: 0, orientar: true },
    impacto: (f, d) => { emitir(f, { qtd: 6, dir: d, arte: ARTE.agulha, alcance: 50, tam: [0.3, 0.5] }); respingo(f, "#dc2626", { dir: d, qtd: 6, comMancha: false }); } },
  abraco: { impacto: (f, d) => { emitir(f, { qtd: 12, dir: d, arte: ARTE.agulha, alcance: 60, tam: [0.3, 0.5] }); respingo(f, "#dc2626", { dir: d, qtd: 8, comMancha: false }); } },
  couro: { aura: "verde", suporte: (fA, fB) => { cascasEnvolvendo(fB, ARTE.escamaCacto); brilho(fB, "#65a30d"); } },
  areia: { proj: { arte: "gas", cor: "#d6a35c", qtd: 5, tam: 2, modo: "jato", intervalo: 90, giro: 0 },
    impacto: (f, d) => { nuvem(f, "#d6a35c", 1600, 1.2); emitir(f, { qtd: 10, dir: d, arte: ARTE.pedra, alcance: 90, tam: [0.2, 0.4], giro: 720 }); } },
  // ----- Doutora Pena -----
  penacura: { proj: { arte: "pena", qtd: 3, tam: 0.8, giro: 200 },
    suporte: (fA, fB) => { brilho(fB, "#4ade80"); emitir(fB, { qtd: 8, arte: ARTE.pena, gravidade: 15, alcance: 40, angulos: [-160, -20], tam: [0.3, 0.5], dur: 1400, giro: 180 }); } },
  asas: { suporte: (fA, fB) => { cascasEnvolvendo(fB, ARTE.pena); brilho(fB, "#a78bfa"); } },
  bicada: { impacto: (f, d) => { corte(f, d, "#fde68a"); emitir(f, { qtd: 5, dir: d, arte: ARTE.pena, alcance: 60, gravidade: 10, tam: [0.3, 0.5] }); } },
  madrugada: { aura: "lua", proj: { arte: "nota", qtd: 4, tam: 0.6, intervalo: 120, giro: 0 },
    suporte: (fA, fB) => { colunaLuz(fB, "#c4b5fd"); emitir(fB, { qtd: 6, arte: ARTE.nota, gravidade: -40, alcance: 40, angulos: [-150, -30], tam: [0.4, 0.6], dur: 1300, giro: 0 }); brilho(fB, "#4ade80"); } },
  // ----- Bigorna -----
  hidraulico: { impacto: (f, d) => { onda(f, "#cbd5e1", 1.2); fumaca(f, "#e5e7eb", 5, 0.5, 30); emitir(f, { qtd: 8, dir: d, arte: () => ARTE.raio("#fde68a"), alcance: 60, tam: [0.15, 0.3], gravidade: 40 }); } },
  laser: { proj: { arte: "laser", qtd: 1, tam: 1.2, modo: "jato", giro: 0, orientar: true, brilho: "#ef4444" },
    impacto: (f, d) => { explosaoFogo(f, d, 0.5); onda(f, "#fca5a5", 0.8); } },
  blindagem: { suporte: (fA, fB) => { cascasEnvolvendo(fB, ARTE.placaMetal); brilho(fB, "#94a3b8"); } },
  sobrecarga: { aura: "eletrico", proj: { arte: "raio", cor: "#22d3ee", qtd: 6, tam: 1, modo: "jato", intervalo: 45, giro: 0, orientar: true, brilho: "#22d3ee" },
    impacto: (f, d) => { faiscas(f, d, "#67e8f9", 14); onda(f, "#22d3ee", 1.5); clarao("rgba(103, 232, 249, .45)"); } },
  // ----- Fungo -----
  esporos: { proj: { arte: "esporo", qtd: 7, tam: 0.5, intervalo: 60, giro: 180 },
    impacto: (f, d) => { nuvem(f, "#a3e635", 1300, 0.8); emitir(f, { qtd: 6, dir: d, arte: ARTE.esporo, alcance: 50, gravidade: -10, tam: [0.3, 0.5] }); } },
  nuvemtoxica: { aura: "toxico", proj: { arte: "gas", cor: "#84cc16", qtd: 3, tam: 1.8, intervalo: 120, giro: 0 },
    impacto: f => { nuvem(f, "#65a30d", 1700, 1.2); } },
  pulochapeu: { impacto: (f, d) => { onda(f, "#dc2626", 1.1, 0.9); emitir(f, { qtd: 8, dir: d, arte: ARTE.esporo, alcance: 60, tam: [0.3, 0.5] }); } },
  floresta: { aura: "toxico", proj: { arte: "cogumeloMini", qtd: 5, tam: 0.9, modo: "chuva", intervalo: 80, giro: 360 },
    impacto: (f, d) => { nuvem(f, "#4d7c0f", 1700, 1.3); folhasEspiral(f, "#65a30d"); clarao("rgba(132, 204, 22, .35)"); } },
  // ----- Barbatana -----
  mordida: { impacto: (f, d) => { corte(f, d, "#fff"); corte(f, -d, "#e5e7eb"); respingo(f, "#dc2626", { dir: d, qtd: 14 }); } },
  investidamar: { rastro: "fumaca", impacto: (f, d) => { respingoAgua(f, d, 1.1); onda(f, "#7dd3fc", 1); } },
  ondagigante: { proj: { arte: "ondaAgua", qtd: 1, tam: 2.6, modo: "jato", giro: 0, espelhar: true },
    impacto: (f, d) => { respingoAgua(f, d, 1.4); onda(f, "#38bdf8", 1.3); } },
  frenesi: { aura: "calor", rastro: "fumaca", impacto: (f, d) => { corte(f, d, "#fff"); corte(f, -d, "#fecaca"); respingo(f, "#dc2626", { dir: d, qtd: 20, tam: 1.3 }); clarao("rgba(220, 38, 38, .35)"); } },
  // ----- Lunar -----
  luar: { aura: "lua", proj: { arte: "luaArte", qtd: 1, tam: 1.2, modo: "jato", giro: 360, brilho: "#fde68a" },
    impacto: (f, d) => { colunaLuz(f, "#fef3c7"); onda(f, "#fde68a", 1); } },
  ninar: { aura: "lua", proj: { arte: "nota", qtd: 4, tam: 0.6, intervalo: 120, giro: 0 },
    impacto: (f, d) => { nuvem(f, "#c4b5fd", 1400, 0.8); emitir(f, { qtd: 4, dir: d, arte: ARTE.nota, alcance: 40, gravidade: -30, tam: [0.3, 0.5], giro: 0, dur: 1200 }); } },
  veu: { aura: "lua", proj: { arte: "estrela", qtd: 3, tam: 0.6, giro: 360 },
    suporte: (fA, fB) => { cascasEnvolvendo(fB, ARTE.estrela); brilho(fB, "#c4b5fd"); } },
  eclipse: { aura: "lua", proj: { arte: "luaArte", qtd: 1, tam: 3, modo: "jato", giro: 0, brilho: "#6366f1" },
    impacto: (f, d) => { nuvem(f, "#1e1b4b", 1700, 1.3); onda(f, "#818cf8", 1.6); emitir(f, { qtd: 8, dir: d, arte: ARTE.estrela, alcance: 100, tam: [0.3, 0.6], giro: 540 }); clarao("rgba(30, 27, 75, .55)"); } },
  // ----- Rochedo -----
  socopedra: { impacto: (f, d) => { onda(f, "#a8a29e", 1.1); emitir(f, { qtd: 8, dir: d, arte: ARTE.pedra, alcance: 80, tam: [0.4, 0.7], giro: 540 }); fumaca(f, "#a8a29e", 4, 0.5, 30); } },
  pelerocha: { suporte: (fA, fB) => { cascasEnvolvendo(fB, ARTE.rocha); brilho(fB, "#a8a29e"); } },
  terremoto: { proj: { arte: "rocha", qtd: 1, tam: 1.1, modo: "chuva", giro: 360 },
    impacto: (f, d) => { rachadura(f); onda(f, "#78716c", 1.3, 0.95); fumaca(f, "#a8a29e", 5, 0.9, 30); } },
  avalanche: { proj: { arte: "rocha", qtd: 6, tam: 1.3, modo: "chuva", intervalo: 70, giro: 360 },
    impacto: (f, d) => { rachadura(f); onda(f, "#a8a29e", 1.7, 0.9); emitir(f, { qtd: 10, dir: d, arte: ARTE.pedra, alcance: 120, tam: [0.4, 0.8], giro: 720 }); fumaca(f, "#d6d3d1", 6, 0.8, 40); clarao("rgba(214, 211, 209, .4)"); } },
});

// =====================================================================
// Arena dos Elementos: Ventania (vento), Gaia (terra), Maré (água),
// Caldeira (vapor), Gosma e Fuligem (fumaça). As partículas de brilho,
// faíscas e fumaça de cada elemento ficam em particulas.js.
// =====================================================================
Object.assign(ARTE, {
  laminaVento: () => `<svg viewBox="0 0 30 60"><path d="M4 58 Q30 30 6 2 Q22 30 4 58Z" fill="#ccfbf1" fill-opacity=".85" stroke="#f0fdfa" stroke-width="1.2"/><path d="M9 50 Q22 30 10 10" stroke="#fff" stroke-width="1.2" fill="none" opacity=".9"/><path d="M2 46 Q14 30 3 14" stroke="#5eead4" stroke-width="1" fill="none" opacity=".7"/></svg>`,
  tornado: () => `<svg viewBox="0 0 60 80"><g fill="none" stroke-linecap="round">
    <path d="M6 8 Q30 2 54 8" stroke="#f0fdfa" stroke-width="5" opacity=".85"/><path d="M10 20 Q30 15 50 20" stroke="#ccfbf1" stroke-width="4.5" opacity=".8"/>
    <path d="M15 32 Q30 28 45 32" stroke="#99f6e4" stroke-width="4" opacity=".8"/><path d="M20 44 Q30 41 40 44" stroke="#5eead4" stroke-width="3.5" opacity=".8"/>
    <path d="M24 56 Q30 54 36 56" stroke="#2dd4bf" stroke-width="3" opacity=".8"/><path d="M27 67 Q30 66 33 67" stroke="#14b8a6" stroke-width="2.5" opacity=".8"/>
    <path d="M8 10 Q20 30 26 60 Q28 72 30 78" stroke="#fff" stroke-width="1.2" opacity=".5"/></g>
    <path d="M48 14 Q53 11 56 15 Q52 18 48 14Z M12 40 Q16 37 19 41 Q15 43 12 40Z" fill="#4ade80"/></svg>`,
  raiz: () => `<svg viewBox="0 0 20 64"><path d="M10 64 Q4 48 10 34 Q16 20 9 2" stroke="#57341b" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M10 64 Q4 48 10 34 Q16 20 9 2" stroke="#a16207" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".7"/>
    <path d="M8 44 L2 41 M12 28 L18 25 M9 14 L4 10" stroke="#57341b" stroke-width="1.6" stroke-linecap="round"/><path d="M12 28 Q20 22 18 18 Q13 21 12 28Z M8 44 Q0 42 1 37 Q6 39 8 44Z" fill="#65a30d"/></svg>`,
  torrao: () => `<svg viewBox="0 0 40 34"><path d="M3 20 L7 8 L19 3 L32 6 L38 17 L34 29 L19 32 L6 28Z" fill="#8a5a2b" stroke="#3f2a14" stroke-width="1.2"/><path d="M7 8 L19 3 L32 6 L26 12 L12 13Z" fill="#c79a63" opacity=".7"/><path d="M5 12 Q12 6 22 4 Q30 3 34 8" stroke="#65a30d" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="14" cy="21" r="1.4" fill="#3f2a14"/><circle cx="27" cy="24" r="1.1" fill="#3f2a14"/></svg>`,
  bolhaAgua: () => `<svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="13" fill="#7dd3fc" fill-opacity=".35" stroke="#e0f2fe" stroke-width="1.4"/><path d="M8 10 Q11 6 16 6" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="20" cy="20" r="2" fill="#fff" opacity=".6"/></svg>`,
  nucleoVapor: () => `<svg viewBox="0 0 50 50"><g fill="#f5f5f4" opacity=".75"><circle cx="14" cy="22" r="10"/><circle cx="34" cy="18" r="11"/><circle cx="26" cy="33" r="12"/></g><circle cx="25" cy="25" r="9" fill="#fb923c"/><circle cx="25" cy="25" r="5.5" fill="#fde68a"/><circle cx="25" cy="25" r="2.5" fill="#fff"/><path d="M14 10 Q18 4 24 6 M34 40 Q40 44 44 38" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/></svg>`,
  gosmaBola: () => `<svg viewBox="0 0 40 40"><path d="M6 20 Q5 7 19 5 Q33 4 35 17 Q37 27 31 32 Q30 38 27 34 Q22 37 18 33 Q14 38 11 32 Q5 29 6 20Z" fill="url(#gh-gosma)" stroke="#365314" stroke-width="1"/><ellipse cx="15" cy="12" rx="5" ry="2.4" fill="#fff" opacity=".6"/><circle cx="25" cy="23" r="2.2" fill="#ecfccb" opacity=".6"/><circle cx="13" cy="24" r="1.4" fill="#ecfccb" opacity=".6"/></svg>`,
  fumacaBola: () => `<svg viewBox="0 0 60 44"><g fill="#374151" opacity=".85"><circle cx="18" cy="24" r="13"/><circle cx="34" cy="17" r="14"/><circle cx="44" cy="27" r="12"/><circle cx="28" cy="30" r="12"/></g><g fill="#6b7280" opacity=".6"><circle cx="30" cy="13" r="7"/><circle cx="16" cy="19" r="5"/></g><g fill="#fb923c"><circle cx="22" cy="30" r="1.2"/><circle cx="40" cy="22" r="1"/><circle cx="33" cy="33" r=".9"/></g></svg>`,
  cinza: () => `<svg viewBox="0 0 30 30"><path d="M3 16 L8 6 L18 3 L27 9 L26 21 L16 27 L6 24Z" fill="#1f2937" stroke="#f97316" stroke-width="1.6"/><path d="M10 12 L15 16 L12 21 M18 9 L20 15" stroke="#fdba74" stroke-width="1.2" fill="none"/></svg>`,
});

// respingo de gosma verde que gruda
const respingoGosma = (f, d, tam = 1) => { respingo(f, "#84cc16", { dir: d, qtd: 14, tam }); emitir(f, { qtd: 5, dir: d, arte: ARTE.gosmaBola, alcance: 60 * tam, tam: [0.3, 0.5], gravidade: 70 }); };
const folhasVoando = (f, d, qtd = 8) => emitir(f, { qtd, dir: d, arte: () => ARTE.folha(Math.random() < 0.5 ? "#4ade80" : "#a3e635"), alcance: 90, gravidade: 30, tam: [0.35, 0.6], giro: 720 });

Object.assign(VISUAIS, {
  // ----- Ventania -----
  laminavento: { aura: "vento", proj: { arte: "laminaVento", qtd: 2, tam: 1.1, modo: "jato", intervalo: 70, giro: 0, orientar: true, brilho: "#5eead4" },
    impacto: (f, d) => { corte(f, d, "#ccfbf1"); corte(f, -d, "#99f6e4"); redemoinho(f, "#99f6e4"); } },
  rajadavento: { aura: "vento", proj: { arte: "laminaVento", qtd: 4, tam: 0.8, modo: "jato", intervalo: 45, giro: 0, orientar: true, brilho: "#99f6e4" },
    impacto: (f, d) => { redemoinho(f, "#ccfbf1"); folhasVoando(f, d, 6); } },
  ventofavor: { aura: "vento", proj: { arte: "folha", cor: "#4ade80", qtd: 4, tam: 0.6, giro: 720 },
    suporte: (fA, fB, d) => { redemoinho(fB, "#5eead4"); folhasEspiral(fB, "#4ade80"); linhasVelocidade(fB, d || 1); } },
  furacao: { aura: "vento", proj: { arte: "tornado", qtd: 1, tam: 2.6, modo: "jato", giro: 0, brilho: "#5eead4" },
    impacto: (f, d) => { redemoinho(f, "#f0fdfa"); redemoinho(f, "#5eead4"); folhasVoando(f, d, 12); onda(f, "#99f6e4", 1.5); clarao("rgba(153, 246, 228, .35)"); } },
  // ----- Gaia -----
  brotar: { aura: "verde", proj: { arte: "folha", cor: "#4ade80", qtd: 4, tam: 0.6, giro: 360 },
    suporte: (fA, fB) => { folhasEspiral(fB, "#4ade80"); colunaLuz(fB, "#4ade80"); } },
  raizes: { aura: "terra", proj: { arte: "raiz", qtd: 3, tam: 1.2, modo: "jato", intervalo: 70, giro: 0, orientar: true },
    impacto: (f, d) => { rachadura(f); emitir(f, { fy: 0.9, qtd: 6, arte: ARTE.raiz, alcance: 40, gravidade: 0, angulos: [-120, -60], tam: [0.5, 0.8], orientar: true, dur: 900 }); } },
  muralha: { aura: "terra", suporte: (fA, fB) => { rachadura(fB); cascasEnvolvendo(fB, ARTE.torrao); brilho(fB, "#a16207"); } },
  renascer: { aura: "verde", proj: { arte: "folha", cor: "#a3e635", qtd: 8, tam: 0.6, giro: 720, intervalo: 50 },
    suporte: (fA, fB) => { folhasEspiral(fB, "#4ade80"); folhasEspiral(fB, "#a3e635"); colunaLuz(fB, "#bef264"); clarao("rgba(190, 242, 100, .3)"); } },
  // ----- Maré -----
  jatoagua: { aura: "agua", proj: { arte: "gota", cor: "#38bdf8", qtd: 16, tam: 0.55, modo: "jato", intervalo: 20, giro: 0, orientar: true, brilho: "#0ea5e9" },
    impacto: (f, d) => { respingoAgua(f, d); onda(f, "#7dd3fc", 0.9); } },
  chicoteagua: { aura: "agua", impacto: (f, d) => { corte(f, d, "#7dd3fc"); respingoAgua(f, d, 1.1); } },
  ressaca: { aura: "agua", proj: { arte: "ondaAgua", qtd: 1, tam: 2.2, modo: "jato", giro: 0, espelhar: true, brilho: "#38bdf8" },
    impacto: (f, d) => { respingoAgua(f, d, 1.2); emitir(f, { qtd: 6, dir: d, arte: ARTE.bolhaAgua, alcance: 50, gravidade: -60, tam: [0.3, 0.6], giro: 0 }); } },
  tsunami: { aura: "agua", proj: { arte: "ondaAgua", qtd: 3, tam: 3.2, modo: "jato", intervalo: 120, giro: 0, espelhar: true, brilho: "#0284c7" },
    impacto: (f, d) => { respingoAgua(f, d, 1.6); onda(f, "#38bdf8", 1.6); emitir(f, { qtd: 10, dir: d, arte: ARTE.bolhaAgua, alcance: 80, gravidade: -80, tam: [0.3, 0.7], giro: 0 }); clarao("rgba(56, 189, 248, .35)"); } },
  // ----- Caldeira -----
  escaldante: { aura: "vapor", proj: { arte: "gas", cor: "#f5f5f4", qtd: 7, tam: 1.2, modo: "jato", intervalo: 55, giro: 0, brilho: "#fdba74" },
    impacto: (f, d) => { nuvem(f, "#f5f5f4", 1000); fumaca(f, "#f5f5f4", 5, 0.4, 60); } },
  pressao: { aura: "vapor", rastro: "fumaca", impacto: (f, d) => { onda(f, "#f5f5f4", 1.2); fumaca(f, "#f5f5f4", 6, 0.5, 50); } },
  nevoaquente: { aura: "vapor", proj: { arte: "gas", cor: "#e7e5e4", qtd: 3, tam: 1.9, intervalo: 110, giro: 0 },
    impacto: (f, d) => { nuvem(f, "#f5f5f4", 1500, 1.2); } },
  explosaocaldeira: { aura: "calor", proj: { arte: "nucleoVapor", qtd: 1, tam: 1.6, giro: 360, brilho: "#fb923c" },
    impacto: (f, d) => { explosaoFogo(f, d, 1.1); nuvem(f, "#f5f5f4", 1300, 1.3); clarao("rgba(253, 186, 116, .45)"); } },
  // ----- Gosma -----
  cuspeacido: { aura: "gosma", proj: { arte: "gosmaBola", qtd: 1, tam: 0.9, giro: 360, brilho: "#a3e635" },
    impacto: (f, d) => { respingoGosma(f, d); } },
  grude: { aura: "gosma", proj: { arte: "gosmaBola", qtd: 1, tam: 1.4, giro: 200, brilho: "#84cc16" },
    impacto: (f, d) => { respingoGosma(f, d, 1.3); mancha(f, "#65a30d", 1.2); } },
  corpomole: { aura: "gosma", suporte: (fA, fB) => { cascasEnvolvendo(fB, ARTE.gosmaBola); brilho(fB, "#84cc16"); } },
  engolir: { aura: "gosma", impacto: (f, d) => { respingoGosma(f, d, 1.7); onda(f, "#a3e635", 1.4); clarao("rgba(163, 230, 53, .35)"); } },
  // ----- Fuligem -----
  cortina: { aura: "fumaca", proj: { arte: "fumacaBola", qtd: 3, tam: 1.6, intervalo: 100, giro: 0 },
    impacto: (f, d) => { nuvem(f, "#374151", 1500, 1.2); } },
  golpesombra: { aura: "fumaca", rastro: "fumaca", impacto: (f, d) => { corte(f, d, "#e5e7eb"); corte(f, -d, "#9ca3af"); respingo(f, "#dc2626", { dir: d, qtd: 8, comMancha: false }); } },
  sufocar: { aura: "fumaca", proj: { arte: "fumacaBola", qtd: 1, tam: 1.3, giro: 0 },
    impacto: (f, d) => { nuvem(f, "#1f2937", 1300); } },
  cinzas: { aura: "fumaca", proj: { arte: "cinza", qtd: 6, tam: 0.9, modo: "chuva", intervalo: 70, giro: 360, brilho: "#f97316" },
    impacto: (f, d) => { nuvem(f, "#374151", 1400, 1.2); explosaoFogo(f, d, 0.7); clarao("rgba(249, 115, 22, .3)"); } },
});

// ---------- Poderes mais reais nos heróis elementais ----------
// raio e luar viram feixes de energia de verdade; gelo vira estacas de cristal; fogo vira uma bola de fogo que arde
Object.assign(VISUAIS.raiocerto, { proj: { feixe: true } });
Object.assign(VISUAIS.corrente, { proj: { feixe: true } });
Object.assign(VISUAIS.tempestade, { proj: { feixe: true, modo: "chuva" } });
Object.assign(VISUAIS.luar, { proj: { feixe: true } });
Object.assign(VISUAIS.eclipse, { proj: { feixe: true, largo: 2.2 } });
Object.assign(VISUAIS.estaca, { proj: { arte: "estacaGelo", qtd: 3, tam: 0.42, modo: "jato", intervalo: 60, giro: 0, orientar: true } });
Object.assign(VISUAIS.eragelo, { proj: { arte: "estacaGelo", qtd: 6, tam: 0.6, modo: "chuva", intervalo: 60, giro: 0, orientar: true } });
Object.assign(VISUAIS.bolafogo, { proj: { arte: "bolaFogo", qtd: 1, tam: 2.1, modo: "jato", giro: 0 } });
