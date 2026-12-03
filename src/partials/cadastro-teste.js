import { configuracaoTeste } from './configuracao-teste.js';

// 30/11/2026 (dono: "Pode remover esse voltar agora e deixar pra voltar agora quando clicar no barber"): o topo não tem
// mais o "← Voltar ao ..."; a marca é que volta (na assinatura, aos planos: src/components/cadastro-teste.js).
export function cadastroTeste(marca, voltar, destino, entrar) {
    const book = marca.nome === 'Book';
    const produto = marca.nome.toLowerCase();
    return `<header class="cadastro-topo">
        <a href="${voltar}" aria-label="VINNX ${marca.nome}, página inicial" data-voltar-produto><img src="/produtos/${marca.imagem}" alt="VINNX ${marca.nome}"></a>
        <div class="cadastro-idioma" data-seletor-idioma></div>
    </header>
    <main class="produto-pagina produto-${produto} cadastro-teste" data-produto="${marca.nome}">
        <header class="cadastro-intro">
            <h1>Comece seu teste grátis do ${marca.nome}</h1>
            <p data-intro-teste>Experimente ${book ? 'a agenda e os procedimentos da sua clínica' : 'a agenda, as comandas e o caixa da sua barbearia'}<span data-oferta-prazo></span>.</p>
            <p data-intro-assinatura hidden>Compare os limites e os valores de cada plano para sua ${book ? 'clínica' : 'barbearia'}.</p>
        </header>
        <form class="cadastro-form" method="post" action="${destino}">
            <input type="hidden" name="revisao">
            <fieldset class="cadastro-modalidade">
                <legend class="sr-only">Como deseja começar?</legend>
                <div class="cadastro-periodos">
                    <label><input type="radio" name="modalidade" value="teste" checked><span>Testar grátis</span></label>
                    <label><input type="radio" name="modalidade" value="assinatura"><span>Assinar agora</span></label>
                </div>
            </fieldset>
            <p class="oferta-status" role="status" data-oferta-status>Carregando…</p>
            <button type="button" class="oferta-repetir" data-oferta-repetir hidden>Tentar novamente</button>
            <template data-opcoes-assinatura><fieldset class="cadastro-planos" aria-label="Planos e períodos de cobrança">
                <div class="cadastro-periodos" role="group" aria-label="Período de cobrança">
                    <label><input type="radio" name="periodo" value="anual" checked><span>Anual <small data-oferta-desconto hidden></small></span></label>
                    <label><input type="radio" name="periodo" value="mensal"><span>Mensal</span></label>
                </div>
                <div class="cadastro-grade"></div>
                <template><label class="cadastro-plano">
                    <input type="radio" name="plano" required>
                    <div class="cadastro-plano-conteudo">
                        <h3></h3><ul></ul>
                        <p class="cadastro-preco"><span data-prefixo></span><strong></strong><span data-sufixo></span></p>
                        <small class="cadastro-total"></small>
                    </div>
                </label></template>
            </fieldset></template>
            <fieldset class="cadastro-dados">
                <legend>Dados do cadastro</legend>
                <p class="cadastro-aviso">Na próxima etapa, configure sua ${book ? 'clínica' : 'barbearia'}.</p>
                <div class="cadastro-campos">
                    <label>Seu nome<input name="nome" type="text" autocomplete="name" required minlength="2" maxlength="100" pattern=".*\\S.*"></label>
                    <label>E-mail<input name="email" type="email" autocomplete="email" required maxlength="254"></label>
                    <label>Nome da ${book ? 'clínica' : 'barbearia'}<input name="empresa" type="text" autocomplete="organization" required minlength="2" maxlength="120" pattern=".*\\S.*"></label>
                    <label>Celular com DDD<input name="telefone" type="tel" autocomplete="tel" required maxlength="24" placeholder="(11) 98123-4567"></label>
                </div>
            </fieldset>
            <p class="cadastro-resumo" aria-live="polite"></p>
            <button class="cadastro-enviar" type="submit" disabled>Começar teste grátis</button>
            <p class="cadastro-legal" data-i18n-bloco>Ao continuar, você concorda com os <a href="/termos" target="_blank" rel="noopener">Termos de Uso</a> e declara ter lido a <a href="/privacidade" target="_blank" rel="noopener">Política de Privacidade</a>.</p>
            <p class="cadastro-ja-cliente">Já é cliente? <a href="${entrar}">Entrar na sua conta</a></p>
            <noscript>Ative o JavaScript para conferir o plano e continuar o cadastro.</noscript>
            <div class="cadastro-status" role="status" tabindex="-1" hidden></div>
        </form>
    </main>${configuracaoTeste(marca)}`;
}
