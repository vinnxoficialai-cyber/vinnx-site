import { paises } from '../data/unidade-barber-regioes.js';

// 30/11/2026 (dono: "vamos remover tambem a parte inteligencia"): sem a aba Inteligência (indicadores e sinais da unidade).
const abas = [['dados', 'Dados'], ['operacao', 'Operação'], ['equipe', 'Equipe']];
const opcoes = lista => lista.map(([valor, rotulo]) => `<option value="${valor}">${rotulo}</option>`).join('');
const paisesComDDI = opcoes(paises.map(pais => [pais.iso, `${pais.nome} (+${pais.ddi})`]));
const escolhas = (chave, rotulo, itens, extras = '') => `<label class="configuracao-campo" ${extras}><span>${rotulo}</span>
    <select data-u="${chave}">${itens}</select></label>`;
const campo = (chave, rotulo, atributos, extras = '') => `<label class="configuracao-campo" ${extras}><span>${rotulo}</span>
    <input data-u="${chave}" ${atributos}></label>`;

// A equipe com login próprio (01/12/2026; dono: "cada funcionário entra no sistema com o próprio login"). Desde 02/12 o
// dono define aqui a senha de cada pessoa ("Dono digita no cadastro") e a equipe mora nesta aba Equipe do Negócio, sem
// passo próprio ("deixar todas as informações aonde esta marcado com a seta"). A lista é desenhada por
// src/components/profissionais-configuracao.js; a senha nunca fica no rascunho.
// 02/12 (dono: "da uma arrumada nessa parte ... esta muito desorganizado"): cabeçalho com o limite do plano, um texto
// curto, o aviso do e-mail e um cartão por pessoa; sem ninguém, um quadro vazio acima do botão de adicionar.
// 02/12 (dono: "nao tem necessidade de rolagem pode ficar tudo na tela"): a aba cabe na janela sem rolar no computador.
// O texto e o aviso viram um só, o quadro vazio fica ao lado do botão e cada pessoa ocupa uma linha de campos.
function equipeDoTeste() {
    return `<div class="equipe-configuracao" data-profissionais>
        <div class="equipe-cabecalho"><h2>Outras pessoas da equipe</h2><p class="equipe-selo" data-limite-profissionais></p></div>
        <p class="equipe-aviso-email" role="note"><strong>Use o e-mail real de cada pessoa:</strong> é com ele e a senha definida aqui que ela entra no sistema, sem código.</p>
        <div class="profissionais-lista" data-lista-profissionais></div>
        <div class="equipe-rodape">
            <p class="equipe-vazia" data-equipe-vazia>Só você por enquanto. Se preferir, cadastre a equipe depois, no painel.</p>
            <button type="button" class="configuracao-adicionar" data-adicionar-pessoa><span aria-hidden="true">+</span> Adicionar pessoa</button>
        </div>
        <label class="configuracao-opcao" data-confirmar-equipe hidden><input type="checkbox" data-equipe-confirmada>
            <span>Confirmo que os e-mails são das pessoas da minha equipe e autorizo o acesso delas ao sistema.</span></label>
    </div>`;
}

function painel(chave, conteudo) {
    return `<div class="unidade-painel" role="tabpanel" id="unidade-${chave}" aria-labelledby="aba-unidade-${chave}" ${chave === 'dados' ? '' : 'hidden'}>${conteudo}</div>`;
}

