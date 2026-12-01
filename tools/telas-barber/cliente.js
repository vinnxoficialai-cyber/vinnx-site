// 30/11/2026: o app do cliente da Barbearia Ipê (pages/PublicSite.tsx) sem servidor. O site público lê tudo por fetch
// (/api/public-*); aqui cada rota responde com os mesmos dados inventados de dados.js, e nada sai da página.
// As fotos do feed são recortes da foto de ambiente do próprio site (public/produtos/ambiente-barbearia.webp),
// embutidas no build por gerar.mjs (__FOTOS__).
import { unidade, profissionais, services, subscriptionPlans } from './dados.js';

const fotos = typeof __FOTOS__ === 'object' ? __FOTOS__ : {};
const agora = new Date();
const diasAtras = (n, h = 18) => { const d = new Date(agora); d.setDate(d.getDate() - n); d.setHours(h, 20, 0, 0); return d.toISOString(); };

const unidadePublica = { id: unidade.id, name: unidade.name, tradeName: unidade.name, address: 'Rua das Paineiras', number: '240',
  complement: '', district: 'Vila Ipê', city: 'São Paulo', state: 'SP', zip: '', country: 'BR', phone: '(11) 3000-0240', status: 'active',
  timezone: 'America/Sao_Paulo', legalSupplier: null };
const idsDosServicos = services.map(s => s.id);
// Sem fotos de pessoas: cada barbeiro tem um avatar com as iniciais (SVG).
const iniciais = (nome, cor) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160">'
  + '<rect width="160" height="160" fill="' + cor + '"/><text x="80" y="98" text-anchor="middle" font-family="Arial,sans-serif" font-size="56" font-weight="700" fill="#fff">'
  + nome.split(' ').map(parte => parte[0]).join('') + '</text></svg>');
const barbeiros = profissionais.map((p, i) => ({ id: p.id, teamMemberId: 'equipe-' + i, teamMemberIds: ['equipe-' + i], name: p.name,
  avatar: iniciais(p.name, ['#1F6B45', '#2F4F6B', '#6B4A2F'][i]), role: 'BARBER', unitIds: [unidade.id], bookingUnitIds: [unidade.id], serviceIdsByUnit: { [unidade.id]: idsDosServicos },
  agendaPositionByUnit: { [unidade.id]: i + 1 } }));
const servicosPublicos = services.map(s => ({ id: s.id, name: s.name, description: s.description, translations: {}, image: null, price: s.price,
  duration: s.duration, category: s.category, categories: s.categories, active: true, unitId: null, unitScope: 'all', allowedUnitIds: [],
  unitDurations: {}, allowsOnlineBooking: true, priceVaries: false, paymentRequirement: 'inherit', depositValue: null, sharedSessionPrice: null }));
const planosPublicos = subscriptionPlans.map(p => ({ ...p, fiscalComposition: undefined }));

const servicoPorNome = nome => services.find(s => s.name === nome) || services[0];
const post = (id, foto, aspecto, categoria, curta, texto, servico, barbeiro, dias, extra = {}) => ({
  id, source: 'manual', instagramMediaId: null, type: 'image', status: 'published', caption: curta + '\n' + texto, shortCaption: curta,
  translations: {}, permalink: null, mediaUrl: fotos[foto] || null, thumbnailUrl: null, displayAspect: aspecto, category: categoria,
  ctaLabel: null, ctaType: 'schedule', pinned: false, aiEnabled: false, aiConfidence: 1, aiTags: [], publishedAt: diasAtras(dias),
  createdAt: diasAtras(dias), updatedAt: diasAtras(dias),
  media: [{ id: id + '-midia', postId: id, mediaType: 'image', url: fotos[foto] || '', width: 900, height: 1200, position: 0 }],
  mapping: { id: id + '-mapa', postId: id, serviceId: servicoPorNome(servico).id, serviceIds: [servicoPorNome(servico).id],
    barberId: profissionais[barbeiro].id, barberIds: [profissionais[barbeiro].id], unitId: unidade.id, unitIds: [unidade.id], confidence: 1, source: 'manual' },
  ...extra,
});
const postsDoFeed = [
  post('post-degrade', 'feed-cadeira', 'portrait', 'corte', 'Degradê na régua, do jeito que você pediu',
    'A cadeira do Caio está com horários livres à tarde. Toque em agendar e escolha o seu.', 'Corte degradê', 0, 1, { pinned: true }),
  post('post-barba', 'feed-bancada', 'square', 'barba', 'Barba com toalha quente e navalha',
    'Preparo com toalha quente, contorno na navalha e balm para finalizar.', 'Barba com toalha quente', 1, 3),
  post('post-espaco', 'feed-espaco', 'classic', 'ambiente', 'O espaço novo da Ipê está pronto',
    'Mais luz, mais cadeiras e o mesmo cuidado. Vem conhecer.', 'Corte e barba', 2, 6),
  post('post-combo', 'feed-cadeira', 'square', 'combo', 'Semana do corte e barba',
    'Combine os dois no mesmo horário e saia pronto para a semana.', 'Corte e barba', 0, 9),
];
const avaliacoes = profissionais.map((p, i) => ({ barberId: p.id, averageRating: [4.9, 4.8, 5][i], totalCount: [128, 96, 74][i],
  comments: [{ id: 'avaliacao-' + i, rating: 5, comment: ['Melhor degradê da região.', 'Barba impecável, atendimento pontual.', 'Ótimo com crianças, recomendo.'][i],
    clientName: ['Pedro L.', 'Tomás R.', 'André P.'][i], createdAt: diasAtras(2 + i) }] }));

