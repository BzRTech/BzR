/* Deixa — demonstração da mesa na página do produto.
   ▶ toca uma trilha original (assets/audio/deixa-demo.mp3, gerada por tools/trilha-demo.py);
   os pads tocam efeitos sintetizados no navegador; as deixas disparam no tempo da música. */
(function () {
  "use strict";

  var demo = document.getElementById("dx-demo");
  if (!demo) return;

  var DURACAO = 76.8; // 01:16, corrigida quando o arquivo carrega
  // deixas programadas: [segundos, pad]
  var DEIXAS = [[4, 0], [71, 3]];
  var wave = demo.querySelector("[data-dx-wave]");
  var seek = demo.querySelector("[data-dx-seek]");
  var elapsed = demo.querySelector("[data-dx-elapsed]");
  var state = demo.querySelector("[data-dx-state]");
  var play = demo.querySelector('[data-dx="play"]');
  var stop = demo.querySelector('[data-dx="stop"]');
  var pads = demo.querySelectorAll(".dx-pad");

  // barras da onda
  var alturas = [];
  for (var i = 0; i < 38; i++) {
    alturas.push(6 + Math.round(Math.abs(Math.sin(i * 0.7) * 16 + Math.sin(i * 1.9) * 7)));
    wave.appendChild(document.createElement("i"));
  }
  var barras = wave.querySelectorAll("i");
  function desenharOnda(t) {
    for (var j = 0; j < barras.length; j++) {
      var h = alturas[j];
      if (t !== null) h = Math.max(4, h * (0.55 + 0.45 * Math.abs(Math.sin(t * 3 + j * 0.45))));
      barras[j].style.height = h + "px";
    }
  }
  desenharOnda(null);

  function mmss(s) {
    s = Math.floor(s);
    return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
  }

  // ---------- trilha ----------
  // <audio> e não Web Audio: carrega só no ▶ e toca até com o iPhone no silencioso
  var musica = new Audio();
  musica.preload = "none";
  musica.src = "assets/audio/deixa-demo.mp3";
  musica.setAttribute("playsinline", "");
  musica.volume = 0.85;
  musica.addEventListener("loadedmetadata", function () { if (isFinite(musica.duration)) DURACAO = musica.duration; });
  musica.addEventListener("playing", function () { if (tocando) state.textContent = "EM CENA"; });
  musica.addEventListener("waiting", function () { if (tocando) state.textContent = "CARREGANDO…"; });
  musica.addEventListener("ended", function () { pausar(); voltarAoInicio(); });

  var tocando = false, raf = 0, anterior = 0;
  var calmo = function () {
    return document.documentElement.getAttribute("data-foco") === "1" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  };

  function mostrar(pos) {
    elapsed.textContent = mmss(pos);
    seek.style.width = Math.min(100, pos / DURACAO * 100) + "%";
  }

  function quadro(t) {
    if (!tocando) return;
    var pos = musica.currentTime;
    // dispara as deixas cujo tempo a música acabou de passar
    DEIXAS.forEach(function (d) { if (anterior < d[0] && pos >= d[0] && pos - d[0] < 1) disparar(pads[d[1]]); });
    anterior = pos;
    mostrar(pos);
    if (!calmo()) desenharOnda(t / 1000);
    raf = requestAnimationFrame(quadro);
  }

  function tocar() {
    tocando = true;
    anterior = musica.currentTime;
    demo.classList.add("is-playing");
    play.textContent = "❚❚";
    play.setAttribute("aria-pressed", "true");
    play.setAttribute("aria-label", "Pausar a demonstração");
    state.textContent = musica.readyState >= 3 ? "EM CENA" : "CARREGANDO…";
    var pr = musica.play();
    if (pr && pr.catch) pr.catch(function () { pausar(); state.textContent = "TOQUE ▶ DE NOVO"; });
    raf = requestAnimationFrame(quadro);
  }
  function pausar() {
    tocando = false;
    musica.pause();
    cancelAnimationFrame(raf);
    demo.classList.remove("is-playing");
    play.textContent = "▶";
    play.setAttribute("aria-pressed", "false");
    play.setAttribute("aria-label", "Tocar a demonstração");
    state.textContent = musica.currentTime > 0 ? "PAUSADO" : "PRONTO PARA ENTRAR EM CENA";
    desenharOnda(null);
  }
  function voltarAoInicio() {
    try { musica.currentTime = 0; } catch (e) {}
    anterior = 0;
    mostrar(0);
    state.textContent = "PRONTO PARA ENTRAR EM CENA";
  }

  play.addEventListener("click", function () {
    audio(); // destrava os efeitos agora, para as deixas tocarem no celular
    tocando ? pausar() : tocar();
  });
  stop.addEventListener("click", pararTudo);

  // clicar na barra pula para aquele ponto da música
  seek.parentNode.addEventListener("click", function (e) {
    if (!musica.readyState) return;
    var r = seek.parentNode.getBoundingClientRect();
    var pos = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * DURACAO;
    musica.currentTime = pos;
    anterior = pos;
    mostrar(pos);
  });

  function pararTudo() {
    pausar();
    voltarAoInicio();
    ativos.forEach(function (n) { try { n.stop(); } catch (e) {} });
    ativos = [];
    pads.forEach(function (p) { p.classList.remove("is-on"); });
  }

  // ---------- efeitos sintetizados ----------
  // No celular o navegador só libera o som dentro de um toque. Por isso o áudio é
  // destravado no primeiro toque (▶, pad ou Parar tudo), e não na hora da deixa.
  var ctx = null, ativos = [], destravado = false;

  // WAV mudo de 0,1 s, gerado aqui para não carregar arquivo
  function wavMudo() {
    var n = 800, buf = new ArrayBuffer(44 + n), v = new DataView(buf);
    function txt(o, t) { for (var k = 0; k < t.length; k++) v.setUint8(o + k, t.charCodeAt(k)); }
    txt(0, "RIFF"); v.setUint32(4, 36 + n, true); txt(8, "WAVE"); txt(12, "fmt ");
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true);
    txt(36, "data"); v.setUint32(40, n, true);
    for (var j = 0; j < n; j++) v.setUint8(44 + j, 128);
    return URL.createObjectURL(new Blob([buf], { type: "audio/wav" }));
  }

  function audio() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (!destravado) {
      destravado = true;
      // iPhone: sem isto, a chave do silencioso cala o Web Audio (o <audio> não é calado)
      try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {}
      try {
        var mudo = new Audio(wavMudo());
        mudo.loop = true;
        mudo.setAttribute("playsinline", "");
        var pr = mudo.play();
        if (pr && pr.catch) pr.catch(function () {});
        document.addEventListener("visibilitychange", function () {
          if (document.hidden) mudo.pause(); else if (destravado) mudo.play().catch(function () {});
        });
      } catch (e) {}
      // Safari antigo: tocar um buffer vazio dentro do toque destrava o contexto
      var vazio = ctx.createBufferSource();
      vazio.buffer = ctx.createBuffer(1, 1, 22050);
      vazio.connect(ctx.destination);
      vazio.start(0);
    }
    if (ctx.state !== "running") ctx.resume();
    return ctx;
  }

  // toca assim que o contexto estiver rodando (no celular ele pode demorar um instante)
  function comAudio(fn) {
    var c = audio();
    if (!c) return;
    if (c.state === "running") fn(c);
    else c.resume().then(function () { fn(c); }, function () {});
  }
  // guarda o som para o Parar tudo e o esquece quando termina
  function guardar(no) {
    ativos.push(no);
    no.onended = function () { var i = ativos.indexOf(no); if (i >= 0) ativos.splice(i, 1); };
  }
  function saida(c, vol) {
    var g = c.createGain();
    g.gain.value = vol;
    g.connect(c.destination);
    return g;
  }
  function tom(c, freq, ini, dur, tipo, destino) {
    var o = c.createOscillator(), g = c.createGain();
    o.type = tipo || "sine";
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, ini);
    g.gain.exponentialRampToValueAtTime(1, ini + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, ini + dur);
    o.connect(g); g.connect(destino);
    o.start(ini); o.stop(ini + dur + 0.05);
    guardar(o);
  }
  function ruido(c, dur) {
    var buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    var d = buf.getChannelData(0);
    for (var k = 0; k < d.length; k++) d[k] = Math.random() * 2 - 1;
    var s = c.createBufferSource();
    s.buffer = buf;
    guardar(s);
    return s;
  }

  var DURACOES = { dingdong: 1.9, eletrica: 1.4, freio: 1.1, aplausos: 2.6 };
  var SONS = {
    dingdong: function (c, t) {
      var out = saida(c, 0.22);
      tom(c, 659, t, 1.1, "sine", out); tom(c, 1318, t, 0.6, "sine", out);
      tom(c, 523, t + 0.55, 1.4, "sine", out); tom(c, 1046, t + 0.55, 0.7, "sine", out);
      return 1.9;
    },
    eletrica: function (c, t) {
      var out = saida(c, 0.07);
      for (var n = 0; n < 22; n++) tom(c, 1400 + (n % 2) * 90, t + n * 0.06, 0.06, "square", out);
      return 1.4;
    },
    freio: function (c, t) {
      var s = ruido(c, 1.1), f = c.createBiquadFilter(), g = c.createGain();
      f.type = "bandpass"; f.Q.value = 9;
      f.frequency.setValueAtTime(2600, t); f.frequency.exponentialRampToValueAtTime(900, t + 1.05);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5, t + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
      s.connect(f); f.connect(g); g.connect(c.destination);
      s.start(t);
      return 1.1;
    },
    aplausos: function (c, t) {
      var out = saida(c, 0.5);
      for (var n = 0; n < 70; n++) {
        var s = ruido(c, 0.03), f = c.createBiquadFilter(), g = c.createGain();
        var at = t + Math.random() * 2.4, v = 0.15 + Math.random() * 0.35 * (1 - (at - t) / 3);
        f.type = "bandpass"; f.frequency.value = 900 + Math.random() * 1600; f.Q.value = 0.8;
        g.gain.setValueAtTime(v, at); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.03);
        s.connect(f); f.connect(g); g.connect(out);
        s.start(at);
      }
      return 2.6;
    }
  };

  function disparar(pad) {
    var som = SONS[pad.dataset.fx], dur = DURACOES[pad.dataset.fx] || 1.2;
    if (som) comAudio(function (c) { som(c, c.currentTime + 0.02); });
    pad.classList.add("is-on");
    clearTimeout(pad._t);
    pad._t = setTimeout(function () { pad.classList.remove("is-on"); }, dur * 1000);
  }

  pads.forEach(function (p) { p.addEventListener("click", function () { disparar(p); }); });

  // teclas 1–4 e Esc enquanto a demonstração está visível na tela
  var visivel = false;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (e) { visivel = e[0].isIntersecting; }, { threshold: 0.4 }).observe(demo);
  }
  document.addEventListener("keydown", function (e) {
    if (!visivel || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    var n = parseInt(e.key, 10);
    if (n >= 1 && n <= pads.length) { disparar(pads[n - 1]); }
    else if (e.key === "Escape") { pararTudo(); }
  });
})();
