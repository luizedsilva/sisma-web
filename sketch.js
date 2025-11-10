//var myMenu = new Menu(0, 0, screenWidth, 65, []);
var menuComposto;
let tecla;
let headerX = 0;
let headerY = 0;
let botaoX = 5;
let botaoY = 30;
let botaoW = 40;
let botaoH = 25;
let espacamento = 50;
let compostos = [];
let x1, y1, x2, y2;
let primeiraSelecao = true;
let compostoSelecionado = null;
var composto1;
let mapa;
let destacado;
let viaSelecionada;
let canvasWidth;
let canvasHeight;
let simulando = false;
let activeViaIndex = -1;
let frameCounter = 0;
const epsilon = 0.01;

//Variaveis para restaurar o mapa
let backupMapa = null;

//Grafico
let grafico;
let dadosGrafico = {
  labels: [], //Eixo X (tempo)
  datasets: [] //Eixo Y (linhas dos compostos)
};
let tempoSimulacao = 0;
Chart.register(ChartZoom);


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
  const ctx = document.getElementById('grafico').getContext('2d');
  grafico = new Chart(ctx, {
    type: 'line', // Tipo de gráfico
    data: dadosGrafico,
    options: {
      animation: false, // Desativar animações para performance
      scales: {
        x: {
          title: { display: true, text: 'Tempo' }
        },
        y: {
          title: { display: true, text: 'Valor' },
          min: 0,
          max: 100 // Define o eixo Y fixo de 0 a 100
        }
      },
      plugins: {
        zoom: {
          zoom: {
            wheel: {
              enabled: true,
            },
            pinch: {
              enabled: true
            },
            mode: 'x',
          },
          pan: {
            enabled: true,
            mode: 'x',
            modifierKey: null,
          }
        },
        customCanvasBackgroundColor: {
          color: 'white',
        }
      }
    },
    plugins: [plugin],
  });
}

function mouseNoGrafico() {
  const chartCanvas = document.getElementById('grafico');
  if (!chartCanvas) return false;
  const rect = chartCanvas.getBoundingClientRect();
  return (
    winMouseX >= rect.left &&
    winMouseX <= rect.right &&
    winMouseY >= rect.top &&
    winMouseY <= rect.bottom
  );
}

function preparardadosGrafico() {
  dadosGrafico.labels = [];
  dadosGrafico.datasets = [];
  tempoSimulacao = 0;
  mapa.compostos.forEach(composto => {
    let cor = composto.getColor();
    let corCSS = `rgba(${red(cor)}, ${green(cor)}, ${blue(cor)}, 1)`;

    dadosGrafico.datasets.push({
      label: composto.name,
      data: [],
      borderColor: corCSS,
      borderWidth: 2,
      fill: false,
      tension: 0.2,
      backgroundColor: corCSS,
      pointRadius: 1
    });
  });
}

/**
* Carrega o exemplo do modelo Predador-Presa diretamente no mapa.
* Limpa o mapa atual e configura os compostos e vias para a simulação.
*/
function carregarExemploPredadorPresa() {
  // Limpa o mapa de quaisquer compostos ou vias existentes
  mapa.compostos = [];
  mapa.vias = [];

  // 1. Cria os compostos com suas posições e valores iniciais
  const fonte = new Composto(50, 100, "Fonte");
  //fonte amarela
  fonte.defineCor(255, 255, 0);
  fonte.defineTransparencia(100);

  const grama = new Composto(100, 200, "Grama");
  grama.defineCor(0, 255, 0);
  grama.defineTransparencia(50);

  const coelhos = new Composto(150, 300, "Coelhos");
  //coelhos rosinha
  coelhos.defineCor(255, 192, 203);
  coelhos.defineTransparencia(20);

  const raposas = new Composto(200, 400, "Raposas");
  raposas.defineCor(255, 0, 0);
  raposas.defineTransparencia(10);

  const sumidouro = new Composto(500, 200, "Sumidouro");
  sumidouro.defineCor(0, 0, 0);
  sumidouro.defineTransparencia(0);

  // Adiciona os compostos ao mapa
  mapa.insereComposto(fonte);
  mapa.insereComposto(grama);
  mapa.insereComposto(coelhos);
  mapa.insereComposto(raposas);
  mapa.insereComposto(sumidouro);


  // 2. Cria as vias e define suas fórmulas
  // Via 1: Crescimento da Grama
  const via1 = mapa.insereVia(fonte, grama);
  via1.formula = "Fonte * 0.01 * (100 - Grama) / 100";
  via1.npr = infixaParaNPR(via1.formula);

  // Via 2: Coelhos comem Grama
  const via2 = mapa.insereVia(grama, coelhos);
  via2.formula = "Grama * Coelhos * 0.001";
  via2.npr = infixaParaNPR(via2.formula);

  // Via 3: Coelhos morrem
  const via3 = mapa.insereVia(coelhos, sumidouro);
  via3.formula = "Coelhos * 0.01";
  via3.npr = infixaParaNPR(via3.formula);

  // Via 4: Raposas comem Coelhos
  const via4 = mapa.insereVia(coelhos, raposas);
  via4.formula = "Coelhos * Raposas * 0.002";
  via4.npr = infixaParaNPR(via4.formula);

  // Via 5: Raposas morrem
  const via5 = mapa.insereVia(raposas, sumidouro);
  via5.formula = "Raposas * 0.01";
  via5.npr = infixaParaNPR(via5.formula);

  console.log("Exemplo Predador-Presa carregado.");
}