const dadosDoAgendamento = { success: true, legalSupplier: null, units: [unidadePublica], barbers: barbeiros, services: servicosPublicos,
  plans: planosPublicos, availabilityEvents: [], referralGoals: [], feedPosts: postsDoFeed, professionalReviews: avaliacoes,
  bookingConfig: { slotInterval: 30, bufferMinutes: 0, publicBooking: { enabled: true, allowNoPreference: true, maxAdvanceDays: 30 },
    attendanceForms: { active: false, reusable: true } } };
const expedientes = { success: true, exceptions: [], schedules: profissionais.flatMap((p, i) => Array.from({ length: 7 }, (_, dayOfWeek) => ({
  unitId: unidade.id, memberId: p.id, teamMemberId: 'equipe-' + i, dayOfWeek, startTime: '09:00', endTime: '19:00', breakStart: '12:00',
  breakEnd: '13:00', isOff: dayOfWeek === 0 }))) };

// A marca inventada da Ipê: um selo simples em SVG.
const logo = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><circle cx="120" cy="120" r="112" fill="none" stroke="#fff" stroke-width="6"/>'
  + '<circle cx="120" cy="120" r="96" fill="none" stroke="#00BF62" stroke-width="3"/><text x="120" y="132" text-anchor="middle" font-family="Georgia,serif" font-size="74" font-weight="700" fill="#fff">IPÊ</text>'
  + '<text x="120" y="172" text-anchor="middle" font-family="Arial,sans-serif" font-size="19" letter-spacing="6" fill="#fff">BARBEARIA</text></svg>');
// A aparência da loja: escura, com o verde do Barber e a foto do espaço no topo.
const configuracoes = { 'theme.appearance': 'dark', 'theme.bg_color': '#0B0B0B', 'theme.primary_color': '#00BF62', 'theme.accent_color': '#00BF62',
  'theme.btn_bg_color': '#00BF62', 'theme.btn_text_color': '#FFFFFF', 'hero.bg_image': fotos.capa || '', 'hero.show_logo': 'true', 'hero.logo': logo, 'loading.logo': logo,
  'loading.duration': '300', 'pwa.install_prompt_enabled': 'false', 'review.enabled': 'true', 'region.country': 'BR', 'finance.currency': 'BRL',
  'terminology.segment': 'barbershop', 'branding.show_powered_by': 'false',
  // Entrada do cliente pelo celular, com o código pelo WhatsApp.
  'auth.client_login_methods': 'phone', 'auth.otp_channels': 'whatsapp', 'auth.signup_mode': 'simplified' };

const respostas = {
  '/api/public-store-settings': () => ({ success: true, settings: Object.entries(configuracoes).map(([key, value]) => ({ key, value })) }),
  '/api/public-booking-data': () => dadosDoAgendamento,
  '/api/public-availability': () => expedientes,
};
// Rotas que só registram (métricas, consentimento) ou que o laboratório de dados fictícios já cobre: respondem "ok".
const soRegistro = /\/api\/(public-performance-metrics|public-cookie-consent|public-client-account|attendance-forms-public|public-google-calendar|asaas-public|manifest|favicon)/;

export function instalarRespostasFicticias() {
  const original = window.fetch.bind(window);
  window.fetch = async (entrada, opcoes) => {
    const endereco = typeof entrada === 'string' ? entrada : entrada?.url || String(entrada);
    if (/^(data|blob):/.test(endereco)) return original(entrada, opcoes);
    const caminho = endereco.replace(/^[a-z]+:\/\/[^/]*/i, '').replace(/^\/[A-Z]:/i, '').split('?')[0];
    const corpo = respostas[caminho] ? respostas[caminho]() : soRegistro.test(caminho) ? { success: true } : null;
    if (!corpo) {
      console.error('ROTA SEM RESPOSTA FICTÍCIA: ' + caminho);
      return new Response(JSON.stringify({ success: false, error: 'Fora da demonstração.' }), { status: 503, headers: { 'content-type': 'application/json' } });
    }
    return new Response(JSON.stringify(corpo), { status: 200, headers: { 'content-type': 'application/json' } });
  };
}
