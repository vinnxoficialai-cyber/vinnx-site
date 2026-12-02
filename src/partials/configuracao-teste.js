import { unidadeBarber } from './unidade-barber.js';
import { camposCatalogo } from './catalogo-configuracao.js';

const dias = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

function linhaDeHorario(dia) {
    const nome = dias[dia];
    const aberto = dia !== 0;
    function horario(campo, legenda, valor, habilitado) {
        return `<label>${legenda}<select data-${campo} aria-label="${nome} — ${legenda}" required${habilitado ? '' : ' disabled'}>
            <option value="${valor}">${valor}</option>
        </select></label>`;
    }
    return `<section class="configuracao-dia" data-dia="${dia}" aria-labelledby="dia-semana-${dia}">
        <div class="configuracao-dia-topo">
            <label class="configuracao-dia-nome">
                <input type="checkbox" role="switch" data-aberto aria-controls="detalhes-do-dia-${dia}"${aberto ? ' checked' : ''}>
                <span id="dia-semana-${dia}">${nome}</span>
            </label>
            <span class="configuracao-dia-fechado" data-dia-fechado${aberto ? ' hidden' : ''}>Fechado</span>
        </div>
        <div class="configuracao-dia-detalhes" id="detalhes-do-dia-${dia}" data-detalhes-dia${aberto ? '' : ' hidden'}>
            <div class="configuracao-intervalo">
                ${horario('inicio', 'Abre', '09:00', aberto)}
                ${horario('fim', 'Fecha', '19:00', aberto)}
            </div>
            <label class="configuracao-dia-almoco">
                <input type="checkbox" data-tem-almoco aria-controls="horas-do-almoco-${dia}"${aberto ? '' : ' disabled'}> Intervalo de almoço
            </label>
            <div class="configuracao-intervalo" id="horas-do-almoco-${dia}" data-horas-almoco hidden>
                ${horario('almoco-inicio', 'Início do almoço', '12:00', false)}
                ${horario('almoco-fim', 'Fim do almoço', '13:00', false)}
            </div>
        </div>
    </section>`;
}

// 30/11/2026 (dono: "pode remover esses campos"): sem o atalho "Ter a Sáb, 09:00 às 20:00" e sem o "Copiar para dias
// ativos" de cada dia.
function horariosDaSemana() {
    return `<div class="configuracao-horarios">
        <div class="configuracao-atalhos" role="group" aria-labelledby="titulo-atalhos-horarios">
            <h2 id="titulo-atalhos-horarios">Atalhos rápidos</h2>
            <div class="configuracao-atalhos-opcoes">
                <button type="button" data-atalho-horario="seg-sex" aria-pressed="false">Seg a Sex, 09:00 às 19:00</button>
                <button type="button" data-atalho-horario="seg-sab" aria-pressed="true">Seg a Sáb, 09:00 às 19:00</button>
            </div>
        </div>
        <p class="configuracao-horarios-aviso" role="status" aria-live="polite" data-aviso-horarios></p>
        <div class="configuracao-semana">${[1, 2, 3, 4, 5, 6, 0].map(linhaDeHorario).join('')}</div>
    </div>`;
}

