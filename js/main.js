/* BzR Technology — interações do site */
(function () {
  "use strict";

  document.documentElement.classList.add("js");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    document.documentElement.getAttribute("data-foco") === "1";

  // Ano no rodapé
  var ano = document.getElementById("ano");
  if (ano) ano.textContent = new Date().getFullYear();

  // Borda da navegação ao rolar
  var nav = document.querySelector(".nav");
  function onScroll() { nav.classList.toggle("is-scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Revelar ao rolar
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-in");
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    reveals.forEach(function (el, i) {
      el.style.transitionDelay = (i % 4) * 70 + "ms";
      io.observe(el);
    });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  }

  // Contagem dos números da tese
  var counters = document.querySelectorAll("[data-count]");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        co.unobserve(e.target);
        var el = e.target, end = +el.dataset.count, t0 = null;
        function tick(t) {
          if (!t0) t0 = t;
          var p = Math.min((t - t0) / 1200, 1);
          el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + "%";
          if (p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { co.observe(el); });
  }

  initLiveMap();

  // Contagem regressiva até o prazo do CIB/Sinter (31/12/2026)
  document.querySelectorAll("[data-deadline]").forEach(function (el) {
    var days = Math.ceil((new Date(el.dataset.deadline) - new Date()) / 86400000);
    if (days > 0) {
      el.querySelector("[data-days]").textContent = days;
      el.querySelector("[data-unit]").textContent = (days === 1 ? "dia" : "dias") + " até 31 de dezembro de 2026";
    } else {
      el.querySelector("[data-label]").textContent = "O prazo passou. A obrigação continua.";
      el.querySelector("[data-days]").textContent = "Todo mês";
      el.querySelector("[data-days]").classList.add("is-text");
      el.querySelector("[data-unit]").textContent = "cada mudança no imóvel precisa chegar ao Sinter";
    }
  });

  // Gráficos de quadradinhos (página CIB): cada <i> é um quadrado, os primeiros ficam "on"
  document.querySelectorAll(".waffle[data-total]").forEach(function (el) {
    var total = +el.dataset.total, on = +el.dataset.on, html = "";
    for (var i = 0; i < total; i++) html += i < on ? '<i class="on"></i>' : "<i></i>";
    el.innerHTML = html;
  });

  // ---------- WebGIS real: carrega o iframe só quando a pessoa pede ----------
  function initLiveMap() {
    var frame = document.getElementById("mapa-real");
    if (!frame) return;
    var figure = frame.closest(".live");
    var btn = frame.querySelector(".live__play");
    var hint = frame.querySelector(".live__hint");
    var status = document.getElementById("live-status");

    btn.addEventListener("click", function () {
      if (frame.querySelector("iframe")) return;
      figure.classList.add("is-loading");
      btn.innerHTML = 'Carregando<span class="cursor" aria-hidden="true"></span>';
      hint.textContent = "O servidor pode levar até 1 minuto para acordar";
      status.textContent = "conectando ao mapa…";

      var iframe = document.createElement("iframe");
      iframe.src = frame.dataset.src;
      iframe.title = "WebGIS BzR Território (mapa interativo)";
      iframe.allow = "fullscreen; geolocation";
      iframe.referrerPolicy = "strict-origin-when-cross-origin";
      iframe.addEventListener("load", function () {
        figure.classList.remove("is-loading");
        figure.classList.add("is-live");
        status.textContent = "ao vivo · arraste e use o zoom";
      });
      frame.appendChild(iframe);
    });
  }
})();