function carregarExemplo2() {
  // Limpa o mapa de quaisquer compostos ou vias existentes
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
  console.log("Exemplo 2 carregado.");
}


function presaPredador() {
  // Limpa o mapa de quaisquer compostos ou vias existentes
  mapa.compostos = [];
  mapa.vias = [];

  // 1. Cria os compostos com suas posições e valores iniciais
  const presa = new Composto(50, 100, "Presa");
  presa.defineTransparencia(100);

  const predador = new Composto(100, 200, "Predador");
  predador.defineCor(0, 0, 255);
  predador.defineTransparencia(0);

  mapa.insereComposto(presa);
  mapa.insereComposto(predador);

  // 2. Cria as vias e define suas fórmulas
  // Via 1: Crescimento da Grama
  const via1 = mapa.insereVia(presa, predador);
  via1.formula = "((Presa*50)/(Presa+50))";
  via1.npr = infixaParaNPR(via1.formula);

  // Via 2: Coelhos comem Grama
  const via2 = mapa.insereVia(predador, presa);
  via2.formula = "((Predador*50)/(Predador+50))";
  via2.npr = infixaParaNPR(via2.formula);

  console.log("Exemplo Predador-Presa carregado.");
}


function setup() {
  colorMode(RGB, 100);
  canvasWidth = 800;
  canvasHeight = 600;
  let canvas = createCanvas(canvasWidth, canvasHeight - 65);
  canvas.parent('canvas-container');
  //canvas.style('margin', '0 auto');
  canvas.style('background-color', '#f0f0f0');
  canvas.style('border', '5px solid #ccc');
  frameRate(60);
  mapa = new Mapa(width, height);
  background(220);
  // let composto1 = new Composto(100, 100, "Composto 1", 50);
  // let composto2 = new Composto(200, 200, "Composto 2", 50);
  // mapa.insereComposto(composto1);
  // mapa.insereComposto(composto2);
  // mapa.insereVia(composto1, composto2);
  // mapa.insereVia(composto2, composto1);
  //carregarExemploPredadorPresa();
  presaPredador();
  //carregarExemplo2();
  inicializarGrafico();
  // Cria o menu de botões
  setupMenuButtons();
}

function windowsResized() {
  resizeCanvas(screenWidth, screenHeight - 65);
  mapa.resize(width, height - 65);
}

function restaurarBackup() {
  if (backupMapa == null) {
    console.log("Nenhum backup disponível para restaurar.");
    return;
  }
  console.log("Restaurando mapa a partir do backup.");
  console.log(backupMapa);
  simulando = false;
  //Limpando o mapa atual
  mapa.compostos = [];
  mapa.vias = [];
  //Restaura os compostos
  backupMapa.compostos.forEach(data => {
    const c = new Composto(data.x, data.y, data.name, data.transparencia);
    c.defineCor(red(data.cor), green(data.cor), blue(data.cor));
    mapa.insereComposto(c);
  });
  //Restaura as vias
  backupMapa.vias.forEach(data => {
    const compA = mapa.getCompostoPeloNome(data.from_name);
    const compB = mapa.getCompostoPeloNome(data.to_name);
    if (compA && compB) {
      const v = mapa.insereVia(compA, compB);
      v.formula = data.formula;
      v.npr = infixaParaNPR(v.formula);
    }
  });
  dadosGrafico.labels = [];
  dadosGrafico.datasets = [];
  tempoSimulacao = 0;
  frameCounter = 0;
  grafico.update();
  backupMapa = null;
}

