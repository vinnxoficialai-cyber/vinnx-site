# Demonstração do admin do Book

O artefato em `public/produtos/admin-book/index.html` reúne as páginas React de serviços e agenda, os estilos do painel e o tema clínico do Book. A clínica, a equipe, os clientes e os valores são fictícios. O dia inicial da agenda acompanha a data de quem abre a demonstração. Há exemplos para os sete dias anteriores e posteriores.

## Gerar localmente

Na raiz do site institucional, execute `node tools/admin-book/gerar.mjs`. O gerador lê o checkout do produto em `../vinnxbook`, com suas dependências já instaladas. Para usar outra pasta, passe o caminho como primeiro argumento. As fontes ficam no institucional e o produto é somente leitura. O resultado é um documento estático que pode ser carregado com `sandbox="allow-scripts"`.

## Conferir a integração

Execute `node tools/admin-book/conferir.mjs` quando o Playwright estiver disponível no Node e seu Chromium estiver instalado. Também é possível definir `VINNX_PLAYWRIGHT_PATH` com o módulo já instalado e `VINNX_CHROME_CHANNEL` com um canal como `chrome`. A verificação sobe um servidor temporário em loopback e cobre as duas URLs da mídia, busca, filtros, lista, grade, consulta a detalhes, navegação por dia, tema clínico e sincronização das telas no desktop e no celular.

## Atualizar o produto

O gerador usa as entradas oficiais `pages/Services.tsx` e `pages/Agenda.tsx`. Os adaptadores em `dados.js` e `isolamento.js` fornecem as coleções de exemplo e as permissões de consulta. A criação, a alteração, as cobranças e a administração de configurações ficam fora desta experiência. O aviso de evento fictício do laboratório de Agenda abre a consulta dos detalhes no componente Modal do Book. Se esse ponto do produto mudar, a compilação pede uma revisão da integração.

O aplicativo empacota JavaScript, CSS e fonte no HTML para funcionar também em iframes de origem opaca. O CSP inclui o hash do JavaScript compilado e bloqueia conexões. Os únicos dados trocados com a página que hospeda o visor são os avisos do helper compartilhado sobre qual tela foi selecionada.