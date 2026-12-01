const formatoHora = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
const atalhos = {
    'seg-sex': {primeiro: 1, ultimo: 5, fim: '19:00'},
    'seg-sab': {primeiro: 1, ultimo: 6, fim: '19:00'},
};

export function iniciarHorarios(grupo, salvar) {
    const aviso = grupo.querySelector('[data-aviso-horarios]');
    const dias = [...grupo.querySelectorAll('[data-dia]')].map(linha => ({
        linha, dia: Number(linha.dataset.dia),
        aberto: linha.querySelector('[data-aberto]'),
        inicio: linha.querySelector('[data-inicio]'), fim: linha.querySelector('[data-fim]'),
        pausa: linha.querySelector('[data-tem-almoco]'),
        almocoInicio: linha.querySelector('[data-almoco-inicio]'), almocoFim: linha.querySelector('[data-almoco-fim]'),
    }));
    const horas = dias.flatMap(d => [d.inicio, d.fim, d.almocoInicio, d.almocoFim]);
    const personalizados = new Map();
    const botoesAtalho = [...grupo.querySelectorAll('[data-atalho-horario]')];
    let preparado = false;

    function controle(campo) {
        return personalizados.get(campo) || campo;
    }
    function definir(campo, valor) {
        if (![...campo.options].some(opcao => opcao.value === valor)) {
            const antes = [...campo.options].find(opcao => opcao.value === 'outro' || opcao.value > valor);
            campo.add(new Option(valor, valor), antes || null);
        }
        campo.value = valor;
        campo.dataset.hora = valor;
        const livre = personalizados.get(campo);
        if (livre) { personalizados.delete(campo); livre.replaceWith(campo); }
    }
    function preparar() {
        if (preparado) return;
        const opcoes = document.createDocumentFragment();
        for (let minuto = 0; minuto < 1440; minuto += 15) {
            const valor = String(Math.floor(minuto / 60)).padStart(2, '0') + ':' + String(minuto % 60).padStart(2, '0');
            opcoes.append(new Option(valor, valor));
        }
        opcoes.append(new Option('Outro horário…', 'outro'));
        for (const campo of horas) {
            const valor = campo.value;
            campo.replaceChildren(opcoes.cloneNode(true));
            definir(campo, valor);
        }
        preparado = true;
    }
    function exibir(d) {
        const aberto = d.aberto.checked;
        d.linha.querySelector('[data-detalhes-dia]').hidden = !aberto;
        d.linha.querySelector('[data-dia-fechado]').hidden = aberto;
        d.linha.querySelector('[data-horas-almoco]').hidden = !aberto || !d.pausa.checked;
        d.pausa.disabled = !aberto;
        for (const campo of [d.inicio, d.fim, d.almocoInicio, d.almocoFim]) {
            campo.disabled = !aberto || (!d.pausa.checked && (campo === d.almocoInicio || campo === d.almocoFim));
            const livre = personalizados.get(campo);
            if (livre) livre.disabled = campo.disabled;
        }
    }
    function marcarAtalho() {
        for (const botao of botoesAtalho) {
            const atalho = atalhos[botao.dataset.atalhoHorario];
            const coincide = dias.every(d => {
                const aberto = d.dia >= atalho.primeiro && d.dia <= atalho.ultimo;
                return d.aberto.checked === aberto && (!aberto || (controle(d.inicio).value === '09:00' && controle(d.fim).value === atalho.fim));
            });
            botao.setAttribute('aria-pressed', String(coincide));
        }
    }
    function restaurar(salvos) {
        preparado = false;
        for (const campo of horas) campo.replaceChildren();
        aviso.textContent = '';
        for (const d of dias) {
            const salvo = Array.isArray(salvos) && salvos.find(h => h.dia === d.dia);
            d.aberto.checked = salvo?.aberto ?? d.dia !== 0;
            d.pausa.checked = salvo?.temAlmoco ?? false;
            for (const [chave, padrao] of Object.entries({inicio:'09:00', fim:'19:00', almocoInicio:'12:00', almocoFim:'13:00'})) {
                definir(d[chave], formatoHora.test(salvo?.[chave]) ? salvo[chave] : padrao);
            }
            exibir(d);
        }
        marcarAtalho();
    }
    function rascunho() {
        return dias.map(d => ({
            dia:d.dia, aberto:d.aberto.checked, inicio:controle(d.inicio).value, fim:controle(d.fim).value,
            temAlmoco:d.pausa.checked, almocoInicio:controle(d.almocoInicio).value, almocoFim:controle(d.almocoFim).value,
        }));
    }
    function payload() {
        return rascunho().filter(h => h.aberto).map(h => ({
            dia:h.dia, inicio:h.inicio, fim:h.fim, ...(h.temAlmoco && {almocoInicio:h.almocoInicio, almocoFim:h.almocoFim}),
        }));
    }
    function validarDia(d) {
        const inicio = controle(d.inicio), fim = controle(d.fim);
        const almoco = controle(d.almocoInicio), volta = controle(d.almocoFim);
        if (!inicio.value) inicio.setCustomValidity('Informe o horário de abertura.');
        if (!fim.value || inicio.value >= fim.value) fim.setCustomValidity('O fechamento deve ser depois da abertura.');
        if (d.pausa.checked) {
            if (!almoco.value || almoco.value <= inicio.value || almoco.value >= fim.value) {
                almoco.setCustomValidity('O almoço deve começar durante o expediente.');
            }
            if (!volta.value || volta.value <= almoco.value || volta.value >= fim.value) {
                volta.setCustomValidity('O retorno deve ser depois do início do almoço e antes do fechamento.');
            }
        }
        return [inicio, fim, almoco, volta].find(campo => !campo.disabled && !campo.validity.valid);
    }
    function validar() {
        if (!dias.some(d => d.aberto.checked)) dias[0].aberto.setCustomValidity('Escolha pelo menos um dia de atendimento.');
        dias.filter(d => d.aberto.checked).forEach(validarDia);
    }
    grupo.addEventListener('change', ({target}) => {
        const d = dias.find(dia => dia.linha.contains(target));
        if (!d) return;
        aviso.textContent = '';
        if (horas.includes(target) && target.value === 'outro') {
            const livre = document.createElement('input');
            livre.type = 'time';
            livre.required = true;
            livre.value = target.dataset.hora;
            livre.setAttribute('aria-label', target.getAttribute('aria-label') + ' (horário personalizado)');
            personalizados.set(target, livre);
            target.replaceWith(livre);
            livre.focus();
            livre.addEventListener('keydown', evento => {
                if (evento.key !== 'Escape') return;
                evento.preventDefault();
                definir(target, target.dataset.hora);
                target.focus();
                marcarAtalho();
                salvar();
            });
            livre.addEventListener('blur', () => {
                if (personalizados.get(target) === livre && formatoHora.test(livre.value)) definir(target, livre.value);
            });
        } else if (horas.includes(target)) target.dataset.hora = target.value;
        exibir(d);
        marcarAtalho();
    });
    grupo.addEventListener('click', evento => {
        const botao = evento.target.closest('button');
        if (!botao) return;
        const atalho = atalhos[botao.dataset.atalhoHorario];
        if (atalho) {
            let revisarPausa = false;
            for (const d of dias) {
                d.aberto.checked = d.dia >= atalho.primeiro && d.dia <= atalho.ultimo;
                if (d.aberto.checked) {
                    definir(d.inicio, '09:00');
                    definir(d.fim, atalho.fim);
                    if (d.pausa.checked) {
                        const inicio = controle(d.almocoInicio).value, fim = controle(d.almocoFim).value;
                        if (!(inicio > '09:00' && fim > inicio && fim < atalho.fim)) revisarPausa = true;
                    }
                }
                exibir(d);
            }
            aviso.textContent = 'Horários aplicados.' + (revisarPausa ? ' Confira o intervalo de almoço dos dias que mudaram de expediente.' : '');
        } else return;
        marcarAtalho();
        salvar();
    });
    return {preparar, restaurar, rascunho, payload, validar};
}
