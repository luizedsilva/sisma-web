// Fórmulas das vias: conversão para notação polonesa reversa (NPR) e avaliação.
//
// Aceita:
//   números            10, 0.5, 1e-3
//   compostos          pelo nome (Presa, Água, S_1 ...)
//   operadores         +  -  *  /  ^ (potência; também **)   e o sinal negativo: -x
//   parênteses
//   funções            ln(x)  log(x) (base 10)  exp(x)  sen(x)/sin(x)  cos(x)
//                      tan(x)/tg(x)  raiz(x)/sqrt(x)  abs(x)      — ângulos em radianos
//
// Precedência (da maior para a menor): funções, ^ (à direita), sinal negativo, * /, + -
// Assim, -2^2 = -4 e 2^3^2 = 2^9.
//
// Na NPR: números são number; compostos são string; operadores são '+', '-', '*', '/', '^';
// o sinal negativo é '~' e as funções são '@nome' (nomes de compostos nunca começam com ~ ou @).

const FUNCOES_FORMULA = {
  ln: Math.log,
  log: Math.log10,
  exp: Math.exp,
  sen: Math.sin,
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  tg: Math.tan,
  raiz: Math.sqrt,
  sqrt: Math.sqrt,
  abs: Math.abs,
};

const OPERADORES_FORMULA = {
  '+': { prec: 1, direita: false },
  '-': { prec: 1, direita: false },
  '*': { prec: 2, direita: false },
  '/': { prec: 2, direita: false },
  '~': { prec: 3, direita: true },  // sinal negativo (unário)
  '^': { prec: 4, direita: true },
};

function ehFuncao(token) {
  return typeof token === 'string' && token[0] === '@';
}

function ehOperador(token) {
  return typeof token === 'string' && token in OPERADORES_FORMULA;
}

// Mantidas por compatibilidade
function isOperator(token) { return ['+', '-', '*', '/', '^'].includes(token); }
function precedence(op) { return OPERADORES_FORMULA[op] ? OPERADORES_FORMULA[op].prec : 0; }

function tokenizarFormula(texto) {
  const re = /\s*(?:(\d+(?:\.\d+)?(?:[eE][-+]?\d+)?|\.\d+)|([\p{L}_][\p{L}\p{N}_]*)|(\*\*|[-+*/^()]))/uy;
  const tokens = [];
  let pos = 0;
  while (pos < texto.length) {
    if (/^\s*$/.test(texto.slice(pos))) break;
    re.lastIndex = pos;
    const m = re.exec(texto);
    if (!m) {
      const resto = texto.slice(pos).trimStart();
      throw new Error(`caractere inválido "${resto[0]}"`);
    }
    if (m[1] !== undefined) tokens.push({ tipo: 'numero', valor: parseFloat(m[1]) });
    else if (m[2] !== undefined) tokens.push({ tipo: 'nome', valor: m[2] });
    else tokens.push({ tipo: 'simbolo', valor: m[3] === '**' ? '^' : m[3] });
    pos = re.lastIndex;
  }
  return tokens;
}

