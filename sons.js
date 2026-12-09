"use strict";
// Sons do jogo, sintetizados na hora com Web Audio (sem arquivos de áudio).
// Cada golpe tem um som de lançamento (à distância) e um som de impacto próprio.

const Som = (() => {
  const CHAVE = "arena-som";
  let ligado = localStorage.getItem(CHAVE) !== "off";
  let ctx = null, saida = null, ruidoBuf = null;
  const ultimoToque = {};

  // o navegador só libera o áudio depois de um clique/toque
  function iniciar() {
    if (ctx) { if (ctx.state === "suspended") ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 6;
    saida = ctx.createGain();
    saida.gain.value = 0.55;
    saida.connect(comp).connect(ctx.destination);
    ruidoBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = ruidoBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  ["pointerdown", "keydown"].forEach(ev => window.addEventListener(ev, iniciar, { capture: true }));

  const pronto = () => ligado && ctx && ctx.state === "running";
  const agora = (atraso = 0) => ctx.currentTime + atraso;

  // envelope: sobe rápido e cai até quase zero
  function envelope(g, t, vol, ataque, dur) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + ataque);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  }

  // nota simples: frequência que pode deslizar (f → fFim)
  function tom({ f = 440, fFim, dur = 0.2, tipo = "sine", vol = 0.3, ataque = 0.005, atraso = 0, vibrato = 0 }) {
    const t = agora(atraso);
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tipo;
    o.frequency.setValueAtTime(f, t);
    if (fFim) o.frequency.exponentialRampToValueAtTime(Math.max(20, fFim), t + dur);
    if (vibrato) {
      const lfo = ctx.createOscillator(), lg = ctx.createGain();
      lfo.frequency.value = vibrato; lg.gain.value = f * 0.06;
      lfo.connect(lg).connect(o.frequency);
      lfo.start(t); lfo.stop(t + dur);
    }
    envelope(g, t, vol, ataque, dur);
    o.connect(g).connect(saida);
    o.start(t); o.stop(t + dur + 0.05);
  }

  // ruído filtrado (ar, fogo, explosão, respingo)
  function ruido({ dur = 0.2, filtro = "lowpass", f = 1000, fFim, q = 1, vol = 0.3, ataque = 0.005, atraso = 0, tremolo = 0 }) {
    const t = agora(atraso);
    const s = ctx.createBufferSource();
    s.buffer = ruidoBuf;
    const fl = ctx.createBiquadFilter();
    fl.type = filtro; fl.Q.value = q;
    fl.frequency.setValueAtTime(f, t);
    if (fFim) fl.frequency.exponentialRampToValueAtTime(Math.max(30, fFim), t + dur);
    const g = ctx.createGain();
    envelope(g, t, vol, ataque, dur);
    let ultimo = g;
    if (tremolo) {
      const tr = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
      lfo.type = "square"; lfo.frequency.value = tremolo; lg.gain.value = 0.5; tr.gain.value = 0.5;
      lfo.connect(lg).connect(tr.gain);
      lfo.start(t); lfo.stop(t + dur);
      g.connect(tr); ultimo = tr;
    }
    s.connect(fl).connect(g);
    ultimo.connect(saida);
    s.start(t, Math.random()); s.stop(t + dur + 0.05);
  }

  const vezes = (n, f) => { for (let i = 0; i < n; i++) f(i); };
  const sorte = (a, b) => a + Math.random() * (b - a);

  // ---------- Biblioteca de sons ----------
  const SONS = {
    clique: () => tom({ f: 900, fFim: 600, dur: 0.05, tipo: "triangle", vol: 0.12 }),
    soco: () => { tom({ f: 160, fFim: 50, dur: 0.14, vol: 0.55 }); ruido({ dur: 0.06, f: 1400, vol: 0.35 }); },
    jab: () => { tom({ f: 200, fFim: 70, dur: 0.1, vol: 0.4 }); ruido({ dur: 0.04, f: 1800, vol: 0.25 }); },
    socoForte: () => { tom({ f: 120, fFim: 35, dur: 0.25, vol: 0.7 }); ruido({ dur: 0.12, f: 900, fFim: 200, vol: 0.45 }); },
    vento: () => ruido({ dur: 0.22, filtro: "bandpass", f: 500, fFim: 2200, q: 1.2, vol: 0.35, ataque: 0.06 }),
    chute: () => { SONS.vento(); tom({ f: 140, fFim: 45, dur: 0.2, vol: 0.6, atraso: 0.08 }); ruido({ dur: 0.08, f: 1200, vol: 0.35, atraso: 0.08 }); },
    esquiva: () => ruido({ dur: 0.28, filtro: "bandpass", f: 2400, fFim: 500, q: 1.5, vol: 0.3, ataque: 0.04 }),
    corte: () => { ruido({ dur: 0.16, filtro: "highpass", f: 2500, fFim: 7000, vol: 0.35, ataque: 0.01 }); tom({ f: 2200, fFim: 900, dur: 0.18, tipo: "triangle", vol: 0.12 }); },
    fogo: () => {
      ruido({ dur: 0.7, filtro: "lowpass", f: 600, fFim: 1800, vol: 0.4, ataque: 0.08, tremolo: 23 });
      ruido({ dur: 0.6, filtro: "bandpass", f: 300, q: 0.8, vol: 0.3, ataque: 0.05 });
      vezes(7, i => ruido({ dur: 0.02, filtro: "highpass", f: 3000, vol: 0.18, atraso: sorte(0.05, 0.6) }));
    },
    sopro: () => {
      ruido({ dur: 1.1, filtro: "lowpass", f: 400, fFim: 2200, vol: 0.45, ataque: 0.2, tremolo: 19 });
      tom({ f: 90, fFim: 60, dur: 1, tipo: "sawtooth", vol: 0.12, ataque: 0.2 });
      vezes(10, () => ruido({ dur: 0.02, filtro: "highpass", f: 3500, vol: 0.15, atraso: sorte(0.1, 1) }));
    },
    explosao: () => {
      ruido({ dur: 1.1, filtro: "lowpass", f: 1400, fFim: 80, vol: 0.75, ataque: 0.005 });
      tom({ f: 90, fFim: 28, dur: 0.8, vol: 0.7 });
      vezes(5, () => ruido({ dur: 0.04, filtro: "bandpass", f: sorte(800, 2500), q: 2, vol: 0.2, atraso: sorte(0.08, 0.5) }));
    },
    respingo: () => {
      ruido({ dur: 0.25, filtro: "bandpass", f: 1100, fFim: 400, q: 0.9, vol: 0.45, ataque: 0.005 });
      vezes(5, i => tom({ f: sorte(500, 900), fFim: sorte(1100, 1800), dur: 0.06, vol: 0.12, atraso: 0.04 + i * 0.04 }));
    },
    spray: () => ruido({ dur: 0.5, filtro: "highpass", f: 2500, fFim: 4000, vol: 0.25, ataque: 0.05 }),
    bolhas: () => vezes(6, i => tom({ f: sorte(300, 500), fFim: sorte(800, 1300), dur: 0.08, vol: 0.14, atraso: i * sorte(0.06, 0.11) })),
    gas: () => { ruido({ dur: 1, filtro: "lowpass", f: 500, fFim: 1200, vol: 0.3, ataque: 0.3 }); SONS.bolhas(); },
    graos: () => vezes(10, i => tom({ f: sorte(1800, 2600), dur: 0.025, tipo: "square", vol: 0.07, atraso: i * 0.035 })),
    pipoca: () => vezes(16, () => { const a = sorte(0, 0.7); tom({ f: sorte(700, 1200), fFim: 300, dur: 0.04, tipo: "square", vol: 0.1, atraso: a }); ruido({ dur: 0.03, f: 3000, filtro: "highpass", vol: 0.12, atraso: a }); }),
    terra: () => { tom({ f: 70, fFim: 30, dur: 0.6, vol: 0.75 }); ruido({ dur: 0.7, filtro: "lowpass", f: 500, fFim: 90, vol: 0.55 }); vezes(6, () => ruido({ dur: 0.05, f: 1500, vol: 0.15, atraso: sorte(0.1, 0.5) })); },
    vidro: () => { vezes(6, () => tom({ f: sorte(2500, 4500), dur: 0.25, tipo: "triangle", vol: 0.08, atraso: sorte(0, 0.12) })); ruido({ dur: 0.2, filtro: "highpass", f: 4000, vol: 0.25 }); },
    magia: () => { tom({ f: 520, fFim: 1250, dur: 0.5, vibrato: 9, vol: 0.18 }); tom({ f: 780, fFim: 1560, dur: 0.6, tipo: "triangle", vol: 0.1, atraso: 0.05 }); ruido({ dur: 0.4, filtro: "bandpass", f: 3000, q: 4, vol: 0.12 }); },
    hipnose: () => { tom({ f: 300, fFim: 600, dur: 0.9, vibrato: 7, vol: 0.18 }); tom({ f: 450, fFim: 300, dur: 0.9, tipo: "triangle", vibrato: 5, vol: 0.12 }); },
    escudo: () => [523, 659, 784, 1047].forEach((f, i) => tom({ f, dur: 0.7, tipo: "triangle", vol: 0.12, atraso: i * 0.06, ataque: 0.03 })),
    escudoBate: () => { tom({ f: 1300, fFim: 1100, dur: 0.35, tipo: "triangle", vol: 0.2 }); tom({ f: 1950, dur: 0.25, vol: 0.08 }); },
    espectral: () => { SONS.escudo(); tom({ f: 110, dur: 0.9, tipo: "sawtooth", vol: 0.08, ataque: 0.2 }); ruido({ dur: 0.8, filtro: "bandpass", f: 1500, q: 3, vol: 0.12, ataque: 0.2 }); },
    cura: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tom({ f, dur: 0.4, vol: 0.14, atraso: i * 0.08 })),
    acelerar: () => { tom({ f: 300, fFim: 1600, dur: 0.35, tipo: "square", vol: 0.08 }); SONS.vento(); },
    ultimate: () => { tom({ f: 110, fFim: 880, dur: 0.5, tipo: "sawtooth", vol: 0.15, ataque: 0.05 }); ruido({ dur: 0.5, filtro: "bandpass", f: 400, fFim: 4000, q: 1, vol: 0.25, ataque: 0.3 }); },
    gigante: () => { [110, 165, 220].forEach(f => tom({ f, dur: 1.2, tipo: "sawtooth", vol: 0.09, ataque: 0.15 })); ruido({ dur: 1, filtro: "lowpass", f: 300, fFim: 900, vol: 0.3, ataque: 0.3 }); },
    // miado: sobe e desce com um vibrato leve (dois gatos: um mais grave)
    // elenco novo
    vapor: () => { ruido({ dur: 0.8, filtro: "highpass", f: 3000, fFim: 6000, vol: 0.32, ataque: 0.03 }); ruido({ dur: 0.5, filtro: "bandpass", f: 1200, q: 0.7, vol: 0.18, ataque: 0.05 }); },
    gosma: () => { tom({ f: 140, fFim: 60, dur: 0.25, vol: 0.4 }); ruido({ dur: 0.3, filtro: "lowpass", f: 700, fFim: 200, vol: 0.4, ataque: 0.01 }); vezes(4, i => tom({ f: sorte(200, 400), fFim: sorte(500, 900), dur: 0.07, vol: 0.12, atraso: 0.05 + i * 0.06 })); },
    eletrico: () => { vezes(5, i => ruido({ dur: 0.05, filtro: "highpass", f: 3000, vol: 0.3, atraso: i * 0.045 + sorte(0, 0.02) })); tom({ f: 120, dur: 0.3, tipo: "sawtooth", vol: 0.08, vibrato: 40 }); },
    gelo: () => { vezes(5, () => tom({ f: sorte(2800, 5200), dur: 0.3, tipo: "sine", vol: 0.07, atraso: sorte(0, 0.15) })); ruido({ dur: 0.25, filtro: "highpass", f: 5000, vol: 0.15 }); },
    laser: () => { tom({ f: 1800, fFim: 300, dur: 0.35, tipo: "square", vol: 0.07 }); tom({ f: 2400, fFim: 600, dur: 0.3, tipo: "sawtooth", vol: 0.04, atraso: 0.02 }); },
    agua: () => { ruido({ dur: 0.5, filtro: "lowpass", f: 1400, fFim: 400, vol: 0.4, ataque: 0.03 }); vezes(5, i => tom({ f: sorte(500, 900), fFim: sorte(1200, 1800), dur: 0.08, vol: 0.08, atraso: 0.05 + i * 0.05 })); },
    mordida: () => { tom({ f: 220, fFim: 60, dur: 0.12, vol: 0.5 }); ruido({ dur: 0.07, filtro: "bandpass", f: 2000, q: 2, vol: 0.4 }); ruido({ dur: 0.07, filtro: "bandpass", f: 1500, q: 2, vol: 0.3, atraso: 0.09 }); },
    ninar: () => [659, 784, 659, 523].forEach((f, i) => tom({ f, dur: 0.35, tipo: "triangle", vol: 0.1, atraso: i * 0.16, ataque: 0.03 })),
    miau: () => {
      tom({ f: 620, fFim: 1050, dur: 0.18, tipo: "sawtooth", vol: 0.07, ataque: 0.03 });
      tom({ f: 1050, fFim: 520, dur: 0.32, tipo: "sawtooth", vol: 0.07, atraso: 0.17, vibrato: 11 });
      tom({ f: 460, fFim: 820, dur: 0.16, tipo: "sawtooth", vol: 0.06, ataque: 0.03, atraso: 0.2 });
      tom({ f: 820, fFim: 400, dur: 0.3, tipo: "sawtooth", vol: 0.06, atraso: 0.35, vibrato: 9 });
      ruido({ dur: 0.25, filtro: "bandpass", f: 4000, q: 2, vol: 0.06, atraso: 0.05 });
    },
    arranhao: () => vezes(3, i => {
      ruido({ dur: 0.07, filtro: "highpass", f: 3000, fFim: 6500, vol: 0.32, atraso: i * 0.07 });
      ruido({ dur: 0.07, filtro: "highpass", f: 3200, fFim: 7000, vol: 0.28, atraso: 0.17 + i * 0.07 });
    }),
    // grito agudo: voz em dente-de-serra passando por filtros de vogal "iii" (formantes),
    // com tremido na voz, subida forte no começo e uma falha rouca no fim
    grito: () => {
      const t = agora(), dur = 1.35;
      const mix = ctx.createGain();
      mix.gain.setValueAtTime(0.0001, t);
      mix.gain.exponentialRampToValueAtTime(0.5, t + 0.06);
      mix.gain.setValueAtTime(0.5, t + dur * 0.7);
      mix.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      // formantes de "i" agudo + brilho
      [[1150, 6, 0.9], [2900, 9, 1], [3700, 10, 0.7], [5000, 6, 0.35]].forEach(([f, q, ganho]) => {
        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass"; bp.frequency.value = f; bp.Q.value = q;
        const g = ctx.createGain(); g.gain.value = ganho;
        mix.connect(bp).connect(g).connect(saida);
      });
      // duas vozes levemente desafinadas (grito mais "cheio")
      [0, 9].forEach(desafino => {
        const o = ctx.createOscillator();
        o.type = "sawtooth";
        o.detune.value = desafino;
        o.frequency.setValueAtTime(820, t);
        o.frequency.exponentialRampToValueAtTime(1500, t + 0.14);
        o.frequency.exponentialRampToValueAtTime(1350, t + 0.6);
        o.frequency.exponentialRampToValueAtTime(1450, t + 0.95);
        o.frequency.exponentialRampToValueAtTime(900, t + dur);
        const lfo = ctx.createOscillator(), lg = ctx.createGain();
        lfo.frequency.value = 7.5; lg.gain.value = 38;
        lfo.connect(lg).connect(o.frequency);
        o.connect(mix);
        o.start(t); o.stop(t + dur + 0.05);
        lfo.start(t); lfo.stop(t + dur + 0.05);
      });
      // ar da garganta e um "rasgado" no meio
      ruido({ dur, filtro: "bandpass", f: 3200, q: 1.2, vol: 0.12, ataque: 0.05 });
      ruido({ dur: 0.5, filtro: "highpass", f: 2500, vol: 0.08, atraso: 0.35, tremolo: 60 });
    },
    chiado: () => ruido({ dur: 0.45, filtro: "highpass", f: 2600, fFim: 4500, vol: 0.22, ataque: 0.03 }),
    arranhao2: () => vezes(3, i => ruido({ dur: 0.06, filtro: "highpass", f: 3600, fFim: 8000, vol: 0.3, atraso: i * 0.06 })),
    zumbido: () => tom({ f: 3600, dur: 0.9, vol: 0.05, ataque: 0.1 }),
    atordoado: () => vezes(4, i => tom({ f: 2000, fFim: 2700, dur: 0.09, vol: 0.09, atraso: i * 0.13 })),
    sangramento: () => tom({ f: 900, fFim: 250, dur: 0.12, vol: 0.18 }),
    veneno: () => SONS.bolhas(),
    queimadura: () => { ruido({ dur: 0.35, filtro: "lowpass", f: 900, vol: 0.3, tremolo: 25 }); vezes(4, () => ruido({ dur: 0.02, filtro: "highpass", f: 3000, vol: 0.15, atraso: sorte(0, 0.3) })); },
    ko: () => { tom({ f: 420, fFim: 70, dur: 0.7, tipo: "sawtooth", vol: 0.18 }); tom({ f: 90, fFim: 40, dur: 0.4, vol: 0.5, atraso: 0.5 }); },
    vitoria: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tom({ f, dur: i === 5 ? 0.8 : 0.18, tipo: "square", vol: 0.1, atraso: i * 0.15 })),
    derrota: () => [392, 370, 349, 262].forEach((f, i) => tom({ f, dur: i === 3 ? 0.9 : 0.3, tipo: "triangle", vol: 0.16, atraso: i * 0.3 })),
  };

  // som de impacto de cada golpe (os que não estão aqui usam soco)
  const IMPACTO = {
    espirro: ["respingo"], acidez: ["corte", "respingo"], rajada: ["vento", "respingo"], explosao: ["explosao", "respingo"],
    gomos: ["respingo"], supercitrico: ["explosao", "respingo"],
    graos: ["graos"], espiga: ["socoForte", "graos"], barragem: ["terra", "graos"], pipocada: ["pipoca", "explosao"],
    esmagadora: ["terra"],
    rapido: ["soco"], cortante: ["corte"], explosaogomos: ["explosao", "respingo"],
    orbe: ["magia"], nevoa: ["gas"], explosaomirtilo: ["respingo"], antocianina: ["magia", "explosao"],
    polpa: ["respingo"], molho: ["respingo"],
    picante: ["fogo"], investida: ["socoForte", "fogo"], quebra: ["vidro"], furiapimentao: ["fogo", "explosao"],
    semente: ["soco"], giro: ["vento"], geleia: ["respingo", "socoForte"], furia: ["fogo", "explosao"],
    sementes: ["graos", "bolhas"], seiva: ["respingo"], tropical: ["explosao", "respingo"],
    presa: ["chiado"], grito: ["vento"],
    sopro: ["fogo"], hipnose: ["hipnose"], gigante: ["corte", "explosao"],
    raiocerto: ["eletrico"], maochoque: ["eletrico", "soco"], corrente: ["eletrico"], tempestade: ["eletrico", "explosao"],
    estaca: ["gelo", "vidro"], nevasca: ["gelo", "vento"], eragelo: ["gelo", "vidro", "explosao"],
    punhobrasa: ["socoForte", "fogo"], bolafogo: ["fogo", "explosao"], erupcao: ["fogo", "terra", "explosao"],
    agulhas: ["corte"], abraco: ["corte", "socoForte"], areia: ["vento", "graos"],
    bicada: ["jab", "corte"],
    hidraulico: ["socoForte", "vidro"], laser: ["explosao"], sobrecarga: ["eletrico", "explosao"],
    esporos: ["bolhas"], nuvemtoxica: ["gas"], pulochapeu: ["socoForte", "bolhas"], floresta: ["gas", "bolhas"],
    mordida: ["mordida"], investidamar: ["agua", "socoForte"], ondagigante: ["agua"], frenesi: ["mordida", "agua"],
    luar: ["magia"], ninar: ["hipnose"], eclipse: ["magia", "explosao"],
    socopedra: ["socoForte", "terra"], terremoto: ["terra"], avalanche: ["terra", "explosao"],
    laminavento: ["corte", "vento"], rajadavento: ["vento"], furacao: ["vento", "explosao"],
    raizes: ["terra"],
    jatoagua: ["agua"], chicoteagua: ["agua", "soco"], ressaca: ["agua"], tsunami: ["agua", "explosao"],
    escaldante: ["vapor"], pressao: ["socoForte", "vapor"], nevoaquente: ["vapor"], explosaocaldeira: ["explosao", "vapor"],
    cuspeacido: ["gosma"], grude: ["gosma"], engolir: ["gosma", "socoForte"],
    cortina: ["gas"], golpesombra: ["corte", "soco"], sufocar: ["gas"], cinzas: ["fogo", "explosao"],
  };
  // som ao arremessar (golpes à distância)
  const LANCAR = { laminavento: "vento", rajadavento: "vento", furacao: "vento", raizes: "terra", jatoagua: "agua", ressaca: "agua", tsunami: "agua", escaldante: "vapor", nevoaquente: "vapor", explosaocaldeira: "vapor", cuspeacido: "gosma", grude: "gosma", cortina: "gas", sufocar: "gas", cinzas: "sopro", raiocerto: "eletrico", corrente: "eletrico", tempestade: "eletrico", estaca: "gelo", nevasca: "vento", eragelo: "gelo", bolafogo: "sopro", erupcao: "sopro", agulhas: "graos", areia: "vento", laser: "laser", sobrecarga: "eletrico", esporos: "bolhas", nuvemtoxica: "gas", floresta: "gas", ondagigante: "agua", luar: "magia", ninar: "ninar", eclipse: "magia", terremoto: "terra", avalanche: "terra", presa: "miau", grito: "grito", espirro: "spray", graos: "graos", nevoa: "gas", sopro: "sopro", hipnose: "hipnose", gigante: "gigante", sementes: "graos", molho: "spray" };
  // som de golpes de suporte
  const SUPORTE = { ventofavor: "acelerar", brotar: "cura", muralha: "terra", renascer: "cura", corpomole: "gosma", couraca: "gelo", aquecer: "acelerar", couro: "escudo", asas: "escudo", blindagem: "espectral", veu: "magia", pelerocha: "terra", casca: "escudo", cascagrossa: "escudo", pele: "escudo", espectral: "espectral", aceleracao: "acelerar" };
  // movimento de cada pancada do corpo a corpo
  const MOV = { soco: "soco", jab: "jab", direto: "soco", gancho: "socoForte", chute: "chute", giro: "chute", queda: "socoForte" };

  function tocar(nome) {
    if (!pronto() || !SONS[nome]) return;
    // evita o mesmo som empilhado no mesmo instante (golpes em área)
    const t = performance.now();
    if (ultimoToque[nome] && t - ultimoToque[nome] < 60) return;
    ultimoToque[nome] = t;
    try { SONS[nome](); } catch { /* áudio indisponível */ }
  }

  // ---------- Botão de ligar/desligar ----------
  const botao = document.createElement("button");
  botao.id = "btn-som";
  botao.className = "btn-som";
  const desenharBotao = () => {
    botao.textContent = ligado ? "🔊" : "🔇";
    botao.title = ligado ? "Desligar som" : "Ligar som";
    botao.setAttribute("aria-label", botao.title);
  };
  desenharBotao();
  botao.addEventListener("click", () => {
    ligado = !ligado;
    localStorage.setItem(CHAVE, ligado ? "on" : "off");
    desenharBotao();
    iniciar();
    if (ligado) setTimeout(() => tocar("clique"), 30);
  });
  document.body.appendChild(botao);

  // cliques da interface
  document.addEventListener("click", e => {
    if (e.target.closest("#btn-som")) return;
    if (e.target.closest(".btn, .carta-sel, .golpe, .opcao, .sel-aparencia")) tocar("clique");
  });

  return {
    tocar,
    movimento: mov => tocar(MOV[mov] || "soco"),
    impacto: golpe => (IMPACTO[golpe.id] || ["soco"]).forEach(tocar),
    lancar: golpe => tocar(LANCAR[golpe.id] || "vento"),
    suporte: golpe => tocar(SUPORTE[golpe.id] || (golpe.cura ? "cura" : "escudo")),
  };
})();
