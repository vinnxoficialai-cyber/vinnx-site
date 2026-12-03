// 30/11/2026 (dono: "Quero adicionar uma nova seção de Benefícios/Funcionalidades no site ... quando a pessoa clicar para
// conhecer cada benefício, quero que mostre as funcionalidades correspondentes de forma visual e explicativa"): os 11
// benefícios do Barber. Os textos dizem só o que o Barber entrega hoje (mapa do código de 30/11). As telas são reais,
// geradas por tools/telas-barber com dados fictícios, ou as telas do Barber que o site já mostra.
const celular = (src, alt) => ({ src, alt, tipo: 'celular' });
const tela = (src, alt) => ({ src, alt, tipo: 'tela' });

export default [
    {
        id: 'app', icone: 'celular', titulo: 'App próprio da barbearia',
        resumo: 'Seus clientes instalam no celular o app com o nome e o ícone da barbearia.',
        texto: 'O app do cliente abre no endereço da barbearia, ou no domínio próprio dela, e pode ser instalado na tela do celular com o nome, o ícone e a cor que você escolher.',
        itens: ['Nome, ícone e cor da barbearia na tela do celular', 'Agendamento online com os horários livres', 'Histórico, feed, planos e perfil do cliente no mesmo app', 'Endereço próprio ou domínio da barbearia'],
        telas: [celular('/produtos/barber-beneficio-app.webp', 'App do cliente da Barbearia Ipê com os serviços para agendar.')],
    },
    // 03/12/2026 (dono: "Coloque a Loja Integrada ao lado do App Próprio da Barbearia ... a versão mobile igual aos outros cards";
    // "um módulo de loja integrado ao Barber, semelhante ao Shopify, onde o cliente possa cadastrar e vender produtos e gerenciar
    // tudo pelo próprio Barber"). O módulo ainda não existe no Barber: o card diz "Em breve", e a tela é uma ilustração no visual do app
    // do cliente (dono: "nao esta aparecendo a imagem"; tools/telas-barber/loja-ilustrativa.html), marcada como prévia.
    {
        id: 'loja', icone: 'loja', titulo: 'Loja integrada', situacao: 'Em breve',
        resumo: 'Em breve: venda seus produtos online e gerencie tudo no Barber.',
        texto: 'Um módulo de loja online dentro do Barber, no estilo do Shopify: a barbearia cadastra os produtos, vende pela internet e cuida de tudo no mesmo painel da agenda e do caixa.',
        itens: ['Cadastro dos produtos que a barbearia vende', 'Vendas online na loja da barbearia', 'Produtos, pedidos e vendas gerenciados no próprio Barber'],
        telas: [celular('/produtos/barber-beneficio-loja.webp', 'Prévia ilustrativa da loja da Barbearia Ipê no app do cliente, com produtos para comprar.')],
    },
    {
        id: 'feed', icone: 'feed', titulo: 'Feed próprio da barbearia',
        resumo: 'Cortes, transformações e promoções da barbearia dentro do app do cliente.',
        texto: 'Publique cortes, transformações e promoções, ou traga as publicações do Instagram. No app, o cliente filtra por categoria e salva os cortes que gostou.',
        itens: ['Posts manuais ou trazidos do Instagram', 'Posts ligados a serviço, barbeiro e unidade', 'Filtros por categoria e posts salvos pelo cliente', 'Barbeiros enviam posts para a sua aprovação'],
        telas: [celular('/produtos/barber-beneficio-feed.webp', 'Aba Feed do app do cliente com cortes da Barbearia Ipê.')],
    },
    {
        id: 'centralizado', icone: 'painel', titulo: 'Tudo centralizado em um só lugar',
        resumo: 'Agenda, caixa, clientes, financeiro, estoque e notas no mesmo painel.',
        texto: 'A barbearia inteira cabe em um painel: a recepção agenda e fecha a comanda, o financeiro acompanha o caixa e as contas, e a gestão vê os números do mês.',
        itens: ['Agenda, caixa e comandas', 'Clientes, assinaturas e atendimento', 'Financeiro, comissões e relatórios', 'Estoque, compras e fornecedores', 'Notas fiscais da barbearia'],
        telas: [tela('/produtos/barber-beneficio-painel.webp', 'Painel do Barber com as vendas, os atendimentos e os números do mês da Barbearia Ipê.')],
    },
    {
        id: 'login', icone: 'chave', titulo: 'Login fácil para o cliente',
        resumo: 'O cliente entra com o telefone e um código no WhatsApp, sem senha.',
        texto: 'O cliente entra com o número do celular e o código que chega pelo WhatsApp ou por SMS, sem decorar senha. Você escolhe se aceita também e-mail e senha e a conta Google.',
        itens: ['Código por WhatsApp ou SMS, sem senha', 'E-mail e senha, se você quiser', 'Entrar com a conta Google, opcional', 'Você escolhe os métodos aceitos'],
        telas: [celular('/produtos/barber-beneficio-login.webp', 'Tela de entrar do app do cliente com o telefone.')],
    },
    {
        id: 'sistemas', icone: 'camadas', titulo: '3 sistemas em 1 controle',
        resumo: 'App do cliente, app do barbeiro e o admin da barbearia, ligados entre si.',
        texto: 'O que o cliente agenda aparece na agenda do barbeiro e no admin. Cada um usa a sua parte, com o acesso que você liberar, e o app do barbeiro também leva a marca da barbearia.',
        itens: ['App do cliente: agendamento, histórico, feed e planos', 'App do barbeiro: agenda do dia, comissões e escala', 'Admin: a gestão completa da barbearia'],
        telas: [
            celular('/produtos/barber-beneficio-app.webp', 'App do cliente.'),
            celular('/produtos/barber-beneficio-profissional.webp', 'App do barbeiro com a agenda do dia.'),
            tela('/produtos/barber-beneficio-painel.webp', 'Admin da barbearia.'),
        ],
    },
    {
        id: 'personalizavel', icone: 'ajustes', titulo: 'Sistema totalmente personalizável',
        resumo: 'Regras da barbearia, mais de 4 tipos de comissão e a agenda do seu jeito.',
        texto: 'Defina as regras da barbearia, como cada barbeiro é comissionado e como a agenda funciona: intervalos, folgas, encaixes e as regras do agendamento online.',
        itens: ['Tipos de comissão: serviço avulso, venda de produto, venda de plano, serviço do plano e o bolo do ciclo do plano', 'Comissão em percentual ou valor fixo, com metas, incentivos e faixas de produção', 'Comissão individual por barbeiro', 'Agenda com intervalos, folgas, encaixes, antecedência e sinal', 'Regras da barbearia e permissões por função'],
        telas: [
            tela('/produtos/barber-beneficio-comissoes.webp', 'Configuração das regras de comissão do Barber.'),
            tela('/produtos/barber-beneficio-agenda.webp', 'Configurações da agenda da barbearia.'),
        ],
    },
    {
        id: 'automacoes', icone: 'sino', titulo: 'Automações e notificações personalizadas',
        resumo: 'Lembretes, aniversários, retorno de inativos e confirmações automáticas.',
        texto: 'Ligue as automações e escreva as mensagens com o jeito da barbearia, usando o nome do cliente, o serviço e o horário. Elas saem pelo app, push, WhatsApp ou e-mail.',
        itens: ['Lembrete antes do horário', 'Pedido de avaliação depois do atendimento', 'Aniversário com desconto e retorno de clientes inativos', 'Confirmação, alteração e cancelamento pelo WhatsApp', 'Mensagens editáveis com o nome do cliente, o serviço e o horário'],
        telas: [tela('/produtos/barber-beneficio-automacoes.webp', 'Aba Automações das notificações do Barber.')],
    },
    {
        id: 'pacotes', icone: 'pacote', titulo: 'Pacotes de serviços e produtos',
        resumo: 'Planos com serviços e produtos, cotas por ciclo e agendamento online.',
        texto: 'Monte planos para os clientes com serviços e produtos: ilimitados ou com cota por ciclo, limite por mês e coparticipação. O assinante agenda pelo app.',
        itens: ['Serviços e produtos no mesmo plano', 'Ilimitado ou com cota por ciclo', 'Limite mensal e coparticipação', 'Assinantes, cobranças e análise de cada plano'],
        telas: [tela('/produtos/barber-beneficio-pacotes.webp', 'Planos da barbearia com serviços e produtos.')],
    },
    {
        id: 'estoque', icone: 'caixa', titulo: 'Gestão de estoque',
        resumo: 'Baixa automática pela comanda, estoque mínimo, compras e fornecedores.',
        texto: 'Cada produto vendido na comanda sai do estoque sozinho. Você acompanha o estoque mínimo, as compras e os fornecedores.',
        itens: ['Baixa automática pela comanda', 'Estoque mínimo e alerta de reposição', 'Compras e fornecedores', 'Custo, margem e valor do estoque'],
        telas: [tela('/produtos/estoque-barber-demo.webp', 'Painel de estoque com o alerta de estoque baixo.')],
    },
    {
        id: 'comanda', icone: 'recibo', titulo: 'Comanda e controle geral',
        resumo: 'Uma comanda por atendimento e o caixa do dia na mesma tela.',
        texto: 'Reúna na comanda o corte, a barba e o produto que o cliente levou, aplique o desconto permitido e receba. O caixa mostra cada venda, sangria e suprimento do turno.',
        itens: ['Comanda da agenda, do balcão ou do clube', 'Pix, cartão, dinheiro e Pix pelo VINNX Pay', 'Recibo impresso, por WhatsApp ou e-mail', 'Abertura, sangria, suprimento e fechamento do caixa'],
        telas: [
            tela('/produtos/tela-barber-itens.webp', 'Comanda com os serviços e os produtos do atendimento.'),
            tela('/produtos/tela-barber-caixa.webp', 'Frente de caixa com as vendas do turno.'),
        ],
    },
    {
        id: 'satisfacao', icone: 'estrela', titulo: 'Pesquisa de satisfação',
        resumo: 'O pedido de avaliação sai sozinho depois do atendimento.',
        texto: 'Depois do atendimento, o cliente recebe pelo WhatsApp ou pelo app o pedido para avaliar, dá de 1 a 5 estrelas e deixa um comentário. Você acompanha a média de cada barbeiro.',
        itens: ['Pedido automático de avaliação pelo WhatsApp ou pelo app', 'Nota de 1 a 5 estrelas e comentário', 'Textos do pedido editáveis', 'Média de avaliação por barbeiro'],
        telas: [celular('/produtos/barber-beneficio-avaliacao.webp', 'Avaliação de um atendimento no app do cliente.')],
    },
];
