# BzR Technology

Site institucional da BzR Technology — software que vira hábito.

## Estrutura

Site estático, sem build — basta abrir `index.html` ou publicar a pasta em qualquer hospedagem (GitHub Pages, Netlify, Vercel).

- `index.html` — página principal (hero, tese, serviços, WebGIS, método, público, contato)
- `geoprocessamento.html` — **serviço carro-chefe**: o setor de geo da prefeitura, terceirizado (conteúdo da revista Território, edição digital de dez/2026). Módulos que ligam e desligam montam a proposta no WhatsApp e no formulário de diagnóstico; `css/geo.css` (peças novas; o resto vem dos componentes da página do CIB); revista em `assets/material/bzr-geoprocessamento-terceirizado.pdf`; foto e capa em `assets/geo/`. Destaque no menu e no bloco "Para prefeituras" da home
- `cib.html` — página de Manutenção CIB/Sinter para prefeituras (conteúdo da revista Território nº 01)
- `gestao-publica.html` — aba "Gestão pública": landing do BzR WebGIS (cópia do PortifolioBzR) com seção sobre o CIB
- `portfolio.html` — portfólio: Deixa, SIDEB+, BzR Território (WebGIS) e CIB/Sinter, cada vitrine na identidade do próprio projeto
- `deixa.html` — página do Deixa, mesa de áudio para espetáculos, na identidade do app (grafite + verde-limão `#d4f77a`, DM Sans + Space Grotesk) com menu e rodapé da BzR; `css/deixa.css` e `js/deixa.js` (demonstração da mesa: a trilha `assets/audio/deixa-demo.mp3` é uma composição original gerada por `tools/trilha-demo.py`, e os efeitos são sintetizados no navegador)
- `sideb.html` — página do SIDEB+, sistema de gestão da rede municipal de ensino, na identidade do sistema (navy `#2E4974`, azul `#0974BA`, verde, amarelo e vermelho; Inter) com menu e rodapé da BzR; `css/sideb.css` e `js/sideb.js` (demonstração por perfil, com menus tirados do `navigationConfig` do SIDEB e números fictícios). Explica o sistema em vez de levar ao endereço de produção; as telas em `assets/sideb/` são prints reais da "Cidade Demonstração" (dados fictícios), tirados dos guias por perfil do repositório do SIDEB
- `404.html` e `obrigado.html` — página de erro e confirmação do formulário de diagnóstico
- `assets/og-*.jpg` — imagens de compartilhamento (WhatsApp, LinkedIn) de cada página
- `.github/workflows/manter-mapa-acordado.yml` — acessa o BzR Território no Render a cada 10 min (7h–23h) para o mapa não "dormir"
- `css/style.css` — estilos; tokens de marca no `:root`
- `css/home.css` e `js/home.js` — só da página inicial: o comparador arrastável planilha/sistema na abertura (dados fictícios) e o quadro de 100 blocos dos 26%
- `js/main.js` — animações de entrada, contadores e o carregamento sob demanda do mapa WebGIS real (iframe do BzR Território)
- `assets/` — logotipo (versões escura e branca), favicon, ícone de app e prévia do mapa WebGIS

## Acessibilidade

- **Modo escuro** (botão de lua/sol no menu): mais contraste. Na primeira visita segue o tema do sistema; a escolha fica salva no navegador (`localStorage`, chave `bzr-tema`). As ilustrações (telas, planilha, calendário) continuam claras de propósito, como cartões impressos.
- **Modo foco** (botão "Foco"), pensado para TDAH: tira animações, cursor piscando e elementos decorativos, aumenta o texto e o espaçamento e sublinha os links. Chave `bzr-foco`.
- `js/prefs.js` liga os botões; um script curto no `<head>` de cada página aplica a escolha antes de desenhar, para não piscar.

## Marca

- **O Bloco**: quadrado com um único canto arredondado, sempre o superior-direito (`border-radius: 0 .36em 0 0`). Sólido constrói; piscando, é o cursor.
- **Cor**: verde-sinal `#008037`, preto `#0A0B0A`, papel `#F4F5F2`. Sem degradê, sem sombra.
- **Tipografia**: Space Grotesk (texto) + JetBrains Mono (etiquetas e código).

## Publicação

Publicado pelo GitHub Pages (branch `main`, pasta raiz) no domínio **https://bzr.tec.br**, definido no arquivo `CNAME`.

O formulário de diagnóstico (`cib.html`) envia para o e-mail de contato via FormSubmit. No primeiro envio, o FormSubmit manda um e-mail de ativação; é preciso clicar no link para os pedidos começarem a chegar.