//Prepara o mapa atual para o download em formato JSON
function baixarMapaJSON() {
  console.log("Preparando mapa para download em JSON.");
  const mapaSerializado = {
    compostos: [],
    vias: []
  };

  //Percorre os compostos e guarda os dados
  mapa.compostos.forEach(c => {
    mapaSerializado.compostos.push({
      name: c.name,
      x: c.x,
      y: c.y,
      transparencia: c.getTransparencia(),
      cor: c.getColor()
    });
  });

  //Percorre as vias e guarda os dados
  mapa.vias.forEach(v => {
    mapaSerializado.vias.push({
      from_name: v.i.name,//Guarda o NOME do composto de origem
      to_name: v.j.name,//Guarda o NOME do composto de destino
      formula: v.formula
    });
  });

  //Converte o objeto para uma string JSON
  const jsonString = JSON.stringify(mapaSerializado, null, 2);

  //Cria um blob para download
  const blob = new Blob([jsonString], { type: 'application/json' });

  //Cria um link temporário para download
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'mapa_sisma.json';

  //Simula o clique para iniciar o download
  document.body.appendChild(a);
  a.click();

  //Remove o link temporário
  document.body.removeChild(a);
  URL.revokeObjectURL(a.href);

  console.log("Download iniciado.");
}

//Limpa o mapa atual e carrega um novo a partir de um arquivo JSON
function carregarMapaJSON(jsonString) {
  try {
    //Converte a string JSON de volta para um objeto
    const data = JSON.parse(jsonString);
    //Validação de estrutura
    if (!data.compostos || !data.vias) {
      throw new Error("Estrutura JSON inválida.");
    }
    //Para simulação e limpa o mapa atual
    simulando = false;
    desactiveButton();
    tecla = '';
    mapa.compostos = [];
    mapa.vias = [];
    backupMapa = null; //Limpa o backup ao carregar um novo mapa

    //Limpa o gráfico
    dadosGrafico.labels = [];
    dadosGrafico.datasets = [];
    tempoSimulacao = 0;
    grafico.update();

    //Recria os compostos
    data.compostos.forEach(cData => {
      const c = new Composto(cData.x, cData.y, cData.name, cData.transparencia);
      c.defineCor(cData.cor.levels[0], cData.cor.levels[1], cData.cor.levels[2]);
      mapa.insereComposto(c);
    });
    //Recria as vias
    data.vias.forEach(vData => {
      const compA = mapa.getCompostoPeloNome(vData.from_name);
      const compB = mapa.getCompostoPeloNome(vData.to_name);
      if (compA && compB) {
        const v = mapa.insereVia(compA, compB);
        v.formula = vData.formula;
        v.npr = infixaParaNPR(v.formula);
      }
    });
    console.log("Mapa carregado com sucesso a partir do JSON.");
  } catch (e) {
    console.error("Erro ao carregar mapa JSON:", e);
    alert("Erro ao carregar mapa JSON: " + e.message);
  }
}




function setupMenuButtons() {
  document.getElementById('btn-add').addEventListener('click', () => {
    if (tecla === 'd') {
      // Se o botão ja estiver ativo, desativa
      desactiveButton();
      tecla = '';
      return;
    }
    toggleActiveButton('btn-add');
    tecla = 'd';
  });

  document.getElementById('btn-remove').addEventListener('click', () => {
    if (tecla === 'r') {
      // Se o botão ja estiver ativo, desativa
      desactiveButton();
      tecla = '';
      return;
    }
    tecla = 'r';
    toggleActiveButton('btn-remove');
  });

  document.getElementById('btn-move').addEventListener('click', () => {
    if (tecla === 'm') {
      // Se o botão ja estiver ativo, desativa
      desactiveButton();
      tecla = '';
      return;
    }
    tecla = 'm';
    toggleActiveButton('btn-move');
  });

  document.getElementById('btn-edit').addEventListener('click', () => {
    if (tecla === 'n') {
      // Se o botão ja estiver ativo, desativa
      desactiveButton();
      tecla = '';
      return;
    }
    tecla = 'n';
    toggleActiveButton('btn-edit');
  });

  document.getElementById('btn-connect').addEventListener('click', () => {
    if (tecla === 'c') {
      // Se o botão ja estiver ativo, desativa
      desactiveButton();
      tecla = '';
      return;
    }
    tecla = 'c';
    toggleActiveButton('btn-connect');
  });

  document.getElementById('btn-play').addEventListener('click', () => {
    simulando = !simulando;
    frameRate(20);
    if (simulando) {
      tecla = 'p';
      toggleActiveButton('btn-play');
      if (backupMapa == null || dadosGrafico.datasets.length === 0) {
        //Salva o estado atual do mapa para restaurar depois
        console.log("Salvando estado do mapa para restaurar depois.");
        backupMapa = { compostos: [], vias: [] };
        //Fazendo copia dos compostos
        mapa.compostos.forEach(c => {
          backupMapa.compostos.push({
            name: c.name,
            x: c.x,
            y: c.y,
            transparencia: c.getTransparencia(),
            cor: c.getColor()
          });
        });
        //Fazendo copia das vias
        mapa.vias.forEach(v => {
          backupMapa.vias.push({
            from_name: v.i.name,//Guarda o NOME do composto de origem
            to_name: v.j.name,//Guarda o NOME do composto de destino
            formula: v.formula
          });
        });
        preparardadosGrafico();
      }
    } else {
      tecla = '';
      desactiveButton();
    }
  });

  document.getElementById('btn-stop').addEventListener('click', () => {
    if (tecla === 's') {
      // Se o botão ja estiver ativo, desativa
      desactiveButton();
      tecla = '';
      return;
    }
    tecla = 's';
    simulando = false;
    desactiveButton();
    tecla = '';
    frameRate(60);
  });

  document.getElementById('btn-reset').addEventListener('click', () => {
    simulando = false;
    desactiveButton();
    tecla = '';
    restaurarBackup();
    frameRate(60);
  });


  document.getElementById('btn-download').addEventListener('click', () => {
    baixarMapaJSON();
  });

  const fileInput = document.getElementById('file-input-json');

  document.getElementById('btn-upload').addEventListener('click', () => {
    fileInput.click();//Abre o seletor de arquivos
  });

  fileInput.addEventListener('change', (event) => {
    const file = event.target.files[0];
    if (!file) {
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const fileContent = e.target.result;
      carregarMapaJSON(fileContent);
    }
    reader.onerror = (e) => {
      alert("Erro ao ler o arquivo: ");
      console.error("Erro ao ler o arquivo:", e);
    };
    reader.readAsText(file);
    event.target.value = '';//Reseta o input para permitir carregar o mesmo arquivo novamente se necessário
  });
}


