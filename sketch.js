var menuComposto;
let tecla = '';
let compostoSelecionado = null;
let primeiraSelecao = true;
let mapa;
let viaSelecionada = null;
let viaDestacada = false;
let simulando = false;
let frameCounter = 0;
const epsilon = 0.01;

// Escala entre o mundo lógico (MUNDO_W x MUNDO_H) e o canvas na tela.
let escala = 1;
let canvasP5;

// Arraste de compostos
let compostoArrastado = null;
let arrastou = false;
let offsetX = 0;
let offsetY = 0;

// Menus HTML
let menuViaContainer = null;
let menuCompostoContainer = null;

// Variáveis para restaurar o mapa
let backupMapa = null;

// Título do projeto: vem do modelo ("titulo" no JSON, "titulo: ..." no texto),
// do nome do arquivo carregado ou do parâmetro titulo=. Dá nome ao arquivo salvo.
let tituloProjeto = '';

// Gráfico
let grafico;
let dadosGrafico = {
  labels: [], // Eixo X (tempo)
  datasets: [] // Eixo Y (linhas dos compostos)
};
let tempoSimulacao = 0;
Chart.register(ChartZoom);

// Velocidade da simulação: passos por segundo = PASSOS_POR_SEGUNDO * velocidade.
// A tela continua a 60 fps; um acumulador decide quantos passos dar por quadro.
const PASSOS_POR_SEGUNDO = 20;
const VELOCIDADES = [0.25, 0.5, 1, 2, 5, 10, 20];
let velocidade = 1;
let acumuladorPassos = 0;

// Coordenadas do mouse no sistema lógico do mapa
// (considera o zoom e o deslocamento da vista, ver zoom.js)
// _mouseEvento: posição lida do próprio evento (ver iniciarArraste)
let _mouseEvento = null;
function mouseTelaX() { return _mouseEvento ? _mouseEvento.x : mouseX; }
function mouseTelaY() { return _mouseEvento ? _mouseEvento.y : mouseY; }
function mundoX() { return (mouseTelaX() / escala - vista.x) / zoomMapa; }
function mundoY() { return (mouseTelaY() / escala - vista.y) / zoomMapa; }

const plugin = {
  id: 'customCanvasBackgroundColor',
  beforeDraw: (chart, args, options) => {
    const { ctx } = chart;
    ctx.save();
    ctx.globalCompositeOperation = 'destination-over';
    ctx.fillStyle = options.color || '#ffffffff';
    ctx.fillRect(0, 0, chart.width, chart.height);
    ctx.restore();
  }
};

function inicializarGrafico() {
  const canvasGrafico = document.getElementById('grafico');
  const ctx = canvasGrafico.getContext('2d');
  grafico = new Chart(ctx, {
    type: 'line',
    data: dadosGrafico,
    options: {
      animation: false,
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          title: { display: true, text: 'Tempo' }
        },
        y: {
          title: { display: true, text: 'Valor' },
          min: 0,
          max: 100
        }
      },
      plugins: {
        legend: {
          // Clicar na legenda mostra/oculta o composto (lembrado entre simulações)
          onClick: (e, item) => {
            const nome = item.text;
            if (ocultosGrafico.has(nome)) ocultosGrafico.delete(nome);
            else ocultosGrafico.add(nome);
            aplicarVisibilidadeGrafico();
          }
        },
        zoom: {
          zoom: {
            // Ctrl + roda do mouse: não sequestra a rolagem da página
            wheel: { enabled: true, modifierKey: 'ctrl' },
            pinch: { enabled: true },
            mode: 'x',
          },
          pan: {
            enabled: true,
            mode: 'x',
          }
        },
        customCanvasBackgroundColor: {
          color: 'white',
        }
      }
    },
    plugins: [plugin],
  });
  // Duplo clique no gráfico desfaz o zoom
  canvasGrafico.addEventListener('dblclick', () => grafico.resetZoom());
  canvasGrafico.title = 'Ctrl + roda do mouse: zoom · arraste: mover · duplo clique: desfazer zoom';
}

/* Compostos ocultos no gráfico (por nome) */
const ocultosGrafico = new Set();

function aplicarVisibilidadeGrafico() {
  if (!grafico) return;
  dadosGrafico.datasets.forEach((d, i) => {
    d.hidden = ocultosGrafico.has(d.label);
    grafico.setDatasetVisibility(i, !d.hidden);
  });
  grafico.update();
}

// mostrar=true: exibe todos os compostos no gráfico; false: oculta todos
function mostrarTodosNoGrafico(mostrar) {
  if (mostrar) ocultosGrafico.clear();
  else mapa.compostos.forEach(c => ocultosGrafico.add(c.name));
  aplicarVisibilidadeGrafico();
}

function corCSS(cor) {
  const [r, g, b] = cor.levels;
  return `rgba(${r}, ${g}, ${b}, 1)`;
}

function preparardadosGrafico() {
  dadosGrafico.labels = [];
  dadosGrafico.datasets = [];
  tempoSimulacao = 0;
  mapa.compostos.forEach(composto => {
    const css = corCSS(composto.getColor());
    dadosGrafico.datasets.push({
      label: composto.name,
      data: [],
      borderColor: css,
      borderWidth: 2,
      fill: false,
      tension: 0.2,
      backgroundColor: css,
      pointRadius: 1,
      hidden: ocultosGrafico.has(composto.name)
    });
  });
}

function limparGrafico() {
  dadosGrafico.labels = [];
  dadosGrafico.datasets = [];
  tempoSimulacao = 0;
  frameCounter = 0;
  if (grafico) grafico.update();
  atualizarTempo();
}

/* ===================== Exemplos embutidos ===================== */

