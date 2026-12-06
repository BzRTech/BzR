/* SIDEB+ — demonstração na página do produto.
   1. Troca de perfil: o menu e a tela inicial mudam como no sistema (menus tirados
      do navigationConfig do SIDEB). Todos os números e nomes são fictícios.
   2. Abas das telas reais (Cidade Demonstração). */
(function () {
  "use strict";

  var C = { azul: "#0974BA", navy: "#2E4974", verde: "#13983D", amarelo: "#F9B047", vermelho: "#E83A3C" };

  var PERFIS = {
    professor: {
      pessoa: "Ana Ribeiro",
      papel: "Professor(a) · Matemática",
      escopo: "5º Ano A · EMEF Prof.ª Maria das Neves",
      titulo: "Meu Painel",
      sub: "Sua turma: o que falta lançar, frequência e notas.",
      ativo: "Meu Painel",
      menu: [
        ["Principal", ["Dashboard", "Relatórios"]],
        ["Gestão Escolar", ["Turmas", "Alunos", "Alunos AEE"]],
        ["Diário", ["Meu Painel", "Diário de Turma", "Grade Horária", "Acompanhamento de Diários", "Calendário Letivo"]],
        ["Avaliações", ["Descritores"]]
      ],
      kpis: [
        ["Aulas na semana", "5", "Matemática · 5º Ano A", C.navy],
        ["Chamadas pendentes", "1", "terça, 2ª aula", C.amarelo],
        ["Frequência da turma", "90,8%", "outubro", C.verde],
        ["Média em Matemática", "7,8", "3º bimestre", C.azul]
      ],
      listaTitulo: "O que falta lançar",
      lista: [
        ["Frequência · ter 13/10, 2ª aula", "Matemática · 07:50–08:40", "Lançar", C.amarelo],
        ["Completar registro · sex 09/10", "Falta o conteúdo e a BNCC", "Completar", C.azul],
        ["Notas do 3º bimestre", "10 de 10 alunos", "Feito", C.verde]
      ],
      barrasTitulo: "Frequência da turma por semana",
      barras: { max: 100, meta: 75, itens: [["S1", 94], ["S2", 91], ["S3", 88], ["S4", 90]] },
      barrasNota: "Linha vermelha: piso de 75% de frequência."
    },

    diretor: {
      pessoa: "Marcos Lima",
      papel: "Diretor(a) escolar",
      escopo: "EMEF Prof.ª Maria das Neves",
      titulo: "Acompanhamento de Diários",
      sub: "Aulas previstas x lançadas na escola, dia a dia.",
      ativo: "Acompanhamento de Diários",
      menu: [
        ["Principal", ["Dashboard", "Relatórios", "IDEB"]],
        ["Gestão Escolar", ["Escolas", "Turmas", "Professores", "Alunos", "Alunos AEE"]],
        ["Diário", ["Painel da Rede", "Diário de Turma", "Grade Horária", "Acompanhamento de Diários", "Calendário Letivo"]],
        ["Avaliações", ["Descritores"]]
      ],
      kpis: [
        ["Aulas previstas", "50", "semana de 12/10", C.navy],
        ["Lançadas", "41", "82% da semana", C.verde],
        ["Pendentes", "6", "sem chamada ou conteúdo", C.amarelo],
        ["Não realizadas", "3", "com motivo registrado", C.vermelho]
      ],
      listaTitulo: "Turmas da escola",
      lista: [
        ["5º Ano A", "Ana Ribeiro lançou hoje, 09:12", "96%", C.verde],
        ["5º Ano B", "2 aulas sem chamada", "78%", C.amarelo],
        ["4º Ano A", "Ciências: 1 aula pendente", "88%", C.amarelo],
        ["3º Ano A", "Em dia", "100%", C.verde]
      ],
      barrasTitulo: "Aulas lançadas por dia",
      barras: { max: 10, meta: null, itens: [["Seg", 10], ["Ter", 9], ["Qua", 8], ["Qui", 7], ["Sex", 7]] },
      barrasNota: "Previstas pela grade: 10 aulas por dia."
    },

    coordenador: {
      pessoa: "Coordenação pedagógica",
      papel: "Coordenação · Secretaria",
      escopo: "Rede municipal",
      titulo: "Painel da Rede",
      sub: "Frequência, notas e aulas, a partir do que os professores lançam.",
      ativo: "Painel da Rede",
      menu: [
        ["Principal", ["Dashboard", "Relatórios", "IDEB"]],
        ["Gestão Escolar", ["Escolas", "Turmas", "Professores", "Alunos", "Alunos AEE"]],
        ["Diário", ["Painel da Rede", "Diário de Turma", "Grade Horária", "Acompanhamento de Diários", "Calendário Letivo"]],
        ["Avaliações", ["Simulados", "Descritores"]],
        ["Administração", ["Técnico Referência", "RH — Funcionários", "Frequência RH"]],
        ["Sistema", ["Usuários"]]
      ],
      kpis: [
        ["Frequência média", "92,2%", "toda a rede", C.verde],
        ["Aprovação (≥ 7,0)", "70%", "média geral 7,8", C.azul],
        ["Turmas com diário", "50%", "2 de 4 em dia", C.amarelo],
        ["Alunos", "30", "em 4 turmas", C.navy]
      ],
      listaTitulo: "Diário em atraso",
      lista: [
        ["EMEIEF Sítio Boa Vista", "1 de 2 turmas em dia", "50%", C.amarelo],
        ["EMEF Prof.ª Maria das Neves", "1 de 2 turmas em dia", "50%", C.amarelo],
        ["Frequência abaixo de 75%", "Nenhuma turma", "0", C.verde]
      ],
      barrasTitulo: "Frequência média por mês",
      barras: { max: 100, meta: 75, itens: [["Fev", 95], ["Mar", 94], ["Abr", 93], ["Mai", 92], ["Jun", 90], ["Ago", 93], ["Set", 92], ["Out", 91], ["Nov", 92]] },
      barrasNota: "Linha vermelha: piso de 75% de frequência."
    },

    gestor: {
      pessoa: "Gestão da SME",
      papel: "Gestor(a) · somente leitura",
      escopo: "Rede municipal",
      titulo: "Desempenho da rede",
      sub: "Simulados, IDEB e relatórios, sem precisar operar o sistema.",
      ativo: "Dashboard",
      menu: [
        ["Principal", ["Dashboard", "Relatórios", "IDEB"]],
        ["Avaliações", ["Descritores"]]
      ],
      kpis: [
        ["IDEB anos iniciais", "5,1", "2023 · meta 5,4", C.azul],
        ["IDEB anos finais", "4,3", "2023 · meta 4,8", C.amarelo],
        ["Acerto no simulado", "58%", "meta da rede: 60%", C.amarelo],
        ["Descritores abaixo", "8", "de 14 avaliados", C.vermelho]
      ],
      listaTitulo: "Descritores que pedem reforço",
      lista: [
        ["D16", "Matemática · 5º ano", "44%", C.vermelho],
        ["D11", "Matemática · 5º ano", "47%", C.amarelo],
        ["D15", "Matemática · 5º ano", "49%", C.amarelo],
        ["D04", "Matemática · 5º ano", "51%", C.amarelo]
      ],
      barrasTitulo: "Acertos por descritor",
      barras: { max: 100, meta: 60, itens: [["D01", 72], ["D03", 58], ["D04", 51], ["D06", 66], ["D11", 47], ["D14", 55], ["D16", 44], ["D19", 69]] },
      barrasNota: "Linha vermelha: meta de 60% de acertos."
    }
  };

  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }

  var demo = document.getElementById("sb-demo");
  if (demo) {
    var q = function (k) { return demo.querySelector('[data-sb="' + k + '"]'); };
    var tabs = document.querySelectorAll(".sb-role");

    var mostrar = function (id) {
      var p = PERFIS[id];
      if (!p) return;

      q("pessoa").textContent = p.pessoa;
      q("papel").textContent = p.papel;
      q("escopo").textContent = p.escopo;
      q("titulo").textContent = p.titulo;
      q("sub").textContent = p.sub;
      q("lista-titulo").textContent = p.listaTitulo;
      q("barras-titulo").textContent = p.barrasTitulo;
      q("barras-nota").textContent = p.barrasNota;

      var menu = q("menu");
      menu.textContent = "";
      p.menu.forEach(function (sec) {
        menu.appendChild(el("span", "sb-app__sec", sec[0]));
        sec[1].forEach(function (item) {
          menu.appendChild(el("span", "sb-app__item" + (item === p.ativo ? " is-on" : ""), item));
        });
      });

      var kpis = q("kpis");
      kpis.textContent = "";
      p.kpis.forEach(function (k) {
        var d = el("div", "sb-kpi");
        d.style.setProperty("--c", k[3]);
        d.appendChild(el("span", null, k[0]));
        d.appendChild(el("strong", null, k[1]));
        d.appendChild(el("small", null, k[2]));
        kpis.appendChild(d);
      });

      var lista = q("lista");
      lista.textContent = "";
      p.lista.forEach(function (l) {
        var li = el("li");
        li.style.setProperty("--c", l[3]);
        li.appendChild(el("b"));
        var s = el("span", null, l[0]);
        s.appendChild(el("small", null, l[1]));
        li.appendChild(s);
        li.appendChild(el("em", null, l[2]));
        lista.appendChild(li);
      });

      var barras = q("barras");
      barras.textContent = "";
      var dentro = el("div", "sb-bars__in");
      var b = p.barras;
      b.itens.forEach(function (it) {
        var i = el("i");
        i.setAttribute("data-l", it[0]);
        i.style.height = Math.max(4, (it[1] / b.max) * 100) + "%";
        i.style.setProperty("--c", b.meta == null ? C.azul : it[1] >= b.meta ? C.verde : C.amarelo);
        i.title = it[0] + ": " + it[1] + (b.max === 100 ? "%" : "");
        dentro.appendChild(i);
      });
      if (b.meta != null) {
        var m = el("span", "sb-bars__meta");
        m.style.bottom = (b.meta / b.max) * 100 + "%";
        dentro.appendChild(m);
      }
      barras.appendChild(dentro);

      for (var t = 0; t < tabs.length; t++) {
        tabs[t].setAttribute("aria-selected", tabs[t].getAttribute("data-role") === id ? "true" : "false");
      }
    };

    for (var t = 0; t < tabs.length; t++) {
      tabs[t].addEventListener("click", function () { mostrar(this.getAttribute("data-role")); });
    }
    teclasDeAba(document.querySelector(".sb-roles"));
    mostrar("professor");
  }

  // ---------- Abas das telas reais ----------
  var abas = document.querySelectorAll(".sb-telas__tabs [role=tab]");
  for (var a = 0; a < abas.length; a++) {
    abas[a].addEventListener("click", function () {
      for (var j = 0; j < abas.length; j++) {
        var on = abas[j] === this;
        abas[j].setAttribute("aria-selected", on ? "true" : "false");
        var painel = document.getElementById(abas[j].getAttribute("aria-controls"));
        if (painel) painel.classList.toggle("is-on", on);
      }
    });
  }
  teclasDeAba(document.querySelector(".sb-telas__tabs"));

  // setas ← → passam de aba em aba
  function teclasDeAba(lista) {
    if (!lista) return;
    lista.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      var itens = Array.prototype.slice.call(lista.querySelectorAll("[role=tab]"));
      var i = itens.indexOf(document.activeElement);
      if (i < 0) return;
      var prox = itens[(i + (e.key === "ArrowRight" ? 1 : itens.length - 1)) % itens.length];
      prox.focus();
      prox.click();
      e.preventDefault();
    });
  }
})();
