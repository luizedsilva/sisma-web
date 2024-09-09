// Recupera o tamanho da tela do usuário

const screenWidth = 800;//window.screen.width;
const screenHeight = 600;//window.screen.height;

var myMenu = new Menu(0, 0, screenWidth, 45, []);
let tecla;
let headerX = 0;
let headerY = 0;
let botaoX = 5;
let botaoY = 25;
let botaoW = 55;
let botaoH = 15;
let espacamento = 60;
let compostos = [];

function setup() {
  const canvas = createCanvas(screenWidth, screenHeight);
  background(220);
  myMenu.addItem(new Header(headerX, headerY, myMenu.w, 20, "SISMA WEB", (dx, dy) => { myMenu.shift(dx, dy); }))
  myMenu.addItem(new Button(botaoX + espacamento * myMenu.getItemsLength(), botaoY, botaoW, botaoH, "Inserir", () => { tecla = 'd'; }))
  myMenu.addItem(new Button(botaoX + espacamento * myMenu.getItemsLength(), botaoY, botaoW, botaoH, "Remover", () => { tecla = 'r'; }))
  myMenu.addItem(new Button(botaoX + espacamento * myMenu.getItemsLength(), botaoY, botaoW, botaoH, "Renomear", () => { tecla = 'n'; }))
  myMenu.addItem(new Button(botaoX + espacamento * myMenu.getItemsLength(), botaoY, botaoW, botaoH, "Conectar", () => { tecla = 'c'; }))
}

function mouseClicked() {
  console.log(compostos);
  if (tecla == 'd') {
    insereComposto();
  } else if (tecla == 'r') {
    removeComposto(mouseX, mouseY);
  } else if (tecla == 'n') {
    //renomeiaComposto(mouseX, mouseY);
  }
  else if (tecla == 'c') {
    //conectaComposto(mouseX, mouseY);
  }
}

function insereComposto() {
  let mx = mouseX;
  let my = mouseY;
  let insere = getComposto(mx, my);
  if (insere == null && dentroCanva()) {
    let name = prompt("Digite o nome do composto: ", "Composto");
    if (!name) {
      alert("Erro: Composto vazio!");
      return;
    }
    compostos.push(new Composto(mx, my, name));
  }
}

function removeComposto(mx, my) {
  for (let j = 0; j < compostos.length; j++) {
    if (dist(mx, 0, compostos[j].x, 0) < 30 && dist(0, my, 0, compostos[j].y) < 20) {
      console.log("removendo o composto", compostos[j].x, compostos[j].y);
      compostos.splice(j, 1);
      break;
    }
  }
}

function getComposto(mx, my) {
  composto = null;
  for (let j = 0; j < compostos.length; j++) {
    if (dist(mx, 0, compostos[j].x, 0) < 30 && dist(0, my, 0, compostos[j].y) < 20)
      composto = compostos[j];
  }
  return composto;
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
  for (objetos of compostos) {
    objetos.show();
  }
}