//Desativa o botão ativo no menu superior
function desactiveButton() {
  const buttons = document.querySelectorAll('.menu-buttons button');
  buttons.forEach(btn => {
    btn.classList.remove('active');
  });
}


// Ativa o botão selecionado no menu superior
function toggleActiveButton(activeId) {
  const buttons = document.querySelectorAll('.menu-buttons button');
  buttons.forEach(btn => {
    if (btn.id === activeId) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });
}


function mouseClicked() {

  if (mouseNoGrafico()) {
    return;
  }

  //Não processa conexão se estiver arrastando ou fora do mapa
  if (compostoArrastado || !mapa.mouseDentro(mouseX, mouseY)) {
    return;
  }
  if (tecla == 'd') {
    insereComposto();
  } else if (tecla == 'r') {
    removeComposto();
  } else if (tecla == 'n') {
    renomeiaComposto();
  } else if (tecla == 'c') {
    conectaComposto();
  }
  exitPointerLock();
}

function mousePressed() {
  // if (viaDestacada) {
  //   if (mapa.mouseDentro(mouseX, mouseY)) {
  //     pontoMeio.x = mouseX;
  //     pontoMeio.y = mouseY;
  //   }
  // }
  if (mouseNoGrafico()) {
    return;
  }
}

function keyPressed() {
  if (keyCode === ESCAPE) {
    apagaMenuComposto();
    const buttons = document.querySelectorAll('.menu-buttons button');
    buttons.forEach(btn => {
      btn.classList.remove('active');
    });
    tecla = '';
    if (menuComposto) {
      menuComposto.remove();
      menuComposto = null;
    }
    if (menuViaContainer) {
      menuViaContainer.remove();
    }
    menuViaContainer = null;
    viaSelecionada = null;
    viaDestacada = false;
    return;
  }
}

function conectaComposto() {
  let mx = mouseX;
  let my = mouseY;

  if (!mapa.mouseDentro(mx, my)) {
    return;
  }

  let composto = mapa.getComposto(mx, my);

  if (composto != null) {
    if (primeiraSelecao) {
      // Primeira seleção - armazena o composto
      compostoSelecionado = composto;
      primeiraSelecao = false;
      composto.destaque = true; // Adicione esta propriedade à classe Composto para feedback visual
    } else {
      // Segunda seleção - cria a via
      primeiraSelecao = true;

      if (composto !== compostoSelecionado) {
        // Cria a via entre os dois compostos
        mapa.insereVia(compostoSelecionado, composto);
      }

      // Remove o destaque
      compostoSelecionado.destaque = false;
      compostoSelecionado = null;
    }
  } else {
    // Clicou em área vazia - cancela a seleção
    if (compostoSelecionado) {
      compostoSelecionado.destaque = false;
      compostoSelecionado = null;
    }
    primeiraSelecao = true;
  }
}


let compostoArrastado = null;
let offsetX = 0;
let offsetY = 0;