// Ecossistema: fonte → grama → coelhos → raposas → sumidouro
function carregarExemploPredadorPresa() {
  mapa.compostos = [];
  mapa.vias = [];

  const fonte = new Composto(50, 100, "Fonte");
  fonte.defineCor(255, 255, 0);
  fonte.defineTransparencia(100);

  const grama = new Composto(100, 200, "Grama");
  grama.defineCor(0, 255, 0);
  grama.defineTransparencia(50);

  const coelhos = new Composto(150, 300, "Coelhos");
  coelhos.defineCor(90, 45, 65); // escala 0-100 (colorMode(RGB, 100))
  coelhos.defineTransparencia(20);

  const raposas = new Composto(200, 400, "Raposas");
  raposas.defineCor(255, 0, 0);
  raposas.defineTransparencia(10);

  const sumidouro = new Composto(500, 200, "Sumidouro");
  sumidouro.defineCor(0, 0, 0);
  sumidouro.defineTransparencia(0);

  mapa.insereComposto(fonte);
  mapa.insereComposto(grama);
  mapa.insereComposto(coelhos);
  mapa.insereComposto(raposas);
  mapa.insereComposto(sumidouro);

  const via1 = mapa.insereVia(fonte, grama);
  via1.formula = "Fonte * 0.01 * (100 - Grama) / 100";
  via1.npr = infixaParaNPR(via1.formula);

  const via2 = mapa.insereVia(grama, coelhos);
  via2.formula = "Grama * Coelhos * 0.001";
  via2.npr = infixaParaNPR(via2.formula);

  const via3 = mapa.insereVia(coelhos, sumidouro);
  via3.formula = "Coelhos * 0.01";
  via3.npr = infixaParaNPR(via3.formula);

  const via4 = mapa.insereVia(coelhos, raposas);
  via4.formula = "Coelhos * Raposas * 0.002";
  via4.npr = infixaParaNPR(via4.formula);

  const via5 = mapa.insereVia(raposas, sumidouro);
  via5.formula = "Raposas * 0.01";
  via5.npr = infixaParaNPR(via5.formula);
}

// Michaelis-Menten: substrato S → produto P
function carregarExemplo2() {
  mapa.compostos = [];
  mapa.vias = [];

  const S = new Composto(50, 121, "S");
  S.defineCor(255, 0, 0);
  S.defineTransparencia(100);

  const P = new Composto(209, 121, "P");
  P.defineCor(0, 0, 255);
  P.defineTransparencia(0.0);

  mapa.insereComposto(S);
  mapa.insereComposto(P);

  const via1 = mapa.insereVia(S, P);
  via1.formula = "((S*10.0)/(S+50.0))";
  via1.npr = infixaParaNPR(via1.formula);
}

function presaPredador() {
  mapa.compostos = [];
  mapa.vias = [];

  const presa = new Composto(50, 100, "Presa");
  presa.defineTransparencia(100);

  const predador = new Composto(100, 200, "Predador");
  predador.defineCor(0, 0, 255);
  predador.defineTransparencia(0);

  mapa.insereComposto(presa);
  mapa.insereComposto(predador);

  const via1 = mapa.insereVia(presa, predador);
  via1.formula = "((Presa*50)/(Presa+50))";
  via1.npr = infixaParaNPR(via1.formula);

  const via2 = mapa.insereVia(predador, presa);
  via2.formula = "((Predador*50)/(Predador+50))";
  via2.npr = infixaParaNPR(via2.formula);
}

const EXEMPLOS = {
  'presa-predador': presaPredador,
  'ecossistema': carregarExemploPredadorPresa,
  'michaelis': carregarExemplo2,
  'vazio': () => { mapa.compostos = []; mapa.vias = []; },
};

/* ===================== Inicialização ===================== */

function aplicarConfiguracao() {
  const body = document.body;
  body.classList.toggle('embutido', SISMA_CONFIG.embutido);
  body.classList.toggle('leitura', SISMA_CONFIG.leitura);
  body.classList.toggle('sem-grafico', !SISMA_CONFIG.grafico);
  const titulo = document.getElementById('sisma-titulo');
  if (SISMA_CONFIG.titulo) titulo.textContent = SISMA_CONFIG.titulo;
  else titulo.style.display = 'none';
}

function carregarModeloInicial() {
  if (SISMA_CONFIG.modelo) {
    const url = resolverUrlModelo(SISMA_CONFIG.modelo);
    fetch(url)
      .then(r => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.text();
      })
      .then(texto => {
        carregarArquivoModelo(texto, SISMA_CONFIG.modelo); // JSON ou formato texto
        aplicarZoomInicial();
        if (SISMA_CONFIG.autoplay) iniciarSimulacao();
      })
      .catch(e => {
        console.error('Erro ao carregar modelo', url, e);
        avisar(`Não foi possível carregar o modelo "${SISMA_CONFIG.modelo}" (${e.message}).`);
      });
    return;
  }
  if (SISMA_CONFIG.texto) {
    carregarModeloTexto(SISMA_CONFIG.texto);
  } else {
    const nome = EXEMPLOS[SISMA_CONFIG.exemplo] ? SISMA_CONFIG.exemplo : 'presa-predador';
    EXEMPLOS[nome]();
    tituloProjeto = nome === 'vazio' ? '' : nome;
  }
  aplicarZoomInicial();
  if (SISMA_CONFIG.autoplay) iniciarSimulacao();
}

// Carrega um modelo escrito no formato texto (ver texto.js)
function carregarModeloTexto(texto) {
  const r = textoParaModelo(texto, null);
  if (r.erros) {
    avisar('Erro no modelo em texto — ' + r.erros.map(e => `linha ${e.linha}: ${e.msg}`).join('; '));
    return false;
  }
  pararSimulacao();
  fecharMenus();
  carregarMapaObjeto(r.modelo);
  backupMapa = null;
  limparGrafico();
  return true;
}

