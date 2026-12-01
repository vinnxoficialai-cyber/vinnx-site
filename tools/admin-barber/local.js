import { useCallback, useSyncExternalStore } from 'react';
import { expedientes, membros, unidade } from './exemplos.js';

const indisponivel = () => { throw new Error('Esta operação não está disponível na demonstração.'); };
const acesso = {
    isAdminOrManager: false, effectiveMatrix: {},
    canAccess: recurso => ['/services', '/agenda'].includes(recurso), canViewAllData: () => true,
    canCreate: recurso => recurso === '/services', canEdit: recurso => recurso === '/services',
    canDelete: recurso => recurso === '/services', canPerform: () => false
};
const precos = new Map();
const elegiveis = membros.map(m => ({unitId: unidade.id, professionalId: m.id}));
const canal = { on() { return this; }, subscribe() { return this; }, unsubscribe() {} };
const ajustes = new Map();
const observadores = new Set();
let versao = 0;
function observar(notificar) { observadores.add(notificar); return () => observadores.delete(notificar); }
function usePreferenciasLocais() {
    const atual = useSyncExternalStore(observar, () => versao);
    return useCallback((chave, padrao) => ajustes.get(chave)?.value ?? padrao, [atual]);
}
const clienteLocal = {
    channel: () => canal, removeChannel() {},
    from(tabela) {
        if (tabela !== 'store_settings') return consultaLocal([]);
        return consultaLocal([...ajustes.values()], linhas => {
            for (const linha of [linhas].flat()) ajustes.set(linha.key, linha);
            versao++;
            observadores.forEach(notificar => notificar());
        });
    }
};
function consultaLocal(linhas, gravar) {
    let resultado = linhas;
    const q = {
        select() { return this; }, order() { return this; }, in() { return this; },
        eq(chave, valor) { resultado = resultado.filter(item => item[chave] === valor); return this; },
        maybeSingle() { return Promise.resolve({data: resultado[0] || null, error: null}); },
        single() { return this.maybeSingle(); },
        upsert(valores) { if (!gravar) indisponivel(); gravar(valores); return this; },
        then(ok, erro) { return Promise.resolve({data: resultado, error: null}).then(ok, erro); }
    };
    return q;
}
const adaptadores = {
    usePermissions: () => acesso, useBarberAppSettings: usePreferenciasLocais, useActiveRegion: () => 'BR',
    useAgendaPublicInfoSettings: () => ({settings: {}, isLoading: false, isFetching: false, isError: false, refetch: async () => ({})}),
    supabase: clienteLocal, isSupabaseConfigured: false, currentTenantId: () => unidade.id,
    getFiscalSettings: async () => ({}), isExpedientesOperationalServerPath: () => false,
    runCommissionAdminAction: async acao => acao === 'commissionV2PreviewRule' ? { success: true, results: {} } : indisponivel(),
    getServicePricing: async id => ({
        success: true, professionalPrices: [], weekdayRules: [], unitSettings: [], ...(precos.get(id) || {}),
        eligibleProfessionals: elegiveis, history: [], occupancy: []
    }),
    // O componente chama setServices depois do sucesso. Regras de preço acompanham a sessão.
    saveService: async (servico, politica) => { precos.set(servico.id, politica); return {success:true}; },
    deleteService: async id => { precos.delete(id); return {success:true}; },
    isBase64: valor => typeof valor === 'string' && valor.startsWith('data:image/'),
    uploadBase64Image: async valor => valor,
    getWorkSchedules: async () => expedientes, reportAgendaRealtimeChannelError: () => {}
};
// Exportações extras de módulos operacionais são bloqueadas mesmo se uma nova tela passar a importá-las.
export default new Proxy(adaptadores, {get(alvo, nome) {return Object.hasOwn(alvo, nome) ? alvo[nome] : indisponivel;}});
