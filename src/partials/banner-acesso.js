const banners = {
    Barber: {
        titulo: 'Sua barbearia na palma da mão.',
        recursos: [
            'Organize comandas e acompanhe o caixa pelo computador.',
            'Encontre o próximo encaixe na agenda pelo celular.',
            'Registre na comanda as vendas feitas na maquininha VPay.',
        ],
        slug: 'barber',
        descricao: 'Maquininha VPay ao lado do notebook e do celular com os gráficos do fluxo financeiro da barbearia.',
    },
    Book: {
        titulo: 'A agenda da clínica vai com você.',
        recursos: [
            'Organize sessões e reserve salas pelo computador.',
            'Confira os horários de cada profissional pelo celular.',
            'Registre na recepção os pagamentos feitos na maquininha VPay.',
        ],
        slug: 'book',
        descricao: 'Maquininha VPay ao lado do notebook e do celular com os gráficos do fluxo de caixa da clínica.',
    },
};

export function bannerAcesso(marca) {
    const banner = banners[marca.nome];
    return `<section class="banner-acesso" id="aplicativo" aria-labelledby="titulo-aplicativo">
        <div class="banner-acesso-texto">
            <div>
                <div class="banner-acesso-marca">
                    <img src="/produtos/${marca.imagem}" alt="VINNX ${marca.nome}" loading="lazy">
                    <span>Aplicativo web</span>
                </div>
                <h2 id="titulo-aplicativo">${banner.titulo}</h2>
            </div>
            <div>
                <ul role="list">${banner.recursos.map(recurso => `<li>${recurso}</li>`).join('')}</ul>
                <a class="banner-acesso-teste" href="{{urlComecar}}"><span>Testar o ${marca.nome} grátis<span data-oferta-prazo></span></span> <span aria-hidden="true">→</span></a>
            </div>
        </div>
        <div class="banner-acesso-vitrine" role="img" aria-label="${banner.descricao}">
            <div class="banner-acesso-terminal">
                <img class="banner-acesso-pos" src="/produtos/terminal-vpay.webp" width="424" height="977" alt="" loading="lazy">
                <img class="banner-acesso-vpay" src="/produtos/marca-vpay-branca.webp" width="600" height="217" alt="" loading="lazy">
            </div>
            <div class="banner-acesso-notebook">
                <img class="banner-acesso-carcaca" src="/produtos/notebook-banner.webp" alt="" width="826" height="504" loading="lazy">
                <img class="banner-acesso-tela" src="/produtos/banner-grafico-${banner.slug}-desktop.webp" alt="" loading="lazy">
            </div>
            <div class="banner-acesso-celular"><img src="/produtos/banner-grafico-${banner.slug}-celular.webp" alt="" loading="lazy"></div>
        </div>
    </section>`;
}