// Nome do arquivo (ou URL) sem pasta nem extensão
function nomeDoArquivo(caminho) {
  return String(caminho || '').split(/[?#]/)[0].split('/').pop().replace(/\.[^.]*$/, '');
}

// Arquivo aberto pelo usuário: JSON ou texto
function carregarArquivoModelo(conteudo, arquivo = '') {
  const ok = conteudo.trim().startsWith('{') ? carregarMapaJSON(conteudo) : carregarModeloTexto(conteudo);
  if (ok && !tituloProjeto) tituloProjeto = nomeDoArquivo(arquivo);
  if (painelTextoAberto()) recarregarTexto();
}

function setup() {
  aplicarConfiguracao();
  colorMode(RGB, 100);

  const container = document.getElementById('canvas-container');
  canvasP5 = createCanvas(MUNDO_W, MUNDO_H);
  canvasP5.parent(container);
  redimensionarCanvas();

  // Eventos presos ao canvas: cliques em menus/diálogos por cima dele,
  // ou em outras partes da página, não são tratados como cliques no mapa.
  canvasP5.mousePressed(iniciarArraste);
  canvasP5.mouseClicked(cliqueNoMapa);
  canvasP5.doubleClicked(duploCliqueNoMapa);
  setupZoom(canvasP5.elt);

  if (window.ResizeObserver) {
    new ResizeObserver(redimensionarCanvas).observe(container);
  }

  frameRate(60);
  mapa = new Mapa(MUNDO_W, MUNDO_H);
  inicializarGrafico();
  setupMenuButtons();
  setupPainelTexto();
  setupSobre();
  carregarModeloInicial();
  if (SISMA_CONFIG.painel === 'texto') abrirPainelTexto(false);
}

function redimensionarCanvas() {
  const container = document.getElementById('canvas-container');
  const largura = Math.max(200, Math.floor(container.clientWidth));
  if (canvasP5 && Math.abs(largura - width) < 1) return;
  escala = largura / MUNDO_W;
  resizeCanvas(largura, Math.round(MUNDO_H * escala));
}

function windowResized() {
  redimensionarCanvas();
}

/* ===================== Serialização ===================== */

function serializarMapa() {
  return {
    ...(tituloProjeto ? { titulo: tituloProjeto } : {}),
    compostos: mapa.compostos.map(c => ({
      name: c.name,
      x: Math.round(c.x),
      y: Math.round(c.y),
      transparencia: c.getTransparencia(),
      ...(ocultosGrafico.has(c.name) ? { grafico: false } : {}),
      // levels: RGBA em 0-255 (mesmo formato usado pelas versões anteriores)
      cor: { levels: [...c.getColor().levels] }
    })),
    vias: mapa.vias.map(v => ({
      from_name: v.i.name, // Guarda o NOME do composto de origem
      to_name: v.j.name,   // Guarda o NOME do composto de destino
      formula: v.formula
    }))
  };
}

function carregarMapaObjeto(data) {
  if (!data.compostos || !data.vias) {
    throw new Error("Estrutura JSON inválida.");
  }
  mapa.compostos = [];
  mapa.vias = [];
  tituloProjeto = typeof data.titulo === 'string' ? data.titulo.trim() : '';
  // compostos que começam ocultos no gráfico ("grafico": false)
  ocultosGrafico.clear();
  data.compostos.forEach(cData => { if (cData.grafico === false) ocultosGrafico.add(cData.name); });
  data.compostos.forEach(cData => {
    const c = new Composto(cData.x, cData.y, cData.name, cData.transparencia);
    const lv = cData.cor && cData.cor.levels;
    if (lv) {
      // levels estão em 0-255; o sketch usa colorMode(RGB, 100)
      c.defineCor(lv[0] * 100 / 255, lv[1] * 100 / 255, lv[2] * 100 / 255);
    }
    mapa.insereComposto(c);
  });
  data.vias.forEach(vData => {
    const compA = mapa.getCompostoPeloNome(vData.from_name);
    const compB = mapa.getCompostoPeloNome(vData.to_name);
    if (compA && compB) {
      const v = mapa.insereVia(compA, compB);
      v.formula = vData.formula;
      v.npr = vData.formula ? infixaParaNPR(vData.formula) : undefined;
    }
  });
}

// Estado inicial do modelo (antes da simulação), com o título e a visibilidade
// no gráfico atuais (que podem ter mudado depois que a simulação começou)
function estadoDoModelo() {
  const base = backupMapa || serializarMapa();
  const { titulo, ...resto } = base;
  return {
    ...(tituloProjeto ? { titulo: tituloProjeto } : {}),
    ...resto,
    compostos: resto.compostos.map(c => {
      const { grafico, ...outros } = c;
      return ocultosGrafico.has(c.name) ? { ...outros, grafico: false } : outros;
    }),
  };
}

function restaurarBackup() {
  if (backupMapa == null) {
    mostrarStatus('Nada para restaurar: o modelo já está no estado inicial.');
    return;
  }
  pararSimulacao();
  // o título e a visibilidade no gráfico podem ter mudado depois do início
  const titulo = tituloProjeto;
  const ocultos = new Set(ocultosGrafico);
  carregarMapaObjeto(backupMapa);
  tituloProjeto = titulo;
  ocultosGrafico.clear();
  ocultos.forEach(n => ocultosGrafico.add(n));
  limparGrafico();
  backupMapa = null;
  mostrarStatus('Modelo restaurado ao estado inicial.');
}

/* ===================== Novo projeto ===================== */

function projetoVazio() {
  return mapa.compostos.length === 0 && !backupMapa;
}

// Limpa o mapa (e o gráfico), oferecendo salvar o projeto atual antes.
async function novoProjeto() {
  if (projetoVazio()) {
    mostrarStatus('O mapa já está vazio.', 2000);
    return;
  }
  const escolha = await perguntarNovoProjeto();
  if (!escolha) return;
  let arquivo = null;
  if (escolha === 'salvar') {
    arquivo = await baixarMapaJSON();
    if (!arquivo) return; // cancelou o nome: não limpa
  }
  limparProjeto();
  mostrarStatus(arquivo
    ? `Projeto salvo (${arquivo}) e mapa limpo.`
    : 'Novo projeto: mapa limpo.', 3000);
}

function limparProjeto() {
  pararSimulacao();
  fecharMenus();
  cancelarConexao();
  desactiveButton();
  tecla = '';
  mapa.compostos = [];
  mapa.vias = [];
  backupMapa = null;
  tituloProjeto = '';
  ocultosGrafico.clear();
  limparGrafico();
  restaurarZoom();
  if (painelTextoAberto()) recarregarTexto();
}

// Título padrão: o do projeto ou, se houver, o título da página (titulo=)
function tituloSugerido() {
  if (tituloProjeto) return tituloProjeto;
  const t = (SISMA_CONFIG.titulo || '').trim();
  return /^sisma( web)?$/i.test(t) ? '' : t;
}

// "Respiração Celular" -> "respiracao-celular"
function nomeArquivoProjeto(titulo) {
  const base = String(titulo || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
  return (base || 'mapa_sisma') + '.json';
}

// Salva o mapa em JSON, com o título do projeto no nome do arquivo.
// Retorna o nome do arquivo, ou null se o usuário cancelar.
async function baixarMapaJSON() {
  const titulo = await pedirTexto('Nome do projeto (usado no nome do arquivo):', tituloSugerido());
  if (titulo === null) return null;
  tituloProjeto = titulo.trim();
  // Se a simulação já rodou, salva o estado inicial (antes da simulação)
  const salvar = estadoDoModelo();
  const arquivo = nomeArquivoProjeto(tituloProjeto);
  const jsonString = JSON.stringify(salvar, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = arquivo;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(a.href);
  mostrarStatus(`Projeto salvo como ${arquivo}.`, 2500);
  if (painelTextoAberto() && !textoEditado) recarregarTexto();
  return arquivo;
}

// Limpa o mapa atual e carrega um novo a partir de um arquivo JSON
function carregarMapaJSON(jsonString) {
  try {
    const data = JSON.parse(jsonString);
    pararSimulacao();
    fecharMenus();
    carregarMapaObjeto(data);
    backupMapa = null;
    limparGrafico();
    return true;
  } catch (e) {
    console.error("Erro ao carregar mapa JSON:", e);
    avisar("Erro ao carregar mapa JSON: " + e.message);
    return false;
  }
}

/* ===================== Barra de ferramentas ===================== */

const DICAS_MODO = {
  d: 'Clique numa área vazia do mapa para adicionar um composto.',
  r: 'Clique num composto para removê-lo.',
  m: 'Toque num composto e depois no novo lugar (ou arraste-o).',
  n: 'Clique num composto para renomeá-lo.',
  c: 'Clique no composto de origem e depois no de destino.',
};

function alternarModo(letra, idBotao) {
  cancelarConexao();
  if (tecla === letra) {
    desactiveButton();
    tecla = '';
    mostrarStatus('');
    return;
  }
  tecla = letra;
  toggleActiveButton(idBotao);
  mostrarStatus(DICAS_MODO[letra], 4000);
}

function iniciarSimulacao() {
  if (simulando) return;
  if (backupMapa == null || dadosGrafico.datasets.length === 0) {
    // Salva o estado atual do mapa para restaurar depois
    backupMapa = serializarMapa();
    preparardadosGrafico();
  }
  cancelarConexao();
  tecla = 'p';
  simulando = true;
  acumuladorPassos = 1; // primeiro passo imediato
  desactiveButton();
  atualizarBotaoPlay();
}

function atualizarBotaoPlay() {
  const btn = document.getElementById('btn-play');
  btn.classList.toggle('rodando', simulando);
  btn.querySelector('.material-icons-round').textContent = simulando ? 'pause' : 'play_arrow';
  btn.querySelector('.rotulo').textContent = simulando ? 'Pausar' : 'Simular';
}

function pararSimulacao() {
  simulando = false;
  if (tecla === 'p') tecla = '';
  desactiveButton();
  // mantém destacado o modo de edição que estiver ativo
  const modo = Object.values(ATALHOS).find(([letra]) => letra === tecla);
  if (modo) toggleActiveButton(modo[1]);
  atualizarBotaoPlay();
}

function setupMenuButtons() {
  document.getElementById('btn-add').addEventListener('click', () => alternarModo('d', 'btn-add'));
  document.getElementById('btn-remove').addEventListener('click', () => alternarModo('r', 'btn-remove'));
  document.getElementById('btn-move').addEventListener('click', () => alternarModo('m', 'btn-move'));
  document.getElementById('btn-edit').addEventListener('click', () => alternarModo('n', 'btn-edit'));
  document.getElementById('btn-connect').addEventListener('click', () => alternarModo('c', 'btn-connect'));

  document.getElementById('btn-play').addEventListener('click', () => {
    if (simulando) pararSimulacao();
    else iniciarSimulacao();
  });

  document.getElementById('btn-stop').addEventListener('click', pararSimulacao);

  document.getElementById('btn-mais-lento').addEventListener('click', () => mudarVelocidade(-1));
  document.getElementById('btn-mais-rapido').addEventListener('click', () => mudarVelocidade(+1));
  document.getElementById('btn-velocidade').addEventListener('click', () => definirVelocidade(1));
  definirVelocidade(SISMA_CONFIG.velocidade, false);

  document.getElementById('btn-reset').addEventListener('click', () => {
    pararSimulacao();
    restaurarBackup();
  });

  document.getElementById('btn-download').addEventListener('click', baixarMapaJSON);
  document.getElementById('btn-novo').addEventListener('click', novoProjeto);
  document.getElementById('grafico-mostrar-todos').addEventListener('click', () => mostrarTodosNoGrafico(true));
  document.getElementById('grafico-ocultar-todos').addEventListener('click', () => mostrarTodosNoGrafico(false));

  const fileInput = document.getElementById('file-input-json');
  document.getElementById('btn-upload').addEventListener('click', () => fileInput.click());

  fileInput.addEventListener('change', (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => carregarArquivoModelo(e.target.result, file.name);
    reader.onerror = (e) => {
      console.error("Erro ao ler o arquivo:", e);
      avisar("Erro ao ler o arquivo.");
    };
    reader.readAsText(file);
    event.target.value = ''; // permite carregar o mesmo arquivo novamente
  });
}

// Desativa o botão ativo no menu superior
function desactiveButton() {
  document.querySelectorAll('.menu-buttons button').forEach(btn => btn.classList.remove('active'));
}

// Ativa o botão selecionado no menu superior
function toggleActiveButton(activeId) {
  document.querySelectorAll('.menu-buttons button').forEach(btn => {
    btn.classList.toggle('active', btn.id === activeId);
  });
}

/* ===================== Mouse ===================== */

function iniciarArraste(e) {
  arrastou = false;
  // O handler do canvas roda antes de o p5 atualizar mouseX/mouseY; sem um
  // movimento antes do clique (toque, por exemplo) eles estariam desatualizados.
  if (e && typeof e.clientX === 'number') {
    const r = canvasP5.elt.getBoundingClientRect();
    _mouseEvento = { x: (e.clientX - r.left) * width / r.width, y: (e.clientY - r.top) * height / r.height };
  }
  try {
    escolherAlvoDoArraste();
  } finally {
    _mouseEvento = null;
  }
}

function escolherAlvoDoArraste() {
  const c = mapa.getComposto(mundoX(), mundoY());
  if (c) {
    compostoArrastado = c;
    offsetX = c.x - mundoX();
    offsetY = c.y - mundoY();
  } else {
    iniciarPanorama(); // arrastar o fundo desloca o mapa
  }
}

function mouseDragged() {
  if (!compostoArrastado) {
    if (!moverPanorama()) return;
    if (panorama.moveu) arrastou = true;
    return false;
  }
  arrastou = true;
  compostoArrastado.x = constrain(mundoX() + offsetX, compostoArrastado.w / 2, MUNDO_W - compostoArrastado.w / 2);
  compostoArrastado.y = constrain(mundoY() + offsetY, compostoArrastado.h / 2, MUNDO_H - compostoArrastado.h / 2);
  return false;
}

function mouseReleased() {
  compostoArrastado = null;
  terminarPanorama();
}

function cliqueNoMapa() {
  if (arrastou) {
    arrastou = false;
    return;
  }
  if (SISMA_CONFIG.leitura) return;
  if (tecla == 'd') {
    insereComposto();
  } else if (tecla == 'r') {
    removeComposto();
  } else if (tecla == 'n') {
    renomeiaComposto();
  } else if (tecla == 'c') {
    conectaComposto();
  } else if (tecla == 'm') {
    moverComposto();
  }
}

const ATALHOS = {
  a: ['d', 'btn-add'], r: ['r', 'btn-remove'], m: ['m', 'btn-move'],
  n: ['n', 'btn-edit'], c: ['c', 'btn-connect'],
};

function digitandoEmCampo() {
  const el = document.activeElement;
  return el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable);
}

function keyPressed() {
  if (keyCode !== ESCAPE) {
    if (digitandoEmCampo() || document.querySelector('.sisma-dialogo-fundo')) return;
    if (keyIsDown(CONTROL) || keyIsDown(ALT) || keyIsDown(91) || keyIsDown(93)) return;
    const k = key.toLowerCase();
    if (k === ' ') {
      if (simulando) pararSimulacao(); else iniciarSimulacao();
      return false;
    }
    if (k === 't') { alternarPainelTexto(); return false; }
    if (k === '+' || k === '=') { mudarVelocidade(+1); return false; }
    if (k === '-' || k === '_') { mudarVelocidade(-1); return false; }
    if (!SISMA_CONFIG.leitura && ATALHOS[k]) {
      alternarModo(...ATALHOS[k]);
      return false;
    }
    return;
  }
  // Esc: fecha menus e sai do modo atual
  if (document.querySelector('.sisma-dialogo-fundo')) return;
  fecharMenus();
  cancelarConexao();
  if (!simulando) {
    desactiveButton();
    tecla = '';
  }
  mostrarStatus('');
}

function fecharMenus() {
  apagaMenuComposto();
  if (menuViaContainer) menuViaContainer.remove();
  menuViaContainer = null;
  viaSelecionada = null;
  viaDestacada = false;
}

function cancelarConexao() {
  if (compostoSelecionado) compostoSelecionado.destaque = false;
  compostoSelecionado = null;
  primeiraSelecao = true;
  cancelarMovimento();
}

/* ===================== Mover por toques ===================== */
// Modo "Mover": 1º toque escolhe o composto, 2º toque define o novo lugar.
// Funciona no celular sem precisar arrastar; no computador arrastar continua valendo.
let compostoMovendo = null;

function cancelarMovimento() {
  if (compostoMovendo) compostoMovendo.destaque = false;
  compostoMovendo = null;
}

function moverComposto() {
  const mx = mundoX();
  const my = mundoY();
  // o composto pode ter sido removido ou o modelo recarregado
  if (compostoMovendo && !mapa.compostos.includes(compostoMovendo)) cancelarMovimento();
  const alvo = mapa.getComposto(mx, my);

  if (!compostoMovendo) {
    if (!alvo) {
      mostrarStatus(DICAS_MODO.m, 3000);
      return;
    }
    compostoMovendo = alvo;
    alvo.destaque = true;
    mostrarStatus(`${alvo.name} selecionado. Toque no novo lugar.`, 0);
    return;
  }

  if (alvo === compostoMovendo) {
    // tocar de novo no mesmo composto cancela
    cancelarMovimento();
    mostrarStatus('Movimento cancelado.', 1500);
    return;
  }
  if (alvo) {
    // tocou em outro composto: troca a seleção
    compostoMovendo.destaque = false;
    compostoMovendo = alvo;
    alvo.destaque = true;
    mostrarStatus(`${alvo.name} selecionado. Toque no novo lugar.`, 0);
    return;
  }
  const c = compostoMovendo;
  c.x = constrain(mx, c.w / 2, MUNDO_W - c.w / 2);
  c.y = constrain(my, c.h / 2, MUNDO_H - c.h / 2);
  cancelarMovimento();
  mostrarStatus(`${c.name} movido.`, 1500);
}

// Prévia (no computador): contorno tracejado onde o composto vai ficar
function desenharPreviaMovimento() {
  const c = compostoMovendo;
  if (!c || tecla !== 'm' || !mapa.compostos.includes(c)) return;
  if (mouseX < 0 || mouseY < 0 || mouseX > width || mouseY > height) return;
  const mx = mundoX();
  const my = mundoY();
  if (dist(mx, my, c.x, c.y) < c.w / 2 || mapa.getComposto(mx, my)) return;
  push();
  noFill();
  stroke(31, 41, 90, 70);
  strokeWeight(1.5);
  drawingContext.setLineDash([5, 4]);
  line(c.x, c.y, mx, my);
  rectMode(CENTER);
  rect(constrain(mx, c.w / 2, MUNDO_W - c.w / 2), constrain(my, c.h / 2, MUNDO_H - c.h / 2), c.w, c.h, 7);
  drawingContext.setLineDash([]);
  pop();
}

function conectaComposto() {
  const composto = mapa.getComposto(mundoX(), mundoY());

  if (composto == null) {
    // Clicou em área vazia - cancela a seleção
    cancelarConexao();
    mostrarStatus(DICAS_MODO.c, 3000);
    return;
  }
  if (primeiraSelecao) {
    compostoSelecionado = composto;
    primeiraSelecao = false;
    composto.destaque = true;
    mostrarStatus(`Origem: ${composto.name}. Agora clique no composto de destino.`, 0);
  } else {
    if (composto !== compostoSelecionado) {
      mapa.insereVia(compostoSelecionado, composto);
      mostrarStatus(`Via ${compostoSelecionado.name} → ${composto.name} criada. Dê duplo clique nela para definir a fórmula.`, 4000);
    }
    cancelarConexao();
  }
}

function duploCliqueNoMapa() {
  if (SISMA_CONFIG.leitura) return;
  // no modo Mover, dois toques seguidos são seleção/cancelamento, não menu
  if (tecla === 'm') return;

  const mx = mundoX();
  const my = mundoY();
  fecharMenus();

  const composto = mapa.getComposto(mx, my);
  if (composto != null) {
    tecla = simulando ? 'p' : '';
    if (!simulando) desactiveButton();
    desenhaMenuComposto(mx, my, composto);
    return;
  }

  viaSelecionada = mapa.getVia(mx, my);
  if (viaSelecionada != null) {
    desenhaMenuVia(mx, my, viaSelecionada);
  }
}

/* ===================== Menus HTML ===================== */

// Posiciona um menu (coordenadas lógicas) dentro do container do canvas,
// sem deixá-lo sair da área visível.
function posicionarMenu(menu, x, y) {
  const container = document.getElementById('canvas-container');
  menu.parent(container);
  menu.style('max-height', `${Math.max(height, 200)}px`);
  menu.style('overflow-y', 'auto');
  const el = menu.elt;
  const largura = el.offsetWidth;
  const altura = el.offsetHeight;
  const p = mundoParaTela(x, y);
  let left = p.x + 8;
  let top = p.y + 8;
  if (left + largura > width) left = Math.max(0, width - largura - 4);
  if (top + altura > height) top = Math.max(0, height - altura - 4);
  menu.style('left', `${left}px`);
  menu.style('top', `${top}px`);
}

function desenhaMenuVia(x, y, via) {
  if (menuViaContainer) menuViaContainer.remove();

  menuViaContainer = createDiv();
  menuViaContainer.id('via-menu-container');
  menuViaContainer.parent('canvas-container');

  const header = createDiv(`<h3>Via ${via.i.name} → ${via.j.name}</h3>`);
  header.parent(menuViaContainer);

  const infoSection = createDiv();
  infoSection.parent(menuViaContainer);
  infoSection.class('via-info-section');

  const getCompostoInfo = (comp) => ({
    nome: comp?.name || 'N/A',
    valor: comp ? Number(comp.getTransparencia()).toFixed(2) : 'N/A',
  });

  [['Origem', via.i], ['Destino', via.j]].forEach(([rotulo, comp]) => {
    const info = getCompostoInfo(comp);
    const div = createDiv(`
      <div class="composto-info">
        <h4>${rotulo}</h4>
        <p><strong>${info.nome}</strong></p>
        <p>Valor: ${info.valor}</p>
      </div>
    `);
    div.parent(infoSection);
  });

  const formulas = [
    { value: "", label: "Selecione uma fórmula..." },
    { value: "((E*A)/(C+A))", label: "((E*A)/(C+A))" },
    { value: "((E*A)/(C*(1+(B/D))+A))", label: "((E*A)/(C*(1+(B/D))+A))" },
    { value: "((E*(1+(B/C))*A)/(D+A))", label: "((E*(1+(B/C))*A)/(D+A))" },
    { value: "((Object*Vm)/(Object+Km))", label: "(((Object*Vm)/(Object+Km)))" },
  ];

  const dropdownLabel = createDiv('<h4>Fórmulas disponíveis:</h4>');
  dropdownLabel.parent(menuViaContainer);

  const dropdown = createSelect();
  dropdown.addClass('formula-dropdown');
  formulas.forEach(formula => dropdown.option(formula.label, formula.value));
  dropdown.parent(menuViaContainer);

  const customSection = createDiv('<h4>Fórmula:</h4>');
  customSection.parent(menuViaContainer);

  const input = createInput(via.formula || '');
  input.attribute('placeholder', 'Ex.: Presa * 0.1');
  input.addClass('formula-input');
  input.parent(menuViaContainer);

  const dica = createDiv('Operadores <code>+ - * / ^</code> · funções <code>ln log exp sen cos tan raiz abs</code> (radianos)');
  dica.addClass('formula-dica');
  dica.parent(menuViaContainer);

  dropdown.changed(() => {
    if (dropdown.value()) input.value(dropdown.value());
  });

  const aplicar = () => {
    const formula = input.value().trim();
    if (formula === '') {
      avisar('Por favor, selecione ou digite uma fórmula válida.');
      return;
    }
    const erro = validarFormula(formula, new Set(mapa.compostos.map(c => c.name)));
    if (erro) {
      avisar(`Fórmula inválida: ${erro}`);
      return;
    }
    const npr = infixaParaNPR(formula);
    via.formula = formula;
    via.npr = npr;
    fecharMenus();
    mostrarStatus('Fórmula aplicada.');
  };
  input.elt.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') aplicar();
  });

  const applyBtn = createButton('Aplicar Fórmula');
  applyBtn.addClass('action-btn apply-btn');
  applyBtn.mousePressed(aplicar);
  applyBtn.parent(menuViaContainer);

  const removeBtn = createButton('Remover Via');
  removeBtn.addClass('action-btn remove-btn');
  removeBtn.mousePressed(async () => {
    if (await confirmar('Deseja remover esta via?')) {
      mapa.deleteVia(via);
      fecharMenus();
    }
  });
  removeBtn.parent(menuViaContainer);

  const closeBtn = createButton('Fechar');
  closeBtn.addClass('action-btn close-btn');
  closeBtn.mousePressed(fecharMenus);
  closeBtn.parent(menuViaContainer);

  posicionarMenu(menuViaContainer, x, y);
  input.elt.focus();
}

function desenhaMenuComposto(mx, my, composto) {
  apagaMenuComposto();

  menuCompostoContainer = createDiv();
  menuCompostoContainer.id('composto-menu-container');
  menuCompostoContainer.parent('canvas-container');

  const header = createDiv();
  header.class('composto-menu-header');

  const title = createDiv(`<h3>${composto.name}</h3>`);
  title.class('composto-menu-title');
  title.parent(header);

  const closeBtn = createButton('×');
  closeBtn.class('composto-close-btn');
  closeBtn.attribute('aria-label', 'Fechar');
  closeBtn.mousePressed(apagaMenuComposto);
  closeBtn.parent(header);

  header.parent(menuCompostoContainer);

  const colorLabel = createElement('label', 'Alterar Cor:');
  colorLabel.class('composto-color-label');
  colorLabel.parent(menuCompostoContainer);

  const lv = composto.getColor().levels;
  const hex = '#' + lv.slice(0, 3).map(v => v.toString(16).padStart(2, '0')).join('');
  const colorPicker = createColorPicker(hex);
  colorPicker.class('composto-color-picker');
  colorPicker.input(function () {
    const alpha = composto.getTransparencia();
    const nova = colorPicker.color();
    composto.defineCor(red(nova), green(nova), blue(nova));
    composto.defineTransparencia(alpha);
  });
  colorPicker.parent(menuCompostoContainer);

  const renameBtn = createButton('Renomear Composto');
  renameBtn.class('composto-menu-btn');
  renameBtn.mousePressed(() => renomeiaComposto(composto));
  renameBtn.parent(menuCompostoContainer);

  const deleteBtn = createButton('Excluir Composto');
  deleteBtn.class('composto-menu-btn');
  deleteBtn.mousePressed(async () => {
    if (await confirmar('Deseja remover o composto ' + composto.name + '?')) {
      removeComposto(composto);
      apagaMenuComposto();
    }
  });
  deleteBtn.parent(menuCompostoContainer);

  const valueBtn = createButton('Valor: ' + Number(composto.getTransparencia()).toFixed(2));
  valueBtn.class('composto-menu-btn');
  valueBtn.mousePressed(() => defineValor(composto));
  valueBtn.parent(menuCompostoContainer);

  const viaInfo = createDiv('Vias conectadas: ' + composto.vias.length);
  viaInfo.class('composto-menu-info');
  viaInfo.parent(menuCompostoContainer);

  posicionarMenu(menuCompostoContainer, mx, my);
}

function apagaMenuComposto() {
  if (menuCompostoContainer) {
    menuCompostoContainer.remove();
    menuCompostoContainer = null;
  }
}

/* ===================== Edição de compostos ===================== */

const PADRAO_NOME = /^[\p{L}_][\p{L}\p{N}_]*$/u;

function validarNome(name, compostoAtual = null) {
  if (!name) return 'O nome não pode ser vazio.';
  if (!PADRAO_NOME.test(name)) {
    return 'Use apenas letras, números e "_" (sem espaços), começando por uma letra. O nome é usado nas fórmulas.';
  }
  const existente = mapa.getCompostoPeloNome(name);
  if (existente && existente !== compostoAtual) return `Já existe um composto chamado "${name}".`;
  return null;
}

async function defineValor(composto) {
  apagaMenuComposto();
  const valor = await pedirTexto("Novo valor do composto (0-100):", composto.getTransparencia());
  if (valor === null) return;
  const numero = parseFloat(String(valor).replace(',', '.'));
  if (isNaN(numero) || numero < 0 || numero > 100) {
    avisar("Valor inválido: use um número entre 0 e 100.");
    return;
  }
  composto.defineTransparencia(numero);
}

async function insereComposto() {
  const mx = mundoX();
  const my = mundoY();
  if (mapa.getComposto(mx, my) != null || !mapa.mouseDentro(mx, my)) return;
  let sugestao = 'Composto';
  for (let i = 1; mapa.getCompostoPeloNome(sugestao); i++) sugestao = `Composto${i}`;
  const name = await pedirTexto("Nome do composto:", sugestao);
  if (name === null) return;
  const erro = validarNome(name.trim());
  if (erro) {
    avisar(erro);
    return;
  }
  const novo = new Composto(mx, my, name.trim());
  const lv = hexParaLevels(PALETA_SISMA[mapa.compostos.length % PALETA_SISMA.length]);
  novo.defineCor(lv[0] * 100 / 255, lv[1] * 100 / 255, lv[2] * 100 / 255);
  mapa.insereComposto(novo);
}

async function removeComposto(composto) {
  if (composto != undefined) {
    mapa.removeComposto(composto.x, composto.y);
    apagaMenuComposto();
    return;
  }
  const alvo = mapa.getComposto(mundoX(), mundoY());
  if (alvo && await confirmar(`Remover o composto ${alvo.name} e suas vias?`)) {
    mapa.removeComposto(alvo.x, alvo.y);
  }
}

// Troca o nome também nas fórmulas das vias
function renomearNasFormulas(antigo, novo) {
  const esc = antigo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`(?<![\\p{L}\\p{N}_])${esc}(?![\\p{L}\\p{N}_])`, 'gu');
  mapa.vias.forEach(v => {
    if (v.formula) {
      v.formula = v.formula.replace(re, novo);
      v.npr = infixaParaNPR(v.formula);
    }
  });
}

