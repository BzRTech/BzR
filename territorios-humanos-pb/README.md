# Territórios Humanos PB — protótipo de painel geográfico

Página: **https://bzr.tec.br/territorios-humanos-pb/** (marcada como `noindex`: não aparece no Google e não tem link no menu do site).

Protótipo de inteligência territorial para a SEDH-PB. Mostra os 223 municípios da Paraíba e cruza população, indicadores sociais, equipamentos e serviços. Tudo que aparece no mapa vem dos arquivos da pasta `dados/`, então dá para trocar a demonstração por dados reais sem mexer no código.

## Arquivos

| Arquivo | O que é |
|---|---|
| `dados/municipios.csv` | Uma linha por município (código IBGE + nome) e uma coluna por indicador. Separador `;`, decimal com vírgula. Abre no Excel/LibreOffice. |
| `dados/config.json` | Diz quais colunas do CSV viram camadas do mapa: rótulo, unidade, fonte, status e descrição. Também define os 4 cartões do topo. |
| `dados/equipamentos.csv` | Unidades da rede (CRAS, CREAS, CREAS regional, acolhimento, Centro POP…) com latitude e longitude. Está vazio: a camada aparece sozinha quando houver linhas. |
| `dados/pb-municipios.geojson` | Malha municipal do IBGE (via [tbrugz/geodata-br](https://github.com/tbrugz/geodata-br), CC0), simplificada para carregar rápido. |
| `vendor/leaflet/` | Leaflet 1.9.4 (licença BSD-2), servido localmente para a demonstração funcionar sem depender de CDN. |

## Como colocar os dados reais

1. **Indicador que já existe** (`cras`, `familias_cadunico`, `creas_regional`): preencha a coluna em `dados/municipios.csv`. O mapa, a legenda, o ranking e o perfil municipal passam a usar o dado.
2. **Indicador novo**: crie a coluna no CSV (nome sem espaços, ex.: `idosos_60mais`) e acrescente um bloco em `config.json → indicadores`:
   ```json
   {
     "coluna": "idosos_60mais",
     "rotulo": "Pessoas com 60 anos ou mais",
     "unidade": "pessoas",
     "formato": "inteiro",
     "fonte": "IBGE, Censo 2022",
     "status": "publico",
     "descricao": "Planejamento de serviços para a pessoa idosa."
   }
   ```
   - `formato`: `inteiro`, `decimal` (1 casa) ou `decimal2`.
   - `unidade` começando com `%` mostra o símbolo de porcentagem.
   - `tipo: "categoria"` para colunas de texto (ex.: nome do CREAS regional), que viram cores por categoria.
   - `status`: `publico` (dado público), `validar` (número público a confirmar) ou `sedh` (dado agregado da Secretaria, a integrar).
3. **Equipamentos**: uma linha por unidade em `dados/equipamentos.csv`, com `tipo`, `nome`, `codigo_ibge`, `municipio`, `latitude`, `longitude` (graus decimais, ex.: `-7,1195` e `-34,8450`), `endereco` e `fonte`. As cores por tipo ficam em `config.json → equipamentos.cores`.

## População 2022 automática

A coluna `populacao_2022` está vazia de propósito: ao abrir a página, o navegador busca a população de cada município na API pública do IBGE (agregado 4709, variável 93). Se a coluna for preenchida no CSV, o valor do arquivo tem prioridade. Sem internet, o mapa continua funcionando com os dados do CSV.

## Regras do dado

- Só dados **agregados**. Nada de dado pessoal do Cadastro Único nesta pasta, que é pública.
- Indicadores sensíveis ficam para a versão do piloto com acesso restrito.
- Todo indicador precisa de `fonte`.

## Testar localmente

Abra por um servidor (o navegador bloqueia `fetch` em arquivos locais):

```bash
python3 -m http.server 8000
# e acesse http://localhost:8000/territorios-humanos-pb/
```
