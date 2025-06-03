let variaveis = {};

//Adiciona variáveis
function adicionarVariavel() {
    const nome = document.getElementById('variavelNome').value.trim();
    const valor = parseFloat(document.getElementById('variavelValor').value);

    if (nome && !isNaN(valor)) {
        variaveis[nome] = valor;
        alert('Variavel ' + nome + ' adicionada com o valor ' + valor);
    } else {
        alert('Por favor, insira um nome e um valor válido para a variável.');
    }
}

//Funcao para calcular
function calcular() {
    const expressao = document.getElementById('expressao').value.trim();
    if (!expressao) {
        alert('Por favor, insira uma expressão.');
        return;
    }

    //Processa multiplicação implícita
    const expressaoProcessada = processaMultiplicacaoImplicita(expressao);

    //Remove o "=" e avalia apenas o lado esquerdo da equação
    const expressaoLadoEsquerdo = expressaoProcessada.split('=')[0];

    //Converte a expressão infixa para NPR
    const npr = infixaParaNPR(expressaoLadoEsquerdo);

    //Avalia a expressão NPR e calcula o resultado
    const resultado = avaliarNPR(npr, variaveis);

    //Atribui o resultado à variável do lado direito da equação
    const variavelResultado = expressaoProcessada.split('=')[1].trim();
    variaveis[variavelResultado] = resultado;

    //Exibe o resultado
    document.getElementById('resultadoTexto').textContent = `Resultado: ${resultado}`;
    document.getElementById('variaveisAtualizadas').textContent = JSON.stringify(variaveis, null, 2);

}

class Pilha {
    constructor() {
        this.items = [];
        this.topo = -1;
    }

    empilha(valor) {
        this.items[++this.topo] = valor;
    }

    desempilha() {
        if (!this.pilhaVazia()) {
            return this.items[this.topo--];
        }
        return null;
    }

    pilhaVazia() {
        return this.topo === -1;
    }

    topoPilha() {
        if (!this.pilhaVazia()) {
            return this.items[this.topo];
        }
        return null;
    }
}

//Prioridade de operadores
function prioridade(c) {
    switch (c) {
        case '+':
        case '-':
            return 1;
        case '*':
        case '/':
            return 2;
        case '^':
            return 3;
        default:
            return 0;
    }
}

//Converter a expressão infixa para NPR
function infixaParaNPR(infixa) {
    const pilha = new Pilha();
    let npr = '';
    for (let i = 0; i < infixa.length; i++) {
        const c = infixa[i];
        if (/[A-Za-z0-9]/.test(c)) {//Se for operando (letra ou número)
            npr += c;
        } else if (c === '(') {//Se for Abre parênteses
            pilha.empilha(c);
        } else if (c === ')') {//Se for Fecha parenteses
            while (!pilha.pilhaVazia() && pilha.topoPilha() !== '(') {
                npr += pilha.desempilha();
            }
            pilha.desempilha();//Desempilha o abre parênteses
        } else {//Se for operador
            while (!pilha.pilhaVazia() && prioridade(c) <= prioridade(pilha.topoPilha())) {
                npr += pilha.desempilha();
            }
            pilha.empilha(c);
        }
    }
    //Desempilha todos os operadores que sobraram
    while (!pilha.pilhaVazia()) {
        npr += pilha.desempilha();
    }
    return npr;
}

//Avaliar a expressão NPR
function avaliarNPR(npr, variaveis) {
    const pilha = new Pilha();
    for (let i = 0; i < npr.length; i++) {
        const c = npr[i];
        if (/[A-Za-z]/.test(c)) {//Se for variável
            pilha.empilha(variaveis[c]);
        } else if (/\d/.test(c)) {//Se for número
            let num = c;
            while (i + 1 < npr.length && /\d/.test(npr[i + 1])) { //Se for número com mais de um dígito
                num += npr[++i];
            }
            pilha.empilha(parseInt(num));//Converte para inteiro
        } else {//Se for operador
            const op2 = pilha.desempilha();
            const op1 = pilha.desempilha();
            switch (c) {
                case '+': pilha.empilha(op1 + op2); break;
                case '-': pilha.empilha(op1 - op2); break;
                case '*': pilha.empilha(op1 * op2); break;
                case '/': pilha.empilha(op1 / op2); break;
                case '^': pilha.empilha(Math.pow(op1, op2)); break;
            }
        }
    }
    return pilha.desempilha();
}

//Função para processar multiplicação implícita (ex: 2x = 2*x)
function processaMultiplicacaoImplicita(expressao) {
    return expressao.replace(/(\d+)([A-Za-z])/g, '$1*$2');
}