async function renomeiaComposto(composto) {
  apagaMenuComposto();
  const alvo = composto || mapa.getComposto(mundoX(), mundoY());
  if (!alvo) return;
  const name = await pedirTexto("Novo nome do composto:", alvo.name);
  if (name === null) return;
  const novo = name.trim();
  const erro = validarNome(novo, alvo);
  if (erro) {
    avisar(erro);
    return;
  }
  renomearNasFormulas(alvo.name, novo);
  alvo.name = novo;
}

/* ===================== Simulação ===================== */

function atualizarTempo() {
  const el = document.getElementById('tempo-sim');
  if (el) el.textContent = `t = ${Math.max(0, tempoSimulacao - 1)}`;
}

const NOMES_MODO = { d: 'Adicionar', r: 'Remover', m: 'Mover', n: 'Renomear', c: 'Conectar' };
let _ultimoModo = null;
function atualizarChipModo() {
  const chave = simulando ? 'sim' : tecla;
  if (chave === _ultimoModo) return;
  _ultimoModo = chave;
  const chip = document.getElementById('chip-modo');
  const nome = simulando ? 'Simulando…' : NOMES_MODO[tecla];
  chip.hidden = !nome;
  chip.textContent = nome || '';
  chip.classList.toggle('simulando', simulando);
}

