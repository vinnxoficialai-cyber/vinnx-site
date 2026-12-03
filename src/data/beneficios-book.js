// 30/11/2026 (dono: "Quero adicionar uma nova seção de Benefícios/Funcionalidades no site ... quando a pessoa clicar para
// conhecer cada benefício, quero que mostre as funcionalidades correspondentes de forma visual e explicativa"): os 11
// benefícios do Book. Os textos dizem só o que o Book entrega hoje (mapa do código de 30/11). O que funciona em parte leva
// `situacao` e o texto diz o que falta. As telas são reais, geradas por tools/telas-book com dados fictícios.
const celular = (src, alt) => ({ src, alt, tipo: 'celular' });
const tela = (src, alt) => ({ src, alt, tipo: 'tela' });

export default [
    {
        id: 'app', icone: 'celular', titulo: 'App próprio da clínica',
        resumo: 'Seus clientes instalam no celular o app com o nome e o ícone da clínica.',
        texto: 'O app do cliente abre no endereço da clínica, ou no domínio próprio dela, e pode ser instalado na tela do celular com o nome e o ícone que você escolher.',
        itens: ['Nome e ícone da clínica na tela do celular', 'Agendamento online com os horários livres', 'Histórico, planos e perfil do cliente no mesmo app', 'Endereço próprio ou domínio da clínica'],
        telas: [celular('/produtos/book-beneficio-app.webp', 'App do cliente da Clínica Ipê com os procedimentos para agendar.')],
    },
    // 03/12/2026 (dono: "pode publicar e fazer o mesmo no book", depois da Loja integrada do Barber): o módulo de loja no estilo do
    // Shopify, ao lado do App próprio. Ainda não existe no Book: o card diz "Em breve", e a tela é uma ilustração no visual do app do
    // cliente (tools/telas-book/loja-ilustrativa.html), marcada como prévia.
    {
        id: 'loja', icone: 'loja', titulo: 'Loja integrada', situacao: 'Em breve',
        resumo: 'Em breve: venda seus produtos online e gerencie tudo no Book.',
        texto: 'Um módulo de loja online dentro do Book, no estilo do Shopify: a clínica cadastra os produtos, vende pela internet e cuida de tudo no mesmo painel da agenda e do caixa.',
        itens: ['Cadastro dos produtos que a clínica vende', 'Vendas online na loja da clínica', 'Produtos, pedidos e vendas gerenciados no próprio Book'],
        telas: [celular('/produtos/book-beneficio-loja.webp', 'Prévia ilustrativa da loja da Clínica Ipê no app do cliente, com produtos para comprar.')],
    },
    {
        id: 'feed', icone: 'feed', titulo: 'Feed próprio da clínica', situacao: 'Disponível em parte',
        resumo: 'Novidades, resultados e promoções da clínica dentro do app do cliente.',
        texto: 'No app, o cliente acompanha as publicações da clínica: novidades, resultados de procedimentos e promoções. A publicação pelo painel do Book está sendo liberada.',
        itens: ['Publicações da clínica no app do cliente', 'Posts ligados a procedimentos e profissionais', 'Promoções e novidades no mesmo lugar'],
        telas: [celular('/produtos/book-beneficio-feed.webp', 'Aba Feed do app do cliente com publicações da Clínica Ipê.')],
    },
    {
        id: 'centralizado', icone: 'painel', titulo: 'Tudo centralizado em um só lugar',
        resumo: 'Agenda, caixa, clientes, financeiro, estoque e notas no mesmo painel.',
        texto: 'A clínica inteira cabe em um painel: a recepção agenda e fecha a comanda, o financeiro acompanha o caixa e as contas, e a gestão vê os números do mês.',
        itens: ['Agenda, caixa e comandas', 'Clientes com o histórico de atendimentos', 'Financeiro, comissões e relatórios', 'Estoque, compras e fornecedores', 'Notas fiscais da clínica'],
        telas: [tela('/produtos/book-beneficio-painel.webp', 'Painel do Book com as vendas, os atendimentos e os números do mês da Clínica Ipê.')],
    },
    {
        id: 'login', icone: 'chave', titulo: 'Login fácil para o cliente',
        resumo: 'O cliente entra com a conta Google ou com e-mail e senha.',
        texto: 'Para agendar e acompanhar os atendimentos, o cliente entra com a conta Google ou com e-mail e senha. Se esquecer a senha, recebe o link de recuperação por e-mail.',
        itens: ['Entrar com a conta Google', 'E-mail e senha', 'Recuperação de senha por e-mail'],
        telas: [celular('/produtos/book-beneficio-login.webp', 'Tela de entrar do app do cliente com Google e e-mail.')],
    },
    {
        id: 'sistemas', icone: 'camadas', titulo: '3 sistemas em 1 controle',
        resumo: 'App do cliente, app do profissional e o admin da clínica, ligados entre si.',
        texto: 'O que o cliente agenda aparece na agenda do profissional e no admin. Cada um usa a sua parte, com o acesso que você liberar.',
        itens: ['App do cliente: agendamento, histórico e planos', 'App do profissional: agenda do dia, comissões e escala', 'Admin: a gestão completa da clínica'],
        telas: [
            celular('/produtos/book-beneficio-app.webp', 'App do cliente.'),
            celular('/produtos/book-beneficio-profissional.webp', 'App do profissional com a agenda do dia.'),
            tela('/produtos/book-beneficio-painel.webp', 'Admin da clínica.'),
        ],
    },
    {
        id: 'personalizavel', icone: 'ajustes', titulo: 'Sistema totalmente personalizável',
        resumo: 'Regras da clínica, mais de 4 tipos de comissão e a agenda do seu jeito.',
        texto: 'Defina as regras da clínica, como cada profissional é comissionado e como a agenda funciona: horários, encaixes, reservas em conjunto e salas.',
        itens: ['5 tipos de regra de comissão: procedimento avulso, venda de produto, venda de plano, procedimento do plano e plano por ciclo', 'Comissão em percentual ou valor fixo, com metas, incentivos e faixas de produção', 'Comissão individual por profissional', 'Agenda com horários, encaixes, reservas conjuntas e salas, macas e equipamentos', 'Regras da clínica e permissões por função'],
        telas: [
            tela('/produtos/book-beneficio-comissoes.webp', 'Configuração das regras de comissão do Book.'),
            tela('/produtos/book-beneficio-agenda.webp', 'Configurações da agenda da clínica.'),
        ],
    },
    {
        id: 'automacoes', icone: 'sino', titulo: 'Automações e notificações personalizadas', situacao: 'Disponível em parte',
        resumo: 'Lembretes, aniversários e confirmações com as mensagens da clínica.',
        texto: 'Configure o lembrete do horário, o pedido de avaliação, a mensagem de aniversário e as confirmações pelo WhatsApp, com o texto da clínica. O envio automático está sendo liberado por etapas.',
        itens: ['Lembrete antes do horário', 'Pedido de avaliação e mensagem de aniversário', 'Confirmação, alteração e cancelamento pelo WhatsApp', 'Avisos para a equipe no painel'],
        telas: [tela('/produtos/book-beneficio-automacoes.webp', 'Aba Automações das notificações do Book.')],
    },
    {
        id: 'pacotes', icone: 'pacote', titulo: 'Pacotes de serviços e produtos',
        resumo: 'Planos com procedimentos e produtos, limites e descontos por item.',
        texto: 'Monte planos para os clientes com procedimentos e produtos, defina quantas sessões cada um inclui e o desconto de cada item. A cobrança do plano é registrada na clínica.',
        itens: ['Procedimentos e produtos no mesmo plano', 'Limite de sessões e desconto por item', 'Assinantes e situação de cada plano'],
        telas: [tela('/produtos/book-beneficio-pacotes.webp', 'Planos da clínica com procedimentos e produtos.')],
    },
    {
        id: 'estoque', icone: 'caixa', titulo: 'Gestão de estoque',
        resumo: 'Produtos, estoque mínimo, compras e fornecedores sob controle.',
        texto: 'Acompanhe a quantidade de cada produto, receba o alerta de estoque baixo e registre as compras de cada fornecedor.',
        itens: ['Estoque mínimo e alerta de reposição', 'Compras e fornecedores', 'Vendas e histórico de movimentação', 'Custo, margem e valor do estoque'],
        telas: [tela('/produtos/book-recursos-estoque.webp', 'Produtos e estoque da clínica com o alerta de estoque baixo.')],
    },
    {
        id: 'comanda', icone: 'recibo', titulo: 'Comanda e controle geral',
        resumo: 'Uma comanda por atendimento e o caixa do dia na mesma tela.',
        texto: 'Lance na comanda os procedimentos e os produtos do atendimento, aplique o desconto permitido e receba. O caixa mostra cada venda, sangria e suprimento do turno.',
        itens: ['Comanda com procedimentos e produtos', 'Pix, cartão e dinheiro', 'Abertura, sangria, suprimento e fechamento do caixa'],
        telas: [
            tela('/produtos/book-comandas.webp', 'Comanda com uma limpeza de pele e um sérum, desconto e pagamento por Pix.'),
            tela('/produtos/book-caixa.webp', 'Frente de caixa com as vendas do turno.'),
        ],
    },
    {
        id: 'satisfacao', icone: 'estrela', titulo: 'Pesquisa de satisfação',
        resumo: 'O cliente avalia cada atendimento com estrelas e comentário.',
        texto: 'Depois do atendimento, o cliente dá de 1 a 5 estrelas e deixa um comentário pelo app. A clínica acompanha a média de cada profissional.',
        itens: ['Nota de 1 a 5 estrelas por atendimento', 'Comentário do cliente', 'Média de avaliação por profissional'],
        telas: [celular('/produtos/book-beneficio-avaliacao.webp', 'Avaliação de um atendimento no app do cliente.')],
    },
];
