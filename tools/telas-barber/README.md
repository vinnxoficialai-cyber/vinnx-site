# Telas do Barber para a vitrine de funcionalidades

Gera as imagens das telas fiscais e financeiras do Barber que a seção "Funcionalidades do Barber" mostra (`src/data/capturas-fiscais-barber.js`). É o mesmo mecanismo de `tools/telas-book`, com o checkout do Barber, o Tailwind do produto, o tema escuro e o verde do painel do Barber (`tema.css`, as cores de `tools/admin-barber/painel.css`). Os dados são fictícios, da Barbearia Ipê (`dados.js`, `isolamento.js` e `exemplos.js`, este copiado de `tools/admin-barber`).

## Gerar e capturar

Na raiz do site institucional (no Git Bash, com `MSYS_NO_PATHCONV=1`):

```
node tools/telas-barber/gerar.mjs <pasta temporária>/barber.html
node tools/telas-barber/capturar.mjs <pasta temporária>/barber.html "/nota-fiscal/notas=public/produtos/barber-fiscal-historico.webp"
```

O gerador lê o checkout do Barber em `../vinnxbarber-wip-canonical` (outra pasta pode ser passada como segundo argumento). O Playwright e o sharp vêm do checkout do Book (`../vinnxbook`, ou a pasta em `VINNX_BOOK`).

O formato dos pedidos é o de `tools/telas-book` (`rota=arquivo.webp[@LxA][~Texto[|n]]`). Relatórios e Contas bancárias rolam por dentro da página, então usam a janela mais alta.

As capturas de 30/11/2026 usaram estes pedidos:

| Arquivo | Pedido |
|---|---|
| `barber-fiscal-emissoes.webp` | `/nota-fiscal/emissoes` |
| `barber-fiscal-dados.webp` | `/nota-fiscal/emissoes` `~Emitir\|2` |
| `barber-fiscal-catalogo.webp` | `/nota-fiscal/catalogo` `~Produtos` |
| `barber-fiscal-xml.webp` | `/nota-fiscal/notas` `~Exportar` |
| `barber-fiscal-historico.webp` | `/nota-fiscal/notas` |
| `barber-fiscal-cancelamento.webp` | `/nota-fiscal/notas` `~Abrir\|1` |
| `barber-fiscal-recebidas.webp` | `/nota-fiscal/notas` `~Recebidas` |
| `barber-fiscal-importar.webp` | `/nota-fiscal/catalogo` `~Importar` |
| `barber-relatorios-financeiro.webp` | `/relatorios` `@1440x1220` `~Financeiro` |
| `barber-contas-bancarias.webp` | `/contas-bancarias` `@1440x1500` |

## Telas de benefícios (30/11/2026)

São dois documentos: o do painel (o de sempre) e o do app do cliente da barbearia, gerado com `--cliente`:

```
node tools/telas-barber/gerar.mjs <pasta temporária>/barber-admin.html
node tools/telas-barber/gerar.mjs <pasta temporária>/barber-cliente.html --cliente
```

- **Painel e app do profissional** (`app.jsx`): rotas `/painel` (`pages/Dashboard.tsx`, aberto pelo dono fictício Gustavo Ribeiro), `/profissional` (`pages/BarberDashboard.tsx` com a barra de baixo do app, como o Caio Monteiro), `/comissoes`, `/agenda`, `/notificacoes` e `/assinaturas/*`. Os dados a mais dessas telas (comandas do mês e do mês anterior, planos, assinaturas, comissões, tarefas e os horários da tarde do Caio) só entram nessas rotas; as telas fiscais e financeiras acima continuam com os mesmos números.
- **App do cliente** (`app-cliente.jsx`, `cliente-inicio.js`, `cliente.js`): o `pages/PublicSite.tsx` montado como no `index.tsx` do Barber. Todo `fetch` responde com os dados de `cliente.js`; o cliente logado, o plano ativo e o histórico vêm do laboratório de dados fictícios do próprio PublicSite (`?mock=1`, que no produto só existe no servidor de desenvolvimento). Na rota, `&conta=guest` abre sem login e `&eventos=<cenário>` troca o histórico.
- As fotos do feed (`fotos/`) são recortes da foto de ambiente do site (`public/produtos/ambiente-barbearia.webp`); `fotos/capa.webp` é o fundo do topo. Para trocar por fotos de cortes, basta pôr outras com os mesmos nomes.
- O capturador bloqueia toda rede (só `file:`, `data:` e `blob:` carregam). Janela com menos de 600 px é celular (toque, densidade 2, captura só da tela). Além de `~Texto`, aceita `~rolar:N` e `~digitar:texto` (escreve no primeiro campo visível, sem enviar). `ESPERA=6000` e `ESPERA_CLIQUE=2500` dão tempo à abertura do app do cliente.