function registrarPontoGrafico() {
  tempoSimulacao++;
  atualizarTempo();
  dadosGrafico.labels.push(tempoSimulacao - 1);
  dadosGrafico.datasets.forEach(dataset => {
    const composto = mapa.getCompostoPeloNome(dataset.label);
    if (composto) dataset.data.push(composto.getTransparencia());
  });
  grafico.update();
}

function atualizaSimulacao() {
  acumuladorPassos += velocidade * PASSOS_POR_SEGUNDO / 60;
  let passos = Math.floor(acumuladorPassos);
  acumuladorPassos -= passos;
  passos = Math.min(passos, 40); // evita travar se o navegador ficar lento
  for (let k = 0; k < passos && simulando; k++) passoSimulacao();
}

/* ===================== Velocidade ===================== */

function formatarVelocidade(v) {
  return (v < 1 ? String(v).replace('0.', ',').replace(/^,/, '0,') : String(v)) + '×';
}

function definirVelocidade(v, avisarMudanca = true) {
  // usa o valor da lista mais próximo
  velocidade = VELOCIDADES.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a));
  const rotulo = formatarVelocidade(velocidade);
  const btn = document.getElementById('btn-velocidade');
  btn.textContent = rotulo;
  btn.setAttribute('aria-label', `Velocidade ${rotulo}`);
  btn.classList.toggle('alterada', velocidade !== 1);
  document.getElementById('btn-mais-lento').disabled = velocidade === VELOCIDADES[0];
  document.getElementById('btn-mais-rapido').disabled = velocidade === VELOCIDADES[VELOCIDADES.length - 1];
  if (avisarMudanca) mostrarStatus(`Velocidade da simulação: ${rotulo}`, 1500);
}

