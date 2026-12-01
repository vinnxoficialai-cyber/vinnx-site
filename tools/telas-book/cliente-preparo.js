// O app do cliente da Clínica Ipê sem rede: as rotas públicas do Book (/api/public-*) respondem com dados inventados.
// Carrega antes do PublicSite (primeiro import de cliente.jsx), porque o site lê a URL e o armazenamento ao iniciar.
import { unidade, profissionais, services, products, subscriptionPlans } from './dados.js';

const slug = 'clinica-ipe';
if (!location.hash.startsWith('#/site')) location.hash = '#/site?t=' + slug;
try { sessionStorage.setItem('vinnx_ps_tenant', slug); } catch {}

// Imagens montadas pelo gerador (gerar.mjs): a foto da sala da clínica e quatro recortes dela.
const imagens = __TELAS_IMAGENS__;
// Marca inventada da Clínica Ipê: uma folha e o nome, em branco, para o topo do app.
const logo = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="120" viewBox="0 0 400 120">'
  + '<path d="M34 92C34 52 58 26 96 22c2 40-22 66-62 70z" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><path d="M38 88 82 40" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'
  + '<text x="112" y="64" fill="#fff" font-family="Georgia, serif" font-size="40">Clínica Ipê</text>'
  + '<text x="114" y="92" fill="#fff" fill-opacity=".8" font-family="Arial, sans-serif" font-size="15" letter-spacing="4">ESTÉTICA E BEM-ESTAR</text></svg>');
const loja = {
  'loading.logo': logo, 'hero.logo': logo, 'hero.show_logo': 'true', 'hero.bg_image': imagens.fundo, 'hero.overlay_color': 'rgba(38, 50, 34, 0.62)',
  'hero.title': 'Clínica Ipê', 'hero.subtitle': 'Estética facial, corporal e bem-estar.',
  'store.name': 'Clínica Ipê', 'terminology.segment': 'clinic', 'region.country': 'BR', 'finance.currency': 'BRL',
  'theme.appearance': 'dark', 'theme.bg_color': '#3F5139', 'theme.primary_color': '#A9BC9F', 'theme.accent_color': '#A9BC9F',
  'navbar.default_tab': 'agendar', 'booking.show_prices': 'true', 'booking.show_duration': 'true', 'review.enabled': 'true',
  'review.show_badge': 'true', 'auth.client_login_methods': 'email', 'auth.client_primary_identifier': 'email', 'auth.signup_mode': 'complete',
  'auth.google_login_enabled': 'false', 'auth.public_signup_enabled': 'true', 'auth.require_name': 'true', 'auth.require_email': 'true',
  'auth.require_password': 'true', 'auth.require_phone': 'false', 'branding.show_powered_by': 'true', 'pwa.install_prompt_enabled': 'false',
};
const unidadePublica = { ...unidade, address: 'Rua das Paineiras, 120 · Jardim Ipê', city: 'São Paulo', state: 'SP', phone: '(11) 4000-1234' };
const servicosPublicos = services.slice(0, 12);
// O que cada profissional atende (o app filtra os procedimentos pela profissional escolhida).
const atende = [[0, 1, 3, 5, 6, 9, 10, 11], [1, 2, 4, 5, 7, 8], [2, 4, 6, 7, 8, 11]];
const barbers = profissionais.map((p, i) => ({ id: p.id, name: p.name, active: true, role: 'Barber', unitIds: [unidade.id], bookingUnitIds: [unidade.id],
  specialty: ['Estética facial', 'Terapias corporais', 'Massoterapia'][i], avatar: '',
  serviceIdsByUnit: { [unidade.id]: atende[i].map(n => servicosPublicos[n].id) } }));
