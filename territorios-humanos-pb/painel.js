/* Territórios Humanos PB — painel geográfico.
   Lê dados/config.json, dados/municipios.csv, dados/equipamentos.csv e a malha
   dados/pb-municipios.geojson. Qualquer coluna descrita em config.json vira camada do mapa. */
(function () {
  "use strict";

  var DADOS = "dados/";
  var CORES = ["#e3efe6", "#b5d8bf", "#6fb486", "#2f8f55", "#006b2e"];
  var CORES_CATEGORIA = ["#008037", "#3f6fd8", "#e0a800", "#d9534f", "#7b4fd0", "#0a8c8c", "#a3561d", "#5b5e59", "#c2185b", "#2e7d32"];
  var STATUS = {
    publico: { classe: "chip--publico", texto: "Dado público" },
    validar: { classe: "chip--validar", texto: "A validar" },
    sedh: { classe: "chip--sedh", texto: "A integrar · SEDH" }
  };

  var estado = { config: null, linhas: {}, nomes: {}, equipamentos: [], indicador: null, selecionado: null, camadas: {} };
  var mapa, camadaMunicipios, camadaEquip;

  // ---------- utilidades ----------
  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  // Número no padrão brasileiro ("1.234,5") ou internacional ("1234.5").
  function numero(v) {
    if (v == null) return null;
    var s = String(v).trim().replace(/\s|%/g, "");
    if (!s) return null;
    if (s.indexOf(",") !== -1) s = s.replace(/\./g, "").replace(",", ".");
    var n = Number(s);
    return isFinite(n) ? n : null;
  }

  function formatar(n, ind) {
    if (n == null) return "—";
    var casas = ind.formato === "decimal" ? 1 : ind.formato === "decimal2" ? 2 : 0;
    var txt = n.toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas });
    return ind.unidade && ind.unidade.charAt(0) === "%" ? txt + "%" : txt;
  }

  // CSV com separador ";" ou ",", aspas e quebras de linha dentro de aspas.
  function lerCSV(texto) {
    texto = texto.replace(/^﻿/, "");
    var primeira = texto.split(/\r?\n/, 1)[0];
    var sep = (primeira.match(/;/g) || []).length >= (primeira.match(/,/g) || []).length ? ";" : ",";
    var linhas = [], campo = "", linha = [], aspas = false;
    for (var i = 0; i < texto.length; i++) {
      var c = texto[i];
      if (aspas) {
        if (c === '"' && texto[i + 1] === '"') { campo += '"'; i++; }
        else if (c === '"') aspas = false;
        else campo += c;
      } else if (c === '"') aspas = true;
      else if (c === sep) { linha.push(campo); campo = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && texto[i + 1] === "\n") i++;
        linha.push(campo); linhas.push(linha); linha = []; campo = "";
      } else campo += c;
    }
    if (campo || linha.length) { linha.push(campo); linhas.push(linha); }
    var cab = (linhas.shift() || []).map(function (h) { return h.trim(); });
    return linhas
      .filter(function (l) { return l.some(function (v) { return v.trim(); }); })
      .map(function (l) {
        var o = {};
        cab.forEach(function (h, k) { o[h] = (l[k] || "").trim(); });
        return o;
      });
  }

  function valor(cod, ind) {
    var l = estado.linhas[cod];
    if (!l) return null;
    return ind.tipo === "categoria" ? (l[ind.coluna] || null) : numero(l[ind.coluna]);
  }

  function chip(status) {
    var s = STATUS[status] || STATUS.publico;
    return '<span class="chip ' + s.classe + '">' + s.texto + "</span>";
  }

  // ---------- carregamento ----------
  function buscar(arquivo, tipo) {
    return fetch(DADOS + arquivo, { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error(arquivo + ": HTTP " + r.status);
      return tipo === "json" ? r.json() : r.text();
    });
  }

  Promise.all([buscar("config.json", "json"), buscar("municipios.csv"), buscar("pb-municipios.geojson", "json"), buscar("equipamentos.csv").catch(function () { return ""; })])
    .then(function (r) {
      estado.config = r[0];
      lerCSV(r[1]).forEach(function (l) { if (l.codigo_ibge) estado.linhas[l.codigo_ibge] = l; });
      r[2].features.forEach(function (f) {
        var p = f.properties;
        estado.nomes[p.codigo_ibge] = p.municipio;
        if (!estado.linhas[p.codigo_ibge]) estado.linhas[p.codigo_ibge] = { codigo_ibge: p.codigo_ibge, municipio: p.municipio };
      });
      estado.equipamentos = r[3] ? lerCSV(r[3]) : [];
      iniciar(r[2]);
      completarComIBGE();
    })
    .catch(function (e) {
      document.getElementById("mapa").innerHTML = '<div class="aviso-mapa">Não foi possível carregar os dados do painel (' + esc(e.message) + "). Abra a página por um servidor (não direto do arquivo).</div>";
    });

  // Preenche colunas vazias que têm fonte no IBGE (ex.: população 2022), direto da API pública.
  function completarComIBGE() {
    estado.config.indicadores.forEach(function (ind) {
      if (!ind.ibge) return;
      var faltam = Object.keys(estado.nomes).filter(function (c) { return valor(c, ind) == null; });
      if (!faltam.length) return;
      ind._carregando = true;
      if (estado.indicador === ind) atualizarInfo();
      var url = "https://servicodados.ibge.gov.br/api/v3/agregados/" + ind.ibge.agregado + "/periodos/" + ind.ibge.periodo +
        "/variaveis/" + ind.ibge.variavel + "?localidades=N6[N3[25]]";
      fetch(url)
        .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
        .then(function (dados) {
          var series = (((dados[0] || {}).resultados || [])[0] || {}).series || [];
          var n = 0;
          series.forEach(function (s) {
            var cod = s.localidade && s.localidade.id;
            var v = s.serie && s.serie[String(ind.ibge.periodo)];
            if (cod && estado.linhas[cod] && !estado.linhas[cod][ind.coluna] && numero(v) != null) {
              estado.linhas[cod][ind.coluna] = v;
              n++;
            }
          });
          ind._ibge = n ? "ok" : "vazio";
        })
        .catch(function () { ind._ibge = "erro"; })
        .then(function () {
          ind._carregando = false;
          if (estado.indicador === ind) desenhar();
          if (estado.selecionado) perfil(estado.selecionado);
        });
    });
  }

  // ---------- interface ----------
  function iniciar(malha) {
    var cfg = estado.config;

    document.getElementById("resumo").innerHTML = cfg.resumo.map(function (c) {
      return '<div class="card"><div class="card__top"><span class="card__rot">' + esc(c.rotulo) + "</span>" + chip(c.status) +
        '</div><div class="card__val">' + esc(c.valor) + '</div><div class="card__nota">' + esc(c.nota) + "</div></div>";
    }).join("");

    var sel = document.getElementById("indicador");
    sel.innerHTML = cfg.indicadores.map(function (ind, i) {
      return '<option value="' + i + '">' + esc(ind.rotulo) + (ind.status === "sedh" ? " · a integrar" : "") + "</option>";
    }).join("");
    sel.addEventListener("change", function () { estado.indicador = cfg.indicadores[+sel.value]; desenhar(); });

    var lista = document.getElementById("lista-municipios");
    lista.innerHTML = Object.keys(estado.nomes).map(function (c) { return estado.nomes[c]; }).sort(function (a, b) { return a.localeCompare(b, "pt-BR"); })
      .map(function (n) { return '<option value="' + esc(n) + '"></option>'; }).join("");
    var busca = document.getElementById("busca");
    busca.addEventListener("change", function () {
      var alvo = busca.value.trim().toLocaleLowerCase("pt-BR");
      var cod = Object.keys(estado.nomes).filter(function (c) { return estado.nomes[c].toLocaleLowerCase("pt-BR") === alvo; })[0];
      if (cod) selecionar(cod, true);
    });

    mapa = L.map("mapa", { scrollWheelZoom: false, zoomSnap: 0.25, attributionControl: true });
    var fundo = L.tileLayer(urlFundo(), {
      maxZoom: 18,
      subdomains: "abcd",
      attribution: "© OpenStreetMap · © CARTO"
    }).addTo(mapa);
    // Modo escuro/foco trocados pelos botões do topo (js/prefs.js)
    document.addEventListener("bzr:prefs", function () {
      fundo.setUrl(urlFundo());
      camadaMunicipios.setStyle(estilo);
    });

    camadaMunicipios = L.geoJSON(malha, {
      style: estilo,
      onEachFeature: function (f, l) {
        var cod = f.properties.codigo_ibge;
        estado.camadas[cod] = l;
        l.on("click", function () { selecionar(cod, false); });
        l.on("mouseover", function () { if (estado.selecionado !== cod) l.setStyle({ weight: 2, color: escuro() ? "#eef0ec" : "#0a0b0a" }); });
        l.on("mouseout", function () { if (estado.selecionado !== cod) camadaMunicipios.resetStyle(l); });
      }
    }).addTo(mapa);
    mapa.fitBounds(camadaMunicipios.getBounds(), { padding: [10, 10] });
    window.addEventListener("resize", function () { mapa.invalidateSize(); });

    montarEquipamentos();
    estado.indicador = cfg.indicadores[0];
    desenhar();
    perfilEstado();
  }

  function classes(ind) {
    var vals = Object.keys(estado.nomes).map(function (c) { return valor(c, ind); }).filter(function (v) { return v != null; });
    if (ind.tipo === "categoria") {
      var cats = [];
      vals.forEach(function (v) { if (cats.indexOf(v) === -1) cats.push(v); });
      cats.sort(function (a, b) { return a.localeCompare(b, "pt-BR"); });
      return { tipo: "categoria", cats: cats, n: vals.length };
    }
    vals.sort(function (a, b) { return a - b; });
    var unicos = vals.filter(function (v, i) { return i === 0 || v !== vals[i - 1]; });
    // Poucos valores diferentes: uma cor por valor. Muitos: 5 faixas por quantil.
    if (unicos.length <= CORES.length) return { tipo: "numero", cortes: unicos.slice(1), valores: unicos, n: vals.length };
    var cortes = [];
    for (var i = 1; i < CORES.length; i++) cortes.push(vals[Math.floor((i * vals.length) / CORES.length)]);
    cortes = cortes.filter(function (v, i) { return i === 0 || v !== cortes[i - 1]; });
    return { tipo: "numero", cortes: cortes, n: vals.length };
  }

  function corDe(v, cl) {
    if (v == null) return null;
    if (cl.tipo === "categoria") return CORES_CATEGORIA[cl.cats.indexOf(v) % CORES_CATEGORIA.length];
    var i = 0;
    while (i < cl.cortes.length && v >= cl.cortes[i]) i++;
    var paleta = CORES.slice(CORES.length - (cl.cortes.length + 1));
    return paleta[i];
  }

  function escuro() { return document.documentElement.getAttribute("data-tema") === "escuro"; }
  function foco() { return document.documentElement.getAttribute("data-foco") === "1"; }
  function urlFundo() {
    return "https://{s}.basemaps.cartocdn.com/" + (escuro() ? "dark_all" : "light_all") + "/{z}/{x}/{y}{r}.png";
  }

  function estilo(f) {
    var cod = f.properties.codigo_ibge;
    var ind = estado.indicador;
    var cor = ind && estado._classes ? corDe(valor(cod, ind), estado._classes) : null;
    var sel = estado.selecionado === cod;
    var dark = escuro();
    return {
      color: sel ? (dark ? "#ffd23f" : "#0a0b0a") : (dark ? "#0e100e" : "#ffffff"),
      weight: sel ? 3 : 0.7,
      fillColor: cor || (dark ? "#3a3f3a" : "#dfe4de"),
      fillOpacity: cor ? 0.85 : (dark ? 0.6 : 0.45)
    };
  }

  function desenhar() {
    var ind = estado.indicador;
    estado._classes = classes(ind);
    camadaMunicipios.setStyle(estilo);
    camadaMunicipios.eachLayer(function (l) {
      var cod = l.feature.properties.codigo_ibge;
      var v = valor(cod, ind);
      var txt = v == null ? "sem dado nesta demonstração" : (ind.tipo === "categoria" ? esc(v) : formatar(v, ind) + (ind.unidade && ind.unidade.charAt(0) !== "%" ? " " + esc(ind.unidade) : ""));
      l.bindTooltip("<b>" + esc(estado.nomes[cod]) + "</b><br>" + txt, { sticky: true, className: "rotulo" });
    });
    atualizarInfo();
    legenda();
    ranking();
  }

  function atualizarInfo() {
    var ind = estado.indicador, cl = estado._classes || { n: 0 };
    var extra = "";
    if (ind._carregando) extra = " · carregando do IBGE…";
    else if (ind._ibge === "erro") extra = " · sem conexão com a API do IBGE agora";
    document.getElementById("indicador-info").innerHTML = chip(ind.status) +
      "<span><strong>" + cl.n + " de " + Object.keys(estado.nomes).length + "</strong> municípios com dado" + esc(extra) + "</span>" +
      "<span>Fonte: " + esc(ind.fonte) + "</span>" +
      (ind.descricao ? '<span style="flex-basis:100%">' + esc(ind.descricao) + "</span>" : "");
  }

  function legenda() {
    var ind = estado.indicador, cl = estado._classes, html = "";
    if (cl.tipo === "categoria") {
      html = cl.cats.map(function (c) { return '<span class="legenda__item"><i class="legenda__cor" style="background:' + corDe(c, cl) + '"></i>' + esc(c) + "</span>"; }).join("");
    } else if (cl.n) {
      var paleta = CORES.slice(CORES.length - (cl.cortes.length + 1));
      var c = cl.cortes;
      html = paleta.map(function (cor, i) {
        var faixa = cl.valores ? formatar(cl.valores[i], ind)
          : i === 0 ? "< " + formatar(c[0], ind)
          : i === c.length ? "≥ " + formatar(c[i - 1], ind)
          : formatar(c[i - 1], ind) + " – " + formatar(c[i], ind);
        return '<span class="legenda__item"><i class="legenda__cor" style="background:' + cor + '"></i>' + faixa + "</span>";
      }).join("");
    }
    html += '<span class="legenda__item"><i class="legenda__cor legenda__cor--vazio"></i>Sem dado' + (ind.status === "sedh" ? " (a integrar)" : "") + "</span>";
    document.getElementById("legenda").innerHTML = html;
  }

  function ranking() {
    var ind = estado.indicador, ol = document.getElementById("ranking");
    var sub = document.getElementById("ranking-sub");
    document.getElementById("ranking-titulo").textContent = ind.tipo === "categoria" ? "Municípios por referência" : "Municípios em destaque";
    var itens = Object.keys(estado.nomes).map(function (c) { return { cod: c, v: valor(c, ind) }; }).filter(function (o) { return o.v != null; });
    if (!itens.length) {
      sub.textContent = "Este indicador entra com os dados da SEDH no piloto.";
      ol.innerHTML = '<li class="ranking__vazio" style="display:block;cursor:default">Sem dados ainda. Preencha a coluna <code>' + esc(ind.coluna) + "</code> em <code>dados/municipios.csv</code>.</li>";
      return;
    }
    if (ind.tipo === "categoria") {
      var cont = {};
      itens.forEach(function (o) { cont[o.v] = (cont[o.v] || 0) + 1; });
      sub.textContent = "Quantos municípios cada referência atende.";
      ol.innerHTML = Object.keys(cont).sort(function (a, b) { return cont[b] - cont[a]; }).slice(0, 10)
        .map(function (k) { return '<li style="cursor:default"><span>' + esc(k) + "</span><b>" + cont[k] + "</b></li>"; }).join("");
      return;
    }
    sub.textContent = itens.length < 10 ? "Municípios com dado neste indicador." : "Os 10 maiores valores do indicador selecionado.";
    itens.sort(function (a, b) { return b.v - a.v; });
    ol.innerHTML = itens.slice(0, 10).map(function (o) {
      return '<li data-cod="' + esc(o.cod) + '"><span>' + esc(estado.nomes[o.cod]) + "</span><b>" + formatar(o.v, ind) + "</b></li>";
    }).join("");
    Array.prototype.forEach.call(ol.querySelectorAll("li[data-cod]"), function (li) {
      li.addEventListener("click", function () { selecionar(li.getAttribute("data-cod"), true); });
    });
  }

  function selecionar(cod, centralizar) {
    var anterior = estado.selecionado;
    estado.selecionado = cod;
    if (anterior && estado.camadas[anterior]) camadaMunicipios.resetStyle(estado.camadas[anterior]);
    var l = estado.camadas[cod];
    if (l) {
      camadaMunicipios.resetStyle(l);
      l.bringToFront();
      if (centralizar) {
        if (foco()) mapa.fitBounds(l.getBounds(), { maxZoom: 10 });
        else mapa.flyToBounds(l.getBounds(), { maxZoom: 10, duration: 0.6 });
      }
    }
    perfil(cod);
  }

  function perfilEstado() {
    document.getElementById("perfil").innerHTML =
      '<p class="perfil__rot">Perfil municipal</p><h2>Paraíba</h2><p class="perfil__cod">223 municípios</p>' +
      '<p class="perfil__dica">Clique em um município no mapa, ou use a busca, para ver todos os indicadores dele lado a lado.</p>' +
      '<div class="perfil__aviso"><b>Como ler:</b> cada indicador mostra de onde vem. Os marcados como <i>a integrar</i> entram com os dados agregados da SEDH; nenhum dado pessoal do Cadastro Único aparece no painel.</div>';
  }

  function perfil(cod) {
    var linhas = estado.config.indicadores.map(function (ind) {
      var v = valor(cod, ind);
      var txt = v == null ? (ind.status === "sedh" ? "a integrar" : "sem dado") : (ind.tipo === "categoria" ? esc(v) : formatar(v, ind));
      var det = "";
      if (ind.detalhe && v != null) {
        var d = numero((estado.linhas[cod] || {})[ind.detalhe.coluna]);
        if (d != null) det = " · " + d.toLocaleString("pt-BR") + " " + esc(ind.detalhe.rotulo);
      }
      return "<div><dt>" + esc(ind.rotulo) + "</dt><dd" + (v == null ? ' class="vazio"' : "") + ">" + txt + "</dd>" +
        '<span class="perfil__fonte">' + esc(ind.fonte) + det + "</span></div>";
    }).join("");
    var eq = estado.equipamentos.filter(function (e) { return e.codigo_ibge === cod; });
    var porTipo = {};
    eq.forEach(function (e) { porTipo[e.tipo] = (porTipo[e.tipo] || 0) + 1; });
    var eqTxt = eq.length
      ? Object.keys(porTipo).map(function (t) { return porTipo[t] + " " + esc(t); }).join(" · ")
      : "a integrar";
    document.getElementById("perfil").innerHTML =
      '<p class="perfil__rot">Perfil municipal</p><h2>' + esc(estado.nomes[cod]) + '</h2><p class="perfil__cod">Código IBGE ' + esc(cod) + "</p>" +
      "<dl>" + linhas + "<div><dt>Equipamentos mapeados</dt><dd" + (eq.length ? "" : ' class="vazio"') + ">" + eqTxt + '</dd><span class="perfil__fonte">SEDH-PB · localização das unidades</span></div></dl>';
  }

  function montarEquipamentos() {
    var cfg = estado.config.equipamentos || { cores: {} };
    var validos = estado.equipamentos.filter(function (e) { return numero(e.latitude) != null && numero(e.longitude) != null; });
    var toggle = document.getElementById("toggle-equip");
    if (!validos.length) return;
    camadaEquip = L.layerGroup(validos.map(function (e) {
      var cor = cfg.cores[e.tipo] || cfg.cor_padrao || "#6b7280";
      return L.circleMarker([numero(e.latitude), numero(e.longitude)], { radius: 6, color: "#ffffff", weight: 1.5, fillColor: cor, fillOpacity: 1 })
        .bindPopup("<b>" + esc(e.nome || e.tipo) + "</b><br>" + esc(e.tipo) + " · " + esc(e.municipio) + (e.endereco ? "<br>" + esc(e.endereco) : "") + (e.fonte ? "<br><small>Fonte: " + esc(e.fonte) + "</small>" : ""));
    })).addTo(mapa);
    toggle.hidden = false;
    document.getElementById("mostrar-equip").addEventListener("change", function (ev) {
      if (ev.target.checked) camadaEquip.addTo(mapa); else mapa.removeLayer(camadaEquip);
    });
  }
})();
