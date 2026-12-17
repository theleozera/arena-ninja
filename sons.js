"use strict";
// Sons do jogo, sintetizados na hora com Web Audio (sem arquivos de áudio).
// Cada golpe tem um som de lançamento (à distância) e um som de impacto próprio.

const Som = (() => {
  const CHAVE = "arena-som";
  let ligado = localStorage.getItem(CHAVE) !== "off";
  let ctx = null, saida = null, envio = null, ruidoBuf = null, rosaBuf = null;
  const ultimoToque = {};
  let panAtual = 0;          // de -1 (esquerda) a 1 (direita): de onde vem o som
  let ambienteQuer = false;  // a luta pediu o som ambiente
  let ambiente = null;       // nós do som ambiente tocando agora

  // resposta de uma sala grande e aberta (eco curto + cauda longa), gerada na hora
  function salaGrande(seg = 2.6) {
    const n = Math.floor(ctx.sampleRate * seg);
    const buf = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < n; i++) {
        const t = i / ctx.sampleRate;
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2) * (t < 0.012 ? 0 : 1);
      }
      // primeiras reflexões (paredes dos prédios)
      [0.031, 0.047, 0.071, 0.093].forEach((t, k) => { d[Math.floor((t + c * 0.004) * ctx.sampleRate)] += 0.6 - k * 0.12; });
    }
    return buf;
  }

  // o navegador só libera o áudio depois de um clique/toque
  function iniciar() {
    if (ctx) { if (ctx.state === "suspended") ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.18;
    const mestre = ctx.createGain();
    mestre.gain.value = 0.62;
    saida = ctx.createGain();
    saida.connect(comp);
    // eco do ambiente: tudo que toca manda um pouco para cá
    envio = ctx.createGain();
    envio.gain.value = 0.28;
    const eco = ctx.createConvolver();
    eco.buffer = salaGrande();
    const ecoFiltro = ctx.createBiquadFilter();
    ecoFiltro.type = "lowpass"; ecoFiltro.frequency.value = 5200;
    envio.connect(eco).connect(ecoFiltro).connect(comp);
    comp.connect(mestre).connect(ctx.destination);

    ruidoBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = ruidoBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // ruído "rosa" (mais grave e natural), usado na torcida e no vento
    rosaBuf = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
    const r = rosaBuf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < r.length; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + w * 0.099; b1 = 0.963 * b1 + w * 0.2965; b2 = 0.57 * b2 + w * 1.0527;
      r[i] = (b0 + b1 + b2 + w * 0.1848) * 0.2;
    }
    if (ambienteQuer) ligarAmbiente();
  }
  ["pointerdown", "keydown"].forEach(ev => window.addEventListener(ev, iniciar, { capture: true }));

  const pronto = () => ligado && ctx && ctx.state === "running";
  const agora = (atraso = 0) => ctx.currentTime + atraso;
  const varia = (v, quanto) => v * (1 + (Math.random() * 2 - 1) * quanto); // nenhum som sai igual ao outro

  // destino de cada som: posicionado na tela (esquerda/direita) e com um pouco de eco
  function destino(ecoExtra = 1) {
    const p = ctx.createStereoPanner();
    p.pan.value = Math.max(-1, Math.min(1, panAtual + (Math.random() - 0.5) * 0.08));
    p.connect(saida);
    if (ecoExtra > 0) {
      const e = ctx.createGain();
      e.gain.value = ecoExtra;
      p.connect(e).connect(envio);
    }
    return p;
  }

  // distorção leve: deixa as pancadas mais "gordas"
  let curvaSat = null;
  function saturar(no, drive = 3) {
    if (!curvaSat) {
      curvaSat = new Float32Array(1024);
      for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; curvaSat[i] = Math.tanh(x * drive); }
    }
    const ws = ctx.createWaveShaper();
    ws.curve = curvaSat; ws.oversample = "2x";
    no.connect(ws);
    return ws;
  }

  // envelope: sobe rápido e cai até quase zero
  function envelope(g, t, vol, ataque, dur) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + ataque);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  }

  // nota simples: frequência que pode deslizar (f → fFim)
  function tom({ f = 440, fFim, dur = 0.2, tipo = "sine", vol = 0.3, ataque = 0.005, atraso = 0, vibrato = 0, sat = 0, eco = 1 }) {
    const t = agora(atraso);
    const k = varia(1, 0.035);
    f *= k; if (fFim) fFim *= k;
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
    envelope(g, t, varia(vol, 0.12), ataque, dur);
    const fonte = sat ? saturar(o, sat) : o;
    fonte.connect(g).connect(destino(eco));
    o.start(t); o.stop(t + dur + 0.05);
  }

  // ruído filtrado (ar, fogo, explosão, respingo)
  function ruido({ dur = 0.2, filtro = "lowpass", f = 1000, fFim, q = 1, vol = 0.3, ataque = 0.005, atraso = 0, tremolo = 0, rosa = false, eco = 1 }) {
    const t = agora(atraso);
    const k = varia(1, 0.08);
    const s = ctx.createBufferSource();
    s.buffer = rosa ? rosaBuf : ruidoBuf;
    const fl = ctx.createBiquadFilter();
    fl.type = filtro; fl.Q.value = q;
    fl.frequency.setValueAtTime(f * k, t);
    if (fFim) fl.frequency.exponentialRampToValueAtTime(Math.max(30, fFim * k), t + dur);
    const g = ctx.createGain();
    envelope(g, t, varia(vol, 0.12), ataque, dur);
    let ultimo = g;
    if (tremolo) {
      const tr = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
      lfo.type = "square"; lfo.frequency.value = tremolo; lg.gain.value = 0.5; tr.gain.value = 0.5;
      lfo.connect(lg).connect(tr.gain);
      lfo.start(t); lfo.stop(t + dur);
      g.connect(tr); ultimo = tr;
    }
    s.connect(fl).connect(g);
    ultimo.connect(destino(eco));
    s.start(t, Math.random() * (s.buffer.duration - dur - 0.1 > 0 ? s.buffer.duration - dur - 0.1 : 0)); s.stop(t + dur + 0.05);
  }

  // pancada no corpo: grave que "empurra o peito" + estalo + abafado da roupa
  function pancada(forca = 1, atraso = 0) {
    tom({ f: 95 + 30 * forca, fFim: 38, dur: 0.16 + 0.12 * forca, vol: 0.55 + 0.25 * forca, atraso, sat: 2.5 + forca * 2, eco: 0.6 });
    ruido({ dur: 0.018, filtro: "highpass", f: 2600, vol: 0.38 + 0.15 * forca, atraso, eco: 0.5 });
    ruido({ dur: 0.07 + 0.05 * forca, filtro: "bandpass", f: 520, q: 0.8, vol: 0.42 + 0.2 * forca, atraso, eco: 0.8 });
  }

  // som ambiente da luta: torcida murmurando ao longe + vento entre os prédios
  function ligarAmbiente() {
    if (ambiente || !pronto()) return;
    const t = agora();
    const geral = ctx.createGain();
    geral.gain.setValueAtTime(0.0001, t);
    geral.gain.exponentialRampToValueAtTime(1, t + 2.5);
    geral.connect(saida);
    const nos = [];
    const camada = (freq, q, vol, lfoHz, pan) => {
      const s = ctx.createBufferSource();
      s.buffer = rosaBuf; s.loop = true;
      const fl = ctx.createBiquadFilter();
      fl.type = "bandpass"; fl.frequency.value = freq; fl.Q.value = q;
      const g = ctx.createGain(); g.gain.value = vol;
      const lfo = ctx.createOscillator(), lg = ctx.createGain();
      lfo.frequency.value = lfoHz; lg.gain.value = vol * 0.45;
      lfo.connect(lg).connect(g.gain);
      const p = ctx.createStereoPanner(); p.pan.value = pan;
      s.connect(fl).connect(g).connect(p).connect(geral);
      g.connect(envio);
      s.start(t, Math.random() * 3); lfo.start(t);
      nos.push(s, lfo);
    };
    camada(420, 0.7, 0.05, 0.11, -0.6);   // murmúrio grave (lado esquerdo)
    camada(980, 0.9, 0.035, 0.17, 0.6);   // vozes (lado direito)
    camada(1700, 1.2, 0.014, 0.23, 0);    // vozes mais agudas
    camada(180, 0.5, 0.045, 0.07, 0);     // vento passando
    ambiente = { geral, nos };
  }
  function desligarAmbiente() {
    if (!ambiente) return;
    const { geral, nos } = ambiente;
    ambiente = null;
    const t = agora();
    geral.gain.cancelScheduledValues(t);
    geral.gain.setValueAtTime(geral.gain.value, t);
    geral.gain.exponentialRampToValueAtTime(0.0001, t + 0.8);
    nos.forEach(n => n.stop(t + 0.9));
  }

  const vezes = (n, f) => { for (let i = 0; i < n; i++) f(i); };
  const sorte = (a, b) => a + Math.random() * (b - a);

  // ---------- Biblioteca de sons ----------
  const SONS = {
    clique: () => tom({ f: 900, fFim: 600, dur: 0.05, tipo: "triangle", vol: 0.12 }),
    soco: () => { pancada(0.7); ruido({ dur: 0.12, filtro: "bandpass", f: 1400, fFim: 600, q: 0.7, vol: 0.12 }); },
    jab: () => pancada(0.4),
    socoForte: () => { pancada(1.3); tom({ f: 55, fFim: 30, dur: 0.45, vol: 0.5, sat: 4, eco: 1.4 }); ruido({ dur: 0.2, f: 900, fFim: 150, vol: 0.35, eco: 1.3 }); },
    vento: () => ruido({ dur: 0.22, filtro: "bandpass", f: 500, fFim: 2200, q: 1.2, vol: 0.35, ataque: 0.06 }),
    chute: () => { SONS.vento(); pancada(1, 0.08); },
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
      ruido({ dur: 1.3, filtro: "lowpass", f: 1600, fFim: 70, vol: 0.75, ataque: 0.004, eco: 1.6 });
      ruido({ dur: 2.2, filtro: "lowpass", f: 400, fFim: 60, vol: 0.3, ataque: 0.05, rosa: true, eco: 2 });
      tom({ f: 90, fFim: 26, dur: 0.9, vol: 0.75, sat: 5 });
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
      const mix = ctx.createGain(), dest = destino(1.2);
      mix.gain.setValueAtTime(0.0001, t);
      mix.gain.exponentialRampToValueAtTime(0.5, t + 0.06);
      mix.gain.setValueAtTime(0.5, t + dur * 0.7);
      mix.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      // formantes de "i" agudo + brilho
      [[1150, 6, 0.9], [2900, 9, 1], [3700, 10, 0.7], [5000, 6, 0.35]].forEach(([f, q, ganho]) => {
        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass"; bp.frequency.value = f; bp.Q.value = q;
        const g = ctx.createGain(); g.gain.value = ganho;
        mix.connect(bp).connect(g).connect(dest);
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
    // torcida: um "uhhh" crescendo, palmas e assobios
    torcida: () => {
      ruido({ dur: 2.4, filtro: "bandpass", f: 750, q: 0.6, vol: 0.32, ataque: 0.35, rosa: true, eco: 1.5 });
      ruido({ dur: 2, filtro: "bandpass", f: 1500, q: 1, vol: 0.14, ataque: 0.4, rosa: true, eco: 1.5 });
      vezes(26, () => ruido({ dur: 0.025, filtro: "bandpass", f: sorte(1200, 2400), q: 1.5, vol: 0.09, atraso: sorte(0.25, 2), eco: 1.2 }));
      vezes(3, i => tom({ f: sorte(1900, 2300), fFim: sorte(2600, 3100), dur: 0.35, vol: 0.05, atraso: 0.4 + i * sorte(0.25, 0.5), eco: 1.5 }));
    },
    oooh: () => {
      ruido({ dur: 1.6, filtro: "bandpass", f: 380, fFim: 520, q: 1.4, vol: 0.3, ataque: 0.25, rosa: true, eco: 1.6 });
      ruido({ dur: 1.4, filtro: "bandpass", f: 900, q: 2, vol: 0.1, ataque: 0.3, rosa: true, eco: 1.6 });
    },
    ko: () => { tom({ f: 420, fFim: 70, dur: 0.7, tipo: "sawtooth", vol: 0.12 }); pancada(1.4, 0.45); ruido({ dur: 0.4, filtro: "lowpass", f: 600, fFim: 120, vol: 0.3, atraso: 0.47 }); setTimeout(() => tocar("torcida"), 650); },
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
    if (ligado) { setTimeout(() => tocar("clique"), 30); if (ambienteQuer) setTimeout(ligarAmbiente, 60); }
    else desligarAmbiente();
  });
  document.body.appendChild(botao);

  // cliques da interface
  document.addEventListener("click", e => {
    if (e.target.closest("#btn-som")) return;
    if (e.target.closest(".btn, .carta-sel, .golpe, .opcao, .sel-aparencia")) tocar("clique");
  });

  // de que lado da arena vem o próximo som (pelo elemento na tela)
  function posicao(el) {
    const palco = document.getElementById("palco");
    if (!el || !palco) { panAtual = 0; return; }
    const r = el.getBoundingClientRect(), p = palco.getBoundingClientRect();
    panAtual = Math.max(-1, Math.min(1, ((r.left + r.width / 2 - p.left) / p.width) * 2 - 1)) * 0.7;
  }

  return {
    tocar,
    posicao,
    ambiente: on => { ambienteQuer = on; on ? ligarAmbiente() : desligarAmbiente(); },
    movimento: mov => tocar(MOV[mov] || "soco"),
    impacto: golpe => (IMPACTO[golpe.id] || ["soco"]).forEach(tocar),
    lancar: golpe => tocar(LANCAR[golpe.id] || "vento"),
    suporte: golpe => tocar(SUPORTE[golpe.id] || (golpe.cura ? "cura" : "escudo")),
  };
})();
