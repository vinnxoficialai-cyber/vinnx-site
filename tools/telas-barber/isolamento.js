// Adaptadores fictícios das telas do Book: nenhuma sessão, rede ou gravação. Cada leitura devolve dados inventados da
// Barbearia Ipê (os mesmos nomes de dados.js); uma operação sem adaptador falha de forma explícita e aparece no relatório
// da captura (capturar.mjs).
import { unidade, profissionais, services, products, subscriptionPlans, subscriptions } from './dados.js';

const canal = { on() { return this; }, subscribe() { return this; }, unsubscribe() {} };
const consultaVazia = {
  select() { return this; }, eq() { return this; }, in() { return this; }, order() { return this; }, gte() { return this; }, lte() { return this; },
  limit() { return this; }, maybeSingle() { return this; }, then(ok, erro) { return Promise.resolve({ data: [], error: null }).then(ok, erro); },
};
const semDado = async () => ({ data: null, error: null });
export const supabase = { channel: () => canal, removeChannel: () => {}, removeAllChannels: () => {}, getChannels: () => [], from: () => consultaVazia,
  rpc: () => consultaVazia, schema() { return this; },
  realtime: { setAuth() {}, connect() {}, disconnect() {} },
  storage: { from: () => ({ upload: semDado, remove: semDado, getPublicUrl: () => ({ data: { publicUrl: '' } }), createSignedUrl: semDado }) },
  functions: { invoke: semDado },
  auth: { getSession: async () => ({ data: { session: null }, error: null }), getUser: async () => ({ data: { user: null }, error: null }),
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }), signOut: semDado, refreshSession: async () => ({ data: { session: null }, error: null }),
    setSession: semDado, startAutoRefresh() {}, stopAutoRefresh() {} } };
export const supabaseUrl = '', supabaseAnonKey = '', isSupabaseConfigured = false, supabaseConfigError = '';
export const isBookStagingClient = () => false;
export const currentTenantId = () => null;
export const currentTenantSlug = async () => 'barbearia-ipe', currentSessionContext = async () => null;
export const currentTenantInfo = async () => ({ slug: 'barbearia-ipe', status: 'active', subscription: null });
export const tenantRefForRequest = () => '', withTenantHeader = init => init;

const agora = new Date();
const mes = agora.getFullYear() + '-' + String(agora.getMonth() + 1).padStart(2, '0');
const dia = d => mes + '-' + String(d).padStart(2, '0');
const quando = (d, h = '10:00') => dia(d) + 'T' + h + ':00-03:00';
const ultimoDia = new Date(agora.getFullYear(), agora.getMonth() + 1, 0).getDate();
const vazio = async () => [];
const nada = async () => null;

export const emitente = { id: 'emitente-ipe', name: 'Barbearia Ipê Ltda', cnpj: '12345678000190', unitId: unidade.id, active: true,
  nfseModality: 'nfsen', municipio: 'São Paulo', uf: 'SP', regime: 'simples_nacional' };

// Notas emitidas no mês (dados inventados).
const notas = [
  [184, 'nfse', 'nfsen', 'authorized', 'Bruno Pires', 55, 18, 0],
  [183, 'nfce', 'nfce', 'authorized', 'Otávio Nunes', 45, 11, 1],
  [182, 'nfse', 'nfsen', 'authorized', 'Samuel Dias', 90, 6, 0],
  [181, 'nfse', 'nfsen', 'cancelled', 'Lucas Reis', 65, 8, 1],
  [180, 'nfse', 'nfsen', 'authorized', 'Pedro Lima', 60, 4, 2],
  [179, 'nfce', 'nfce', 'authorized', 'Hugo Moura', 42, 3, 0],
].map(([number, docType, fiscalMode, status, clientName, totalAmount, d, p], i) => ({
  id: 'nota-' + number, unitId: unidade.id, emitterId: emitente.id, emitterName: emitente.name, clientName,
  clientEmail: clientName.toLowerCase().replace(/[^a-z]+/g, '.') + '@exemplo.com', number: String(number), series: docType === 'nfce' ? '1' : '900',
  docType, fiscalMode, status, totalAmount, issTotal: docType === 'nfse' ? Math.round(totalAmount * 2) / 100 : 0,
  authorizationDate: quando(d, '18:2' + i), createdAt: quando(d, '18:1' + i), fiscalSupersededAt: null, comandaId: 'comanda-' + i,
  subscriptionId: null, appointmentId: null, professionalName: profissionais[p].name, rejectionReason: null,
  cancellationReason: status === 'cancelled' ? 'Cliente pediu a nota em outro CPF.' : null, currency: 'BRL',
}));

