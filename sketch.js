// Recupera o tamanho da tela do usuário

const screenWidth = window.screen.width;
const screenHeight = window.screen.height;

var myMenu = new Menu(0, 0, screenWidth - 200, 45, []);
let tecla;
let headerX = 0;
let headerY = 0;
let botaoX = 5;
let botaoY = 25;
let botaoW = 55;
let botaoH = 15;
let espacamento = 60;
function setup()
{
  createCanvas(screenWidth - 200, screenHeight - 200);
  background(220);
  myMenu.addItem(new Header(headerX, headerY, myMenu.w, 20, "SISMA WEB", (dx,dy) => {myMenu.shift(dx, dy);}))
  myMenu.addItem(new Button(botaoX + espacamento * myMenu.getItemsLength(), botaoY, botaoW, botaoH, "Inserir", () => {tecla = 'd';}))
  myMenu.addItem(new Button(botaoX + espacamento * myMenu.getItemsLength(), botaoY, botaoW, botaoH, "Remover", () => {tecla = 'r';}))
  myMenu.addItem(new Button(botaoX + espacamento * myMenu.getItemsLength(), botaoY, botaoW, botaoH, "Renomear", () => {tecla = 'n';}))
  myMenu.addItem(new Button(botaoX + espacamento * myMenu.getItemsLength(), botaoY, botaoW, botaoH, "Conectar", () => {tecla = 'c';}))
}

function mouseClicked(){
  if(tecla == 'd'){
    insereComposto();
  }else if(tecla == 'r'){
    //removeComposto(mouseX, mouseY);
  }else if(tecla == 'n'){
    //renomeiaComposto(mouseX, mouseY);
  }
  else if(tecla == 'c'){
    //conectaComposto(mouseX, mouseY);
  }
}

function insereComposto(){
  let mx = mouseX;
  let my = mouseY;
  let insere = compostos.getComposto(mx, my);
  if(insere == null){
    let name = prompt("Digite o nome do composto: ", "Composto");
    if(name == null){
      return;
    }

  }
}


function draw()
{
  let elem = myMenu.interact(mouseX, mouseY);
  if (elem != null)
    elem.mousePress(mouseIsPressed, mouseButton);
  myMenu.draw();
}