function mouseDragged() {
  if (mouseNoGrafico()) {
    return;
  }
  // Verifica se está dentro do mapa
  if (mapa.mouseDentro(mouseX, mouseY)) {
    // Se não está arrastando um composto ainda, verifica se pegou um
    if (!compostoArrastado) {
      compostoArrastado = mapa.getComposto(mouseX, mouseY);

      if (compostoArrastado) {
        // Calcula a diferença entre o mouse e o centro do composto
        offsetX = compostoArrastado.x - mouseX;
        offsetY = compostoArrastado.y - mouseY;

        // Se estava no meio de uma conexão, cancela
        if (!primeiraSelecao && compostoSelecionado) {
          compostoSelecionado = null;
          primeiraSelecao = true;
        }
      }
    }

    // Move o composto se estiver sendo arrastado
    if (compostoArrastado) {
      compostoArrastado.x = mouseX + offsetX;
      compostoArrastado.y = mouseY + offsetY;
    }
  }
}


function mouseReleased() {
  if (mouseNoGrafico()) {
    return;
  }
  // Quando soltar o mouse, para de arrastar
  if (compostoArrastado) {
    compostoArrastado = null;
  }
}


function doubleClicked() {
  if (mouseNoGrafico()) {
    return;
  }

  // Resetar seleções anteriores
  viaSelecionada = null;
  viaDestacada = false;

  // Obter coordenadas ajustadas (considerando scroll/pan do canvas se aplicável)
  const mx = mouseX;
  const my = mouseY;

  // Verificar se o clique foi dentro da área do mapa
  if (!mapa.mouseDentro(mx, my)) {
    if (menuComposto) {
      menuComposto = null;
    }
    return;
  }

  // Verificar se clicou em um composto
  const composto = mapa.getComposto(mx, my);
  if (composto != null) {
    tecla = '';
    primeiraVez = true;

    // Fechar menu anterior se existir
    if (menuComposto) {
      menuComposto = null;
    }

    // Criar novo menu para o composto
    desenhaMenuComposto(mx, my, composto);
    return;
  }

  // Verificar se clicou em uma via
  viaSelecionada = mapa.getVia(mx, my);
  if (viaSelecionada != null) {
    // Fechar menu anterior se existir
    if (menuComposto) {
      menuComposto = null;
    }

    // Criar novo menu para a via
    desenhaMenuVia(mx, my, viaSelecionada);
    console.log("Via selecionada:", viaSelecionada);
    return;
  }

  // Caso clique em área vazia do mapa
  if (menuComposto) {
    menuComposto = null;
  }
}

// function desenhaMenuVia(mx, my, via) {
//   viaDestacada = true;
//   viaSelecionada = via;
//   push();
//   via.color = color(255, 0, 0);
//   via.colorText = color(255);
//   translate(mx, my);
//   menuComposto = new Menu(mx, my, 120, 110, []);
//   menuComposto.addItem(new Header(0, 0, 120, 20, "Via", (dx, dy) => { menuComposto.shift(dx, dy); }))
//   menuComposto.addItem(new Button(105, 2, 15, 15, "X", true, () => { apagaMenuComposto(); }));
//   menuComposto.addItem(new Button(10, 25, 100, 15, "Inserir formula", true, () => { insereFormula(via); }));
//   menuComposto.addItem(new Button(10, 45, 100, 15, "Excluir", true, () => { removeVia(via); }));
//   pop();
//   return;
// }

