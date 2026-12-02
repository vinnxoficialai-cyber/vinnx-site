// A equipe no cadastro do teste.
// 26/11 (dono: "tem que colocar a quantidade de profissional e a carga horaria do profissional"): quem mais atende e o
// horário de cada um. O titular já entra na agenda pelo cadastro e não ocupa vaga (27/11).
// 01/12 (dono: "cada funcionário entra no sistema com o próprio login, sem usar o do dono"; senha: "A: e-mail cria a
// senha"): a etapa Equipe. Cada pessoa tem nome, cargo e o e-mail de acesso; quem atende (Profissional) tem também os dias
// e o horário. O limite do plano conta só quem atende; recepção e gerência não ocupam vaga.
// 02/12 (dono: "não precisa chegar código nenhum em e-mail"; "Dono digita no cadastro"): o dono define aqui a senha de
// cada pessoa. A senha fica só na memória desta página (nunca no rascunho) e vai no envio ao produto, que a lacra na hora;
// depois do cadastro a pessoa entra direto com o e-mail e essa senha, sem receber código.
import { erroEmail, erroNomePessoa } from './validacao-cadastro.js';

const bytes = texto => new TextEncoder().encode(texto).length;
export function erroSenhaDaEquipe(senha) {
    if (!senha) return 'Defina a senha de acesso desta pessoa. Por segurança, ela não fica guardada no rascunho.';
    if (senha.length < 8) return 'A senha precisa ter pelo menos 8 caracteres.';
    if (bytes(senha) > 72) return 'A senha pode ter até 72 caracteres (letras com acento contam em dobro).';
    if (/[\u0000-\u001f\u007f]/.test(senha)) return 'A senha não pode ter quebra de linha.';
    return '';
}

const DIAS = [[1, 'Seg'], [2, 'Ter'], [3, 'Qua'], [4, 'Qui'], [5, 'Sex'], [6, 'Sáb'], [0, 'Dom']];
const HORAS = Array.from({length: 48}, (_, i) => `${String(Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`);
const CARGOS = [['profissional', 'Profissional (atende clientes)'], ['recepcao', 'Recepção'], ['gerente', 'Gerente']];
const MAXIMO = 50;
const padrao = () => ({nome: '', cargo: 'profissional', email: '', senha: '', igual: true, dias: [1, 2, 3, 4, 5, 6], inicio: '09:00', fim: '19:00'});
const cargoValido = c => CARGOS.some(([v]) => v === c) ? c : 'profissional';

