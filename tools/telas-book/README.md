# Telas do Book para a vitrine de funcionalidades

Gera as imagens das telas reais do Book que a seção "Funcionalidades do Book" mostra (`src/data/capturas-book.js`): notas fiscais, emissão, catálogo fiscal, notas recebidas, importação de planilha, relatórios financeiros e contas bancárias.

O mecanismo é o de `tools/admin-book`. As páginas do produto são compiladas com os adaptadores deste diretório, sem rede, sem sessão e sem gravação, e com os dados fictícios da Clínica Ipê (`dados.js` e `isolamento.js`). Uma leitura sem adaptador aparece como `ADAPTADOR AUSENTE` no relatório da captura.

## Gerar e capturar

Na raiz do site institucional (no Git Bash, com `MSYS_NO_PATHCONV=1`):

```
node tools/telas-book/gerar.mjs <pasta temporária>/telas.html
node tools/telas-book/capturar.mjs <pasta temporária>/telas.html "/nota-fiscal/notas=public/produtos/book-fiscal-historico.webp"
```

O gerador lê o checkout do Book em `../vinnxbook` (outra pasta pode ser passada como segundo argumento). O Playwright e o sharp também vêm de lá.

O app do cliente da clínica (`pages/PublicSite.tsx`) sai de outro documento, gerado com `--cliente`:

```
node tools/telas-book/gerar.mjs <pasta temporária>/cliente.html --cliente
```

Nele, `cliente-preparo.js` responde às rotas públicas do Book (`/api/public-store-settings`, `/api/public-booking-data`, `/api/public-availability`, a cotação de preços de `/api/public-client-account`) com a Clínica Ipê, e a conta e o histórico do cliente vêm do laboratório do próprio PublicSite (`?mock=1&mock_conta=...&mock_eventos=...`), ligado só neste documento (`import.meta.env.DEV`). O botão do laboratório fica escondido (`cliente.css`). As fotos do app (fundo da tela inicial e as quatro do feed) são recortes de `public/produtos/ambiente-clinica-book.webp`, embutidos pelo gerador.

O capturador abre o documento num servidor local (127.0.0.1, porta livre), que também entrega os arquivos públicos do Book (`/pix.svg`, `/flags/...`). Nada sai da máquina.

Cada pedido da captura tem a forma `rota=arquivo.webp[@LxA[!]][~ação...]`:

- a rota começa com `/` (vai no hash, telas do painel) ou com `?` (vai na consulta, app do cliente);
- abaixo de 768 px de largura a tela é de celular (toque, densidade 2);
- `!` fotografa só a tela visível (sem a página inteira e, com modal aberto, a tela com o modal por cima);
- `~Texto` clica no botão ou na aba com esse texto (o n-ésimo, com `|n`); sem botão, no elemento visível com o texto. Se o clique abre um modal e não há `!`, a imagem é só do modal;
- `~#N` rola N pixels a área do centro da tela;
- `~=texto` escreve no primeiro campo de texto longo visível.

As capturas de 30/11/2026 usaram estes pedidos:

| Arquivo | Pedido |
|---|---|
| `book-fiscal-emissoes.webp` | `/nota-fiscal/emissoes` |
| `book-fiscal-dados.webp` | `/nota-fiscal/emissoes` `~Emitir\|2` |
| `book-fiscal-catalogo.webp` | `/nota-fiscal/catalogo` `~Produtos` |
| `book-fiscal-xml.webp` | `/nota-fiscal/notas` `~Exportar` |
| `book-fiscal-historico.webp` | `/nota-fiscal/notas` |
| `book-fiscal-cancelamento.webp` | `/nota-fiscal/notas` `~Abrir\|1` |
| `book-fiscal-recebidas.webp` | `/nota-fiscal/notas` `~Recebidas` |
| `book-fiscal-importar.webp` | `/nota-fiscal/catalogo` `~Importar` |
| `book-relatorios-financeiro.webp` | `/relatorios` `~Financeiro` |
| `book-contas-bancarias.webp` | `/contas-bancarias` |

