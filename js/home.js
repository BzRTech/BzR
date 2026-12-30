/* BzR Technology — só da página inicial: comparador planilha/sistema e quadro dos 26% */
(function () {
  "use strict";

  // Comparador: o valor do controle é quanto de "sistema" aparece
  var vira = document.getElementById("vira");
  if (vira) {
    var range = vira.querySelector(".vira__range");
    range.addEventListener("input", function () {
      vira.classList.add("is-solta"); // para a abertura no meio, se ainda estiver rodando
      vira.style.setProperty("--x", range.value + "%");
      range.setAttribute("aria-valuetext", range.value + "% sistema");
    });
  }

  // Quadro dos 26%: acende os blocos um a um, uma vez só, quando entra na tela
  var quadro = document.querySelector(".uso .waffle");
  var parado = matchMedia("(prefers-reduced-motion: reduce)").matches ||
    document.documentElement.getAttribute("data-foco") === "1";
  if (quadro && !parado && "IntersectionObserver" in window) {
    quadro.querySelectorAll(".on").forEach(function (b, i) { b.style.animationDelay = i * 30 + "ms"; });
    quadro.classList.add("espera");
    new IntersectionObserver(function (es, io) {
      if (!es[0].isIntersecting) return;
      quadro.classList.replace("espera", "acende");
      io.disconnect();
    }, { threshold: 0.35 }).observe(quadro);
  }
})();
