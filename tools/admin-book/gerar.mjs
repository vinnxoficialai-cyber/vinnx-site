import { createHash } from 'node:crypto';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const pasta = dirname(fileURLToPath(import.meta.url));
const site = resolve(pasta, '../..');
const produto = resolve(process.argv[2] || join(site, '../vinnxbook'));
const destino = join(site,'public/produtos/admin-book');
const virtual = join(produto, '__vitrine_book__/fontes').replaceAll('\\','/');
const modulo = nome => virtual+'/'+nome;
const fontes = new Set(['app.jsx','dados.js','isolamento.js','visual.css']);
const hooks = new Set(['AppDataContext','UnitContext','useFilteredData','usePermissions','useStoreCustomization','useAgendaPublicInfoSettings','useAttendanceFormsModuleEnabled']);
const transporte = new Set(['supabase','client-boundary','tenantClaim']);
// Apenas dependências de escrita/IO do produto. A lógica de apresentação das duas páginas é original.
const operacoes = new Set(['dataService','storage','commissionAdminApiClient','bookCommercialDocumentsClient','servicePricingClient','attendanceFormsClient','agendaOperationalClient','agendaReservationClient','agendaEditorSave','agendaParticipantInvitationClient']);
const omitidos = new Set(['BookReceivableRefundModal','BookPreAppointmentPaymentModal','ComandaOperationalModals','CreateSubscriptionInlineView','DocumentoAtendimento','AgendaReservationDraftEditor','ServicePricingEditor']);
const identificador = p => basename(p).replace(/\.[jt]sx?$/,'');
const rede = '\0book:operacoes';
const ausente = '\0book:componentes-de-edicao';
const plugin = {
  name:'vitrine-book-somente-leitura', enforce:'pre',
  resolveId(id,from){
    if (id === './adminTheme' && from?.replaceAll('\\','/').endsWith('/lib/adminClinicalTheme.ts')) {
      return modulo('paleta.js');
    }
    if(id==='demo:sincronizar-tela')return modulo('sincronizar-tela.js');
    if(id.startsWith(virtual+'/'))return id;
    if(from?.startsWith(virtual+'/') && id.startsWith('./')){
      const nome=id.slice(2), arquivo=fontes.has(nome)?nome:nome+'.js';
      if(fontes.has(arquivo))return modulo(arquivo);
    }
    const nome=identificador(id);
    if(hooks.has(nome))return modulo('dados.js');
    if(transporte.has(nome))return modulo('isolamento.js');
    if(operacoes.has(nome))return rede;
    if(omitidos.has(nome))return ausente;
  },
  async load(id){
    if(id===modulo('sincronizar-tela.js'))return readFile(join(pasta,'../admin-compartilhado/sincronizar-tela.js'),'utf8');
    if(id.startsWith(virtual+'/'))return readFile(join(pasta,basename(id)),'utf8');
    if(id===rede)return {code:"export {operacoes as adaptadores} from '"+modulo('isolamento.js')+"'",syntheticNamedExports:'adaptadores'};
    if(id===ausente)return {code:'export const componentes=new Proxy({}, {get(){return ()=>null}});',syntheticNamedExports:'componentes'};
  },
  transform(code,id){
    if(!id.replaceAll('\\','/').endsWith('/pages/Agenda.tsx'))return;
    // O laboratório original reconhece o evento fictício e exibe um aviso de edição.
    // A vitrine abre a consulta desse evento em um Modal oficial, somente leitura.
    const aviso=/toast\.info\('Evento de teste',\s*'Este card é do mock visual[^']*'\);/g;
    if([...code.matchAll(aviso)].length!==1)throw Error('Revise a integração da consulta de agendamento com a versão do Book.');
    return code.replace(aviso,"window.dispatchEvent(new CustomEvent('book-demo-consultar', {detail:event}));");
  },
};
const {build} = await import(pathToFileURL(join(produto,'node_modules/vite/dist/node/index.js')));
const resultado=await build({
  root:produto,configFile:false,envDir:false,publicDir:false,plugins:[plugin],
  define:{'import.meta.env.VITE_PRODUCT_ID':JSON.stringify('book')},logLevel:'warn',
  resolve:{alias:{'@':produto}},esbuild:{jsx:'automatic'},
  css:{postcss:{plugins:[]}}, build:{write:false,assetsInlineLimit:10_000_000,minify:'esbuild',cssCodeSplit:false,reportCompressedSize:false,
    rollupOptions:{input:modulo('app.jsx'),output:{inlineDynamicImports:true,format:'iife',name:'VinnxBookDemo'}}},
});
const itens=(Array.isArray(resultado)?resultado[0]:resultado).output;
const js=itens.find(a=>a.type==='chunk'&&a.isEntry);
const css=itens.find(a=>a.fileName.endsWith('.css'));
if(!js||!css)throw Error('O build não gerou a demonstração completa.');
if (!Object.hasOwn(js.modules, modulo('paleta.js'))) {
  throw Error('O tema clínico deixou de importar a paleta da vitrine. Confira a versão do Book.');
}
const proibidos=Object.keys(js.modules).filter(id=>/node_modules\/(?:@supabase\/|@auth\/)|(?:^|\/)lib\/supabase\.[jt]sx?$|(?:^|\/)staging\/system-access/.test(id));
if(proibidos.length)throw Error('Dependência operacional incluída no build: '+proibidos.join(', '));
const script=js.code.replace(/<\/script/gi,'<\\/script');
const cssFinal=String(css.source).replace(/<\/style/gi,'<\\/style');
const hash=createHash('sha256').update(script).digest('base64');
// Um único documento também funciona no iframe com origem opaca (sandbox allow-scripts).
const html='<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'sha256-'+hash+'\'; style-src \'unsafe-inline\'; connect-src \'none\'; img-src data: blob:; font-src data:; object-src \'none\'; frame-src \'none\'; form-action \'none\'; base-uri \'none\'"><link rel="icon" href="data:,"><title>Demonstração do admin · VINNX Book</title><style>'+cssFinal+'</style></head><body><div id="root"></div><div id="admin-overlay-root"></div><script>'+script+'</script></body></html>';
await mkdir(destino,{recursive:true});await writeFile(join(destino,'index.html'),html);
console.log('Admin do Book gerado:',Buffer.byteLength(html),'bytes.');
