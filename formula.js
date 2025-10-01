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
        if (!isNaN(parseFloat(token))) {
            pilha.push(parseFloat(token));
        } else if (['+', '-', '*', '/'].includes(token)) {
            const b = pilha.pop();
            const a = pilha.pop();
            if (a === undefined || b === undefined) {
                throw new Error('Expressão mal formada: operandos insuficientes.');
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
                        throw new Error('Divisão por zero.');
                    }
                    pilha.push(a / b);
                    break;
            }
        } else {
            const composto = mapa.getCompostoPeloNome(token);
            if (composto) {
                const valor = composto.getTransparencia() / 100.0;
                pilha.push(valor);
            } else {
                throw new Error(`Variável desconhecida na fórmula: ${token}`);
            }
        }
    }

    if (pilha.length !== 1) {
        throw new Error('Expressão mal formada.');
    }

    return pilha.pop();
}