"use strict";
// Partículas da Arena dos Elementos: uma camada <canvas> por cima da arena que desenha
// brilho, faíscas, brasas, fumaça, gotas, estilhaços, raios e ondas de choque.
// Cada elemento tem o seu jeito de explodir, deixar rastro e carregar a ultimate.

const Particulas = (() => {
  const MAX = 900;
  let cv = null, ctx = null, larg = 0, alt = 0, dpr = 1;
  let lista = [];
  let rodando = false, ultimo = 0;
  let escuro = 0, escuroAlvo = 0, escuroCor = "0,0,0";
  let tremor = 0;
  let ambienteLigado = false;

  const sort = (a, b) => a + Math.random() * (b - a);
  const escolher = arr => arr[Math.floor(Math.random() * arr.length)];

  // ---------- Paleta e jeito de cada elemento ----------
  const EL = {
    fogo:   { cores: ["#fff7cc", "#fde047", "#fb923c", "#f97316", "#dc2626"], luz: "#f97316", fumaca: "#3f3a36" },
    gelo:   { cores: ["#ffffff", "#e0f2fe", "#bae6fd", "#7dd3fc", "#38bdf8"], luz: "#7dd3fc", fumaca: "#e0f2fe" },
    vento:  { cores: ["#ffffff", "#f0fdfa", "#ccfbf1", "#99f6e4", "#5eead4"], luz: "#5eead4", fumaca: "#ccfbf1" },
    terra:  { cores: ["#d9b98a", "#a16207", "#854d0e", "#65a30d", "#3f2a14"], luz: "#a3e635", fumaca: "#b8a07e" },
    agua:   { cores: ["#ffffff", "#e0f2fe", "#7dd3fc", "#38bdf8", "#0284c7"], luz: "#38bdf8", fumaca: "#bae6fd" },
    vapor:  { cores: ["#ffffff", "#f5f5f4", "#fed7aa", "#fdba74", "#e7e5e4"], luz: "#fdba74", fumaca: "#f5f5f4" },
    faisca: { cores: ["#ffffff", "#fef9c3", "#fde047", "#facc15", "#a5b4fc"], luz: "#fde047", fumaca: "#475569" },
    pedra:  { cores: ["#e7e5e4", "#a8a29e", "#78716c", "#57534e", "#44403c"], luz: "#d6d3d1", fumaca: "#a8a29e" },
    gosma:  { cores: ["#ecfccb", "#d9f99d", "#a3e635", "#84cc16", "#4d7c0f"], luz: "#a3e635", fumaca: "#bef264" },
    fumaca: { cores: ["#fdba74", "#f97316", "#6b7280", "#4b5563", "#1f2937"], luz: "#f97316", fumaca: "#1f2937" },
    lua:    { cores: ["#ffffff", "#fef3c7", "#fde68a", "#c4b5fd", "#818cf8"], luz: "#a5b4fc", fumaca: "#312e81" },
  };
  const el = nome => EL[nome] || EL.lua;

  // ---------- Canvas ----------
  function preparar() {
    const palco = document.getElementById("palco");
    if (!palco) return false;
    if (!cv || !cv.isConnected) {
      cv = document.createElement("canvas");
      cv.className = "camada-particulas";
      palco.appendChild(cv);
      ctx = cv.getContext("2d");
    }
    const r = palco.getBoundingClientRect();
    if (r.width < 2) return false;
    const novoDpr = Math.min(2, window.devicePixelRatio || 1);
    if (Math.round(r.width) !== larg || Math.round(r.height) !== alt || novoDpr !== dpr) {
      larg = Math.round(r.width); alt = Math.round(r.height); dpr = novoDpr;
      cv.width = larg * dpr; cv.height = alt * dpr;
    }
    return true;
  }

  // ponto de uma figura em coordenadas do canvas
  function ponto(ref, fx = 0.5, fy = 0.45) {
    if (!preparar() || !ref) return null;
    const rc = cv.getBoundingClientRect(), r = ref.getBoundingClientRect();
    return { x: r.left - rc.left + r.width * fx, y: r.top - rc.top + r.height * fy, w: r.width, h: r.height };
  }

  // brilho redondo pré-desenhado por cor (muito mais leve do que gradiente a cada quadro)
  const sprites = {};
  function spriteBrilho(cor) {
    if (sprites[cor]) return sprites[cor];
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d");
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(0.18, cor);
    gr.addColorStop(0.5, hexA(cor, 0.35));
    gr.addColorStop(1, hexA(cor, 0));
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
    return (sprites[cor] = c);
  }
  const fumacas = {};
  function spriteFumaca(cor) {
    if (fumacas[cor]) return fumacas[cor];
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d");
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, hexA(cor, 0.85));
    gr.addColorStop(0.55, hexA(cor, 0.4));
    gr.addColorStop(1, hexA(cor, 0));
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
    return (fumacas[cor] = c);
  }
  function hexA(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
  }

  // ---------- Criação ----------
  // tipos: brilho, faisca, fumaca, caco, gota, anel, raio, estrela, folha, risco
  function add(p) {
    if (lista.length >= MAX) lista.shift();
    p.t = 0;
    p.vida = p.vida || 0.8;
    p.vx = p.vx || 0; p.vy = p.vy || 0;
    p.g = p.g || 0;
    p.atrito = p.atrito ?? 0.98;
    p.tam = p.tam || 4;
    p.rot = p.rot ?? Math.random() * Math.PI * 2;
    p.vrot = p.vrot ?? 0;
    lista.push(p);
    ligar();
    return p;
  }

  function explosao(x, y, o) {
    const { qtd = 20, vel = [80, 260], ang = [0, Math.PI * 2], tipo = "brilho", cores, vida = [0.4, 0.9], tam = [2, 5], g = 0, atrito = 0.96, dir = 1, extra = {} } = o;
    for (let i = 0; i < qtd; i++) {
      const a = sort(ang[0], ang[1]);
      const v = sort(vel[0], vel[1]);
      add({ tipo, x, y, vx: Math.cos(a) * v * dir, vy: Math.sin(a) * v, cor: escolher(cores), vida: sort(vida[0], vida[1]), tam: sort(tam[0], tam[1]), g, atrito, vrot: sort(-8, 8), ...extra });
    }
  }

  function anel(x, y, cor, raio, { vida = 0.45, achatado = 1, largura = 5 } = {}) {
    add({ tipo: "anel", x, y, cor, raio, vida, achatado, largura, atrito: 1 });
  }
  function flash(x, y, cor, tam, vida = 0.25) {
    add({ tipo: "brilho", x, y, cor, tam, vida, atrito: 1, flash: true });
  }
  function raio(x0, y0, x1, y1, cor = "#fde047", vida = 0.22, galhos = true) {
    add({ tipo: "raio", x: x0, y: y0, x1, y1, cor, vida, atrito: 1, pontos: zigue(x0, y0, x1, y1, galhos) });
  }
  function zigue(x0, y0, x1, y1, galhos) {
    const pts = [[x0, y0]];
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, n = Math.max(9, Math.round(len / 16));
    const nx = -dy / len, ny = dx / len;
    for (let i = 1; i < n; i++) {
      const k = i / n, desvio = sort(-1, 1) * Math.min(len * 0.12, 16) * Math.sin(k * Math.PI) ** 0.5;
      pts.push([x0 + dx * k + nx * desvio, y0 + dy * k + ny * desvio]);
    }
    pts.push([x1, y1]);
    const ramos = [];
    if (galhos) for (let i = 2; i < n - 1; i += 3) {
      const [bx, by] = pts[i], a = Math.atan2(dy, dx) + sort(-1, 1);
      ramos.push([[bx, by], [bx + Math.cos(a) * len * 0.2, by + Math.sin(a) * len * 0.2], [bx + Math.cos(a + 0.3) * len * 0.32, by + Math.sin(a + 0.3) * len * 0.32]]);
    }
    return { pts, ramos };
  }

  // ---------- Loop ----------
  function ligar() {
    if (rodando) return;
    rodando = true;
    ultimo = performance.now();
    requestAnimationFrame(quadro);
  }

  function quadro(agora) {
    const dt = Math.min(0.05, (agora - ultimo) / 1000);
    ultimo = agora;
    if (!preparar()) { rodando = false; return; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, larg, alt);

    // escurecer a arena (ultimate)
    escuro += (escuroAlvo - escuro) * Math.min(1, dt * 8);
    if (escuro > 0.01) {
      const gr = ctx.createRadialGradient(larg / 2, alt / 2, Math.min(larg, alt) * 0.15, larg / 2, alt / 2, Math.max(larg, alt) * 0.75);
      gr.addColorStop(0, `rgba(${escuroCor},${escuro * 0.25})`);
      gr.addColorStop(1, `rgba(${escuroCor},${escuro * 0.75})`);
      ctx.fillStyle = gr;
      ctx.fillRect(0, 0, larg, alt);
    }

    if (ambienteLigado) ambiente(dt);

    const vivos = [];
    for (const p of lista) {
      p.t += dt;
      if (p.t >= p.vida) continue;
      p.vx *= Math.pow(p.atrito, dt * 60);
      p.vy *= Math.pow(p.atrito, dt * 60);
      p.vy += p.g * dt;
      if (p.alvo) { // vai sendo puxado para um ponto (carregar ultimate)
        p.vx += (p.alvo.x - p.x) * dt * 14;
        p.vy += (p.alvo.y - p.y) * dt * 14;
      }
      p.px = p.x; p.py = p.y;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;
      if (p.chao && p.y > p.chao) { p.y = p.chao; p.vy *= -0.35; p.vx *= 0.6; }
      desenhar(p);
      vivos.push(p);
    }
    lista = vivos;
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;

    if (tremor > 0.2) {
      const palco = document.getElementById("palco");
      if (palco) palco.style.translate = `${sort(-tremor, tremor).toFixed(1)}px ${sort(-tremor, tremor).toFixed(1)}px`;
      tremor *= Math.pow(0.02, dt);
    } else if (tremor) {
      tremor = 0;
      const palco = document.getElementById("palco");
      if (palco) palco.style.translate = "";
    }

    if (lista.length || escuro > 0.01 || escuroAlvo > 0 || ambienteLigado || tremor) requestAnimationFrame(quadro);
    else { rodando = false; ctx.clearRect(0, 0, larg, alt); }
  }

  function desenhar(p) {
    const k = p.t / p.vida;           // 0 → 1
    const some = 1 - k;
    switch (p.tipo) {
      case "brilho": {
        ctx.globalCompositeOperation = "lighter";
        const pisca = p.pisca ? 0.6 + Math.random() * 0.4 : 1;
        ctx.globalAlpha = (p.flash ? some * some : Math.min(1, some * 1.6)) * pisca;
        const s = p.tam * (p.flash ? 1 + k * 0.6 : p.cresce ? 1 + k * p.cresce : 1 - k * 0.5) * 4;
        ctx.drawImage(spriteBrilho(p.cor), p.x - s / 2, p.y - s / 2, s, s);
        break;
      }
      case "faisca": {
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = Math.min(1, some * 1.5);
        ctx.strokeStyle = p.cor;
        ctx.lineCap = "round";
        ctx.lineWidth = p.tam * (1 - k * 0.6);
        const comp = p.comp || 0.045;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * comp, p.y - p.vy * comp);
        ctx.stroke();
        ctx.lineWidth = Math.max(0.6, p.tam * 0.35);
        ctx.strokeStyle = "#fff";
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * comp * 0.5, p.y - p.vy * comp * 0.5);
        ctx.stroke();
        break;
      }
      case "fumaca": {
        ctx.globalCompositeOperation = p.somar ? "lighter" : "source-over";
        ctx.globalAlpha = (k < 0.15 ? k / 0.15 : some) * (p.opac ?? 0.7);
        const s = p.tam * (1 + k * (p.cresce ?? 2.2)) * 4;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.drawImage(spriteFumaca(p.cor), -s / 2, -s / 2, s, s);
        ctx.restore();
        break;
      }
      case "caco": {
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = Math.min(1, some * 2.5);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        const s = p.tam;
        ctx.fillStyle = p.cor;
        ctx.beginPath();
        if (p.forma === "cristal") { ctx.moveTo(0, -s * 1.6); ctx.lineTo(s * 0.6, 0); ctx.lineTo(0, s * 1.6); ctx.lineTo(-s * 0.6, 0); }
        else { ctx.moveTo(-s, -s * 0.6); ctx.lineTo(s * 0.3, -s); ctx.lineTo(s, -s * 0.1); ctx.lineTo(s * 0.5, s * 0.9); ctx.lineTo(-s * 0.8, s * 0.7); }
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,.35)";
        ctx.beginPath();
        ctx.moveTo(-s * 0.6, -s * 0.5); ctx.lineTo(s * 0.2, -s * 0.8); ctx.lineTo(0, 0);
        ctx.fill();
        if (p.borda) { ctx.strokeStyle = p.borda; ctx.lineWidth = 1; ctx.stroke(); }
        ctx.restore();
        break;
      }
      case "gota": {
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = Math.min(1, some * 2);
        const v = Math.hypot(p.vx, p.vy);
        const est = Math.min(2.6, 1 + v / 260);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(Math.atan2(p.vy, p.vx));
        ctx.fillStyle = p.cor;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.tam * est, p.tam / Math.sqrt(est), 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,.6)";
        ctx.beginPath();
        ctx.ellipse(p.tam * 0.3, -p.tam * 0.3, p.tam * 0.35 * est, p.tam * 0.22, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        break;
      }
      case "anel": {
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = some * some;
        const r = p.raio * (0.15 + (1 - Math.pow(1 - k, 3)) * 0.85);
        ctx.strokeStyle = p.cor;
        ctx.lineWidth = p.largura * some + 0.5;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, r, r * p.achatado, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = some * 0.35;
        ctx.lineWidth = p.largura * 3 * some;
        ctx.stroke();
        break;
      }
      case "raio": {
        if (Math.random() < 0.25) break; // pisca
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = some;
        ctx.lineJoin = "round";
        ctx.lineCap = "round";
        const linha = (pts, w, cor) => {
          ctx.strokeStyle = cor; ctx.lineWidth = w;
          ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
          for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
          ctx.stroke();
        };
        linha(p.pontos.pts, 9, hexA(p.cor, 0.25));
        linha(p.pontos.pts, 4, p.cor);
        linha(p.pontos.pts, 1.6, "#fff");
        for (const r of p.pontos.ramos) { linha(r, 2.4, p.cor); linha(r, 0.9, "#fff"); }
        break;
      }
      case "feixe": {
        ctx.globalCompositeOperation = "lighter";
        const entra = Math.min(1, p.t / 0.06), forca = entra * (k > 0.7 ? (1 - k) / 0.3 : 1);
        const dx = p.x1 - p.x, dy = p.y1 - p.y, len = Math.hypot(dx, dy) || 1;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(Math.atan2(dy, dx));
        const camada = (w, cor, a) => {
          ctx.globalAlpha = a * forca;
          const gr = ctx.createLinearGradient(0, -w, 0, w);
          gr.addColorStop(0, hexA(cor, 0)); gr.addColorStop(0.5, cor); gr.addColorStop(1, hexA(cor, 0));
          ctx.fillStyle = gr;
          ctx.beginPath();
          ctx.moveTo(0, -w * 0.45);
          for (let x = 0; x <= len; x += len / 16) ctx.lineTo(x, -w * (0.75 + 0.25 * Math.sin(x * 0.08 - p.t * 40)));
          for (let x = len; x >= 0; x -= len / 16) ctx.lineTo(x, w * (0.75 + 0.25 * Math.sin(x * 0.08 - p.t * 40 + 1)));
          ctx.closePath();
          ctx.fill();
        };
        camada(p.largura * 2.4, p.cor, 0.35);
        camada(p.largura, p.cor, 0.8);
        camada(p.largura * 0.35, "#ffffff", 1);
        ctx.restore();
        break;
      }
      case "estrela": {
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = Math.min(1, some * 1.6) * (0.6 + 0.4 * Math.sin(p.t * 25 + p.rot));
        const s = p.tam * (1 - k * 0.4);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot * 0.2);
        ctx.fillStyle = p.cor;
        ctx.beginPath();
        ctx.moveTo(0, -s * 2); ctx.quadraticCurveTo(0, 0, s * 2, 0); ctx.quadraticCurveTo(0, 0, 0, s * 2);
        ctx.quadraticCurveTo(0, 0, -s * 2, 0); ctx.quadraticCurveTo(0, 0, 0, -s * 2);
        ctx.fill();
        ctx.drawImage(spriteBrilho(p.cor), -s * 2, -s * 2, s * 4, s * 4);
        ctx.restore();
        break;
      }
      case "folha": {
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = Math.min(1, some * 2);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, Math.abs(Math.sin(p.t * 9 + p.rot)) * 0.8 + 0.2); // vira no ar
        ctx.fillStyle = p.cor;
        ctx.beginPath();
        ctx.moveTo(-p.tam, 0); ctx.quadraticCurveTo(0, -p.tam * 0.9, p.tam, 0); ctx.quadraticCurveTo(0, p.tam * 0.9, -p.tam, 0);
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = 0.6;
        ctx.beginPath(); ctx.moveTo(-p.tam, 0); ctx.lineTo(p.tam, 0); ctx.stroke();
        ctx.restore();
        break;
      }
      case "risco": { // corrente de ar curva girando em volta de um ponto
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = Math.sin(k * Math.PI) * (p.opac ?? 0.8);
        ctx.strokeStyle = p.cor;
        ctx.lineCap = "round";
        ctx.lineWidth = p.tam;
        const a0 = p.rot + p.t * p.giro;
        ctx.beginPath();
        ctx.ellipse(p.cx, p.cy - p.t * (p.sobe || 0), p.raio * (0.6 + k * 0.6), p.raio * 0.35 * (0.6 + k * 0.6), 0, a0, a0 + p.arco);
        ctx.stroke();
        break;
      }
    }
  }

  // ---------- Partículas soltas no ar da arena (poeira na luz) ----------
  let acumAmb = 0;
  function ambiente(dt) {
    acumAmb += dt;
    if (acumAmb < 0.12) return;
    acumAmb = 0;
    if (lista.filter(p => p.amb).length > 40) return;
    add({ tipo: "brilho", amb: true, x: sort(0, larg), y: sort(alt * 0.1, alt * 0.85), vx: sort(-6, 6), vy: sort(-12, -3), cor: escolher(["#fde68a", "#e0f2fe", "#fbcfe8"]), tam: sort(0.6, 1.6), vida: sort(3, 6), atrito: 1, pisca: true });
  }

  // =====================================================================
  // Receitas por elemento
  // =====================================================================
  // impacto: quando o golpe acerta
  function impacto(ref, nome, dir = 1, forca = 1) {
    const p = ponto(ref, 0.5, 0.45);
    if (!p) return;
    const e = el(nome), u = p.w / 60 * forca, pe = ponto(ref, 0.5, 0.97);
    flash(p.x, p.y, e.luz, 15 * u);
    anel(p.x, p.y, e.luz, 70 * u, { largura: 4 });
    tremor = Math.max(tremor, 6 * forca);
    const frente = [-Math.PI / 2 - 1.3, Math.PI / 2 + 0.2]; // espalha mais para o lado do golpe
    switch (nome) {
      case "fogo":
        explosao(p.x, p.y, { qtd: 34 * forca, vel: [60, 280], tipo: "brilho", cores: e.cores, vida: [0.4, 1], tam: [2, 5 * u], g: -160, atrito: 0.95, dir, extra: { pisca: true } });
        explosao(p.x, p.y, { qtd: 16 * forca, vel: [150, 420], tipo: "faisca", cores: ["#fde047", "#fb923c"], vida: [0.25, 0.6], tam: [1.5, 2.5], g: 300, dir });
        explosao(p.x, p.y - 10, { qtd: 8, vel: [20, 60], tipo: "fumaca", cores: [e.fumaca], vida: [0.9, 1.5], tam: [6 * u, 10 * u], g: -50, extra: { opac: 0.55 } });
        break;
      case "gelo":
        explosao(p.x, p.y, { qtd: 18 * forca, vel: [120, 360], tipo: "caco", cores: ["#e0f2fe", "#bae6fd", "#7dd3fc", "#ffffff"], vida: [0.5, 0.9], tam: [2.5, 6 * u], g: 520, dir, extra: { forma: "cristal", borda: "rgba(255,255,255,.7)" } });
        explosao(p.x, p.y, { qtd: 26 * forca, vel: [30, 160], tipo: "brilho", cores: e.cores, vida: [0.6, 1.3], tam: [1, 2.6], g: 40, atrito: 0.93, extra: { pisca: true } });
        explosao(p.x, p.y, { qtd: 6, vel: [10, 40], tipo: "fumaca", cores: ["#e0f2fe"], vida: [0.8, 1.2], tam: [6 * u, 9 * u], extra: { opac: 0.45 } });
        break;
      case "vento":
        for (let i = 0; i < 7 * forca; i++) add({ tipo: "risco", cx: p.x, cy: p.y + sort(-p.h * 0.3, p.h * 0.3), raio: p.w * sort(0.5, 0.9) * forca, rot: sort(0, 6.28), giro: sort(9, 14) * dir, arco: sort(1.4, 2.6), tam: sort(1.4, 2.6), cor: escolher(e.cores), vida: sort(0.5, 0.8), sobe: 40 });
        explosao(p.x, p.y, { qtd: 10, vel: [120, 300], tipo: "folha", cores: ["#4ade80", "#22c55e", "#a3e635", "#86efac"], vida: [0.7, 1.2], tam: [3, 5], g: 60, atrito: 0.94, dir });
        explosao(p.x, p.y, { qtd: 14, vel: [200, 420], tipo: "faisca", cores: ["#f0fdfa", "#ccfbf1"], vida: [0.2, 0.4], tam: [1, 2], dir, extra: { comp: 0.09 } });
        break;
      case "terra":
        explosao(p.x, p.y, { qtd: 18 * forca, vel: [120, 330], ang: frente, tipo: "caco", cores: ["#854d0e", "#a16207", "#57341b", "#3f2a14"], vida: [0.6, 1], tam: [2.5, 5.5 * u], g: 700, dir });
        explosao(p.x, p.y, { qtd: 8, vel: [80, 220], ang: frente, tipo: "folha", cores: ["#65a30d", "#84cc16"], vida: [0.7, 1.1], tam: [2.5, 4], g: 120, dir });
        if (pe) { anel(pe.x, pe.y, "#a16207", 80 * u, { achatado: 0.25, largura: 6 }); explosao(pe.x, pe.y, { qtd: 10, vel: [30, 110], ang: [-Math.PI, 0], tipo: "fumaca", cores: [e.fumaca], vida: [0.8, 1.4], tam: [6 * u, 11 * u], g: -20, extra: { opac: 0.6 } }); }
        break;
      case "agua":
        explosao(p.x, p.y, { qtd: 34 * forca, vel: [120, 380], ang: frente, tipo: "gota", cores: ["#e0f2fe", "#7dd3fc", "#38bdf8", "#0ea5e9"], vida: [0.5, 0.9], tam: [1.6, 3.6 * u], g: 750, atrito: 0.98, dir });
        explosao(p.x, p.y, { qtd: 14, vel: [20, 90], tipo: "brilho", cores: ["#e0f2fe", "#bae6fd"], vida: [0.5, 1], tam: [1, 2.5], g: 30 });
        anel(p.x, p.y, "#e0f2fe", 55 * u, { largura: 3, vida: 0.6 });
        break;
      case "vapor":
        explosao(p.x, p.y, { qtd: 16 * forca, vel: [60, 200], tipo: "fumaca", cores: ["#ffffff", "#f5f5f4", "#e7e5e4"], vida: [0.8, 1.4], tam: [5 * u, 9 * u], g: -120, atrito: 0.93, dir, extra: { opac: 0.75, cresce: 2.8 } });
        explosao(p.x, p.y, { qtd: 14, vel: [40, 180], tipo: "brilho", cores: ["#fed7aa", "#fdba74", "#fb923c"], vida: [0.4, 0.8], tam: [1.5, 3], g: -80, extra: { pisca: true } });
        explosao(p.x, p.y, { qtd: 12, vel: [60, 200], tipo: "gota", cores: ["#f5f5f4", "#e0f2fe"], vida: [0.3, 0.6], tam: [1, 2], g: 400, dir });
        break;
      case "faisca":
        for (let i = 0; i < 5 * forca; i++) {
          const a = sort(0, Math.PI * 2), r = p.w * sort(0.5, 1.1) * forca;
          raio(p.x, p.y, p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, escolher(["#fde047", "#fef08a", "#c4b5fd"]), sort(0.15, 0.3));
        }
        explosao(p.x, p.y, { qtd: 30 * forca, vel: [200, 520], tipo: "faisca", cores: e.cores, vida: [0.2, 0.55], tam: [1.2, 2.6], g: 600, atrito: 0.97, dir });
        flash(p.x, p.y, "#ffffff", 30 * u, 0.15);
        break;
      case "pedra":
        explosao(p.x, p.y, { qtd: 20 * forca, vel: [120, 360], ang: frente, tipo: "caco", cores: e.cores.slice(1), vida: [0.6, 1.1], tam: [3, 7 * u], g: 800, dir, extra: { borda: "rgba(28,25,23,.6)" } });
        explosao(p.x, p.y, { qtd: 12, vel: [40, 140], tipo: "fumaca", cores: ["#d6d3d1", "#a8a29e"], vida: [0.8, 1.5], tam: [6 * u, 11 * u], g: -15, extra: { opac: 0.6 } });
        if (pe) anel(pe.x, pe.y, "#d6d3d1", 90 * u, { achatado: 0.25, largura: 7 });
        tremor = Math.max(tremor, 10 * forca);
        break;
      case "gosma":
        explosao(p.x, p.y, { qtd: 26 * forca, vel: [100, 330], ang: frente, tipo: "gota", cores: ["#d9f99d", "#a3e635", "#84cc16", "#65a30d"], vida: [0.6, 1.1], tam: [2.4, 5 * u], g: 650, atrito: 0.97, dir });
        explosao(p.x, p.y, { qtd: 10, vel: [10, 60], tipo: "brilho", cores: ["#bef264", "#d9f99d"], vida: [0.6, 1.2], tam: [2, 4], g: -30, extra: { cresce: 0.8 } });
        explosao(p.x, p.y, { qtd: 6, vel: [10, 50], tipo: "fumaca", cores: ["#bef264"], vida: [0.8, 1.2], tam: [5 * u, 8 * u], g: -40, extra: { opac: 0.35 } });
        break;
      case "fumaca":
        explosao(p.x, p.y, { qtd: 18 * forca, vel: [50, 200], tipo: "fumaca", cores: ["#1f2937", "#374151", "#4b5563"], vida: [1, 1.8], tam: [7 * u, 12 * u], g: -50, atrito: 0.94, dir, extra: { opac: 0.75, cresce: 2.4 } });
        explosao(p.x, p.y, { qtd: 18, vel: [80, 260], tipo: "brilho", cores: ["#fdba74", "#f97316", "#ea580c"], vida: [0.5, 1.1], tam: [1.2, 2.6], g: -60, extra: { pisca: true } });
        break;
      default: // lua
        explosao(p.x, p.y, { qtd: 18 * forca, vel: [80, 260], tipo: "estrela", cores: e.cores, vida: [0.6, 1.2], tam: [1.5, 3.2], atrito: 0.93, dir });
        explosao(p.x, p.y, { qtd: 20, vel: [30, 150], tipo: "brilho", cores: ["#c4b5fd", "#a5b4fc", "#fde68a"], vida: [0.6, 1.2], tam: [1.2, 3], extra: { pisca: true } });
        anel(p.x, p.y, "#c4b5fd", 50 * u, { largura: 3, vida: 0.6 });
    }
  }

  // rastro que vai saindo de um projétil enquanto voa
  function rastro(elProj, nome, dir = 1) {
    const e = el(nome);
    let vivo = true, acum = 0, ult = performance.now();
    const passo = agora => {
      if (!vivo || !elProj.isConnected) return;
      const dt = (agora - ult) / 1000; ult = agora; acum += dt;
      const p = ponto(elProj, 0.5, 0.5);
      const op = parseFloat(getComputedStyle(elProj).opacity || "1");
      if (p && op > 0.3 && acum > 0.016) {
        acum = 0;
        const j = () => sort(-p.w * 0.15, p.w * 0.15);
        switch (nome) {
          case "fogo": add({ tipo: "brilho", x: p.x + j(), y: p.y + j(), vx: sort(-20, 20), vy: sort(-60, -20), cor: escolher(e.cores), tam: sort(2, 4.5), vida: sort(0.3, 0.6), pisca: true });
            if (Math.random() < 0.4) add({ tipo: "fumaca", x: p.x, y: p.y, vy: -30, cor: e.fumaca, tam: sort(3, 6), vida: 0.8, opac: 0.4 }); break;
          case "gelo": add({ tipo: "brilho", x: p.x + j(), y: p.y + j(), vx: sort(-15, 15), vy: sort(10, 40), cor: escolher(e.cores), tam: sort(1, 2.4), vida: sort(0.5, 0.9), pisca: true }); break;
          case "vento": add({ tipo: "faisca", x: p.x + j(), y: p.y + j(), vx: sort(-140, -60) * dir, vy: sort(-20, 20), cor: escolher(e.cores), tam: sort(1, 2), vida: 0.3, comp: 0.12 }); break;
          case "agua": add({ tipo: "gota", x: p.x + j(), y: p.y + j(), vx: sort(-40, 40), vy: sort(-40, 10), g: 500, cor: escolher(["#7dd3fc", "#bae6fd", "#38bdf8"]), tam: sort(1.2, 2.4), vida: 0.6 }); break;
          case "vapor": add({ tipo: "fumaca", x: p.x + j(), y: p.y + j(), vx: sort(-15, 15), vy: sort(-50, -20), cor: "#f5f5f4", tam: sort(3, 6), vida: sort(0.6, 1), opac: 0.55 }); break;
          case "faisca": add({ tipo: "faisca", x: p.x, y: p.y, vx: sort(-200, 200), vy: sort(-200, 200), cor: escolher(e.cores), tam: sort(1, 2), vida: sort(0.15, 0.3), g: 300 });
            if (Math.random() < 0.15) raio(p.x, p.y, p.x + sort(-40, 40), p.y + sort(-40, 40), "#fde047", 0.1, false); break;
          case "terra": case "pedra": add({ tipo: "caco", x: p.x + j(), y: p.y + j(), vx: sort(-30, 30), vy: sort(-20, 20), g: 500, cor: escolher(e.cores.slice(1)), tam: sort(1.2, 2.6), vida: 0.6 });
            if (Math.random() < 0.3) add({ tipo: "fumaca", x: p.x, y: p.y, cor: e.fumaca, tam: sort(3, 5), vida: 0.7, opac: 0.35 }); break;
          case "gosma": add({ tipo: "gota", x: p.x + j(), y: p.y + j(), vx: sort(-20, 20), vy: sort(0, 30), g: 600, cor: escolher(["#a3e635", "#84cc16", "#d9f99d"]), tam: sort(1.5, 3), vida: 0.6 }); break;
          case "fumaca": add({ tipo: "fumaca", x: p.x + j(), y: p.y + j(), vx: sort(-15, 15), vy: sort(-30, -5), cor: escolher(["#1f2937", "#374151"]), tam: sort(4, 7), vida: sort(0.7, 1.1), opac: 0.6 });
            if (Math.random() < 0.3) add({ tipo: "brilho", x: p.x, y: p.y, vy: -40, cor: "#f97316", tam: 1.6, vida: 0.5, pisca: true }); break;
          default: add({ tipo: "estrela", x: p.x + j(), y: p.y + j(), vx: sort(-20, 20), vy: sort(-20, 20), cor: escolher(e.cores), tam: sort(1, 2), vida: sort(0.4, 0.7) });
        }
      }
      requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
    return () => { vivo = false; };
  }

  // energia do elemento sendo puxada para o lutador antes da ultimate
  function carregar(ref, nome, dur = 0.7) {
    const p = ponto(ref, 0.5, 0.5);
    if (!p) return;
    const e = el(nome);
    escuroCor = nome === "lua" || nome === "fumaca" ? "10,8,30" : "0,0,0";
    escuroAlvo = 1;
    for (let i = 0; i < 46; i++) {
      const a = sort(0, Math.PI * 2), r = p.w * sort(1, 1.8);
      add({ tipo: i % 3 ? "brilho" : "faisca", x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r * 0.9, vx: -Math.sin(a) * 60, vy: Math.cos(a) * 60, alvo: { x: p.x, y: p.y }, atrito: 0.88, cor: escolher(e.cores), tam: sort(1.5, 3.5), vida: sort(dur * 0.6, dur), pisca: true });
    }
    anel(p.x, p.y, e.luz, p.w * 1.6, { vida: dur, largura: 3 });
    setTimeout(() => { flash(p.x, p.y, e.luz, p.w * 0.9, 0.4); anel(p.x, p.y, "#ffffff", p.w * 2.2, { largura: 6, vida: 0.5 }); tremor = Math.max(tremor, 8); }, dur * 1000);
  }
  function clarear() { escuroAlvo = 0; }

  // cura, escudo ou reforço chegando num aliado
  function suporte(ref, nome, cura) {
    const p = ponto(ref, 0.5, 0.95);
    if (!p) return;
    const e = el(nome);
    const cores = cura ? ["#bbf7d0", "#86efac", "#4ade80", ...e.cores.slice(0, 2)] : e.cores;
    for (let i = 0; i < 34; i++) {
      add({ tipo: i % 4 ? "brilho" : "estrela", x: p.x + sort(-p.w * 0.4, p.w * 0.4), y: p.y - sort(0, p.h * 0.2), vx: sort(-10, 10), vy: sort(-160, -60), atrito: 0.97, cor: escolher(cores), tam: sort(1.2, 3), vida: sort(0.7, 1.3), pisca: true });
    }
    anel(p.x, p.y, cura ? "#4ade80" : e.luz, p.w * 0.9, { achatado: 0.3, largura: 4, vida: 0.8 });
    if (nome === "terra") explosao(p.x, p.y, { qtd: 14, vel: [60, 160], ang: [-Math.PI * 0.95, -Math.PI * 0.05], tipo: "folha", cores: ["#4ade80", "#22c55e", "#a3e635"], vida: [0.8, 1.3], tam: [2.5, 4], g: 60, atrito: 0.95 });
    if (nome === "vento") for (let i = 0; i < 5; i++) add({ tipo: "risco", cx: p.x, cy: p.y - p.h * 0.4, raio: p.w * 0.7, rot: sort(0, 6.28), giro: 12, arco: 2, tam: 2, cor: "#ccfbf1", vida: 0.8, sobe: 60 });
    if (nome === "gelo" || nome === "pedra" || nome === "gosma") anel(p.x, p.y - p.h * 0.45, e.luz, p.w * 0.8, { largura: 5, vida: 0.7 });
  }

  // feixe de energia da mão até o alvo: "faisca" vira descargas elétricas que mudam a cada instante;
  // os outros viram um feixe de luz contínuo com brilho nas pontas
  function feixe(de, para, nome, dur = 0.38, largo = 1) {
    const a = ponto(de.ref, de.fx, de.fy), b = ponto(para, 0.5, 0.45);
    if (!a || !b) return;
    const e = el(nome);
    const u = b.w / 60;
    if (nome === "faisca") {
      const n = Math.max(3, Math.round(dur / 0.045));
      for (let i = 0; i < n; i++) setTimeout(() => {
        raio(a.x, a.y, b.x, b.y, escolher(["#ffffff", "#fef9c3", "#fde047"]), 0.08, true);
        if (Math.random() < 0.6) raio(a.x, a.y, b.x + sort(-12, 12) * u, b.y + sort(-12, 12) * u, "#a5b4fc", 0.07, Math.random() < 0.5);
        flash(a.x, a.y, "#fef9c3", 9 * u, 0.09);
        flash(b.x, b.y, e.luz, 14 * u, 0.1);
        if (Math.random() < 0.5) explosao(b.x, b.y, { qtd: 4, vel: [120, 320], tipo: "faisca", cores: e.cores, vida: [0.12, 0.3], tam: [1, 2], g: 400 });
      }, i * 45);
    } else {
      add({ tipo: "feixe", x: a.x, y: a.y, x1: b.x, y1: b.y, cor: e.luz, vida: dur, atrito: 1, largura: 7 * u * largo });
      flash(a.x, a.y, "#ffffff", 12 * u, dur);
      for (let i = 0; i < 18; i++) {
        const t = Math.random();
        add({ tipo: "brilho", x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, vx: sort(-20, 20), vy: sort(-30, 10), cor: escolher(e.cores), tam: sort(1, 2.2), vida: sort(0.3, 0.7), pisca: true });
      }
    }
  }

  // energia do elemento envolvendo o corpo enquanto o herói usa o poder; devolve a função que para
  function aura(ref, nome) {
    const e = el(nome);
    let vivo = true, ult = performance.now(), acum = 0;
    const passo = agora => {
      if (!vivo || !ref.isConnected) return;
      acum += (agora - ult) / 1000; ult = agora;
      if (acum > 0.028) {
        acum = 0;
        const c = ponto(ref, 0.5, 0.55);
        if (c) {
          const x = c.x + sort(-0.24, 0.24) * c.w, y = c.y + sort(-0.45, 0.42) * c.h;
          switch (nome) {
            case "fogo":
              add({ tipo: "brilho", x, y, vx: sort(-12, 12), vy: sort(-110, -45), cor: escolher(e.cores), tam: sort(2, 4.2), vida: sort(0.25, 0.55), pisca: true });
              if (Math.random() < 0.15) add({ tipo: "fumaca", x, y: y - c.h * 0.2, vy: -35, cor: e.fumaca, tam: sort(3, 5), vida: 0.8, opac: 0.3 });
              break;
            case "faisca":
              if (Math.random() < 0.4) raio(x, y, x + sort(-0.35, 0.35) * c.w, y + sort(-0.3, 0.3) * c.h, escolher(e.cores), 0.08, false);
              break;
            case "vento":
              add({ tipo: "risco", cx: c.x, cy: c.y + sort(-0.3, 0.4) * c.h, raio: c.w * sort(0.45, 0.7), rot: sort(0, 6.28), giro: 9, arco: 1.4, cor: escolher(e.cores), tam: 1.4, vida: 0.5, opac: 0.6, atrito: 1 });
              break;
            case "agua": case "gosma":
              add({ tipo: "gota", x, y, vx: sort(-25, 25), vy: sort(-60, -10), g: 300, cor: escolher(e.cores.slice(1)), tam: sort(1, 2), vida: 0.5 });
              break;
            case "vapor": case "fumaca":
              add({ tipo: "fumaca", x, y, vx: sort(-10, 10), vy: sort(-40, -15), cor: nome === "vapor" ? "#f5f5f4" : "#1f2937", tam: sort(3, 5), vida: sort(0.6, 1), opac: 0.4 });
              break;
            default:
              add({ tipo: "brilho", x, y, vx: sort(-15, 15), vy: sort(-45, -10), cor: escolher(e.cores), tam: sort(1, 2.2), vida: sort(0.4, 0.8), pisca: true });
          }
        }
      }
      requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
    return () => { vivo = false; };
  }

  // choque elétrico em volta do alvo: arcos curtos que pulam pelo corpo
  function choque(ref, qtd = 6) {
    const c = ponto(ref, 0.5, 0.5);
    if (!c) return;
    for (let i = 0; i < qtd; i++) setTimeout(() => {
      const x0 = c.x + sort(-0.35, 0.35) * c.w, y0 = c.y + sort(-0.4, 0.4) * c.h;
      raio(x0, y0, x0 + sort(-0.5, 0.5) * c.w, y0 + sort(-0.4, 0.4) * c.h, escolher(["#ffffff", "#fde047", "#a5b4fc"]), 0.12, false);
    }, i * 55);
  }

  // golpe que errou: só uma lufada de ar
  function errou(ref, dir) {
    const p = ponto(ref, 0.5, 0.45);
    if (!p) return;
    explosao(p.x, p.y, { qtd: 10, vel: [150, 300], ang: [-0.4, 0.4], tipo: "faisca", cores: ["#e5e7eb", "#ffffff"], vida: [0.2, 0.35], tam: [1, 1.8], dir, extra: { comp: 0.1 } });
  }

  // queimadura, veneno e afins soltando partículas enquanto duram (chamado a cada vez)
  function status(ref, efeito) {
    const p = ponto(ref, 0.5, 0.6);
    if (!p) return;
    const mapa = {
      queimadura: () => explosao(p.x, p.y, { qtd: 16, vel: [20, 80], ang: [-Math.PI, 0], tipo: "brilho", cores: EL.fogo.cores, vida: [0.5, 1], tam: [1.5, 3], g: -120, extra: { pisca: true } }),
      veneno: () => explosao(p.x, p.y, { qtd: 12, vel: [10, 50], ang: [-Math.PI, 0], tipo: "brilho", cores: ["#bef264", "#84cc16", "#a855f7"], vida: [0.7, 1.2], tam: [1.5, 3], g: -60, extra: { cresce: 0.6 } }),
      sangramento: () => explosao(p.x, p.y - p.h * 0.1, { qtd: 10, vel: [40, 120], tipo: "gota", cores: ["#dc2626", "#b91c1c"], vida: [0.5, 0.8], tam: [1.4, 2.4], g: 500 }),
      atordoado: () => { const c = ponto(ref, 0.5, 0.08); for (let i = 0; i < 5; i++) add({ tipo: "estrela", x: c.x, y: c.y, vx: Math.cos(i * 1.26) * 50, vy: Math.sin(i * 1.26) * 15, cor: "#fde047", tam: 2, vida: 0.9, atrito: 0.9 }); },
    };
    if (mapa[efeito]) mapa[efeito]();
  }

  function ambienteLigar(on) { ambienteLigado = on; if (on) ligar(); }

  window.addEventListener("resize", () => { if (cv) preparar(); });

  return { impacto, rastro, feixe, choque, aura, carregar, clarear, suporte, errou, status, ambiente: ambienteLigar, EL };
})();
