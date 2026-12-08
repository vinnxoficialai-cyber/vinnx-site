// O endereço pelo CEP no cadastro do teste (08/12/2026; dono: "quando colocar o cep da tem que prencher o a rua o estado").
// Com 8 números, o ViaCEP devolve logradouro, bairro, cidade e UF; o mesmo serviço que o Book já usa no cadastro da
// VINNX Pay (pages/vinnx-pay/VinnxPayKycWizardPage.tsx). Os campos continuam editáveis e o número fica com a pessoa.
// Sem resposta (fora do ar, sem internet), nada muda: a digitação à mão segue valendo.

/** Os 8 números do CEP, ou '' se ainda não estão todos. */
export function cepCompleto(valor) {
    const d = String(valor || '').replace(/\D/g, '');
    return d.length === 8 ? d : '';
}

/**
 * Consulta o CEP. Devolve {logradouro, bairro, cidade, uf} (cada um '' quando o CEP não traz), 'nao-encontrado' quando
 * o CEP não existe, ou null quando não deu para consultar.
 */
export async function buscarCep(cep, { fetchImpl = globalThis.fetch, tempo = 8000 } = {}) {
    const d = cepCompleto(cep);
    if (!d) return null;
    try {
        const resposta = await fetchImpl(`https://viacep.com.br/ws/${d}/json/`, {
            credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout(tempo),
        });
        if (!resposta.ok) return resposta.status === 400 ? 'nao-encontrado' : null;
        const dados = await resposta.json();
        if (!dados || dados.erro) return 'nao-encontrado';
        const texto = valor => typeof valor === 'string' ? valor.trim().slice(0, 200) : '';
        const uf = texto(dados.uf).toUpperCase();
        return { logradouro: texto(dados.logradouro), bairro: texto(dados.bairro), cidade: texto(dados.localidade),
            uf: /^[A-Z]{2}$/.test(uf) ? uf : '' };
    } catch {
        return null;
    }
}