const linhasDaFila = [
  ['Daniel Rocha', 0, [['service', 0], ['product', 1]], 'credit'],
  ['Pedro Lima', 1, [['service', 6]], 'pix'],
  ['Tomás Reis', 0, [['product', 1]], 'cash'],
  ['André Prado', 1, [['service', 22]], 'debit'],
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
    reviewedAt: i < 9 ? quando(2) : null, reviewedBy: i < 9 ? 'Equipe da barbearia' : null, scope: 'item', unitOverride: null, sharedUnits: 1,
    invoiced: { count: [6, 4, 5, 3, 2, 1, 2, 1, 0, 0, 0, 0][i], lastAt: i < 8 ? quando(18) : null },
    suggestion: null, assessments: avaliado('nfsen') })),
  products: products.map((p, i) => ({ id: p.id, kind: 'product', name: p.name, category: p.category, active: true,
    fiscal: { ncm: p.ncm, cfop: '5102', fiscalOrigin: '0', icmsCst: null, icmsCsosn: '102', pisCst: '49', cofinsCst: '49' },
    reviewedAt: quando(2), reviewedBy: 'Equipe da barbearia', scope: 'item', unitOverride: null, sharedUnits: 1,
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
  xml_sha256: null, storage_path: null, events: [], local_invoice_id: null, imported_by: 'Equipe da barbearia', imported_at: quando(d, '11:00'),
  attributed_by: 'Equipe da barbearia', attributed_at: quando(d, '11:00'), attribution_history: [], updated_at: quando(d, '11:00'), emitter_name: fornecedor,
}));

