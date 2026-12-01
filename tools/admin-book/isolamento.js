// Adaptadores de leitura para a consulta pública. Nenhuma sessão, assinatura ou transporte.
const indisponivel = () => { throw new Error('Esta operação não está disponível na demonstração.'); };
const canal = { on() { return this; }, subscribe() { return this; }, unsubscribe() {} };
const consultaVazia = {
  select() { return this; }, eq() { return this; }, in() { return this; }, order() { return this; },
  limit() { return this; }, then(ok, erro) { return Promise.resolve({data:[],error:null}).then(ok,erro); },
};
export const supabase = { channel:()=>canal, removeChannel:()=>{}, from(tabela) {
  if(tabela==='store_settings')return consultaVazia;
  return indisponivel();
}};
export const supabaseUrl='',supabaseAnonKey='',isSupabaseConfigured=false,supabaseConfigError='';
export const isBookStagingClient=()=>false;
export const currentTenantId=()=>null;
export const consultaIndisponivel = indisponivel;
const vazio = async () => [];
const semConfig = async () => null;
const conhecidos = {
  runCommissionAdminAction:async acao=>{
    if(acao!=='commissionV2PreviewRule')return indisponivel();
    return {success:true,results:{},binding:null};
  },
  searchClients:vazio, getFiscalSettings:semConfig, loadAttendanceFormStatesForEvents:vazio,
  isBookComandaPaymentPending:()=>false, getAgendaParticipantInvitationAutomation:semConfig,
  getServicePricing:semConfig, recordAgendaOperationalAudit:async()=>{},
};
// Os módulos de comando chegam apenas se o Book mudar a sua interface de consulta.
// Uma chamada sem implementação falha de forma explícita, sem confirmação fictícia.
export const operacoes = new Proxy(conhecidos, {get(alvo,chave) {return alvo[chave]??(()=>{throw new Error('Operação indisponível na demonstração: '+String(chave));});}});