function regrasDeAgendamento() {
    const grades = [
        [60, 'Hora cheia sem horários quebrados', 'Oferece apenas horas exatas na sua agenda pública.'],
        [30, 'A cada 30 min', 'Horários de meia em meia hora ao longo do expediente.'],
        [15, 'A cada 15 min', 'Mais opções de encaixe para atendimentos curtos.'],
    ];
    const intervalos = [[0, 'Sem intervalo'], [5, '5 min'], [10, '10 min'], [15, '15 min'], [20, '20 min'], [30, '30 min']];
    const antecedencias = [[0, 'Na hora'], [15, '15 min'], [30, '30 min'], [60, '1 hora'], [120, '2 horas'], [240, '4 horas'], [1440, '24 horas']];
    const chip = (nome, padrao, [minutos, texto]) => `<label class="regra-chip">
        <input type="radio" name="${nome}" value="${minutos}"${minutos === padrao ? ' checked' : ''}>
        <span>${texto}</span>
    </label>`;
    return `<div class="configuracao-regras" data-regras-configuracao>
        <fieldset class="regra-grupo">
            <legend>Intervalo dos horários</legend>
            <div class="regra-grades">${grades.map(([minutos, titulo, descricao]) => `<label class="regra-grade">
                <span><strong>${titulo}</strong><small>${descricao}</small></span>
                <input type="radio" name="gradeMinutos" value="${minutos}"${minutos === 30 ? ' checked' : ''}>
            </label>`).join('')}</div>
        </fieldset>
        <div class="regra-previa">
            <p>Prévia dos horários exibidos</p>
            <div data-previa-horas aria-live="polite" aria-atomic="true"><span>18:00</span> <span>18:30</span> <span>19:00</span> <span>19:30</span></div>
        </div>
        <fieldset class="regra-grupo" aria-describedby="regra-respiro">
            <legend>Intervalo entre atendimentos</legend>
            <p id="regra-respiro">Um respiro entre um cliente e outro, para se organizar e preparar o próximo atendimento.</p>
            <div class="regra-chips">${intervalos.map(opcao => chip('intervaloMinutos', 5, opcao)).join('')}</div>
            <p class="regra-explicacao" data-explica-intervalo aria-live="polite" aria-atomic="true"></p>
        </fieldset>
        <fieldset class="regra-grupo" aria-describedby="regra-antecedencia">
            <legend>Antecedência mínima para agendar</legend>
            <p id="regra-antecedencia">Defina a antecedência para o cliente agendar pelo seu link ou remarcar um atendimento.</p>
            <div class="regra-chips" data-opcoes-antecedencia>${antecedencias.map(opcao => chip('antecedenciaMinutos', 15, opcao)).join('')}</div>
            <p class="regra-explicacao" data-explica-antecedencia aria-live="polite" aria-atomic="true"></p>
        </fieldset>
    </div>`;
}


// A equipe com login próprio (01/12/2026; dono: "cada funcionário entra no sistema com o próprio login"; senha: "A: e-mail
// cria a senha"). A lista é desenhada por src/components/profissionais-configuracao.js. Nenhuma senha é digitada aqui.
// 02/12/2026 (dono: "não precisa chegar código nenhum em e-mail"; "Dono digita no cadastro"): o dono define a senha de
// cada pessoa aqui, e ela entra direto com o e-mail e essa senha.
function equipeDoTeste() {
    return `<div class="equipe-configuracao" data-profissionais>
        <p class="configuracao-ajuda">Você já entra como titular e atende na agenda. Cadastre aqui quem mais vai usar o sistema, com o e-mail e a senha de cada pessoa. Depois do cadastro, cada uma entra direto com esse e-mail e essa senha, sem precisar de código. O que cada um pode fazer segue o cargo, e você ajusta as permissões depois no painel.</p>
        <p class="configuracao-ajuda" data-limite-profissionais></p>
        <div class="profissionais-lista" data-lista-profissionais></div>
        <p class="configuracao-ajuda" data-equipe-vazia>Só você por enquanto. Se preferir, continue e cadastre a equipe depois, no painel.</p>
        <button type="button" class="configuracao-adicionar" data-adicionar-pessoa>Adicionar pessoa</button>
        <label class="configuracao-opcao" data-confirmar-equipe hidden><input type="checkbox" data-equipe-confirmada>
            <span>Confirmo que os e-mails são das pessoas da minha equipe e autorizo o acesso delas ao sistema.</span></label>
    </div>`;
}

function etapa(indice, titulo, descricao, campos) {
    const id = 'configuracao-titulo-' + indice;
    return `<fieldset data-etapa="${indice}" aria-labelledby="${id}"${indice ? ' hidden disabled' : ''}>
        <h1 id="${id}" tabindex="-1">${titulo}</h1>
        <p class="configuracao-descricao">${descricao}</p>
        ${campos}
    </fieldset>`;
}

