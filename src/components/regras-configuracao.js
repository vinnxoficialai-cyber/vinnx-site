const padrao = {gradeMinutos: 30, intervaloMinutos: 5, antecedenciaMinutos: 15};

function hora(minutos) {
    const dia = minutos % 1440;
    return String(Math.floor(dia / 60)).padStart(2, '0') + ':' + String(dia % 60).padStart(2, '0');
}

function duracao(minutos) {
    if (minutos < 60) return minutos + ' min';
    const horas = minutos / 60;
    return horas + (horas === 1 ? ' hora' : ' horas');
}

export function iniciarRegras(area) {
    const previa = area.querySelector('[data-previa-horas]');
    const avisoIntervalo = area.querySelector('[data-explica-intervalo]');
    const avisoAntecedencia = area.querySelector('[data-explica-antecedencia]');
    const opcoesAntecedencia = area.querySelector('[data-opcoes-antecedencia]');
    const selecionado = nome => area.querySelector('input[name="' + nome + '"]:checked');
    const opcao = (nome, valor) => [...area.querySelectorAll('input[name="' + nome + '"]')].find(input => input.value === String(valor));

    function valores() {
        return Object.fromEntries(Object.keys(padrao).map(nome => [nome, Number(selecionado(nome).value)]));
    }

    function atualizar() {
        const {gradeMinutos, intervaloMinutos, antecedenciaMinutos} = valores();
        const chips = Array.from({length: 4}, (_, i) => {
            const chip = document.createElement('span');
            chip.textContent = hora(18 * 60 + i * gradeMinutos);
            return chip;
        });
        previa.replaceChildren(...chips);
        avisoIntervalo.textContent = intervaloMinutos
            ? 'A agenda reserva ' + duracao(intervaloMinutos) + ' depois de cada atendimento para você preparar o próximo. Esse tempo fica indisponível para reservas.'
            : 'O próximo atendimento pode começar assim que o anterior terminar.';
        if (!antecedenciaMinutos) {
            avisoAntecedencia.textContent = 'O cliente pode reservar o próximo horário livre, inclusive para hoje.';
            return;
        }
        const limite = 14 * 60 + antecedenciaMinutos;
        const dias = Math.floor(limite / 1440);
        const quando = dias === 0 ? '' : dias === 1 ? ' do dia seguinte' : ' dali a ' + dias + ' dias';
        avisoAntecedencia.textContent = 'Com ' + duracao(antecedenciaMinutos) + ' de antecedência, quem consultar às 14:00 poderá reservar horários livres a partir das ' + hora(limite) + quando + '.';
    }

    function restaurar(regras, horasAntigas) {
        opcoesAntecedencia.querySelector('[data-prazo-anterior]')?.remove();
        const legado = !regras && horasAntigas != null && horasAntigas !== '';
        const parametros = legado ? {gradeMinutos: 30, intervaloMinutos: 0, antecedenciaMinutos: Number(horasAntigas) * 60} : (regras ?? padrao);
        const prazo = parametros.antecedenciaMinutos;
        if (Number.isInteger(prazo) && prazo > 0 && prazo <= 7 * 1440 && prazo % 60 === 0 && !opcao('antecedenciaMinutos', prazo)) {
            const rotulo = opcoesAntecedencia.querySelector('label').cloneNode(true);
            rotulo.dataset.prazoAnterior = '';
            const input = rotulo.querySelector('input');
            input.value = String(prazo);
            input.defaultChecked = false;
            rotulo.querySelector('span').textContent = duracao(prazo);
            opcoesAntecedencia.append(rotulo);
        }
        for (const [nome, valor] of Object.entries(padrao)) (opcao(nome, parametros[nome]) ?? opcao(nome, valor)).checked = true;
        atualizar();
    }

    area.addEventListener('change', atualizar);
    return {valores, restaurar};
}