function desenhaMenuVia(x, y, via) {
  // Fecha qualquer menu existente
  if (menuViaContainer) {
    menuViaContainer.remove();
  }

  // Cria o container principal do menu
  menuViaContainer = createDiv();
  menuViaContainer.id('via-menu-container');
  menuViaContainer.style('left', `${x}px`);
  menuViaContainer.style('top', `${y}px`);

  // Cabeçalho do menu
  const header = createDiv(`<h3>Via</h3>`);
  header.parent(menuViaContainer);

  //Seção de informações dos compostos conectados
  const infoSection = createDiv();
  infoSection.parent(menuViaContainer);
  infoSection.class('via-info-section');

  //Função para obter informações dos compostos
  const getCompostoInfo = (comp) => ({
    nome: comp?.name || 'N/A',
    valor: comp?.getTransparencia?.() || 'N/A',
  });

  const infoComp1 = getCompostoInfo(via.i);
  const composto1Info = createDiv(`
    <div class="composto-info">
      <h4>Composto 1</h4>
      <p><strong>Nome:</strong> ${infoComp1.nome}</p>
      <p><strong>Valor:</strong> ${infoComp1.valor}</p>
    </div>
  `);
  composto1Info.parent(infoSection);

  // Informações do composto 2 (via.comp2)
  const infoComp2 = getCompostoInfo(via.j);
  const composto2Info = createDiv(`
    <div class="composto-info">
      <h4>Composto 2</h4>
      <p><strong>Nome:</strong> ${infoComp2.nome}</p>
      <p><strong>Valor:</strong> ${infoComp2.valor}</p>
    </div>
  `);
  composto2Info.parent(infoSection);


  // Lista de fórmulas pré-definidas que liga os compostos conectados
  const formulas = [
    { value: "", label: "Selecione uma fórmula..." },
    { value: "((E*A)/(C+A))", label: "((E*A)/(C+A))" },
    { value: "((E*A)/(C*(1+(B/D))+A))", label: "((E*A)/(C*(1+(B/D))+A))" },
    { value: "((E*(1+(B/C))*A)/(D+A))", label: "((E*(1+(B/C))*A)/(D+A))" },
    { value: "((Object*Vm)/(Object+Km))", label: "(((Object*Vm)/(Object+Km)))" },
  ];

  // Cria dropdown de fórmulas
  const dropdownLabel = createDiv('<h4>Fórmulas disponíveis:</h4>');
  dropdownLabel.parent(menuViaContainer);

  const dropdown = createSelect();
  dropdown.addClass('formula-dropdown');

  // Preenche o dropdown com as opções
  formulas.forEach(formula => {
    dropdown.option(formula.label, formula.value);
  });

  dropdown.parent(menuViaContainer);

  // Seção de fórmula personalizada
  const customSection = createDiv('<h4>Ou insira uma fórmula personalizada:</h4>');
  customSection.parent(menuViaContainer);

  // Campo de entrada
  const input = createInput();
  input.attribute('placeholder', via.formula || 'Digite sua fórmula aqui...');
  input.addClass('formula-input');
  input.parent(menuViaContainer);

  // Atualiza o campo de texto quando seleciona uma fórmula
  dropdown.changed(() => {
    if (dropdown.value()) {
      input.value(dropdown.value());
    }
  });


  // Botão de aplicar
  const applyBtn = createButton('Aplicar Fórmula');
  applyBtn.addClass('action-btn apply-btn');

  applyBtn.mousePressed(() => {
    if (input.value().trim() !== '') {
      via.formula = input.value().trim();
      console.log(`Fórmula aplicada à via ${via.id}: ${via.formula}`);
      //Transforma a formula utilizando NPR
      via.npr = infixaParaNPR(via.formula);
      // Fecha o menu
      menuViaContainer.remove();
    } else {
      alert('Por favor, selecione ou digite uma fórmula válida.');
    }
  });

  applyBtn.parent(menuViaContainer);

  // Botão de remover a via
  const removeBtn = createButton('Remover Via');
  removeBtn.addClass('action-btn remove-btn');

  removeBtn.mousePressed(() => {
    if (confirm('Deseja remover esta via?')) {
      if (via && typeof removeVia === 'function') {
        removeVia(via);
        console.log(`Via ${via.id} removida.`);
        menuViaContainer.remove();
        menuViaContainer = null;
        viaSelecionada = null;
      } else {
        alert('Erro ao remover a via. Tente novamente.');
      }
    }
  });
  removeBtn.parent(menuViaContainer);

  // Botão de fechar
  const closeBtn = createButton('Fechar');
  closeBtn.addClass('action-btn close-btn');

  closeBtn.mousePressed(() => {
    menuViaContainer.remove();
    menuViaContainer = null;
  });

  closeBtn.parent(menuViaContainer);

  // Ajusta posição se o menu estiver saindo da tela
  adjustMenuPosition(menuViaContainer, x, y);
}

// Função auxiliar para ajustar posição do menu
function adjustMenuPosition(menu, x, y) {
  const menuWidth = parseInt(menu.style('width'));
  const menuHeight = 350; // Altura aproximada do menu

  if (x + menuWidth > width) {
    menu.style('left', `${width - menuWidth - 10}px`);
  }

  if (y + menuHeight > height) {
    menu.style('top', `${height - menuHeight - 10}px`);
  }
}

// Variável global para controle do menu
let menuViaContainer = null;



function selecionaVia(via) {
  push();
  strokeWeight(2);
  stroke(255, 0, 0);
  let x1 = via.i.x;
  let y1 = via.i.y;
  let x2 = via.j.x;
  let y2 = via.j.y;
  mapa.desenhaSeta(x1, y1, x2, y2);
  pop();
}


