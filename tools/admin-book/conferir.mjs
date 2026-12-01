import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';

const {chromium}=createRequire(import.meta.url)(process.env.VINNX_PLAYWRIGHT_PATH || 'playwright');
const corDoBook = {
  fundo: 'rgb(245, 246, 242)', cartao: 'rgb(255, 255, 255)', borda: 'rgb(229, 233, 225)',
  campo: 'rgb(120, 137, 111)', acao: 'rgb(96, 116, 90)', tinta: 'rgb(70, 89, 64)',
};
const cor = (elemento, propriedade) => elemento.evaluate((no, p) => getComputedStyle(no)[p], propriedade);
const documento=await readFile(new URL('../../public/produtos/admin-book/index.html',import.meta.url));
const servidor=createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost');
  res.setHeader('Content-Type','text/html; charset=utf-8');
  if(url.pathname==='/')return res.end('<html lang="pt-BR"><link rel="icon" href="data:,"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="margin:0"><iframe title="Demonstração" style="width:100vw;height:100dvh;border:0" sandbox="allow-scripts" src="'+(url.searchParams.has('alias')?'/midia-vinnx':'')+'/produtos/admin-book/index.html"></iframe></body></html>');
  if(['/produtos/admin-book/index.html','/midia-vinnx/produtos/admin-book/index.html'].includes(url.pathname))return res.end(documento);
  res.writeHead(404);res.end();
});
await new Promise(ok=>servidor.listen(0,'127.0.0.1',ok));
const origem='http://127.0.0.1:'+servidor.address().port;
let navegador;
try{
  navegador=await chromium.launch(process.env.VINNX_CHROME_CHANNEL?{channel:process.env.VINNX_CHROME_CHANNEL}:{});
  for(const largura of [1280,390,320]){
    const pagina=await navegador.newPage({viewport:{width:largura,height:840},locale:'pt-BR',timezoneId:'America/Sao_Paulo'});
    pagina.setDefaultTimeout(4500); const erros=[],requisicoes=[];
    await pagina.addInitScript(()=>{
      if(self!==top)return;
      window.avisosBook=[];
      addEventListener('message',evento=>{
        if(evento.source===document.querySelector('iframe')?.contentWindow)window.avisosBook.push(evento.data);
      });
    });
    pagina.on('pageerror',e=>erros.push(e.message));
    pagina.on('console',msg=>{if(msg.type()==='error')erros.push(msg.text());});
    pagina.on('request',req=>{if(!['document'].includes(req.resourceType())&&!req.url().startsWith('data:'))requisicoes.push(req.url());});
    await pagina.goto(origem+(largura===1280?'/':'/?alias=1'));
    const frame=pagina.frames().find(f=>f.parentFrame());
    await frame.getByText('Limpeza de pele',{exact:true}).filter({visible:true}).first().waitFor();
    assert.equal(await frame.evaluate(()=>{try{localStorage.length;return true;}catch{return false;}}),false);
    assert.equal(await frame.evaluate(()=>document.documentElement.dataset.adminTheme),'clinical');
    assert.equal(await cor(frame.locator('body'), 'backgroundColor'), corDoBook.fundo);
    const atual = frame.locator('.book-demo-menu [aria-current="page"]');
    assert.equal(await cor(atual, 'backgroundColor'), corDoBook.acao);
    assert.equal(await cor(atual, 'color'), corDoBook.cartao);
    const artigo = frame.locator('article:visible').first();
    assert.equal(await cor(artigo, 'backgroundColor'), corDoBook.cartao);
    assert.equal(await cor(artigo, 'borderTopColor'), corDoBook.borda);
    assert.equal(await cor(artigo.locator('h3'), 'color'), corDoBook.tinta);
    await pagina.waitForFunction(()=>window.avisosBook.some(e=>e.tipo==='vinnx:visor-pronto'));
    const busca=frame.getByPlaceholder(/buscar servi/i).filter({visible:true});
    assert.equal(await cor(busca, 'outlineColor'), corDoBook.campo);
    await busca.focus();
    await busca.evaluate(campo => Promise.all(campo.getAnimations().map(transicao => transicao.finished)));
    assert.equal(await cor(busca, 'outlineColor'), corDoBook.tinta);
    await busca.fill('linfática');
    await frame.getByText('Drenagem linfática',{exact:true}).filter({visible:true}).first().waitFor();
    assert.equal(await frame.getByText('Limpeza de pele',{exact:true}).count(),0);
    await busca.fill('');
    if(largura>=768){
      await frame.getByRole('button',{name:'Lista',exact:true}).click();
      await frame.locator('table:visible').waitFor();
      await frame.getByRole('button',{name:'Grade',exact:true}).click();
      assert.equal(await frame.locator('table:visible').count(),0);
      await frame.getByRole('button',{name:'Consultas',exact:true}).click();
      await frame.getByText('Avaliação facial',{exact:true}).filter({visible:true}).first().waitFor();
      assert.equal(await frame.getByText('Limpeza de pele',{exact:true}).count(),0);
      await frame.getByRole('button',{name:'Todos',exact:true}).click();
    }else{
      await frame.getByRole('button',{name:'Indicadores',exact:true}).click();
      await frame.getByText('Preço médio',{exact:true}).filter({visible:true}).first().waitFor();
    }
    await frame.getByRole('button',{name:'Categorias',exact:true}).click();
    await frame.getByText('Consultas',{exact:true}).filter({visible:true}).first().waitFor();
    await frame.getByRole('link',{name:'Agenda da clínica'}).click();
    await frame.getByRole('heading',{name:'Agenda',exact:true}).waitFor();
    await pagina.waitForFunction(()=>window.avisosBook.some(e=>e.tipo==='vinnx:tela-selecionada'&&e.rota==='/agenda'));
    assert.equal(await frame.getByRole('button',{name:'Novo',exact:true}).isDisabled(),true);
    const nome=frame.getByText('Alice Luz',{exact:true}).filter({visible:true});
    await nome.first().waitFor();
    const confirmado=frame.locator('[data-agenda-card-mode="solid"][data-agenda-status="confirmed"]:visible').first();
    assert.equal(await cor(confirmado,'backgroundColor'),corDoBook.acao);
    assert.equal(await cor(confirmado,'color'),corDoBook.cartao);
    if(largura<768){
      const dia=frame.locator('.agenda-mobile-day-button[aria-current="date"]');
      assert.equal(await cor(dia,'backgroundColor'),corDoBook.acao);
      assert.equal(await cor(dia.locator('span').first(),'color'),corDoBook.cartao);
    }
    const reservation=frame.locator('.agenda-page-shell').getByText('Alice Luz',{exact:true}).filter({visible:true});
    await reservation.last().click();
    await frame.getByRole('heading',{name:'Detalhes do agendamento'}).waitFor({timeout:3500});
    assert.equal(await cor(frame.getByRole('dialog'),'backgroundColor'),corDoBook.cartao);
    assert.equal(await cor(frame.getByRole('dialog').getByRole('heading'),'color'),corDoBook.tinta);
    await frame.getByRole('dialog').getByText('Lia Monteiro',{exact:true}).waitFor();
    await frame.getByRole('dialog').getByRole('button').first().click();
    await frame.getByRole('dialog').waitFor({state:'hidden'});
    const data=await frame.locator('h1+p').first().innerText();
    const hoje=await frame.evaluate(()=>Number(new Intl.DateTimeFormat('pt-BR',{day:'numeric',timeZone:'America/Sao_Paulo'}).format(new Date())));
    const proximo=hoje>22?hoje-1:hoje+1;
    if(largura>=768)await frame.getByRole('button',{name:String(proximo),exact:true}).first().click();
    else await frame.getByRole('button',{name:new RegExp('^[a-záéç]{3} *'+proximo+'$','i')}).first().click();
    assert.notEqual(await frame.locator('h1+p').first().innerText(),data);
    if(largura<768){
      await frame.getByRole('button',{name:'Ver lista do dia'}).click();
      await frame.locator('.agenda-mobile-list-view').waitFor();
      await frame.getByRole('button',{name:'Ver grade do dia'}).click();
      assert.equal(await frame.locator('.agenda-mobile-list-view:visible').count(),0);
    }
    await pagina.evaluate(()=>document.querySelector('iframe').contentWindow.postMessage({tipo:'vinnx:abrir-tela',rota:'/services'},'*'));
    await frame.getByText('Limpeza de pele',{exact:true}).filter({visible:true}).first().waitFor();
    assert.equal(await frame.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,'rolagem horizontal da página');
    assert.deepEqual(erros,[]);assert.deepEqual(requisicoes,[]);
    await pagina.close();console.log(largura+' px: duas telas, consulta, filtros e navegação verificados no iframe.');
  }
}finally{await navegador?.close();await new Promise(ok=>servidor.close(ok));}