export function iniciarProfissionais(area, {salvar, produto}) {
    const lista = area.querySelector('[data-lista-profissionais]');
    const ajudaLimite = area.querySelector('[data-limite-profissionais]');
    const vazia = area.querySelector('[data-equipe-vazia]');
    const adicionar = area.querySelector('[data-adicionar-pessoa]');
    const blocoConfirmar = area.querySelector('[data-confirmar-equipe]');
    const confirmar = area.querySelector('[data-equipe-confirmada]');
    const negocio = produto === 'Book' ? 'clínica' : 'barbearia';
    let itens = [];
    let limite = 1;

    const opcoes = (lista, escolhida) => lista.map(([v, r]) => `<option value="${v}"${v === escolhida ? ' selected' : ''}>${r}</option>`).join('');
    const atendem = () => itens.filter(p => p.cargo === 'profissional').length;

    function desenhar(focarNoUltimo = false) {
        // 02/12: o limite vira um selo curto no cabeçalho; "recepção e gerência não contam" está no texto logo abaixo.
        ajudaLimite.textContent = limite > 1 ? `Até ${limite} profissionais que atendem; recepção e gerência não contam`
            : 'Até 1 profissional que atende; recepção e gerência não contam';
        lista.replaceChildren(...itens.map((p, i) => {
            const bloco = document.createElement('fieldset');
            bloco.className = 'profissional';
            bloco.dataset.indice = String(i);
            // 02/12 ("pode ficar tudo na tela"): cartão baixo, com os campos numa linha, o "×" de remover no canto e o
            // horário de quem atende numa linha curta embaixo.
            bloco.innerHTML = `<legend class="sr-only">Pessoa ${i + 1}</legend>
                <button type="button" class="profissional-remover" data-remover-pessoa aria-label="Remover pessoa ${i + 1}" title="Remover pessoa ${i + 1}"><span aria-hidden="true">×</span></button>
                <div class="unidade-grade">
                    <label class="configuracao-campo"><span>Nome</span>
                        <input data-p="nome" required minlength="2" maxlength="80" autocomplete="off" placeholder="Nome e sobrenome"></label>
                    <label class="configuracao-campo"><span>Cargo</span><select data-p="cargo">${opcoes(CARGOS, p.cargo)}</select></label>
                    <label class="configuracao-campo"><span>E-mail de acesso</span>
                        <input data-p="email" type="email" inputmode="email" required maxlength="254" autocomplete="off" spellcheck="false" placeholder="nome@provedor.com"></label>
                    <label class="configuracao-campo"><span>Senha de acesso</span>
                        <input data-p="senha" type="password" required minlength="8" maxlength="72" autocomplete="new-password" spellcheck="false" placeholder="Mínimo de 8 caracteres"></label>
                </div>
                <div class="profissional-atende" data-p-atende${p.cargo === 'profissional' ? '' : ' hidden'}>
                    <p class="profissional-subtitulo">Horário de atendimento</p>
                    <label class="configuracao-opcao"><input type="checkbox" data-p="igual"${p.igual ? ' checked' : ''}>
                        <span>Igual ao horário da ${negocio}</span></label>
                    <div class="profissional-horario" data-p-horario${p.igual ? ' hidden' : ''}>
                        <div class="profissional-dias" role="group" aria-label="Dias de trabalho da pessoa ${i + 1}">
                            ${DIAS.map(([dia, rotulo]) => `<label class="profissional-dia"><input type="checkbox" data-p-dia="${dia}"${p.dias.includes(dia) ? ' checked' : ''}><span>${rotulo}</span></label>`).join('')}
                        </div>
                        <div class="unidade-grade">
                            <label class="configuracao-campo"><span>Começa</span><select data-p="inicio">${opcoes(HORAS.map(h => [h, h]), p.inicio)}</select></label>
                            <label class="configuracao-campo"><span>Termina</span><select data-p="fim">${opcoes(HORAS.map(h => [h, h]), p.fim)}</select></label>
                        </div>
                    </div>
                </div>`;
            bloco.querySelector('[data-p="nome"]').value = p.nome;
            bloco.querySelector('[data-p="email"]').value = p.email;
            bloco.querySelector('[data-p="senha"]').value = p.senha;
            return bloco;
        }));
        vazia.hidden = itens.length > 0;
        adicionar.hidden = itens.length >= MAXIMO;
        blocoConfirmar.hidden = !itens.length;
        confirmar.required = itens.length > 0;
        if (!itens.length) confirmar.checked = false;
        if (focarNoUltimo) lista.lastElementChild?.querySelector('[data-p="nome"]')?.focus();
    }

    adicionar.addEventListener('click', () => {
        if (itens.length >= MAXIMO) return;
        // Quem entra depois que a vaga de quem atende acabou começa na recepção.
        itens.push({...padrao(), cargo: atendem() >= limite ? 'recepcao' : 'profissional'});
        desenhar(true);
        salvar();
    });
    lista.addEventListener('click', ({target}) => {
        const botao = target.closest('[data-remover-pessoa]');
        if (!botao) return;
        itens.splice(Number(botao.closest('[data-indice]').dataset.indice), 1);
        desenhar();
        (lista.lastElementChild?.querySelector('[data-remover-pessoa]') || adicionar).focus();
        salvar();
    });
    lista.addEventListener('input', ({target}) => {
        const p = itens[Number(target.closest('[data-indice]')?.dataset.indice)];
        if (p && ['nome', 'email', 'senha'].includes(target.dataset.p)) { p[target.dataset.p] = target.value; target.setCustomValidity(''); salvar(); }
    });
    lista.addEventListener('change', ({target}) => {
        const bloco = target.closest('[data-indice]');
        const p = itens[Number(bloco?.dataset.indice)];
        if (!p) return;
        if (target.dataset.p === 'cargo') {
            p.cargo = cargoValido(target.value);
            target.setCustomValidity('');
            bloco.querySelector('[data-p-atende]').hidden = p.cargo !== 'profissional';
        } else if (target.dataset.p === 'igual') {
            p.igual = target.checked;
            bloco.querySelector('[data-p-horario]').hidden = p.igual;
        } else if (target.dataset.pDia !== undefined) {
            const marcados = [...bloco.querySelectorAll('[data-p-dia]:checked')].map(el => Number(el.dataset.pDia));
            // Pelo menos um dia: o último não sai.
            if (!marcados.length) target.checked = true;
            else p.dias = marcados;
        } else if (target.dataset.p === 'inicio' || target.dataset.p === 'fim') {
            p[target.dataset.p] = target.value;
            // O fim fica sempre depois do começo.
            if (p.fim <= p.inicio) {
                p.fim = HORAS[Math.min(HORAS.length - 1, HORAS.indexOf(p.inicio) + 1)];
                bloco.querySelector('[data-p="fim"]').value = p.fim;
            }
        }
        salvar();
    });

    return {
        limitar(n) { limite = Math.max(1, Number.isInteger(n) ? n : 1); desenhar(); },
        restaurar(salvos) {
            itens = Array.isArray(salvos) ? salvos.slice(0, MAXIMO).map(s => ({...padrao(), ...s,
                cargo: cargoValido(s?.cargo), nome: typeof s?.nome === 'string' ? s.nome : '', email: typeof s?.email === 'string' ? s.email : '',
                senha: '',
                dias: Array.isArray(s?.dias) && s.dias.length ? s.dias.filter(d => Number.isInteger(d) && d >= 0 && d <= 6) : padrao().dias})) : [];
            desenhar();
        },
        // O rascunho nunca leva a senha.
        rascunho: () => itens.map(({senha, ...p}) => ({...p, dias: [...p.dias]})),
        // As regras de cada pessoa, com o erro no próprio campo (reportValidity da etapa mostra o primeiro).
        validar(emailDoTitular = '') {
            const titular = emailDoTitular.trim().toLowerCase();
            const nomes = new Set(), emails = new Set();
            let profissionais = 0;
            [...lista.children].forEach((bloco, i) => {
                const p = itens[i];
                const nome = bloco.querySelector('[data-p="nome"]'), email = bloco.querySelector('[data-p="email"]'), cargo = bloco.querySelector('[data-p="cargo"]');
                const chaveNome = p.nome.trim().replace(/\s+/g, ' ').toLocaleLowerCase('pt-BR');
                nome.setCustomValidity(erroNomePessoa(p.nome, {vazio: 'Informe o nome desta pessoa.'})
                    || (nomes.has(chaveNome) ? 'Já existe uma pessoa com este nome na equipe.' : ''));
                nomes.add(chaveNome);
                const correio = p.email.trim().toLowerCase();
                email.setCustomValidity(erroEmail(p.email, {vazio: 'Informe o e-mail de acesso desta pessoa.'})
                    || (correio === titular ? 'Use um e-mail diferente do seu: esta pessoa entra com o próprio login.' : '')
                    || (emails.has(correio) ? 'Este e-mail já está em outra pessoa da equipe.' : ''));
                emails.add(correio);
                bloco.querySelector('[data-p="senha"]').setCustomValidity(erroSenhaDaEquipe(p.senha));
                if (p.cargo === 'profissional') profissionais += 1;
                cargo.setCustomValidity(p.cargo !== 'profissional' || profissionais <= limite ? '' : limite > 1
                    ? `Seu plano inclui até ${limite} profissionais que atendem além de você. Escolha outro cargo ou remova uma pessoa.`
                    : 'Seu plano inclui 1 profissional que atende além de você. Escolha outro cargo ou remova uma pessoa.');
            });
            confirmar.setCustomValidity(itens.length && !confirmar.checked ? 'Confirme os e-mails da equipe para continuar.' : '');
        },
        // No envio: "igual" copia o horário da barbearia/clínica (etapa Horários). Só quem atende leva os dias.
        payload(horariosDoNegocio) {
            return itens.map(p => ({
                nome: p.nome.trim(),
                cargo: p.cargo,
                email: p.email.trim().toLowerCase(),
                senha: p.senha,
                ...(p.cargo === 'profissional' ? {horarios: p.igual ? horariosDoNegocio.map(({dia, inicio, fim}) => ({dia, inicio, fim}))
                    : [...p.dias].sort((a, b) => a - b).map(dia => ({dia, inicio: p.inicio, fim: p.fim}))} : {}),
            }));
        },
        confirmado: () => confirmar.checked,
    };
}
