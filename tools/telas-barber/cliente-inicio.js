// Roda antes do site público ser avaliado (é o primeiro import de app-cliente.jsx).
// 1) Liga o laboratório de dados fictícios do próprio PublicSite (?mock=1): por padrão, cliente logado com plano ativo,
//    histórico de atendimentos e créditos de indicação. Os parâmetros são os que o PublicSite documenta
//    (estadoInicialDoMockLab). Na rota, &conta=guest abre o app sem login e &eventos=<cenário> troca o histórico.
// 2) Troca o fetch pelas respostas de cliente.js.
// 3) Responde ao aviso de cookies como "recusado" (a opção mais restrita), para ele não cobrir a tela.
import { instalarRespostasFicticias } from './cliente.js';

const pedido = new URLSearchParams(location.hash.split('?')[1] || '');
const busca = new URLSearchParams({ mock: '1', mock_conta: pedido.get('conta') || 'active', mock_perfil: 'complete', mock_creditos: 'usable',
  mock_eventos: pedido.get('eventos') || 'history', mock_formularios: 'none' });
try { history.replaceState(null, '', location.pathname + '?' + busca + location.hash); } catch (erro) { console.error('URL do laboratório: ' + erro.message); }
try { localStorage.setItem('vinnx_cookie_consent', 'denied'); } catch {}
instalarRespostasFicticias();