| Arquivo | Documento | Pedido |
|---|---|---|
| `barber-beneficio-app.webp` | cliente | `/site?t=barbearia-ipe` `@390x844` |
| `barber-beneficio-feed.webp` | cliente | `/site?t=barbearia-ipe` `@390x844` `~Feed` |
| `barber-beneficio-login.webp` | cliente | `/site?t=barbearia-ipe&conta=guest` `@390x844` `~Perfil` `~Entrar ou Cadastrar` |
| `barber-beneficio-avaliacao.webp` | cliente | `/site?t=barbearia-ipe` `@390x844` `~Histórico` `~Avaliar` `~Avaliar` `~★\|5` `~digitar:Degradê impecável e atendimento pontual. Volto mês que vem!` |
| `barber-beneficio-profissional.webp` | painel | `/profissional` `@390x844` |
| `barber-beneficio-painel.webp` | painel | `/painel` `@1440x1055` |
| `barber-beneficio-comissoes.webp` | painel | `/comissoes` `@1440x1000` `~Configuração` |
| `barber-beneficio-agenda.webp` | painel | `/agenda` `@1440x1000` `~Configurações` `~Encaixes` |
| `barber-beneficio-automacoes.webp` | painel | `/notificacoes` `@1440x1000` `~Automações` |
| `barber-beneficio-pacotes.webp` | painel | `/assinaturas/planos` `@1600x660` |

O app do profissional e o painel mostram a hora e o dia em que a captura roda (os horários da tarde do Caio são contados a partir da hora atual).

## Aba Recorrência (14/12/2026)

Checkout da `main` do Barber (`2fce01fc`). Na agenda, `dados.js` marca Daniel Rocha com horário fixo e Pedro Lima e Hugo Moura com agendamento que se repete. A agenda foi recortada da página inteira (x 456, y 213, 1304 × 700), e os assinantes foram cortados a 1082 px de altura. O plano é o Corte e Barba, porque o Clube do Corte mostra um aviso de revisão (a barba com desconto sem teto por ciclo).

| Arquivo | Pedido |
|---|---|
| `barber-recorrencia-agenda.webp` | `/agenda` (recortada) |
| `barber-recorrencia-plano.webp` | `/assinaturas/planos?modal=plan&planId=plano-corte-barba` `@1440x1000` `~1 Detalhes` |
| `barber-recorrencia-produtos.webp` | o mesmo plano, `@1440x1000` `~5 Produtos` |
| `barber-recorrencia-horario-fixo.webp` | o mesmo plano, `@1440x1000` `~8 Horário fixo~Oferecer neste plano` |
| `barber-recorrencia-venda.webp` | `/assinaturas/assinantes?modal=subscription` `@1440x1000` `~Corte e barba toda semana` |
| `barber-recorrencia-assinantes.webp` | `/assinaturas/assinantes` `@1440x900` (cortada) |

## Aba Comissões (14/12/2026)

Telas de `/comissoes`. `?edicao=1` libera o botão Nova regra (o `administra` de `dados.js`). O painel foi cortado a 800 px, o assistente a 610, as metas a 600, o relatório a 1090 e o app do barbeiro a 1400.

| Arquivo | Pedido |
|---|---|
| `barber-comissoes-painel.webp` | `/comissoes` `@1440x900` |
| `barber-comissoes-regras.webp` | `/comissoes` `@1440x900` `~Configuração` |
| `barber-comissoes-tipos.webp` | `/comissoes?edicao=1` `@1440x1000` `~Configuração~Nova regra` |
| `barber-comissoes-metas.webp` | `/comissoes` `@1440x900` `~Configuração~Metas` |
| `barber-comissoes-relatorio.webp` | `/comissoes` `@1440x900` `~Relatórios\|2` |
| `barber-comissoes-profissional.webp` | `/profissional` `@390x844` |
