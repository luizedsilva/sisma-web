// Recupera o tamanho da tela do usuário

//MAPA, VIA, COMPOSTOS

const screenWidth = 800;//window.screen.width;
const screenHeight = 600;//window.screen.height;

let estaNoMenu = false;
var myMenu = new Menu(0, 0, screenWidth, 45, []);
var menuComposto;
let tecla;
let headerX = 0;
let headerY = 0;
let botaoX = 5;
let botaoY = 25;
let botaoW = 55;
let botaoH = 15;
let espacamento = 60;
let compostos = [];
let x1, y1, x2, y2;
let primeiraVez = true;
var composto1;
let mapa;
let destacado;

function setup() {
  let tela = createCanvas(screenWidth, screenHeight);
  mapa = new Mapa(screenWidth, screenHeight);
  background(220);
  myMenu.addItem(new Header(headerX, headerY, myMenu.w, 20, "SISMA WEB", (dx, dy) => { myMenu.shift(dx, dy); }))
  myMenu.addItem(new Button(botaoX + espacamento * myMenu.getItemsLength(), botaoY, botaoW, botaoH, "Inserir", () => { tecla = 'd'; }));
  myMenu.addItem(new Button(botaoX + espacamento * myMenu.getItemsLength(), botaoY, botaoW, botaoH, "Remover", () => { tecla = 'r'; }));
  myMenu.addItem(new Button(botaoX + espacamento * myMenu.getItemsLength(), botaoY, botaoW, botaoH, "Mover", () => { tecla = 'm'; }));
  myMenu.addItem(new Button(botaoX + espacamento * myMenu.getItemsLength(), botaoY, botaoW, botaoH, "Renomear", () => { tecla = 'n'; }));
  myMenu.addItem(new Button(botaoX + espacamento * myMenu.getItemsLength(), botaoY, botaoW, botaoH, "Conectar", () => { tecla = 'c'; }));
  let composto1 = new Composto(100, 100, "Composto 1");
  let composto2 = new Composto(200, 200, "Composto 2");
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
  let composto = mapa.getComposto(mouseX, mouseY);
  let mx = mouseX;
  let my = mouseY;
  if (mapa.mouseDentro(mx, my) && composto != null) {
    tecla = '';
    primeiraVez = true;
    desenhaMenuComposto(mx, my, composto);
  }
  estaNoMenu = true;
}

function desenhaMenuComposto(mx, my, composto) {
  push();
  composto1 = composto;
  composto.color = color(255, 0, 0);
  composto.colorText = color(255);
  translate(mx, my);
  menuComposto = new Menu(mx, my, 120, 110, []);
  menuComposto.addItem(new Header(0, 0, 120, 20, composto.name, (dx, dy) => { menuComposto.shift(dx, dy); }))
  menuComposto.addItem(new Button(105, 2, 15, 15, "X", () => { apagaMenuComposto(); }));
  menuComposto.addItem(new Button(10, 25, 100, 15, "Renomear", () => { renomeiaComposto(composto); }));
  menuComposto.addItem(new Button(10, 45, 100, 15, "Excluir", () => { removeComposto(composto); }));
  menuComposto.addItem(new Texto(10, 65, 100, 15, "Aqui fica um slider"));
  menuComposto.addItem(new Texto(10, 85, 100, 15, "Vias: " + composto.vias.length));
  pop();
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

function apagaMenuComposto() {
  tecla = '';
  if (composto1 != null) {
    composto1.color = color(255);
    composto1.colorText = color(0);
  }
  menuComposto = null;
  elem2 = null;
  exitPointerLock();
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
}