// Converte para NPR. Lança Error com mensagem em português se a fórmula for inválida.
function analisarFormula(infixa) {
  const tokens = tokenizarFormula(String(infixa || ''));
  if (tokens.length === 0) throw new Error('fórmula vazia');
  const saida = [];
  const pilha = [];
  let esperaOperando = true;

  const topo = () => pilha[pilha.length - 1];

  tokens.forEach((t, i) => {
    const proximo = tokens[i + 1];
    if (t.tipo === 'numero' || t.tipo === 'nome') {
      if (!esperaOperando) throw new Error(`falta um operador antes de "${t.valor}"`);
      const nome = t.tipo === 'nome' ? t.valor : null;
      if (nome && proximo && proximo.valor === '(' && FUNCOES_FORMULA[nome.toLowerCase()]) {
        pilha.push('@' + nome.toLowerCase()); // função: o "(" vem a seguir
        return;
      }
      if (nome && proximo && proximo.valor === '(') {
        throw new Error(`função desconhecida "${nome}". Disponíveis: ${Object.keys(FUNCOES_FORMULA).join(', ')}`);
      }
      saida.push(t.valor);
      esperaOperando = false;
      return;
    }

    const s = t.valor;
    if (s === '(') {
      if (!esperaOperando) throw new Error('falta um operador antes de "("');
      pilha.push('(');
      return;
    }
    if (s === ')') {
      if (esperaOperando) throw new Error('expressão vazia ou incompleta antes de ")"');
      while (pilha.length && topo() !== '(') saida.push(pilha.pop());
      if (!pilha.length) throw new Error('parêntese ")" sem "(" correspondente');
      pilha.pop();
      if (ehFuncao(topo())) saida.push(pilha.pop());
      return;
    }

    // operadores
    if (esperaOperando) {
      if (s === '-') { pilha.push('~'); return; }
      if (s === '+') return; // sinal positivo: ignora
      throw new Error(`operador "${s}" sem valor à esquerda`);
    }
    const op = OPERADORES_FORMULA[s];
    while (pilha.length && ehOperador(topo())) {
      const o2 = OPERADORES_FORMULA[topo()];
      if (o2.prec > op.prec || (o2.prec === op.prec && !op.direita)) saida.push(pilha.pop());
      else break;
    }
    pilha.push(s);
    esperaOperando = true;
  });

  if (esperaOperando) throw new Error('expressão incompleta no final');
  while (pilha.length) {
    const p = pilha.pop();
    if (p === '(') throw new Error('falta fechar um parêntese ")"');
    if (ehFuncao(p)) throw new Error(`a função ${p.slice(1)} precisa de parênteses`);
    saida.push(p);
  }
  return saida;
}

// Nomes de compostos usados numa NPR
function variaveisDaNPR(npr) {
  return npr.filter(t => typeof t === 'string' && !ehOperador(t) && !ehFuncao(t));
}

// Converter a expressão infixa para NPR (retorna [] se a fórmula for inválida)
function infixaParaNPR(infixa) {
  try {
    return analisarFormula(infixa);
  } catch (e) {
    console.error(`Fórmula inválida "${infixa}": ${e.message}`);
    return [];
  }
}

// Avaliar a expressão NPR
function avaliarNPR(nprTokens, mapa) {
  const pilha = [];
  const desempilhar = () => {
    if (pilha.length === 0) throw new Error('Expressão mal formada: operandos insuficientes.');
    return pilha.pop();
  };

  for (const token of nprTokens) {
    if (typeof token === 'number') {
      pilha.push(token);
    } else if (token === '~') {
      pilha.push(-desempilhar());
    } else if (ehFuncao(token)) {
      const f = FUNCOES_FORMULA[token.slice(1)];
      if (!f) throw new Error(`Função desconhecida: ${token.slice(1)}`);
      pilha.push(f(desempilhar()));
    } else if (ehOperador(token)) {
      const b = desempilhar();
      const a = desempilhar();
      switch (token) {
        case '+': pilha.push(a + b); break;
        case '-': pilha.push(a - b); break;
        case '*': pilha.push(a * b); break;
        case '/':
          if (b === 0) throw new Error('Divisão por zero.');
          pilha.push(a / b);
          break;
        case '^': pilha.push(Math.pow(a, b)); break;
      }
    } else if (!isNaN(parseFloat(token)) && isFinite(token)) {
      pilha.push(parseFloat(token)); // números vindos como texto
    } else {
      const composto = mapa.getCompostoPeloNome(token);
      if (!composto) throw new Error(`Variável desconhecida na fórmula: ${token}`);
      pilha.push(composto.getTransparencia());
    }
  }

  if (pilha.length !== 1) throw new Error('Expressão mal formada.');
  const resultado = pilha.pop();
  if (!Number.isFinite(resultado)) {
    throw new Error('Resultado inválido (por exemplo, ln ou log de zero ou de número negativo, ou raiz de número negativo).');
  }
  return resultado;
}
