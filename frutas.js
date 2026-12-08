"use strict";

// Elenco: 10 frutas lutadoras. As imagens ficam na pasta frutas/.
const LUTADORES = [
  { nome: "Pimentão",  titulo: "O Policial",          img: "frutas/pimentao.jpg",   simbolo: "🫑", cor: "#22c55e" },
  { nome: "Tomate",    titulo: "Surfista Bravo",      img: "frutas/tomate.jpg",     simbolo: "🍅", cor: "#ef4444" },
  { nome: "Mamão 69",  titulo: "O Presidiário",       img: "frutas/mamao.jpg",      simbolo: "🥭", cor: "#f97316" },
  { nome: "Limão",     titulo: "Cara Fechada",        img: "frutas/limao.jpg",      simbolo: "🍋", cor: "#eab308" },
  { nome: "Tangerina", titulo: "Tatuado da Quebrada", img: "frutas/tangerina.jpg",  simbolo: "🍊", cor: "#ea580c" },
  { nome: "Milho",     titulo: "O Estiloso",          img: "frutas/milho.webp",     simbolo: "🌽", cor: "#facc15" },
  { nome: "Abacate",   titulo: "Gangster Marombeiro", img: "frutas/abacate.webp",   simbolo: "🥑", cor: "#84cc16" },
  { nome: "Laranja",   titulo: "Boa Pinta",           img: "frutas/laranja.webp",   simbolo: "🍊", cor: "#fb923c" },
  { nome: "Berry King",titulo: "Rei da Rua",          img: "frutas/mirtilo.jpg",    simbolo: "🫐", cor: "#3b82f6" },
  { nome: "Morango",   titulo: "Forças Especiais",    img: "frutas/morango.jpg",    simbolo: "🍓", cor: "#e11d48" },
];

// Remove o fundo branco das fotos (preenchendo a partir das bordas) e recorta o lutador.
// O resultado fica guardado em lutador.arte (imagem PNG transparente).
function prepararArte(lutador) {
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => {
      const ALTURA = 420;
      const escala = Math.min(1, ALTURA / img.naturalHeight);
      const w = Math.round(img.naturalWidth * escala);
      const h = Math.round(img.naturalHeight * escala);
      const cv = document.createElement("canvas");
      cv.width = w;
      cv.height = h;
      const ctx = cv.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, w, h);
      const dados = ctx.getImageData(0, 0, w, h);
      const px = dados.data;

      const ehFundo = i => {
        const r = px[i], g = px[i + 1], b = px[i + 2];
        const max = Math.max(r, g, b), min = Math.min(r, g, b);
        // branco do fundo e a sombra cinza-clara no chão
        return min > 188 && max - min < 20;
      };

      // Preenchimento a partir das bordas
      const visitado = new Uint8Array(w * h);
      const fila = [];
      for (let x = 0; x < w; x++) fila.push(x, (h - 1) * w + x);
      for (let y = 0; y < h; y++) fila.push(y * w, y * w + w - 1);
      while (fila.length) {
        const p = fila.pop();
        if (visitado[p]) continue;
        visitado[p] = 1;
        if (!ehFundo(p * 4)) continue;
        px[p * 4 + 3] = 0;
        const x = p % w, y = (p / w) | 0;
        if (x > 0) fila.push(p - 1);
        if (x < w - 1) fila.push(p + 1);
        if (y > 0) fila.push(p - w);
        if (y < h - 1) fila.push(p + w);
      }

      // Suaviza a borda: pixels claros encostados no fundo ficam semitransparentes
      for (let p = 0; p < w * h; p++) {
        const i = p * 4;
        if (px[i + 3] === 0) continue;
        const x = p % w;
        const vizinhoFundo =
          (x > 0 && px[i - 1] === 0) || (x < w - 1 && px[i + 7] === 0) ||
          (p >= w && px[i - w * 4 + 3] === 0) || (p < w * (h - 1) && px[i + w * 4 + 3] === 0);
        if (vizinhoFundo) {
          const claro = Math.min(px[i], px[i + 1], px[i + 2]);
          if (claro > 190) px[i + 3] = Math.max(0, 255 - (claro - 190) * 4);
        }
      }
      ctx.putImageData(dados, 0, 0);

      // Recorta o espaço vazio em volta
      let x0 = w, y0 = h, x1 = 0, y1 = 0;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          if (px[(y * w + x) * 4 + 3] > 20) {
            if (x < x0) x0 = x;
            if (x > x1) x1 = x;
            if (y < y0) y0 = y;
            if (y > y1) y1 = y;
          }
        }
      }
      if (x1 <= x0 || y1 <= y0) { lutador.arte = lutador.img; return resolve(); }
      const corte = document.createElement("canvas");
      corte.width = x1 - x0 + 1;
      corte.height = y1 - y0 + 1;
      corte.getContext("2d").drawImage(cv, x0, y0, corte.width, corte.height, 0, 0, corte.width, corte.height);
      lutador.arte = corte.toDataURL("image/png");
      resolve();
    };
    img.onerror = () => { lutador.arte = lutador.img; resolve(); };
    img.src = lutador.img;
  });
}

const artesProntas = Promise.all(LUTADORES.map(prepararArte));