Os benefícios do Book (30/11/2026) usaram estes pedidos. Os quatro primeiros são do documento `--cliente`; os demais, do documento das telas do painel:

| Arquivo | Pedido |
|---|---|
| `book-beneficio-app.webp` | `?inicio` `@390x844!` `~Selecionar profissional~Lia Monteiro~Selecionar serviço~Limpeza de pele~Confirmar 1 serviço~:00` |
| `book-beneficio-feed.webp` | `?feed` `@390x844!` `~Feed~#340` |
| `book-beneficio-login.webp` | `?mock=1&mock_conta=guest` `@390x844!` `~Perfil~Entrar ou Cadastrar` |
| `book-beneficio-avaliacao.webp` | `?mock=1&mock_conta=active&mock_eventos=history` `@390x844!` `~Histórico~Avaliar~Avaliar~★\|5~=Atendimento impecável, saí com a pele leve. A Lia explicou cada etapa.` |
| `book-beneficio-profissional.webp` | `/profissional` `@390x844!` |
| `book-beneficio-painel.webp` | `/painel` `@1440x900` (a página inteira) |
| `book-beneficio-comissoes.webp` | `/comissoes` `~Configuração` |
| `book-beneficio-agenda.webp` | `/agenda` `~Configurações~Regras` |
| `book-beneficio-automacoes.webp` | `/notificacoes` `@1440x1000!` `~Automações` |
| `book-beneficio-pacotes.webp` | `/assinaturas/planos` `@1600x680!` |

O horário escolhido na tela do app (`~:00`) é o primeiro horário cheio livre de hoje: depois das 18h não há horário no dia e o pedido precisa de outro clique. O painel e o app do profissional acompanham o relógio de quem captura (a tarde de hoje em `dados.js` muda de estado com a hora).

A aba Recorrência (14/12/2026) usou o checkout da `main` do Book. Com `edicao=1` na rota, `dados.js` libera os formulários de cadastro (nada é gravado). A agenda saiu da página inteira e foi recortada (x 456, y 213, 1304 × 700), e a lista de assinantes foi cortada a 960 px de altura:

| Arquivo | Pedido |
|---|---|
| `book-recorrencia-agenda.webp` | `/agenda` (recortada) |
| `book-recorrencia-plano.webp` | `/assinaturas/planos?modal=plan&planId=plano-pele&edicao=1` `@1440x1000` `~1 Detalhes` |
| `book-recorrencia-produtos.webp` | o mesmo plano, `@1440x1000` `~5 Produtos` |
| `book-recorrencia-horario-fixo.webp` | o mesmo plano, `@1440x1000` `~8 Horário fixo~Oferecer neste plano` |
| `book-recorrencia-venda.webp` | `/assinaturas/assinantes?modal=subscription&edicao=1` `@1440x1000` `~Cuidado mensal do rosto` |
| `book-recorrencia-assinantes.webp` | `/assinaturas/assinantes` `@1440x900` (cortada) |

## Aba Comissões (14/12/2026)

Telas de `/comissoes` (as séries de regra e de meta vêm de `isolamento.js`). O painel foi cortado a 820 px, o assistente a 610, as metas a 600, o relatório a 1300 e o app da profissional a 1360.

| Arquivo | Pedido |
|---|---|
| `book-comissoes-painel.webp` | `/comissoes` `@1440x900` |
| `book-comissoes-regras.webp` | `/comissoes` `@1440x900` `~Configuração` |
| `book-comissoes-tipos.webp` | `/comissoes?edicao=1` `@1440x1000` `~Configuração~Nova regra` |
| `book-comissoes-metas.webp` | `/comissoes` `@1440x900` `~Configuração~Metas` |
| `book-comissoes-relatorio.webp` | `/comissoes` `@1440x900` `~Relatórios\|2` |
| `book-comissoes-profissional.webp` | `/profissional` `@390x844` |