// function desenhaMenuComposto(mx, my, composto) {
//   push();
//   composto1 = composto;
//   //composto.color = color(255, 0, 0);
//   //composto.colorText = color(255);
//   translate(mx, my);
//   menuComposto = new Menu(mx, my, 120, 110, []);
//   menuComposto.addItem(new Header(0, 0, 120, 20, composto.name, (dx, dy) => { menuComposto.shift(dx, dy); }))
//   menuComposto.addItem(new Button(105, 2, 15, 15, "X", true, () => { apagaMenuComposto(); }));
//   menuComposto.addItem(new Button(10, 25, 100, 15, "Renomear", true, () => { renomeiaComposto(composto); }));
//   menuComposto.addItem(new Button(10, 45, 100, 15, "Excluir", true, () => { removeComposto(composto); }));
//   menuComposto.addItem(new Button(10, 65, 100, 15, "Valor: " + (composto.getTransparencia()), true, () => { defineValor(composto); }));
//   menuComposto.addItem(new Texto(10, 85, 100, 15, "Vias: " + composto.vias.length), true);
//   pop();
// }

let menuCompostoContainer = null;

function desenhaMenuComposto(mx, my, composto) {
  // Fecha qualquer menu existente
  if (menuViaContainer) {
    return;
  }

  if (menuCompostoContainer) {
    menuCompostoContainer.remove();
  }

  compostoSelecionado = composto;

  menuCompostoContainer = createDiv();
  menuCompostoContainer.id('composto-menu-container');
  menuCompostoContainer.style('left', `${mx}px`);
  menuCompostoContainer.style('top', `${my}px`);

  const header = createDiv();
  header.class('composto-menu-header');

  const title = createDiv(`<h3>${composto.name}</h3>`);
  title.class('composto-menu-title');
  title.parent(header);

  const closeBtn = createButton('x');
  closeBtn.class('composto-close-btn');
  closeBtn.mousePressed(apagaMenuComposto);
  closeBtn.parent(header);

  header.parent(menuCompostoContainer);

  // Seletor de cor
  const colorLabel = createElement('label', 'Alterar Cor:');
  colorLabel.class('composto-color-label');
  colorLabel.parent(menuCompostoContainer);

  const colorPicker = createColorPicker(composto.color || '#FF0000');
  //Salva a transparencia
  let alpha = composto.getTransparencia();
  colorPicker.class('composto-color-picker');
  colorPicker.input(function () {
    composto.color = colorPicker.color();
    composto.defineTransparencia(alpha);
    // Atualiza visualização
    if (composto.updateColor) {
      composto.defineCor(red(composto.color), green(composto.color), blue(composto.color));
      composto.defineTransparencia(alpha);
    }
  });
  colorPicker.parent(menuCompostoContainer);

  //Renomear
  const renameBtn = createButton('Renomear Composto');
  renameBtn.class('composto-menu-btn');
  renameBtn.mousePressed(() => renomeiaComposto(composto));
  renameBtn.parent(menuCompostoContainer);

  //Excluir
  const deleteBtn = createButton('Excluir Composto');
  deleteBtn.class('composto-menu-btn');
  deleteBtn.mousePressed(() => {
    if (confirm('Deseja remover o composto ' + composto.name + '?')) {
      removeComposto(composto);
      apagaMenuComposto();
    }
  });
  deleteBtn.parent(menuCompostoContainer);

  //Valor/Transparência
  const valueBtn = createButton('Valor: ' + composto.getTransparencia());
  valueBtn.class('composto-menu-btn');
  valueBtn.mousePressed(() => defineValor(composto));
  valueBtn.parent(menuCompostoContainer);

  //Vias
  const viaInfo = createDiv('Vias conectadas: ' + composto.vias.length);
  viaInfo.class('composto-menu-info');
  viaInfo.parent(menuCompostoContainer);

  // Ajusta a posição do menu se necessário
  adjustMenuPosition(menuCompostoContainer, mx, my);

}

function defineValor(composto) {
  let min = 0;
  let max = 100;
  let valor = prompt("Digite o novo valor do composto (0-100): ", composto.getTransparencia());
  if (!valor) {
    alert("Erro: Valor vazio!");
    apagaMenuComposto();
    return;
  } else if (valor < min || valor > max) {
    alert("Erro: Valor fora do intervalo!");
    apagaMenuComposto();
    return;
  }
  composto.defineTransparencia(valor);
  console.log(composto.getColor());
  apagaMenuComposto();
}


function insereComposto() {
  let mx = mouseX;
  let my = mouseY;
  let insere = mapa.getComposto(mx, my);
  if (insere == null && mapa.mouseDentro(mx, my)) {
    let name = prompt("Digite o nome do composto: ", "Composto");
    if (!name) {
      alert("Erro: Composto vazio!");
      return;
    }
    mapa.compostos.push(new Composto(mx, my, name));
    console.log(mapa.compostos);
  }
}