function mudarVelocidade(direcao) {
  const i = VELOCIDADES.indexOf(velocidade);
  const j = Math.min(Math.max(i + direcao, 0), VELOCIDADES.length - 1);
  definirVelocidade(VELOCIDADES[j]);
}

function passoSimulacao() {
  if (!simulando || !mapa.compostos || mapa.compostos.length === 0) {
    pararSimulacao();
    return;
  }

  // Um ponto no gráfico a cada 20 passos (antes de aplicar as vias)
  if (frameCounter % 20 === 0) {
    registrarPontoGrafico();
  }

  for (const via of mapa.vias) {
    if (via.npr && via.npr.length > 0) {
      try {
        const delta = avaliarNPR(via.npr, mapa);
        const valorOrigem = via.i.getTransparencia();
        const valorDestino = via.j.getTransparencia();
        // Garante que o valor transferido não exceda o disponível
        if (valorOrigem - delta <= 0) {
          via.j.defineTransparencia(valorDestino + valorOrigem);
          via.i.defineTransparencia(0);
        } else {
          // Não ultrapassa o valor máximo de 100
          via.i.defineTransparencia(constrain(valorOrigem - delta, 0, 100));
          via.j.defineTransparencia(constrain(valorDestino + delta, 0, 100));
        }
      } catch (e) {
        console.error(`Erro ao avaliar a fórmula para a via entre '${via.i.name}' e '${via.j.name}': ${e.message}`);
        pararSimulacao();
        avisar(`Erro na fórmula da via ${via.i.name} → ${via.j.name}: ${e.message}`);
        return;
      }
    }
  }
  frameCounter++;
}

