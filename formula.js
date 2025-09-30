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

function isOperator(token) {
    return ['+', '-', '*', '/'].includes(token);
}

function precedence(op) {
    switch (op) {
        case '+':
        case '-':
            return 1;
        case '*':
        case '/':
            return 2;
        default:
            return 0;
    }
}


//Converter a expressão infixa para NPR
function infixaParaNPR(infixa) {
    const saida = [];
    const operadores = [];
    // Regex atualizado para incluir parênteses como tokens
    const tokens = infixa.match(/[a-zA-Z_][a-zA-Z0-9_]*|\d+(\.\d+)?|[\+\-\*\/()]/g);

    if (!tokens) {
        console.error("Fórmula resultou em nenhum token: ", infixa);
        return []; // Retorna vazio se a fórmula for inválida
    }

    tokens.forEach(token => {
        if (!isNaN(token)) { // Se for um número
            saida.push(parseFloat(token));
        } else if (token === '(') { // Se for um parêntese de abertura
            operadores.push(token);
        } else if (token === ')') { // Se for um parêntese de fechamento
            while (operadores.length > 0 && operadores[operadores.length - 1] !== '(') {
                saida.push(operadores.pop());
            }
            if (operadores.length === 0) {
                console.error("Erro de sintaxe: Parênteses desiguais.");
                return []; // Erro de sintaxe
            }
            operadores.pop(); // Descarta o '(' do topo da pilha
        } else if (isOperator(token)) { // Se for um operador
            while (
                operadores.length > 0 &&
                operadores[operadores.length - 1] !== '(' &&
                precedence(operadores[operadores.length - 1]) >= precedence(token)
            ) {
                saida.push(operadores.pop());
            }
            operadores.push(token);
        } else { // Se for uma variável (nome de composto)
            saida.push(token);
        }
    });

    // Desempilha todos os operadores restantes
    while (operadores.length > 0) {
        const op = operadores.pop();
        if (op === '(') {
            console.error("Erro de sintaxe: Parênteses desiguais.");
            return []; // Erro de sintaxe
        }
        saida.push(op);
    }

    return saida;
}


//Avaliar a expressão NPR
function avaliarNPR(nprTokens, mapa) {
    const pilha = [];

    for (const token of nprTokens) {
        // Se o token for um número, empilha
        if (!isNaN(parseFloat(token))) {
            pilha.push(parseFloat(token));
        }
        // Se for um operador, desempilha, opera e empilha o resultado
        else if (['+', '-', '*', '/'].includes(token)) {
            const b = pilha.pop();
            const a = pilha.pop();
            if (a === undefined || b === undefined) {
                throw new Error('Expressão mal formada: operandos insuficientes para o operador ' + token);
            }
            switch (token) {
                case '+':
                    pilha.push(a + b);
                    break;
                case '-':
                    pilha.push(a - b);
                    break;
                case '*':
                    pilha.push(a * b);
                    break;
                case '/':
                    if (b === 0) {
                        // Lida com a divisão por zero retornando 0 para evitar erros
                        pilha.push(0);
                    } else {
                        pilha.push(a / b);
                    }
                    break;
            }
        }
        // Se não for número nem operador, deve ser uma variável (nome de um composto)
        else {
            const composto = mapa.getCompostoPeloNome(token);
            if (composto) {
                // Usa o valor real do composto, como no Java.
                const valor = composto.getTransparencia() / 100;
                pilha.push(valor);
            } else {
                console.warn(`Aviso: Composto "${token}" não encontrado no mapa. Usando valor 0.`);
                pilha.push(0);
            }
        }
    }

    // O resultado final deve ser o único item na pilha
    if (pilha.length !== 1) {
        throw new Error('Expressão mal formada: a pilha final tem ' + pilha.length + ' itens.');
    }

    return pilha.pop();
}

//Função para processar multiplicação implícita (ex: 2x = 2*x)
function processaMultiplicacaoImplicita(expressao) {
    return expressao.replace(/(\d+)([A-Za-z])/g, '$1*$2');
}