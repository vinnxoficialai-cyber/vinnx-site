// Profissionais que atendem, no cadastro do teste (dono, 26/11: "tem que colocar a quantidade de profissional e a carga
// horaria do profissional"; escolha: quantidade e o horário de cada um). A quantidade vai de 1 ao limite do plano
// escolhido. Cada um começa "igual ao horário da barbearia/clínica" (a etapa Horários vem depois e resolve no envio);
// quem desmarca escolhe os dias e o horário. O titular já entra na agenda pelo cadastro e não ocupa vaga (27/11): a lista é
// só dos OUTROS, de 0 ("Só eu atendo", e o envio vai sem a chave) ao limite do plano.
const DIAS = [[1, 'Seg'], [2, 'Ter'], [3, 'Qua'], [4, 'Qui'], [5, 'Sex'], [6, 'Sáb'], [0, 'Dom']];
const HORAS = Array.from({length: 48}, (_, i) => `${String(Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`);
const padrao = () => ({nome: '', igual: true, dias: [1, 2, 3, 4, 5, 6], inicio: '09:00', fim: '19:00'});

export function iniciarProfissionais(area, {salvar, produto}) {
    const qtd = area.querySelector('[data-qtd-profissionais]');
    const lista = area.querySelector('[data-lista-profissionais]');
    const ajudaLimite = area.querySelector('[data-limite-profissionais]');
    const negocio = produto === 'Book' ? 'clínica' : 'barbearia';
    let itens = [];
    let limite = 1;

    function opcoesHora(escolhida) {
        return HORAS.map(h => `<option value="${h}"${h === escolhida ? ' selected' : ''}>${h}</option>`).join('');
    }
    function desenhar() {
        qtd.replaceChildren(new Option('Só eu atendo', '0'),
            ...Array.from({length: limite}, (_, i) => new Option(i ? `Mais ${i + 1} profissionais` : 'Mais 1 profissional', String(i + 1))));
        qtd.value = String(itens.length);
        ajudaLimite.textContent = limite > 1 ? `Seu plano inclui até ${limite} profissionais além de você.` : 'Seu plano inclui 1 profissional além de você.';
        lista.replaceChildren(...itens.map((p, i) => {
            const bloco = document.createElement('fieldset');
            bloco.className = 'profissional';
            bloco.dataset.indice = String(i);
            bloco.innerHTML = `<legend>Profissional ${i + 1}</legend>
                <label class="configuracao-campo"><span>Nome</span>
                    <input data-p="nome" required minlength="2" maxlength="80" autocomplete="off" placeholder="Nome de quem atende"></label>
                <label class="configuracao-opcao"><input type="checkbox" data-p="igual"${p.igual ? ' checked' : ''}>
                    <span>Igual ao horário da ${negocio}</span></label>
                <div class="profissional-horario" data-p-horario${p.igual ? ' hidden' : ''}>
                    <div class="profissional-dias" role="group" aria-label="Dias de trabalho do profissional ${i + 1}">
                        ${DIAS.map(([dia, rotulo]) => `<label class="profissional-dia"><input type="checkbox" data-p-dia="${dia}"${p.dias.includes(dia) ? ' checked' : ''}><span>${rotulo}</span></label>`).join('')}
                    </div>
                    <div class="unidade-grade">
                        <label class="configuracao-campo"><span>Começa</span><select data-p="inicio">${opcoesHora(p.inicio)}</select></label>
                        <label class="configuracao-campo"><span>Termina</span><select data-p="fim">${opcoesHora(p.fim)}</select></label>
                    </div>
                </div>`;
            bloco.querySelector('[data-p="nome"]').value = p.nome;
            return bloco;
        }));
    }
    function ajustarQuantidade(n) {
        const alvo = Math.max(0, Math.min(limite, n));
        while (itens.length < alvo) itens.push(padrao());
        itens.length = alvo;
        desenhar();
    }
    qtd.addEventListener('change', () => { ajustarQuantidade(Number(qtd.value)); salvar(); });
    lista.addEventListener('input', ({target}) => {
        const p = itens[Number(target.closest('[data-indice]')?.dataset.indice)];
        if (p && target.dataset.p === 'nome') { p.nome = target.value; salvar(); }
    });
    lista.addEventListener('change', ({target}) => {
        const bloco = target.closest('[data-indice]');
        const p = itens[Number(bloco?.dataset.indice)];
        if (!p) return;
        if (target.dataset.p === 'igual') {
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
        limitar(n) { limite = Math.max(1, Number.isInteger(n) ? n : 1); ajustarQuantidade(itens.length); },
        restaurar(salvos) {
            itens = Array.isArray(salvos) ? salvos.slice(0, 50).map(s => ({...padrao(), ...s,
                dias: Array.isArray(s?.dias) && s.dias.length ? s.dias.filter(d => Number.isInteger(d) && d >= 0 && d <= 6) : padrao().dias})) : [];
            ajustarQuantidade(itens.length);
        },
        rascunho: () => itens.map(p => ({...p, dias: [...p.dias]})),
        // Os horários de cada um no envio: "igual" copia os da barbearia/clínica (etapa Horários).
        payload(horariosDoNegocio) {
            return itens.map(p => ({
                nome: p.nome.trim(),
                horarios: p.igual ? horariosDoNegocio.map(({dia, inicio, fim}) => ({dia, inicio, fim}))
                    : [...p.dias].sort((a, b) => a - b).map(dia => ({dia, inicio: p.inicio, fim: p.fim})),
            }));
        },
    };
}
