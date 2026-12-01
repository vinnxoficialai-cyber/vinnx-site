// Em cada aparelho, os dois módulos reais ocupam a mesma abertura da moldura.
// A primeira camada fica opaca durante a fusão, como nos quadros da referência.
const rotas = ['/services', '/agenda'];
const duracaoCena = 3600;
const limitar = valor => Math.max(0, Math.min(1, valor));
const suavizar = valor => valor * valor * (3 - 2 * valor);

export function prepararPalco(palco, preferencia) {
    const celular = matchMedia('(max-width: 700px)');
    const legenda = palco.querySelector('[data-nome-cena]');
    const nomes = [legenda.textContent, document.documentElement.classList.contains('pagina-book') ? 'Agenda da clínica' : 'Agenda da equipe'];
    const indicadores = Array.from(palco.querySelectorAll('.vista-admin-indicador i'));
    const aberturas = Array.from(palco.querySelectorAll('[data-visor]'));
    const telas = new Map();
    let emCena = false;
    let automatico = false;
    let quadro = 0;
    let tempo = 0;
    let ultimo = null;
    let fotograma = -1;
    let ativa = 0;
    let rotaAtiva = rotas[0];
    let retornoAutomatico;

    function dimensionar(visor) {
        if (!visor.clientWidth) return;
        const largura = Number(visor.dataset.largura);
        const caixa = visor.getBoundingClientRect();
        const escala = caixa.width / largura;
        // Deixa a navegação clicável abaixo da ilha física do aparelho.
        const topo = visor.dataset.visor === 'celular' ? caixa.width * (celular.matches ? .065 : .097) : 0;
        visor.style.setProperty('--escala-visor', escala);
        for (const tela of visor.querySelectorAll('iframe')) {
            tela.style.width = largura + 'px';
            tela.style.top = topo + 'px';
            tela.style.height = Math.ceil((caixa.height - topo) / escala) + 'px';
        }
    }
    const tamanho = new ResizeObserver(entradas => entradas.forEach(({ target }) => dimensionar(target)));
    for (const visor of aberturas) tamanho.observe(visor);

    function enviar(tela, mensagem) {
        if (tela.pronta) tela.elemento.contentWindow.postMessage(mensagem, '*');
    }

    function montar() {
        for (const visor of aberturas) {
            if (celular.matches && visor.dataset.visor === 'principal') continue;
            if (visor.childElementCount) continue;
            for (const [indice, rota] of rotas.entries()) {
                const elemento = palco.querySelector('[data-modelo-visor]').content.firstElementChild.cloneNode();
                elemento.title += ' · ' + nomes[indice] + (visor.dataset.visor === 'celular' ? ' no celular' : ' no computador');
                elemento.inert = indice !== ativa;
                elemento.style.opacity = indice ? String(ativa) : '1';
                elemento.src = palco.dataset.painel;
                visor.append(elemento);
                telas.set(elemento.contentWindow, { elemento, indice, rota, visor, pronta: false });
            }
            dimensionar(visor);
        }
    }

    function identificar(rota) {
        rotaAtiva = rota;
        const indice = rotas.indexOf(rota);
        if (legenda.textContent !== nomes[indice]) legenda.textContent = nomes[indice];
        indicadores.forEach((item, i) => item.toggleAttribute('aria-current', i === indice));
    }

    function camadas(mistura) {
        ativa = Number(mistura >= .5);
        for (const tela of telas.values()) {
            const inativa = tela.indice !== ativa;
            if (tela.elemento.inert !== inativa) tela.elemento.inert = inativa;
            if (tela.indice === 1 && tela.elemento.style.opacity !== String(mistura)) tela.elemento.style.opacity = String(mistura);
        }
    }

    function controle(tocar) {
        automatico = tocar;
        cancelAnimationFrame(quadro);
        ultimo = null;
        if (tocar && emCena && !document.hidden) quadro = requestAnimationFrame(percorrer);
    }

    function percorrer(agora) {
        if (!emCena || !automatico || document.hidden) return;
        // As duas telas precisam iniciar juntas, inclusive no primeiro acesso sem cache.
        if (Array.from(telas.values()).some(tela => !tela.pronta && tela.visor.clientWidth)) {
            quadro = requestAnimationFrame(percorrer);
            return;
        }
        if (ultimo !== null) tempo += agora - ultimo;
        ultimo = agora;
        const atual = Math.floor(tempo * 24 / 1000);
        if (atual === fotograma) {
            quadro = requestAnimationFrame(percorrer);
            return;
        }
        fotograma = atual;
        const cena = Math.floor(tempo / duracaoCena) % 2;
        const instante = tempo % duracaoCena;
        const fusao = suavizar(limitar((instante - 2790) / 250));
        camadas(cena === 0 ? fusao : 1 - fusao);
        identificar(rotas[ativa]);
        for (const tela of telas.values()) {
            if ((tela.indice !== cena && fusao === 0) || !tela.visor.clientWidth) continue;
            const inicio = tela.visor.dataset.visor === 'principal' ? 330 : 455;
            const progresso = tela.indice === cena ? suavizar(limitar((instante - inicio) / 2170)) : 0;
            if (progresso === tela.progresso) continue;
            tela.progresso = progresso;
            enviar(tela, { tipo: 'vinnx:passeio', rota: tela.rota, progresso, somenteCelular: celular.matches });
        }
        quadro = requestAnimationFrame(percorrer);
    }

    function iniciar(rota) {
        const indice = rotas.indexOf(rota);
        tempo = indice * duracaoCena;
        fotograma = -1;
        camadas(indice);
        identificar(rota);
        for (const tela of telas.values()) {
            tela.progresso = 0;
            enviar(tela, { tipo: 'vinnx:passeio', rota: tela.rota, progresso: 0, retomar: true });
        }
        controle(true);
    }
    function pausar() {
        controle(false);
        camadas(ativa);
    }
    function interagir() {
        clearTimeout(retornoAutomatico);
        if (automatico) pausar();
        if (!preferencia.matches) retornoAutomatico = setTimeout(() => {
            if (emCena && !preferencia.matches) iniciar(rotaAtiva);
        }, 9000);
    }
    window.addEventListener('message', evento => {
        const tela = telas.get(evento.source);
        if (evento.origin !== 'null' || !tela) return;
        const dados = evento.data;
        if (dados?.tipo === 'vinnx:visor-pronto') {
            tela.pronta = true;
            const rota = !automatico && tela.indice === ativa ? rotaAtiva : tela.rota;
            enviar(tela, { tipo: 'vinnx:abrir-tela', rota });
        } else if (emCena && tela.indice === ativa) {
            if (dados?.tipo === 'vinnx:interagir') interagir();
            if (dados?.tipo === 'vinnx:tela-selecionada' && rotas.includes(dados.rota)) {
                interagir();
                identificar(dados.rota);
                for (const outra of telas.values()) {
                    if (outra !== tela && outra.indice === ativa) enviar(outra, { tipo: 'vinnx:abrir-tela', rota: dados.rota });
                }
            }
        }
    });
    celular.addEventListener('change', () => { if (emCena) montar(); });
    preferencia.addEventListener('change', () => { if (preferencia.matches && automatico) pausar(); });
    document.addEventListener('visibilitychange', () => { if (automatico) controle(true); });

    return {
        abrir(cena) {
            emCena = true;
            montar();
            if (preferencia.matches || cena) {
                const indice = cena === 'agenda' ? 1 : 0;
                camadas(indice);
                identificar(rotas[indice]);
                for (const tela of telas.values()) enviar(tela, { tipo: 'vinnx:abrir-tela', rota: tela.rota });
                controle(false);
            } else iniciar(rotas[0]);
        },
        fechar() {
            emCena = false;
            clearTimeout(retornoAutomatico);
            controle(false);
        }
    };
}
