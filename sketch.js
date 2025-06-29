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
let primeiraVez = true;
var composto1;
let mapa;
let destacado;
let viaSelecionada;
let canvasWidth;
let canvasHeight;


function setup() {
  colorMode(RGB, 100);
  canvasWidth = 800;
  canvasHeight = 600;
  let canvas = createCanvas(canvasWidth, canvasHeight - 65);
  canvas.parent('canvas-container');
  canvas.style('margin', '0 auto');
  canvas.style('background-color', '#f0f0f0');
  canvas.style('border', '5px solid #ccc');
  frameRate(75);
  mapa = new Mapa(width, height);
  background(220);
  let composto1 = new Composto(100, 100, "Composto 1", 50);
  let composto2 = new Composto(200, 200, "Composto 2", 50);
  mapa.compostos.push(composto1);
  mapa.compostos.push(composto2);
  composto1.insereVia(composto2, mapa);
  // Cria o menu de botões
  setupMenuButtons();
}

function windowsResized() {
  resizeCanvas(screenWidth, screenHeight - 65);
  mapa.resize(width, height - 65);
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
    if (tecla === 'p') {
      // Se o botão ja estiver ativo, desativa
      desactiveButton();
      tecla = '';
      return;
    }
    tecla = 'p';
    toggleActiveButton('btn-play');
  });

  document.getElementById('btn-stop').addEventListener('click', () => {
    if (tecla === 's') {
      // Se o botão ja estiver ativo, desativa
      desactiveButton();
      tecla = '';
      return;
    }
    tecla = 's';
    toggleActiveButton('btn-stop');
  });

  document.getElementById('btn-reset').addEventListener('click', () => {
    if (tecla === 'x') {
      // Se o botão ja estiver ativo, desativa
      desactiveButton();
      tecla = '';
      return;
    }
    tecla = 'x';
    toggleActiveButton('btn-reset');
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
  let composto = mapa.getComposto(mx, my);
  if (composto != null) {
    if (primeiraVez) {
      composto1 = composto;
      primeiraVez = false;
    } else {
      primeiraVez = true;
      let composto2 = composto;
      if (composto2 != composto1) {
        composto1.insereVia(composto2, mapa);
      }
    }
  }
}

function mouseDragged() {
  if (tecla == 'm' || mapa.mouseDentro(mouseX, mouseY)) {
    let composto = mapa.getComposto(mouseX, mouseY);
    if (composto != null) {
      composto.x = mouseX;
      composto.y = mouseY;
    }
  }
}

function doubleClicked() {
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
let compostoSelecionado = null;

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

function draw() {
  background(220);
  //let elem = myMenu.interact(mouseX, mouseY);
  // if (elem != null)
  //   elem.mousePress(mouseIsPressed, mouseButton);
  // myMenu.draw();
  mapa.show();
  if (menuComposto != null) {
    let elem2 = menuComposto.interact(mouseX, mouseY);
    if (elem2 != null)
      elem2.mousePress(mouseIsPressed, mouseButton);
    if (menuComposto != null) {
      menuComposto.draw();
    }
  }
  // if (viaDestacada) {
  //   selecionaVia(viaSelecionada);
  // }
}