const conhecidos = {
  getFiscalSettings: nada,
  // As cobranças das assinaturas recebidas no mês só entram no painel (30/11): as telas fiscais e financeiras de antes
  // continuam com os números com que foram capturadas.
  getBillingEvents: async () => !location.hash.startsWith('#/painel') ? [] : subscriptions.map((s, i) => ({ id: 'cobranca-' + i,
    subscriptionId: s.id, clientId: s.clientId, status: 'RECEIVED', event: 'PAYMENT_RECEIVED', amount: s.price,
    netValue: Math.round(s.price * 0.97 * 100) / 100, billingType: s.paymentMethod === 'credit' ? 'CREDIT_CARD' : 'PIX',
    paymentDate: dia(Math.min(s.paymentDay, agora.getDate())), createdAt: quando(Math.min(s.paymentDay, agora.getDate())), currency: 'BRL', unitId: unidade.id })), getCommissionLedger: vazio, getFinancialPeriodKeys: vazio, getPaymentRecords: vazio,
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
// 30/11/2026: as telas de benefícios (comissões, notificações, planos e painel).
// Regras de comissão V2 vigentes desde três meses atrás, como o motor devolve (snake_case, números em texto).
const desde = (() => { const d = new Date(agora.getFullYear(), agora.getMonth() - 3, 1); return d.toISOString().slice(0, 10); })();
const revisao = (fonte, modo, valor, base, extra = {}) => ({ id: 'revisao-' + fonte + '-' + valor, revision_number: 1, enabled: true, effective_from: desde,
  source_type: fonte, application_mode: 'per_execution', amount_mode: modo, rate_percent: modo === 'percent' ? valor.toFixed(6) : null,
  fixed_amount: modo === 'fixed' ? valor.toFixed(2) : null, value_basis: base, unit_id: null, priority: 0, eligible_role: null,
  eligible_member_ids: [], targets: [], currency: 'BRL', ...extra });
const seriesDeRegra = [
  ['Serviços avulsos', revisao('single_service', 'percent', 50, 'original_price')],
  ['Caio Monteiro · serviços', revisao('single_service', 'percent', 55, 'original_price', { priority: 10, eligible_member_ids: [profissionais[0].id] })],
  ['Venda de produtos', revisao('product_sale', 'percent', 10, 'original_less_direct_cost')],
  ['Venda de assinatura', revisao('subscription_sale', 'fixed', 20, 'original_price', { targets: subscriptionPlans.map(p => ({ target_type: 'subscription_plan', target_id: p.id })) })],
  ['Atendimento de assinante', revisao('subscription_covered', 'percent', 40, 'original_price')],
  ['Barba com toalha quente', revisao('single_service', 'fixed', 25, 'original_price', { priority: 5, targets: [{ target_type: 'service', target_id: services[5].id }] })],
].map(([name, rev], i) => ({ id: 'serie-regra-' + i, code: 'regra-' + i, name, revisions: [rev], effectiveWindows: [] }));
const seriesDeMeta = [['Meta de produção do mês', 'production_value', [[4000, 150], [6000, 300]]], ['Clube do Corte vendido', 'subscription_sales_value', [[500, 80]]]]
  .map(([name, metric, faixas], i) => ({ id: 'serie-meta-' + i, code: 'meta-' + i, name, revisions: [{ id: 'revisao-meta-' + i, revision_number: 1, enabled: true,
    effective_from: desde, metric, period_scope: 'month', eligible_role: 'Barber', currency: 'BRL',
    tiers: faixas.map(([threshold, rewardAmount]) => ({ threshold, rewardAmount, rewardType: 'fixed_bonus' })) }] }));
const respostasDeComissao = { commissionV2ListRuleSeries: { series: seriesDeRegra }, commissionV2ListGoalSeries: { series: seriesDeMeta } };
const vazioDeComissao = { success: true, series: [], settlements: [], lots: [], reservations: [], closings: [], entries: [], since: '', unmatchedCount: 0, sample: [] };

// Automações de aviso ao cliente (a ordem é a da tela).
const automacoes = [
  ['agenda_communications', true, { mode: 'live', reminderMinutes: 120, reviewDelayMinutes: 60, channels: {
    lifecycle: { app: true, push: true, whatsapp: true, email: true }, reminder: { app: true, push: true, whatsapp: true, email: false },
    late: { app: true, push: true, whatsapp: false }, review: { app: true, push: true, whatsapp: true } } }, ''],
  ['reminder', true, { reminderMinutes: 60 }, 'Seu horário de {servico} é hoje às {hora}. Te esperamos na Barbearia Ipê!'],
  ['review', true, { reviewDelayMinutes: 30 }, 'Como foi o seu {servico}? Conta pra gente em 10 segundos.'],
  ['birthday', true, { discountPercent: 20 }, 'Feliz aniversário, {nome}! Seu presente: {desconto} de desconto no próximo corte.'],
  ['inactive', true, { inactiveDays: 30, maxNudgesPerMonth: 2 }, 'Faz tempo que você não aparece. Bora dar um trato no visual?'],
  ['incomplete', false, { intervalDays: 7, maxAttempts: 3 }, 'Complete seu cadastro e receba avisos do seu horário.'],
].map(([id, enabled, config, messageTemplate]) => ({ id, enabled, config, messageTemplate, updatedAt: quando(20) }));

// O resumo das assinaturas que a página de planos lê (MRR e participação de cada plano).
const visaoDasAssinaturas = () => {
  const pontos = subscriptionPlans.map(p => { const ativos = subscriptions.filter(s => s.planId === p.id).length; return { planId: p.id, planName: p.name, activeCount: ativos, displayMrr: ativos * p.price }; });
  const mrr = pontos.reduce((t, p) => t + p.displayMrr, 0);
  return { month: mes, currency: 'BRL', current: { activeCount: subscriptions.length, displayMrr: mrr, mrr },
    portfolio: pontos.map(p => ({ ...p, sharePercent: mrr ? Math.round(p.displayMrr / mrr * 1000) / 10 : 0 })) };
};
Object.assign(conhecidos, {
  getWeatherData: nada, getBillingConfigs: vazio, getSubscriptionNoticeSettings: async () => ({ cancelamento: null, pausa: null }),
  // 14/12/2026: a venda da assinatura lê os interesses e as cobranças do assinante (listas vazias, sem rede).
  getSubscriptionInterests: vazio, getSubscriptionBillingEvents: vazio,
  // Leituras de contadores do menu (badges): sem pendência na demonstração.
  postAuthenticatedJson: async () => ({ success: true }),
  // Sem o resumo oficial do servidor, o app do profissional calcula pelo que tem na tela (o caminho que ele já tem).
  getBarberDashboardSummary: async () => { throw new Error('Resumo oficial fora da demonstração.'); },
  normalizeCommissionAudienceRoleKey: role => { const k = String(role || '').trim().replace(/\s+/g, ' ').toUpperCase(); return k === 'SALES EXECUTIVE' ? 'SALES' : ['CASHIER', 'CAIXA'].includes(k) ? 'ATTENDANT' : k; },
  commissionAudienceRoleMatchesMemberRole: (audiencia, papel) => { const n = conhecidos.normalizeCommissionAudienceRoleKey; const a = n(audiencia); return !a || a === 'TODOS' || a === n(papel); },
  runCommissionAdminAction: async action => ({ ...vazioDeComissao, ...(respostasDeComissao[action] || {}) }),
  loadPushAdminState: async () => ({ automations: automacoes.map(a => ({ ...a })), campaigns: [], logs: [], subsCount: 42, subscriptions: [], avisosDePlano: null }),
  getSubscriptionAnalyticsOverview: async () => visaoDasAssinaturas(),
});

export const operacoes = new Proxy(conhecidos, { get(alvo, chave) {
  if (chave in alvo) return alvo[chave];
  if (typeof chave !== 'string') return undefined;
  return () => { console.error('ADAPTADOR AUSENTE: ' + chave); return Promise.reject(new Error('Operação indisponível: ' + chave)); };
} });