function removeComposto(composto) {
  if (composto != undefined) {
    mapa.removeComposto(composto.x, composto.y);
    apagaMenuComposto();
    return;
  }
  let mx = mouseX;
  let my = mouseY;
  mapa.removeComposto(mx, my);
}

function removeVia(via) {
  if (viaSelecionada == null) {
    alert("Erro: Nenhuma via selecionada!");
    return;
  }
  mapa.deleteVia(via);
  apagaMenuComposto();
  viaSelecionada = null;
  viaDestacada = false;
  return;
}


function renomeiaComposto(composto) {
  if (composto != undefined) {
    let name = prompt("Digite o novo nome do composto: ", composto.name);
    if (!name) {
      alert("Erro: Nome vazio!");
      apagaMenuComposto();
      return;
    }
    composto.name = name;
    apagaMenuComposto();
    return;
  }
  let mx = mouseX;
  let my = mouseY;
  let composto1 = mapa.getComposto(mx, my);
  if (composto1 != null) {
    let name = prompt("Digite o novo nome do composto: ", composto1.name);
    if (!name) {
      alert("Erro: Nome vazio!");
      return;
    }
    composto1.name = name;
  }
}

// function apagaMenuComposto() {
//   tecla = '';
//   // if (composto1 != null) {
//   //   composto1.color = color(255);
//   //   composto1.colorText = color(0);
//   // }
//   menuComposto = null;
//   elem2 = null;
//   viaDestacada = false;
//   viaSelecionada = null;
//   exitPointerLock();
// }

function apagaMenuComposto() {
  if (menuCompostoContainer) {
    menuCompostoContainer.remove();
    menuCompostoContainer = null;
    compostoSelecionado = null;
  }
  tecla = '';
}

function adjustMenuPosition(menu, x, y) {
  const menuWidth = parseInt(menu.style('width'));
  const menuHeight = 250; // Altura aproximada do menu

  if (x + menuWidth > width) {
    menu.style('left', `${width - menuWidth - 10}px`);
  }

  if (y + menuHeight > height) {
    menu.style('top', `${height - menuHeight - 10}px`);
  }
}


function dentroCanva() {
  let mx = mouseX;
  let my = mouseY;
  return (mx > 30 && mx < (canvasWidth) && my > 45 && my < (canvasHeight - 45));
}

function iniciaSimulacao() {
  simulando = true;
  //Procura a primeira via com composto > 0
  activeViaIndex = mapa.vias.findIndex(v => v.i && v.i.getTransparencia() > epsilon);
  if (activeViaIndex === -1) {
    //nada para simular
    simulando = false;
  } else {
    console.log("Iniciando simulação na via index:", activeViaIndex);
  }
}

function atualizaSimulacao() {
  if (!simulando || !mapa.compostos || mapa.compostos.length === 0) {
    simulando = false;
    frameRate(60);
    return;
  }
  frameRate(20);

  for (const via of mapa.vias) {
    if (via.npr && via.npr.length > 0) {
      try {
        const delta = avaliarNPR(via.npr, mapa);
        const valorOrigem = via.i.getTransparencia();
        const valorDestino = via.j.getTransparencia();
        //
        if (frameCounter % 20 === 0) {
          tempoSimulacao++;
          dadosGrafico.labels.push(tempoSimulacao - 1);
          dadosGrafico.datasets.forEach(dataset => {
            const composto = mapa.getCompostoPeloNome(dataset.label);
            if (composto) {
              dataset.data.push(composto.getTransparencia());
            }
          });
          grafico.update();
        }
        // Garante que o valor transferido não exceda o disponível
        if (valorOrigem - delta <= 0) {
          //Transfere todo o valor restante
          via.j.defineTransparencia(valorDestino + valorOrigem);
          via.i.defineTransparencia(0);
        } else {
          //Transfere o valor calculado não ultrapassando o valor máximo de 100
          via.i.defineTransparencia(constrain(valorOrigem - delta, 0, 100));
          via.j.defineTransparencia(constrain(valorDestino + delta, 0, 100));
        }
      } catch (e) {
        console.error(`Erro ao avaliar a fórmula para a via entre '${via.i.name}' e '${via.j.name}': ${e.message}`);
        simulando = false;
        desactiveButton();
        tecla = '';
        toggleActiveButton('btn-play');
        alert(`Erro na fórmula da via entre '${via.i.name}' e '${via.j.name}'. Verifique a sintaxe.`);
        return;
      }
    }
  }
  // Log para depuração
  frameCounter++;

}

function draw() {
  background(220);
  mapa.show();

  if (simulando) {
    atualizaSimulacao();
  }
}