/* ===================== Desenho ===================== */

function atualizarCursor() {
  if (mouseX < 0 || mouseY < 0 || mouseX > width || mouseY > height) return;
  const sobre = mapa.getComposto(mundoX(), mundoY());
  if (compostoArrastado || (panorama && panorama.moveu)) cursor('grabbing');
  else if (tecla === 'd' && !sobre) cursor(CROSS);
  else if (sobre && ['r', 'n', 'c'].includes(tecla)) cursor(HAND);
  else if (sobre) cursor('grab');
  else if (zoomMapa > 1 && ['', 'm', 'p'].includes(tecla)) cursor('grab'); // dá para arrastar o fundo
  else cursor(ARROW);
}

// Área do mapa (branca, pontilhada); fora dela, cinza (visível ao reduzir o zoom)
function desenharFundo() {
  push();
  fill(100);
  stroke(84, 86, 89);
  strokeWeight(1 / zoomMapa);
  rect(0, 0, MUNDO_W, MUNDO_H);
  stroke(85, 88, 92);
  strokeWeight(1.6);
  for (let x = 20; x < MUNDO_W; x += 25) {
    for (let y = 20; y < MUNDO_H; y += 25) point(x, y);
  }
  pop();
}

function draw() {
  background(93, 94, 95);
  push();
  scale(escala);
  translate(vista.x, vista.y);
  scale(zoomMapa);
  desenharFundo();
  mapa.show();
  desenharPreviaMovimento();
  pop();
  atualizarCursor();
  atualizarChipModo();
  if (frameCount % 15 === 0) sincronizarTexto();

  if (simulando) {
    atualizaSimulacao();
  }
}
