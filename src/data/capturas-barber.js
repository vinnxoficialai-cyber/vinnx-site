import capturasFinanceiras from './capturas-financeiro-barber.js';
import capturasFiscais from './capturas-fiscais-barber.js';

export default {
    ...capturasFinanceiras,
    ...capturasFiscais,
    // 14/12/2026: a aba Recorrência, com telas reais do Barber geradas por tools/telas-barber (dados fictícios da Barbearia Ipê).
    'barber-recorrencia-agenda': {
        titulo: 'Assinantes na agenda',
        imagem: '/produtos/barber-recorrencia-agenda.webp',
        largura: 1304, altura: 700,
        alt: 'Agenda da Barbearia Ipê com a coroa de assinante nos cards dos clientes e as marcas de horário fixo e de agendamento que se repete.',
    },
    'barber-recorrencia-plano': {
        titulo: 'Cadastro do plano',
        imagem: '/produtos/barber-recorrencia-plano.webp',
        largura: 1440, altura: 1063,
        alt: 'Edição do plano Corte e Barba: nome, descrição, recorrência mensal e valor de R$ 189,00, com o plano ativo e disponível para venda.',
    },
    'barber-recorrencia-produtos': {
        titulo: 'Produtos do plano',
        imagem: '/produtos/barber-recorrencia-produtos.webp',
        largura: 1440, altura: 1063,
        alt: 'Etapa Produtos do plano com o óleo para barba incluído e a pomada modeladora e a cera matte com 20% de desconto.',
    },
    'barber-recorrencia-horario-fixo': {
        titulo: 'Horário fixo do assinante',
        imagem: '/produtos/barber-recorrencia-horario-fixo.webp',
        largura: 1440, altura: 1063,
        alt: 'Etapa Horário fixo do plano: reserva semanal ou quinzenal, profissional fixo e carência da reserva na inadimplência.',
    },
    'barber-recorrencia-venda': {
        titulo: 'Venda da assinatura',
        imagem: '/produtos/barber-recorrencia-venda.webp',
        largura: 1440, altura: 1063,
        alt: 'Criação de uma assinatura: escolha do cliente e do plano Corte e Barba entre os três planos da barbearia, antes da cobrança.',
    },
    'barber-recorrencia-assinantes': {
        titulo: 'Assinantes',
        imagem: '/produtos/barber-recorrencia-assinantes.webp',
        largura: 1800, altura: 1082,
        alt: 'Lista de assinantes da Barbearia Ipê com o plano, a próxima cobrança e o uso do ciclo de cada cliente.',
    },
    'barber-catalogo-servicos': {
        titulo: 'Catálogo de serviços',
        imagem: '/produtos/tela-barber-catalogo-servicos.webp',
        largura: 1440, altura: 972,
        alt: 'Catálogo do Barber em grade com preço e duração do corte degradê, da barba e do combo de corte e barba.',
    },
    'barber-itens': {
        titulo: 'Itens da comanda',
        imagem: '/produtos/tela-barber-itens.webp',
        largura: 1404, altura: 255,
        alt: 'Corte degradê de R$ 55 e pomada modeladora de R$ 52, com as quantidades e o total de R$ 107.',
    },
    'barber-caixa': {
        titulo: 'Abertura e fechamento do caixa',
        imagem: '/produtos/tela-barber-caixa.webp',
        largura: 1404, altura: 1342,
        alt: 'Caixa aberto com saldo da gaveta, vendas por forma de pagamento, sangria, suprimento e ação de fechamento.',
    },
    'barber-categorias': {
        titulo: 'Categorias de produtos',
        imagem: '/produtos/tela-barber-categorias.webp',
        largura: 1404, altura: 506,
        alt: 'Aba de categorias com pomadas, produtos para barba e shampoos, quantidades e controles de ordem e visibilidade.',
    },
    'barber-dinheiro': {
        titulo: 'Recebimento em dinheiro',
        imagem: '/produtos/tela-barber-dinheiro.webp',
        largura: 1404, altura: 507,
        alt: 'Forma Dinheiro selecionada no fechamento da comanda de R$ 107.',
    },
    'barber-historico': {
        titulo: 'Histórico do cliente',
        imagem: '/produtos/tela-barber-historico.webp',
        largura: 998, altura: 928,
        alt: 'Histórico de agendamentos filtrado por Bruno Lima, com os serviços, os barbeiros e as datas de quatro visitas.',
    },
    'barber-clientes': {
        titulo: 'Clientes da barbearia',
        imagem: '/produtos/tela-barber-clientes.webp',
        largura: 1404, altura: 385,
        alt: 'Cadastro de três clientes de exemplo com seus barbeiros preferidos, número de visitas e total gasto.',
    },
    'barber-equipe': {
        titulo: 'Barbeiros e equipe',
        imagem: '/produtos/tela-barber-equipe.webp',
        largura: 1404, altura: 426,
        alt: 'Perfis de três barbeiros com suas unidades, receita atribuída e avaliações.',
    },
    'barber-fornecedores': {
        titulo: 'Fornecedores',
        imagem: '/produtos/tela-barber-fornecedores.webp',
        largura: 1404, altura: 243,
        alt: 'Fornecedores de exemplo com contatos e quantidade de produtos vinculados.',
    },
    'barber-balcao': {
        titulo: 'Vendas de produtos',
        imagem: '/produtos/tela-barber-balcao.webp',
        largura: 1404, altura: 511,
        alt: 'Vendas de pomada, balm, óleo e shampoo com quantidades, valores, clientes e barbeiros.',
    },
    'barber-produto': {
        titulo: 'Cadastro do produto',
        imagem: '/produtos/tela-barber-produto.webp',
        largura: 1352, altura: 928,
        alt: 'Ficha de uma pomada modeladora com os campos de nome, marca, categoria e código de barras ou SKU.',
    },
    'barber-descontos': {
        titulo: 'Desconto no fechamento',
        imagem: '/produtos/tela-barber-descontos.webp',
        largura: 1404, altura: 507,
        alt: 'Fechamento de uma comanda de R$ 107 com desconto manual de R$ 10 e saldo de R$ 97.',
    },
    'barber-pix': {
        titulo: 'Pix na comanda',
        imagem: '/produtos/tela-barber-pix.webp',
        largura: 1404, altura: 619,
        alt: 'Opções de recebimento da comanda com Pix Vinnx Pay selecionado e confirmação de um pagamento de exemplo.',
    },
    'barber-cartoes': {
        titulo: 'Cartão no fechamento',
        imagem: '/produtos/tela-barber-cartoes.webp',
        largura: 1404, altura: 507,
        alt: 'Comanda com Crédito selecionado, a opção Débito e o resumo do pagamento.',
    },
};
