# BzR Technology

Site institucional da BzR Technology — software que vira hábito.

## Estrutura

Site estático, sem build — basta abrir `index.html` ou publicar a pasta em qualquer hospedagem (GitHub Pages, Netlify, Vercel).

- `index.html` — página principal (hero, tese, serviços, WebGIS, método, público, contato)
- `cib.html` — página de Manutenção CIB/Sinter para prefeituras (conteúdo da revista Território nº 01)
- `gestao-publica.html` — aba "Gestão pública": landing do BzR WebGIS (cópia do PortifolioBzR) com seção sobre o CIB
- `css/style.css` — estilos; tokens de marca no `:root`
- `js/main.js` — animações de entrada, contadores e o carregamento sob demanda do mapa WebGIS real (iframe do BzR Território)
- `assets/` — logotipo (versões escura e branca), favicon, ícone de app e prévia do mapa WebGIS

## Marca

- **O Bloco**: quadrado com um único canto arredondado, sempre o superior-direito (`border-radius: 0 .36em 0 0`). Sólido constrói; piscando, é o cursor.
- **Cor**: verde-sinal `#008037`, preto `#0A0B0A`, papel `#F4F5F2`. Sem degradê, sem sombra.
- **Tipografia**: Space Grotesk (texto) + JetBrains Mono (etiquetas e código).

## Publicação

Publicado pelo GitHub Pages (branch `main`, pasta raiz) no domínio **https://bzr.tec.br**, definido no arquivo `CNAME`.
