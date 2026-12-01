const codificador = new TextEncoder();
const hexadecimal = bytes => Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
const resumo = async valor => new Uint8Array(await crypto.subtle.digest('SHA-256', codificador.encode(valor)));

// Só a credencial derivada vai no cabeçalho. A chave que abre o conteúdo fica no navegador.
async function abrirChaves(produto, titular) {
    const indice = 'vinnx:catalogo:' + hexadecimal(await resumo(produto + '|' + titular));
    function obterSegredo() {
        const atual = localStorage.getItem(indice);
        if (atual) return atual;
        const novo = hexadecimal(crypto.getRandomValues(new Uint8Array(32)));
        localStorage.setItem(indice, novo);
        return novo;
    }
    const segredo = navigator.locks ? await navigator.locks.request(indice, obterSegredo) : obterSegredo();
    const cifra = await crypto.subtle.importKey('raw', await resumo('cifra:' + segredo), 'AES-GCM', false, ['encrypt', 'decrypt']);
    return { indice, cifra, credencial: hexadecimal(await resumo('credencial:' + segredo)) };
}

async function cifrar(texto, chave) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const cifra = await crypto.subtle.encrypt({name:'AES-GCM', iv}, chave, codificador.encode(texto));
    const bytes = new Uint8Array(iv.length + cifra.byteLength);
    bytes.set(iv);
    bytes.set(new Uint8Array(cifra), iv.length);
    return btoa(String.fromCharCode(...bytes));
}

async function decifrar(valor, chave) {
    const bytes = Uint8Array.from(atob(valor), caractere => caractere.charCodeAt(0));
    const texto = await crypto.subtle.decrypt({name:'AES-GCM', iv:bytes.subarray(0, 12)}, chave, bytes.subarray(12));
    return new TextDecoder().decode(texto);
}

export function conectarRascunhoCatalogo({produto, titular, catalogo, indicar, aoRestaurar}) {
    let chaves;
    let revisao = null;
    let salvo = null;
    let modelo;
    let alterado = false;
    let conflito = false;
    let ativo = true;
    let tempo;
    let fila = Promise.resolve();
    const atual = () => JSON.stringify(catalogo.rascunho());
    const informar = (...args) => { if (ativo) indicar(...args); };

    async function chamar(dados = {}) {
        const resposta = await fetch(new URL('/api/publico/rascunho-catalogo', __HUB_OFERTAS_URL__), {
            method:'POST', cache:'no-store', credentials:'omit', signal:AbortSignal.timeout(12000),
            headers:{'Content-Type':'application/json', 'X-Vinnx-Rascunho':chaves.credencial},
            body:JSON.stringify({produto, ...dados}),
        });
        if (resposta.status === 409) conflito = true;
        if (!resposta.ok) throw new Error('Falha ao sincronizar o catálogo.');
        return resposta.json();
    }
    function guardarPendente() {
        if (!chaves || !ativo) return;
        try {
            if (alterado) sessionStorage.setItem(chaves.indice, JSON.stringify({revisao, texto:atual()}));
            else sessionStorage.removeItem(chaves.indice);
        } catch { /* A ficha também conserva a edição em memória até a gravação. */ }
    }
    async function ler(descartar) {
        chaves ??= await abrirChaves(produto, titular);
        const remoto = await chamar(modelo ? {} : {incluirModelo:true});
        if (remoto.modelo) modelo = remoto.modelo;
        const texto = remoto.conteudo ? await decifrar(remoto.conteudo, chaves.cifra) : null;
        if (!ativo) return;
        let pendente;
        try { pendente = JSON.parse(sessionStorage.getItem(chaves.indice)); } catch { /* sem edição recuperável */ }
        const outraRevisao = remoto.revisao !== (pendente?.revisao ?? revisao ?? 0);
        if (!descartar && (revisao !== null || alterado || pendente) && texto !== atual() && outraRevisao) {
            conflito = true;
            throw new Error('Catálogo alterado em outra aba.');
        }
        if (!descartar && !alterado && pendente && pendente.texto !== texto) {
            catalogo.restaurar(JSON.parse(pendente.texto));
            alterado = true;
        } else if (!alterado || descartar) {
            if (texto !== null && texto !== atual()) catalogo.restaurar(JSON.parse(texto));
            else if (texto === null && descartar) catalogo.restaurar([]);
            alterado = !descartar && !texto && Boolean(catalogo.payload().length || catalogo.rascunho().editor);
        }
        if (catalogo.aplicarModelo(modelo)) alterado = true;
        revisao = remoto.revisao;
        salvo = texto;
        conflito = false;
        guardarPendente();
        aoRestaurar();
    }
    async function sincronizar({reler = false, descartar = false} = {}) {
        if (!ativo) return false;
        try {
            if (conflito && !descartar) throw new Error('Conflito.');
            if (revisao === null || reler || descartar) await ler(descartar);
            while (ativo && alterado) {
                const texto = atual();
                if (texto !== salvo) {
                    informar('Salvando catálogo…');
                    const gravado = await chamar({revisao, conteudo:await cifrar(texto, chaves.cifra)});
                    if (!ativo) return false;
                    revisao = gravado.revisao;
                    salvo = texto;
                }
                alterado = texto !== atual();
                guardarPendente();
            }
            informar(revisao ? 'Catálogo salvo.' : '');
            return ativo;
        } catch {
            informar(conflito ? 'O catálogo mudou em outra aba. Recarregue a versão salva para continuar.'
                : 'Não foi possível salvar ou carregar o catálogo. Tente novamente.', conflito ? 'Recarregar catálogo' : 'Tentar novamente');
            return false;
        }
    }
    function enfileirar(opcoes) {
        clearTimeout(tempo);
        fila = fila.then(() => sincronizar(opcoes));
        return fila;
    }
    informar('Carregando catálogo…');
    enfileirar();
    return {
        alterar() {
            alterado = true;
            guardarPendente();
            if (conflito) return;
            informar('Salvando catálogo…');
            clearTimeout(tempo);
            tempo = setTimeout(() => enfileirar(), 300);
        },
        confirmar: () => enfileirar({reler:true}),
        tentar: () => enfileirar({reler:true, descartar:conflito}),
        desligar() { clearTimeout(tempo); guardarPendente(); ativo = false; },
    };
}