export function configuracaoTeste(marca) {
    const book = marca.nome === 'Book';
    const negocio = book ? 'clínica' : 'barbearia';
    const etapas = ['Negócio', book ? 'Procedimentos' : 'Serviços', 'Horários', 'Equipe', 'Regras', 'WhatsApp'];
    const progresso = etapas.map((nome, i) => `<li${!i ? ' aria-current="step"' : ''}>
        <span class="configuracao-numero" aria-hidden="true">${i + 1}</span><span>${nome}</span>
    </li>`).join('');

    const nome = `<label class="configuracao-campo"><span>Nome da unidade</span>
        <input name="negocio" autocomplete="organization" required minlength="2" maxlength="120">
    </label>`;
    const endereco = `<label class="configuracao-campo"><span>Logradouro</span>
        <input name="endereco" autocomplete="address-line1" placeholder="Rua ou avenida" maxlength="220" required>
    </label>`;
    // 30/11/2026 (dono: "qual imagem voce gostaria que aparece na tela do cliente ou video"): no lugar da logomarca, a
    // imagem ou o vídeo do fundo da tela do cliente (src/components/midia-cliente.js).
    const logo = `<div class="configuracao-logo configuracao-midia">
        <img class="configuracao-logo-preview" data-midia-imagem alt="Prévia da logomarca da tela do cliente" hidden>
        <video class="configuracao-logo-preview" data-midia-video muted loop playsinline aria-label="Prévia do vídeo da tela do cliente" hidden></video>
        <div class="configuracao-logo-texto"><strong>Logomarca ou vídeo da tela do cliente</strong>
            <p id="configuracao-ajuda-midia">Qual logomarca ou vídeo você quer que apareça na tela do seu cliente? Opcional. Logomarca em JPG, PNG ou WebP até 5 MB, ou vídeo MP4 até 15 MB.</p>
            <p class="configuracao-midia-nome" data-midia-nome hidden></p></div>
        <div class="configuracao-logo-acoes">
            <label class="configuracao-arquivo">Enviar logomarca ou vídeo
                <input name="arquivoMidia" type="file" accept="image/jpeg,image/png,image/webp,video/mp4" aria-describedby="configuracao-ajuda-midia">
            </label>
            <button type="button" class="configuracao-link" data-remover-midia hidden>Remover</button>
        </div>
    </div>`;
    const dadosNegocio = unidadeBarber({nome, endereco, logo, produto: marca.nome});

    return `<section class="configuracao-teste" role="main" aria-label="Configuração do VINNX ${marca.nome}" hidden>
        <header class="configuracao-topo">
            <div class="configuracao-identidade">
                <img src="/produtos/${marca.imagem}" alt="VINNX ${marca.nome}">
                <span data-empresa-topo translate="no"></span>
            </div>
        </header>
        <div class="configuracao-miolo">
            <nav class="configuracao-progresso" aria-label="Etapas da configuração"><ol>${progresso}</ol></nav>
            <form class="configuracao-form">
                ${etapa(0, 'Dados do negócio', 'Confira os dados que identificam sua ' + negocio + ' no agendamento. Os campos com * são obrigatórios.', dadosNegocio)}
                ${etapa(1, etapas[1], 'Marque os itens que sua ' + negocio + ' oferece e ajuste os preços e a duração de cada atendimento.', camposCatalogo(book))}
                ${etapa(2, 'Horários de atendimento', 'Marque os dias em que sua ' + negocio + ' atende e informe os horários de início e fim.', horariosDaSemana())}
                ${etapa(3, 'Equipe', 'Cadastre as pessoas que vão usar o sistema da sua ' + negocio + ', cada uma com o próprio login.', equipeDoTeste())}
                ${etapa(4, 'Regras de agendamento', 'Defina como os horários livres aparecem para seus clientes. Em seguida, confirme sua conta para conectar o WhatsApp.', regrasDeAgendamento())}
                ${etapa(5, 'WhatsApp', 'Confirme sua conta para abrir o QR Code do WhatsApp da sua ' + negocio + ' nesta etapa.', '<p data-conexao-whatsapp role="status">Preparando a conexão do WhatsApp…</p>')}
                <p class="configuracao-aviso" data-aviso role="status" aria-live="polite" tabindex="-1"></p>
                <div class="configuracao-acoes">
                    <button class="configuracao-voltar" type="button" data-voltar hidden>Voltar</button>
                    <button class="configuracao-depois" type="button" data-preencher-depois hidden
                        title="Segue com o padrão desta etapa. Você ajusta depois no painel.">Preencher depois</button>
                    <button class="configuracao-continuar" type="submit" data-continuar>Próximo</button>
                </div>
            </form>
        </div>
    </section>`;
}
