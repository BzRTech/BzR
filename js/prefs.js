/* Preferências de leitura: modo escuro e modo foco (TDAH).
   O <head> de cada página aplica a escolha salva antes de desenhar, para não piscar. */
(function () {
  "use strict";
  var raiz = document.documentElement;

  function salvar(chave, valor) {
    try { localStorage.setItem(chave, valor); } catch (e) { /* navegação privada: vale só nesta página */ }
  }

  function sincronizar() {
    var escuro = raiz.getAttribute("data-tema") === "escuro";
    var foco = raiz.getAttribute("data-foco") === "1";
    document.querySelectorAll('[data-pref="tema"]').forEach(function (b) {
      b.setAttribute("aria-pressed", String(escuro));
      b.setAttribute("aria-label", escuro ? "Usar modo claro" : "Usar modo escuro");
      b.title = escuro ? "Modo claro" : "Modo escuro (mais contraste)";
    });
    document.querySelectorAll('[data-pref="foco"]').forEach(function (b) {
      b.setAttribute("aria-pressed", String(foco));
      b.title = foco ? "Desligar modo foco" : "Modo foco: menos movimento e distrações (TDAH)";
    });
  }

  document.addEventListener("click", function (ev) {
    var botao = ev.target.closest("[data-pref]");
    if (!botao) return;
    if (botao.getAttribute("data-pref") === "tema") {
      var escuro = raiz.getAttribute("data-tema") !== "escuro";
      if (escuro) raiz.setAttribute("data-tema", "escuro"); else raiz.removeAttribute("data-tema");
      salvar("bzr-tema", escuro ? "escuro" : "claro");
    } else {
      var foco = raiz.getAttribute("data-foco") !== "1";
      if (foco) raiz.setAttribute("data-foco", "1"); else raiz.removeAttribute("data-foco");
      salvar("bzr-foco", foco ? "1" : "0");
    }
    sincronizar();
    document.dispatchEvent(new CustomEvent("bzr:prefs"));
  });

  sincronizar();
})();
