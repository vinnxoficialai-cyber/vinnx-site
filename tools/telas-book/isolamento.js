// Adaptadores fictícios das telas do Book: nenhuma sessão, rede ou gravação. Cada leitura devolve dados inventados da
// Clínica Ipê (os mesmos nomes de dados.js); uma operação sem adaptador falha de forma explícita e aparece no relatório
// da captura (capturar.mjs).
import { unidade, profissionais, services, products, subscriptions, subscriptionPlans, billingEvents } from './dados.js';

const canal = { on() { return this; }, subscribe() { return this; }, unsubscribe() {} };
const consultaVazia = {
  select() { return this; }, eq() { return this; }, in() { return this; }, order() { return this; }, gte() { return this; }, lte() { return this; },
  limit() { return this; }, maybeSingle() { return this; }, then(ok, erro) { return Promise.resolve({ data: [], error: null }).then(ok, erro); },
};
// Funções do banco chamadas por rpc: só as que as telas leem; outra qualquer aparece como ADAPTADOR AUSENTE.
const funcoes = {
  barber_dashboard_summary_currency: () => null,
};
const rpc = async nome => {
  if (nome in funcoes) return { data: funcoes[nome](), error: null };
  console.error('ADAPTADOR AUSENTE: rpc ' + nome);
  return { data: null, error: { message: 'Operação indisponível: ' + nome } };
};
export const supabase = { channel: () => canal, removeChannel: () => {}, from: () => consultaVazia, rpc,
  auth: { getSession: async () => ({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } };
export const createClient = () => supabase;
export class AuthApiError extends Error {}
export const supabaseUrl = '', supabaseAnonKey = '', isSupabaseConfigured = false, supabaseConfigError = '';
export const isBookStagingClient = () => false;
export const currentTenantId = () => null;
// Os demais nomes de client-boundary e tenantClaim: sem destino de rede.
export const BOOK_STAGING_CLIENT_TARGET = Object.freeze({ configured: false });
export const BOOK_STAGING_PERSONAL_STORAGE = 'telas-book-pessoal', BOOK_STAGING_CONTROL_STORAGE = 'telas-book-controle';
const semRede = () => { throw new Error('Sem rede nas telas do Book.'); };
export const assertBookStagingClient = semRede, bookStagingOrigin = semRede, bookStagingWorkspaceUrl = semRede, bookStagingSystemUrl = semRede,
  bookStagingSupabaseOrigin = () => '', bookStagingSupabaseFetch = semRede, bookStagingPublicSupabaseFetch = semRede;
export const isSafeBookStagingUrl = () => false;
// 14/12/2026: nomes que o Book da main passou a importar de client-boundary (sessão do operador), também sem rede.
export const bookSystemAuthStorage = () => BOOK_STAGING_PERSONAL_STORAGE, usesBookPersonalControlSession = () => false,
  bookOperatorClinicUrl = semRede, bookOperatorControlUrl = semRede, bookOperatorAccountDestination = () => null;
export const currentSessionContext = async () => null, currentTenantInfo = async () => ({ slug: 'clinica-ipe', status: 'active', subscription: null }),
  currentTenantSlug = async () => 'clinica-ipe';

const agora = new Date();
const mes = agora.getFullYear() + '-' + String(agora.getMonth() + 1).padStart(2, '0');
const dia = d => mes + '-' + String(d).padStart(2, '0');
const quando = (d, h = '10:00') => dia(d) + 'T' + h + ':00-03:00';
const ultimoDia = new Date(agora.getFullYear(), agora.getMonth() + 1, 0).getDate();
const vazio = async () => [];
const nada = async () => null;

export const emitente = { id: 'emitente-ipe', name: 'Clínica Ipê Estética Ltda', cnpj: '12345678000190', unitId: unidade.id, active: true,
  nfseModality: 'nfsen', municipio: 'São Paulo', uf: 'SP', regime: 'simples_nacional' };

// Notas emitidas no mês (dados inventados).
const notas = [
  [128, 'nfse', 'nfsen', 'authorized', 'Alice Luz', 140, 18, 0, 'Limpeza de pele'],
  [127, 'nfce', 'nfce', 'authorized', 'Cecília Costa', 69, 11, 0, 'Sérum hidratante'],
  [126, 'nfse', 'nfsen', 'authorized', 'Júlia Dias', 80, 6, 2, 'Avaliação facial'],
  [125, 'nfse', 'nfsen', 'cancelled', 'Heitor Reis', 110, 8, 1, 'Hidratação facial'],
  [124, 'nfse', 'nfsen', 'authorized', 'Clara Diniz', 160, 4, 1, 'Drenagem linfática'],
  [123, 'nfce', 'nfce', 'authorized', 'Téo Reis', 89, 3, 0, 'Protetor facial FPS 50'],
].map(([number, docType, fiscalMode, status, clientName, totalAmount, d, p], i) => ({
  id: 'nota-' + number, unitId: unidade.id, emitterId: emitente.id, emitterName: emitente.name, clientName,
  clientEmail: clientName.toLowerCase().replace(/[^a-z]+/g, '.') + '@exemplo.com', number: String(number), series: docType === 'nfce' ? '1' : '900',
  docType, fiscalMode, status, totalAmount, issTotal: docType === 'nfse' ? Math.round(totalAmount * 2) / 100 : 0,
  authorizationDate: quando(d, '18:2' + i), createdAt: quando(d, '18:1' + i), fiscalSupersededAt: null, comandaId: 'comanda-' + i,
  subscriptionId: null, appointmentId: null, professionalName: profissionais[p].name, rejectionReason: null,
  cancellationReason: status === 'cancelled' ? 'Cliente pediu a nota em outro CPF.' : null, currency: 'BRL',
}));

const linhasDaFila = [
  ['Maia Nunes', 1, [['service', 0], ['product', 2]], 'credit'],
  ['Flora Moura', 2, [['service', 2]], 'pix'],
  ['Lara Melo', 1, [['service', 4]], 'cash'],
  ['Cecília Costa', 0, [['product', 1]], 'debit'],
].map(([clientName, p, itens, paymentMethod], i) => {
  const lista = itens.map(([type, idx]) => {
    const item = type === 'service' ? services[idx] : products[idx];
    return { type, itemId: item.id, name: item.name, valor: type === 'service' ? item.price : item.sellPrice };
  });
  const amount = lista.reduce((t, x) => t + x.valor, 0);
  const docTypes = [...new Set(lista.map(x => (x.type === 'service' ? 'nfse' : 'nfce')))];
  return { id: 'comanda-fila-' + i, unitId: unidade.id, closedAt: quando(20 + i, '16:0' + i), amount, currency: 'BRL', clientId: 'cliente-' + i, clientName,
    professionalId: profissionais[p].id, professionalName: profissionais[p].name, paymentMethod,
    taxEstimate: Math.round(lista.filter(x => x.type === 'service').reduce((t, x) => t + x.valor, 0) * 2) / 100,
    docTypes, items: lista.map(({ type, itemId, name }) => ({ type, itemId, name })), hasCompany: true, blocked: [],
    serviceMode: 'nfsen', recipientHasDocument: true, documentRequest: null, scheduledBatch: null };
});

const avaliado = modo => ({ [modo]: { status: 'ready', issues: [], source: 'servico' } });
const catalogo = () => ({
  protocolVersion: 1, generatedAt: agora.toISOString(), unitId: unidade.id,
  emitter: { id: emitente.id, name: emitente.name, nfseModality: 'nfsen', nfsenNationalIssCode: '060101', nbsCode: '126021000', defaultServiceCode: null },
  documents: [
    { fiscalMode: 'nfsen', docType: 'nfse', applicable: true, supported: true, status: 'enabled' },
    { fiscalMode: 'nfce', docType: 'nfce', applicable: true, supported: true, status: 'enabled' },
  ],
  services: services.slice(0, 12).map((s, i) => ({ id: s.id, kind: 'service', name: s.name, category: s.category, active: true,
    fiscal: { nfsenNationalIssCode: '060101', nbsCode: '126021000', excludeFromInvoice: false },
    reviewedAt: i < 9 ? quando(2) : null, reviewedBy: i < 9 ? 'Equipe da clínica' : null, scope: 'item', unitOverride: null, sharedUnits: 1,
    invoiced: { count: [6, 4, 5, 3, 2, 1, 2, 1, 0, 0, 0, 0][i], lastAt: i < 8 ? quando(18) : null },
    suggestion: null, assessments: avaliado('nfsen') })),
  products: products.map((p, i) => ({ id: p.id, kind: 'product', name: p.name, category: p.category, active: true,
    fiscal: { ncm: p.ncm, cfop: '5102', fiscalOrigin: '0', icmsCst: null, icmsCsosn: '102', pisCst: '49', cofinsCst: '49' },
    reviewedAt: quando(2), reviewedBy: 'Equipe da clínica', scope: 'item', unitOverride: null, sharedUnits: 1,
    invoiced: { count: [2, 3, 1, 2, 4][i], lastAt: quando(17) }, suggestion: null, assessments: avaliado('nfce') })),
  modes: ['nfsen', 'nfce'], activeUnits: 1, invoicedAvailable: true,
});

const recebidas = [
  ['nfe', '4521', 'Laboratório Jardim', 540, 12, '33201234000155'],
  ['nfe', '1187', 'Distribuidora Íris', 318, 7, '44102345000166'],
  ['nfe', '902', 'Ateliê Botânico', 216, 2, '55213456000177'],
].map(([kind, numero, fornecedor, valor, d, cnpj], i) => ({
  id: 'recebida-' + i, unit_id: unidade.id, kind, identity: 'NFe3526' + numero.padStart(9, '0'), access_key: '3526' + cnpj + '550010000' + numero.padStart(5, '0') + '1000' + i,
  document_number: numero, series: '1', issued_at: quando(d, '09:00'), issued_on: dia(d), authorized_at: quando(d, '09:05'),
  emitter_document: cnpj, recipient_document: emitente.cnpj, total_amount: valor, status: 'authorized', source: 'xml_upload', source_nsu: null,
  xml_sha256: null, storage_path: null, events: [], local_invoice_id: null, imported_by: 'Equipe da clínica', imported_at: quando(d, '11:00'),
  attributed_by: 'Equipe da clínica', attributed_at: quando(d, '11:00'), attribution_history: [], updated_at: quando(d, '11:00'), emitter_name: fornecedor,
}));

// Assinaturas: a carteira sai das assinaturas fictícias de dados.js.
const mensal = p => p.recurrence === 'quarterly' ? p.price / 3 : p.price;
const carteira = () => {
  const total = subscriptions.reduce((t, s) => t + mensal(subscriptionPlans.find(p => p.id === s.planId)), 0);
  return subscriptionPlans.map(p => {
    const ativos = subscriptions.filter(s => s.planId === p.id);
    const mrr = ativos.reduce((t, s) => t + (p.recurrence === 'quarterly' ? s.price / 3 : s.price), 0);
    const recebido = ativos.reduce((t, s) => t + s.price * 0.96, 0);
    return { planId: p.id, name: p.name, activeCount: ativos.length, confirmedNetMrr: mrr * 0.96, estimatedNetMrr: mrr * 0.96, unpricedGrossMrr: 0,
      displayMrr: Math.round(mrr * 0.96 * 100) / 100, mrrPerSubscriber: ativos.length ? mrr / ativos.length : 0,
      sharePercent: total ? Math.round(mrr / total * 1000) / 10 : 0,
      receivedNet: recebido, potentialNet: recebido, riskNet: 0, captureRatePercent: 100, riskSubscriberCount: 0, confirmationCoveragePercent: 100 };
  });
};
const periodo = (ativos, recebido) => ({ startDate: dia(1), endDate: dia(ultimoDia), receivedNet: recebido, potentialNet: recebido, receivableNet: 0, riskNet: 0,
  adjustmentNet: 0, feeAmount: recebido * 0.04, receivedCount: ativos, potentialCount: ativos, riskCount: 0, startedCount: 2, cancelledCount: 0,
  captureRatePercent: 100, churnRatePercent: 0, retentionRatePercent: 100, netCoveragePercent: 100 });
const visaoDasAssinaturas = async query => {
  const pontos = carteira(), mrr = pontos.reduce((t, p) => t + p.displayMrr, 0), recebido = pontos.reduce((t, p) => t + p.receivedNet, 0);
  return { generatedAt: agora.toISOString(), selectedMonth: query?.month || mes, range: query?.range || 'month', period: periodo(subscriptions.length, recebido),
    previousPeriod: periodo(subscriptions.length - 2, recebido * 0.8),
    current: { activeCount: subscriptions.length, overdueCount: 0, confirmedNetMrr: mrr, estimatedNetMrr: mrr, unpricedGrossMrr: 0, displayMrr: mrr,
      confirmationCoveragePercent: 100, netCoveragePercent: 100, activeWithoutConfirmedBilling: 0, divergenceCount: 0 },
    revenueSeries: [], baseBridge: { baseAtStart: subscriptions.length - 2, started: 2, cancelled: 0, atRisk: 0, activeAtEnd: subscriptions.length,
      healthyAtEnd: subscriptions.length, startedSubscriptionIds: [], cancelledSubscriptionIds: [], atRiskSubscriptionIds: [], undatedCancellationCount: 0,
      cancellationDateCoveragePercent: 100 },
    portfolio: pontos, coverage: { netCoveragePercent: 100, cancellationDateCoveragePercent: 100, orphanEventCount: 0, activeWithoutConfirmedBilling: 0 } };
};

// Comissões V2: séries de regra e de meta como o motor devolve (snake_case), inventadas para a clínica.
const revisao = (serie, campos) => ({ id: serie + '-r1', series_id: serie, revision_number: 1, enabled: true, effective_from: mes + '-01',
  application_mode: 'per_item', value_basis: 'original_price', unit_id: null, priority: 10, eligible_role: null, eligible_member_ids: [], targets: [],
  currency: 'BRL', timezone: 'America/Sao_Paulo', payload: {}, ...campos });
const alvo = (tipo, item) => ({ target_type: tipo, target_id: item.id, target_name: item.name });
const series = [
  ['procedimentos-faciais', 'Procedimentos faciais', { source_type: 'single_service', amount_mode: 'percent', rate_percent: '40',
    targets: ['Limpeza de pele', 'Hidratação facial', 'Massagem facial', 'Argiloterapia facial', 'Máscara facial hidratante'].map(n => alvo('service', services.find(x => x.name === n))) }],
  ['corpo-e-massagem', 'Corpo e massagem', { source_type: 'single_service', amount_mode: 'percent', rate_percent: '35',
    targets: ['Drenagem linfática', 'Massagem relaxante', 'Esfoliação corporal', 'Ritual relaxante'].map(n => alvo('service', services.find(x => x.name === n))) }],
  ['avaliacoes', 'Avaliações e retornos', { source_type: 'single_service', amount_mode: 'fixed', fixed_amount: '25', priority: 20,
    targets: ['Avaliação facial', 'Avaliação corporal', 'Retorno de avaliação'].map(n => alvo('service', services.find(x => x.name === n))) }],
  ['venda-produtos', 'Venda de cosméticos', { source_type: 'product_sale', amount_mode: 'percent', rate_percent: '10', value_basis: 'charged_amount' }],
  ['venda-planos', 'Venda de planos', { source_type: 'subscription_sale', amount_mode: 'fixed', fixed_amount: '30' }],
  ['sessoes-planos', 'Sessões dos planos', { source_type: 'subscription_covered', amount_mode: 'percent', rate_percent: '30' }],
].map(([code, name, campos]) => ({ id: 'serie-' + code, code, name, revisions: [revisao('serie-' + code, campos)], effectiveWindows: [] }));
const metas = [['meta-producao', 'Meta de produção do mês', { metric: 'production_value', period_scope: 'month', eligible_role: 'Barber',
  tiers: [{ threshold: '6000', rewardAmount: '200' }, { threshold: '9000', rewardAmount: '400' }] }],
  ['meta-planos', 'Planos vendidos', { metric: 'subscription_sales_value', period_scope: 'month', tiers: [{ threshold: '1500', rewardAmount: '120' }] }],
].map(([code, name, campos]) => ({ id: 'serie-' + code, code, name, revisions: [revisao('serie-' + code, campos)] }));
const acoesDeComissao = { commissionV2ListRuleSeries: { series }, commissionV2ListGoalSeries: { series: metas }, commissionV2ListPoolSettlements: { settlements: [] },
  commissionV2ListCarryover: { lots: [], reservations: [] }, commissionV2ListClosings: { closings: [] }, commissionV2ListLedger: { entries: [] },
  commissionV2ListUnmatched: { since: '', unmatchedCount: 0, sample: [] }, commissionV2ListInterunitPending: { entries: [] },
  commissionV2ListIncentiveSeries: { series: [] }, commissionV2ListIncentiveSettlements: { settlements: [] },
  commissionV2ListProductionTierSeries: { series: [] }, commissionV2ListProductionTierSettlements: { settlements: [] },
  commissionV2PreviewRule: { results: {}, binding: null } };
const papel = r => { const k = String(r || '').trim().replace(/\s+/g, ' ').toUpperCase(); return k === 'SALES EXECUTIVE' ? 'SALES' : ['CASHIER', 'CAIXA'].includes(k) ? 'ATTENDANT' : k; };

// Notificações: as automações do app do cliente da clínica, com textos da Clínica Ipê.
const automacao = (id, enabled, config, messageTemplate) => ({ id, enabled, config, messageTemplate, updatedAt: quando(18, '09:30') });
const estadoDasNotificacoes = () => ({
  automations: [
    automacao('agenda_communications', true, { mode: 'shadow', reminderMinutes: 1440, reviewDelayMinutes: 120,
      channels: { lifecycle: { app: true, push: true, whatsapp: true, email: true }, reminder: { app: true, push: true, whatsapp: true, email: true },
        late: { app: true, push: true, whatsapp: false }, review: { app: true, push: true, whatsapp: true } } }, ''),
    automacao('reminder', true, { reminderMinutes: 180 }, 'Seu horário de {servico} na Clínica Ipê é hoje às {hora}. Até já!'),
    automacao('review', true, { reviewDelayMinutes: 60 }, 'Como foi sua sessão de {servico}? Conte para a gente em poucos segundos.'),
    automacao('birthday', true, { discountPercent: 15 }, 'Feliz aniversário, {nome}! Você ganhou {desconto} de desconto em um procedimento este mês.'),
    automacao('inactive', true, { inactiveDays: 45, maxNudgesPerMonth: 1 }, 'Sentimos sua falta! Que tal agendar uma hidratação facial esta semana?'),
    automacao('incomplete', false, { intervalDays: 7, maxAttempts: 3 }, 'Complete seu cadastro para receber lembretes e ofertas da clínica.'),
  ],
  campaigns: [], logs: [], subsCount: 86, subscriptions: [], avisosDePlano: null,
});

// As rotas autenticadas por ação (/api/agenda-operational e afins): só leituras com resposta conhecida.
const acoesAutenticadas = {
  // Sem formulário de atendimento pendente nos horários e convites individuais desligados.
  '/api/attendance-forms-client loadAttendanceFormStatesForEvents': () => ({ success: true, result: { states: {}, moduleEnabled: false } }),
  '/api/agenda-operational getAgendaParticipantInvitationAutomation': () => ({ success: true,
    result: { success: true, settings: { mode: 'off' }, updatedAt: null, canManage: false } }),
};
const postAuthenticatedJson = async (url, corpo) => {
  const chave = url + ' ' + (corpo?.action || '');
  if (chave in acoesAutenticadas) return acoesAutenticadas[chave](corpo?.payload);
  console.error('ADAPTADOR AUSENTE: postAuthenticatedJson ' + chave);
  return { success: false, error: 'Operação indisponível: ' + chave };
};

const conhecidos = {
  postAuthenticatedJson,
  loadPushAdminState: async () => estadoDasNotificacoes(),
  runCommissionAdminAction: async acao => {
    if (acao in acoesDeComissao) return { success: true, ...acoesDeComissao[acao] };
    console.error('ADAPTADOR AUSENTE: runCommissionAdminAction ' + acao);
    return { success: false, error: 'Operação indisponível: ' + acao };
  },
  // Cópia da regra pura de lib/dataService (o módulo inteiro é trocado por adaptadores).
  commissionAudienceRoleMatchesMemberRole: (a, m) => { const k = papel(a); return !k || k === 'TODOS' || k === papel(m); },
  getSubscriptionAnalyticsOverview: visaoDasAssinaturas, getBillingConfigs: vazio,
  getWeatherData: async () => ({ temperature: 24, description: 'céu limpo', icon: '☀️', cityName: 'São Paulo' }),
  getFiscalSettings: nada, getBillingEvents: async () => billingEvents, getCommissionLedger: vazio, getFinancialPeriodKeys: vazio, getPaymentRecords: vazio,
  getEmitters: async () => [emitente], getEmittersStrict: async () => [emitente],
  listFiscalDocuments: async () => ({ documents: notas, nextCursor: null, hasMore: false, totalCount: notas.length, periodCoverage: { unitCount: 1, unassignedExcluded: false } }),
  listFiscalIntents: vazio,
  getFiscalNumberInvalidations: vazio,
  getFiscalDocument: async id => notas.find(n => n.id === id) || notas[0],
  listFiscalExternalDocuments: async () => ({ documents: recebidas, nextCursor: null, hasMore: false, totalCount: recebidas.length }),
  getFiscalEmissionQueue: async () => ({ protocolVersion: 1, generatedAt: agora.toISOString(), unitId: unidade.id,
    period: { month: mes, start: dia(1), end: dia(ultimoDia) },
    filters: { professionalId: null, paymentMethod: null, options: { professionals: profissionais.map(p => ({ id: p.id, name: p.name })), paymentMethods: ['pix', 'credit', 'debit', 'cash'] } },
    units: [{ id: unidade.id, name: unidade.name, hasCompany: true }],
    comandas: { rows: linhasDaFila, count: linhasDaFila.length, amount: linhasDaFila.reduce((t, r) => t + r.amount, 0), excludedCurrencyCount: 0, truncated: false, offset: 0, nextOffset: null },
    subscriptions: { rows: [], count: 0, amount: 0, nextCursor: null, hasMore: false },
    rejected: { documents: [], totalCount: 0, nextCursor: null }, focus: null, unavailable: [] }),
  getFiscalCatalog: async () => catalogo(),
  listFiscalAccountantLinks: vazio,
  // 14/12/2026: a venda da assinatura lê os interesses e as cobranças do assinante (listas vazias, sem rede).
  getSubscriptionInterests: vazio, getSubscriptionBillingEvents: vazio,
  getSubscriptionNoticeSettings: async () => ({ cancelamento: null, pausa: null }),
  previewComandaEmission: async id => {
    const linha = linhasDaFila.find(l => l.id === id) || linhasDaFila[0];
    const grupos = ['nfse', 'nfce'].map(docType => {
      const itens = linha.items.filter(x => (docType === 'nfse') === (x.type === 'service'));
      if (!itens.length) return null;
      const total = itens.reduce((t, x) => t + (x.type === 'service' ? services.find(s => s.id === x.itemId).price : products.find(p => p.id === x.itemId).sellPrice), 0);
      return { docType, fiscalMode: docType === 'nfse' ? 'nfsen' : 'nfce', status: 'draft', final: false, number: null, totalAmount: total,
        issTotal: docType === 'nfse' ? Math.round(total * 2) / 100 : null, currency: 'BRL',
        recipient: { name: linha.clientName, document: '•••.000.000-••', hasDocument: true, hasEmail: true },
        items: itens.map(x => ({ type: x.type, description: x.name, quantity: 1,
          totalPrice: x.type === 'service' ? services.find(s => s.id === x.itemId).price : products.find(p => p.id === x.itemId).sellPrice })) };
    }).filter(Boolean);
    return { previewHash: 'previa-' + id, existing: false, noFiscalRevenue: false, invoices: grupos, blocked: [] };
  },
  fetchAuthenticatedApi: async () => new Response(JSON.stringify({ success: true, result: {} }), { headers: { 'content-type': 'application/json' } }),
};
export const operacoes = new Proxy(conhecidos, { get(alvo, chave) {
  if (chave in alvo) return alvo[chave];
  if (typeof chave !== 'string') return undefined;
  return () => { console.error('ADAPTADOR AUSENTE: ' + chave); return Promise.reject(new Error('Operação indisponível: ' + chave)); };
} });
