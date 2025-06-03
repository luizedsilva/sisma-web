// Recupera o tamanho da tela do usuário

//MAPA, VIA, COMPOSTOS

const screenWidth = 640;//window.screen.width;
const screenHeight = 480;//window.screen.height;

let estaNoMenu = false;
let viaDestacada = false;
var myMenu = new Menu(0, 0, screenWidth, 65, []);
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

function setup() {
  colorMode(RGB, 100);
  let tela = createCanvas(screenWidth, screenHeight);
  frameRate(75);
  tela.position(0, 0);
  tela.style('border', '1px solid black');
  mapa = new Mapa(screenWidth, screenHeight);
  background(220);
  myMenu.addItem(new Header(headerX, headerY, myMenu.w, 25, "SISMA WEB", (dx, dy) => { myMenu.shift(dx, dy); }))
  myMenu.addItem(new Button(botaoX + espacamento * myMenu.getItemsLength(), botaoY, botaoW, botaoH, "add", false, () => { tecla = 'd'; }));
  myMenu.addItem(new Button(botaoX + espacamento * myMenu.getItemsLength(), botaoY, botaoW, botaoH, "remove", false, () => { tecla = 'r'; }));
  myMenu.addItem(new Button(botaoX + espacamento * myMenu.getItemsLength(), botaoY, botaoW, botaoH, "open_with", false, () => { tecla = 'm'; }));
  myMenu.addItem(new Button(botaoX + espacamento * myMenu.getItemsLength(), botaoY, botaoW, botaoH, "edit", false, () => { tecla = 'n'; }));
  myMenu.addItem(new Button(botaoX + espacamento * myMenu.getItemsLength(), botaoY, botaoW, botaoH, "arrow_forward", false, () => { tecla = 'c'; }));
  myMenu.addItem(new Button(botaoX + espacamento * myMenu.getItemsLength(), botaoY, botaoW + 20, botaoH, "share_off", false, () => { removeVia(viaSelecionada); }));
  let composto1 = new Composto(100, 100, "Composto 1", 50);
  let composto2 = new Composto(200, 200, "Composto 2", 50);
  mapa.compostos.push(composto1);
  mapa.compostos.push(composto2);
  composto1.insereVia(composto2, mapa);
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
  } else if (estaNoMenu) {
    if (dentroCanva()) {
      apagaMenuComposto();
      estaNoMenu = false;
    }
  }
  exitPointerLock();
}

function mousePressed() {
  if (viaDestacada) {
    if (mapa.mouseDentro(mouseX, mouseY)) {
      pontoMeio.x = mouseX;
      pontoMeio.y = mouseY;
    }
  }
}

function keyPressed() {
  if (keyCode === ESCAPE) {
    apagaMenuComposto();
    tecla = '';
    if (menuComposto) {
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
      estaNoMenu = false;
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
    estaNoMenu = true;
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
    estaNoMenu = true;
    console.log("Via selecionada:", viaSelecionada);
    return;
  }

  // Caso clique em área vazia do mapa
  if (menuComposto) {
    menuComposto = null;
    estaNoMenu = false;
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

  // Lista de fórmulas pré-definidas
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
  input.attribute('placeholder', 'Digite sua fórmula...');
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
  if (menuComposto) {
    menuComposto.remove();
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
  return (mx > 30 && mx < (screenWidth) && my > 45 && my < (screenHeight - 45));
}

function draw() {
  background(220);
  let elem = myMenu.interact(mouseX, mouseY);
  if (elem != null)
    elem.mousePress(mouseIsPressed, mouseButton);
  myMenu.draw();
  mapa.show();
  if (menuComposto != null) {
    let elem2 = menuComposto.interact(mouseX, mouseY);
    if (elem2 != null)
      elem2.mousePress(mouseIsPressed, mouseButton);
    if (menuComposto != null) {
      menuComposto.draw();
    }
  }
  if (viaDestacada) {
    selecionaVia(viaSelecionada);
  }
}