// 08/12/2026 (dono: "quando colocar o cep da tem que prencher o a rua o estado"): o CEP vem antes do logradouro e
// preenche rua, bairro, cidade e UF (src/components/endereco-pelo-cep.js).
export function unidadeBarber({ nome, endereco, logo, produto }) {
    const guias = abas.map(([chave, rotulo], i) => `<button type="button" role="tab" id="aba-unidade-${chave}" aria-controls="unidade-${chave}"
        aria-selected="${!i}" tabindex="${i ? -1 : 0}" data-aba-unidade="${chave}">${rotulo}</button>`).join('');
    return `<div data-unidade-barber>
        <div class="unidade-abas" role="tablist" aria-label="Informações da unidade">${guias}</div>
        ${painel('dados', `<section class="unidade-grupo"><h2>Identificação</h2>
            <div class="unidade-grade">
                ${nome}
                ${campo('tradeName', 'Nome comercial da unidade', 'required maxlength="200" autocomplete="off"')}
                <input type="hidden" data-u="status" value="active">${/* 27/11 (dono: "remove oq esta dentro do quadro"): o "Status da unidade" saiu da tela; a unidade nasce Ativa. */ ''}
                ${escolhas('identityMode','Titularidade da unidade',opcoes([['inherit','Usar o titular da conta'],['own','Titular próprio desta unidade']]))}
            </div>
            <fieldset class="unidade-grade" data-titular-proprio hidden disabled><legend class="sr-only">Titular próprio da unidade</legend>
                ${escolhas('personType','Tipo de titular',opcoes([['company','Pessoa jurídica (empresa)'],['individual','Pessoa física']]))}
                ${escolhas('documentCountry','País do documento',paisesComDDI)}
                ${campo('legalName','Razão social','maxlength="200" required autocomplete="off"')}
                ${campo('legalTradeName','Nome comercial do titular','maxlength="200" autocomplete="off"')}
                ${escolhas('usType','Tipo de documento',opcoes([['ssn','SSN'],['itin','ITIN']]),'data-tipo-us hidden')}
                ${campo('document','CNPJ (opcional)','maxlength="18" spellcheck="false" autocomplete="off"')}
                <p class="configuracao-ajuda unidade-inteiro" data-refazer-documento hidden>Para incluir o documento neste cadastro, digite-o novamente.</p>
                <p class="configuracao-ajuda unidade-inteiro" data-ajuda-cofre hidden>Você pode informar esse documento no painel do ${produto} após confirmar sua conta.</p>
            </fieldset>
        </section>
        <section class="unidade-grupo"><h2>Endereço e contato</h2>
            ${escolhas('country','País da unidade',opcoes(paises.map(pais => [pais.iso, pais.nome])))}
            ${campo('zip','CEP','maxlength="16" required autocomplete="postal-code"')}
            <p class="configuracao-ajuda" data-cep-status role="status" hidden></p>
            ${endereco}
            <fieldset class="unidade-grade" data-endereco-detalhes><legend class="sr-only">Detalhes do endereço</legend>
                ${campo('number','Número','maxlength="20" required')}
                ${campo('complement','Complemento','maxlength="100" autocomplete="address-line2"')}
                ${campo('district','Bairro','maxlength="100" required autocomplete="address-level3"')}
                ${campo('city','Cidade','maxlength="100" required autocomplete="address-level2"')}
                <label class="configuracao-campo"><span data-rotulo-estado>UF</span><select data-u="state" autocomplete="address-level1"></select>
                    <input data-u="stateText" maxlength="80" autocomplete="address-level1" hidden disabled></label>
            </fieldset>
            <div class="unidade-grade">
                ${escolhas('phoneCountry','País do telefone',paisesComDDI)}
                ${campo('phoneLocal','Telefone da unidade','type="tel" autocomplete="tel-national" required maxlength="24"')}
                ${campo('email','E-mail da unidade','type="email" required maxlength="254" autocomplete="email"')}
            </div>
            <div class="unidade-mapa" data-mapa hidden>
                <div id="unidade-mapa-conteudo" data-mapa-conteudo hidden></div>
            </div>
        </section>`)}
        ${painel('operacao', `<section class="unidade-grupo"><h2>Funcionamento</h2><div class="unidade-grade">
                ${campo('maxCapacity','Capacidade diária','type="number" inputmode="numeric" min="1" max="9999" step="1" required')}
                ${campo('operatingHours','Horário de funcionamento','placeholder="09:00 - 20:00" maxlength="20" required')}
                ${escolhas('timezone','Fuso da agenda pública','')}
                ${campo('openingDate','Abertura prevista','type="date"')}
                ${escolhas('manager','Gerente responsável',opcoes([['','Sem gerente definido'],['owner','Titular da conta']]))}
            </div></section>
            <section class="unidade-grupo"><h2>Tela do cliente</h2>
                ${logo}
            </section>
            <section class="unidade-grupo"><label class="configuracao-campo">Observações internas
                <textarea data-u="notes" rows="3" maxlength="2000" placeholder="Acordos locais e particularidades da operação"></textarea></label>
                <p class="configuracao-ajuda" data-refazer-notas hidden>Para incluir suas observações, escreva-as novamente.</p></section>`)}
        ${painel('equipe', `<section class="unidade-grupo">
            <div class="unidade-equipe-linha equipe-titular">
                <h2>Você na equipe <span class="sr-only" data-equipe-contagem aria-live="polite"></span></h2>
                <label class="configuracao-opcao"><input data-u="ownerLinked" type="checkbox" checked><span data-titular-equipe>Titular da conta</span></label>
                <div class="unidade-grade" data-papel-equipe>
                    ${/* 30/11/2026 (dono: "pode deixar esse gerente local ja fiz sem mudar pra outro"): a função do titular é sempre Gerente local, sem a lista. */ ''}<div class="configuracao-campo"><span>Função na unidade</span>
                        <span class="campo-fixo">Gerente local</span></div>
                    <input type="hidden" data-u="ownerRole" value="manager">
                    <label class="configuracao-opcao"><input type="checkbox" data-u="ownerManager"> Responsável principal</label>
                </div>
            </div>
        </section>
        <section class="unidade-grupo">${equipeDoTeste()}</section>`)}
    </div>`;
}