// O feed da clínica: quatro publicações inventadas, com as fotos recortadas da sala.
const dias = n => new Date(Date.now() - n * 86400000).toISOString();
const servico = nome => services.find(s => s.name === nome);
const publicacao = (id, fotos, caption, category, nomeServico, indiceProfissional, aspecto, dia) => ({
  id, source: 'manual', type: fotos.length > 1 ? 'carousel' : 'image', status: 'published', caption, shortCaption: caption.split('\n')[0],
  displayAspect: aspecto, category, ctaLabel: 'Agendar', ctaType: 'schedule', pinned: id === 'feed-1', aiEnabled: false, aiConfidence: 1, aiTags: [],
  publishedAt: dias(dia), createdAt: dias(dia),
  media: fotos.map((f, i) => ({ id: id + '-m' + i, postId: id, mediaType: 'image', url: imagens.fotos[f], width: 720, height: 900, position: i })),
  mapping: { id: id + '-map', postId: id, serviceId: servico(nomeServico).id, serviceIds: [servico(nomeServico).id], barberId: profissionais[indiceProfissional].id,
    barberIds: [profissionais[indiceProfissional].id], unitId: unidade.id, unitIds: [unidade.id], confidence: 1, source: 'manual' },
});
const feedPosts = [
  publicacao('feed-1', [2, 0], 'Drenagem linfática com horários livres nesta semana.\nSessões de 60 minutos com a Bia, na cabine 2.', 'corpo', 'Drenagem linfática', 1, 'portrait', 1),
  publicacao('feed-2', [1], 'A dupla do pós-limpeza: sérum hidratante e protetor FPS 50.\nPergunte na recepção como usar em casa.', 'dicas', 'Limpeza de pele', 0, 'portrait', 3),
  publicacao('feed-3', [0], 'Cada detalhe da cabine pensado para o seu descanso.', 'ambiente', 'Massagem relaxante', 2, 'portrait', 5),
  publicacao('feed-4', [3], 'Hidratação facial: 40 minutos para a pele respirar.', 'rosto', 'Hidratação facial', 0, 'portrait', 8),
];
const dadosDaAgenda = () => ({
  success: true, legalSupplier: null, units: [unidadePublica], barbers, services: servicosPublicos, plans: subscriptionPlans,
  availabilityEvents: [], bookingConfig: { slotInterval: 30, bufferMinutes: 0, allowServiceDistribution: false }, referralGoals: [],
  feedPosts, professionalReviews: barbers.map((b, i) => ({ barberId: b.id, professionalId: b.id, average: [4.9, 4.8, 5][i], count: [38, 27, 19][i] })),
});
const disponibilidade = () => ({ schedules: profissionais.flatMap(p => Array.from({ length: 7 }, (_, dayOfWeek) => ({ id: p.id + '-' + dayOfWeek, memberId: p.id,
  barberId: p.id, unitId: unidade.id, dayOfWeek, startTime: '08:00', endTime: '19:00', isOff: dayOfWeek === 0 }))), exceptions: [] });
const rotas = {
  '/api/public-store-settings': () => ({ success: true, settings: Object.entries({ ...loja, ...(window.__telasLoja || {}) }).map(([key, value]) => ({ key, value })) }),
  '/api/public-booking-data': dadosDaAgenda,
  '/api/public-availability': disponibilidade,
  '/api/public-client-manifest': () => ({ name: 'Clínica Ipê', short_name: 'Clínica Ipê', icons: [] }),
  '/api/manifest': () => ({ name: 'Clínica Ipê', short_name: 'Clínica Ipê', icons: [] }),
  // Telemetria de desempenho do site: aceita e descarta (nada é enviado).
  '/api/public-performance-metrics': () => ({ success: true }),
};
// /api/public-client-account recebe { action, payload }: só as leituras que as telas usam.
const acoesDaConta = {
  quoteServiceListPrices: ({ serviceIds = [] } = {}) => ({ success: true, prices: serviceIds.map(id => ({ serviceId: id, price: services.find(s => s.id === id)?.price ?? 0 })) }),
};
rotas['/api/public-client-account'] = corpo => acoesDaConta[corpo.action]?.(corpo.payload);
const original = window.fetch.bind(window);
window.fetch = async (entrada, init) => {
  const url = typeof entrada === 'string' ? entrada : entrada?.url || String(entrada);
  if (url.startsWith('data:') || url.startsWith('blob:')) return original(entrada, init);
  const caminho = url.replace(/^[a-z]+:\/\/[^/]*/i, '').split('?')[0];
  let corpo = {};
  try { corpo = JSON.parse(init?.body || '{}') || {}; } catch {}
  const resposta = caminho in rotas ? rotas[caminho](corpo) : undefined;
  if (resposta !== undefined) return new Response(JSON.stringify(resposta), { status: 200, headers: { 'content-type': 'application/json' } });
  const acao = corpo.action || '';
  console.error('ADAPTADOR AUSENTE: fetch ' + caminho + (acao ? ' ' + acao : ''));
  return new Response(JSON.stringify({ success: false, error: 'indisponivel' }), { status: 503, headers: { 'content-type': 'application/json' } });
};
export { products };
