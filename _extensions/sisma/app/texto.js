// Formato texto do modelo SISMA.
//
//   # comentário
//   Presa    = 100   cor #e15759   pos 80, 120
//   Predador = 0
//   Presa -> Predador : (Presa*50)/(Presa+50)
//
// - Compostos: "Nome = valor" (0 a 100). "cor" e "pos" são opcionais: sem eles,
//   mantém-se a cor/posição atual do composto de mesmo nome (ou escolhe-se uma).
// - Vias: "Origem -> Destino : fórmula" (a fórmula é opcional).
// - ";" também separa linhas (útil para escrever o modelo numa só linha).

const PALETA_SISMA = ['#e15759', '#4e79a7', '#59a14f', '#f28e2b', '#b07aa1',
  '#76b7b2', '#edc948', '#ff9da7', '#9c755f', '#bab0ac'];

function hexParaLevels(hex) {
  let h = hex.replace('#', '');
  if (h.length === 3) h = h.split('').map(c => c + c).join('');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), 255];
}

function levelsParaHex(lv) {
  return '#' + lv.slice(0, 3).map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
}

function formatarNumero(v) {
  return String(Math.round(v * 1000) / 1000);
}

/* ===================== Modelo → texto ===================== */

function modeloParaTexto(dados) {
  const largura = Math.max(4, ...dados.compostos.map(c => c.name.length));
  const linhas = [];
  const temOculto = dados.compostos.some(c => c.grafico === false);
  if (dados.titulo) linhas.push(`titulo: ${dados.titulo}`, '');
  linhas.push('# Compostos: Nome = valor inicial (0 a 100)   cor #rrggbb   pos x, y' + (temOculto ? '   [oculto = fora do gráfico]' : ''));
  dados.compostos.forEach(c => {
    const valor = formatarNumero(c.transparencia).padEnd(5);
    const cor = c.cor && c.cor.levels ? `   cor ${levelsParaHex(c.cor.levels)}` : '';
    const oculto = c.grafico === false ? '   oculto' : '';
    linhas.push(`${c.name.padEnd(largura)} = ${valor}${cor}   pos ${Math.round(c.x)}, ${Math.round(c.y)}${oculto}`);
  });
  linhas.push('', '# Vias: Origem -> Destino : fórmula');
  dados.vias.forEach(v => {
    linhas.push(`${v.from_name} -> ${v.to_name}${v.formula ? ' : ' + v.formula : ''}`);
  });
  return linhas.join('\n') + '\n';
}

/* ===================== Texto → modelo ===================== */

// Valida uma fórmula contra um conjunto de nomes. Retorna mensagem de erro ou null.
function validarFormula(formula, nomes) {
  let npr;
  try {
    npr = analisarFormula(formula);
  } catch (e) {
    return e.message;
  }
  for (const nome of variaveisDaNPR(npr)) {
    if (!nomes.has(nome)) return `"${nome}" não é um composto do modelo`;
  }
  // Avalia com valores de teste para detectar expressões mal formadas
  const valores = {};
  let k = 0;
  nomes.forEach(nm => { valores[nm] = 1.3 + 0.7 * (k++); });
  const falso = { getCompostoPeloNome: nm => (nm in valores ? { getTransparencia: () => valores[nm] } : undefined) };
  try {
    avaliarNPR(npr, falso);
  } catch (e) {
    // divisão por zero e ln/raiz de negativos dependem dos valores: não são erro de escrita
    if (!/zero|inválido/i.test(e.message)) return 'fórmula mal formada (' + e.message + ')';
  }
  return null;
}

// Retorna { modelo } ou { erros: [{linha, msg}] }.
// "anterior" (modelo serializado atual) fornece cor/posição de compostos já existentes.
function textoParaModelo(texto, anterior = null) {
  const NOME = '[\\p{L}_][\\p{L}\\p{N}_]*';
  const reComposto = new RegExp(`^(${NOME})\\s*=\\s*([-+]?\\d+(?:[.,]\\d+)?)(.*)$`, 'u');
  const reVia = new RegExp(`^(${NOME})\\s*(?:->|→)\\s*(${NOME})\\s*(?::\\s*(.*))?$`, 'u');

  const erros = [];
  const compostos = [];
  const vias = [];
  let titulo = '';

  texto.split('\n').forEach((linhaCompleta, i) => {
    // linha de comentário é ignorada inteira (mesmo que contenha ";")
    const inicio = linhaCompleta.trim();
    if (inicio.startsWith('#') || inicio.startsWith('//')) return;
    // título do projeto: "titulo: Respiração celular" (a linha toda)
    const mt = inicio.match(/^(?:titulo|título|title)\s*:\s*(.*)$/i);
    if (mt) { titulo = mt[1].trim(); return; }
    linhaCompleta.split(';').forEach(parte => {
      const t = parte.trim();
      const n = i + 1;
      if (!t || t.startsWith('#') || t.startsWith('//')) return;
      let m = t.match(reVia);
      if (m) {
        vias.push({ n, from_name: m[1], to_name: m[2], formula: (m[3] || '').trim() || undefined });
        return;
      }
      m = t.match(reComposto);
      if (m) {
        const c = { n, name: m[1], transparencia: parseFloat(m[2].replace(',', '.')) };
        let resto = ' ' + m[3];
        resto = resto.replace(/\s(?:cor|color)\s*:?\s*(#[0-9a-f]{6}|#[0-9a-f]{3})(?![0-9a-f])/i, (_, h) => {
          c.cor = { levels: hexParaLevels(h) };
          return ' ';
        });
        resto = resto.replace(/\s(?:oculto|oculta)(?![\p{L}\p{N}_])/iu, () => {
          c.grafico = false;
          return ' ';
        });
        resto = resto.replace(/\s(?:pos|posição|posicao)\s*:?\s*(-?\d+(?:\.\d+)?)\s*[,\s]\s*(-?\d+(?:\.\d+)?)/i, (_, x, y) => {
          c.x = parseFloat(x);
          c.y = parseFloat(y);
          return ' ';
        });
        if (resto.trim()) {
          erros.push({ linha: n, msg: `não entendi "${resto.trim()}". Use: Nome = valor   cor #rrggbb   pos x, y   oculto` });
        }
        if (c.transparencia < 0 || c.transparencia > 100) {
          erros.push({ linha: n, msg: `o valor de "${c.name}" deve estar entre 0 e 100` });
        }
        compostos.push(c);
        return;
      }
      if (t.includes('->') || t.includes('→')) {
        erros.push({ linha: n, msg: 'via inválida. Use: Origem -> Destino : fórmula (nomes sem espaços)' });
      } else {
        erros.push({ linha: n, msg: 'linha não reconhecida. Use "Nome = valor" (composto) ou "Origem -> Destino : fórmula" (via)' });
      }
    });
  });

  // Validações entre linhas
  const nomes = new Set();
  compostos.forEach(c => {
    if (nomes.has(c.name)) erros.push({ linha: c.n, msg: `composto "${c.name}" declarado mais de uma vez` });
    nomes.add(c.name);
  });
  const pares = new Set();
  vias.forEach(v => {
    [v.from_name, v.to_name].forEach(nm => {
      if (!nomes.has(nm)) erros.push({ linha: v.n, msg: `composto "${nm}" não foi declarado` });
    });
    if (v.from_name === v.to_name) erros.push({ linha: v.n, msg: 'uma via não pode ligar um composto a ele mesmo' });
    const chave = v.from_name + '\u0000' + v.to_name;
    if (pares.has(chave)) erros.push({ linha: v.n, msg: `via ${v.from_name} -> ${v.to_name} repetida` });
    pares.add(chave);
    if (v.formula) {
      const e = validarFormula(v.formula, nomes);
      if (e) erros.push({ linha: v.n, msg: e });
    }
  });

  if (erros.length) {
    erros.sort((a, b) => a.linha - b.linha);
    return { erros };
  }

  // Cores e posições
  const antes = new Map(((anterior && anterior.compostos) || []).map(c => [c.name, c]));
  compostos.forEach((c, i) => {
    const a = antes.get(c.name);
    if (c.x === undefined && a) { c.x = a.x; c.y = a.y; }
    if (!c.cor) c.cor = a && a.cor ? a.cor : { levels: hexParaLevels(PALETA_SISMA[i % PALETA_SISMA.length]) };
  });
  compostos.filter(c => c.x === undefined).forEach(c => {
    const p = posicaoLivre(compostos.filter(o => o.x !== undefined));
    c.x = p.x;
    c.y = p.y;
  });
  compostos.forEach(c => {
    c.x = Math.min(Math.max(c.x, 35), MUNDO_W - 35);
    c.y = Math.min(Math.max(c.y, 25), MUNDO_H - 25);
  });

  return {
    modelo: {
      ...(titulo ? { titulo } : {}),
      compostos: compostos.map(({ n, ...c }) => c),
      vias: vias.map(({ n, ...v }) => v),
    }
  };
}

// Primeira posição de uma grade que não esteja ocupada por outro composto.
function posicaoLivre(ocupados) {
  for (let lin = 0; lin < 5; lin++) {
    for (let col = 0; col < 5; col++) {
      const x = 100 + col * 150;
      const y = 80 + lin * 105;
      if (ocupados.every(o => Math.hypot(o.x - x, o.y - y) > 80)) return { x, y };
    }
  }
  return { x: 60 + Math.random() * (MUNDO_W - 120), y: 40 + Math.random() * (MUNDO_H - 80) };
}

/* ===================== Painel de texto ===================== */

let textoEditado = false; // o usuário alterou o texto e ainda não aplicou

function painelTextoAberto() {
  return !document.getElementById('painel-texto').hidden;
}

function textoDoDiagrama() {
  // Durante/apos a simulação mostra o modelo no estado inicial
  return modeloParaTexto(estadoDoModelo());
}

// Ajusta a altura da caixa ao conteúdo (com limite)
function ajustarAlturaTexto() {
  const area = document.getElementById('texto-modelo');
  area.style.height = 'auto';
  area.style.height = Math.min(Math.max(area.scrollHeight + 4, 160), 460) + 'px';
}

function recarregarTexto() {
  const area = document.getElementById('texto-modelo');
  area.value = textoDoDiagrama();
  _ultimoTextoSincronizado = area.value;
  area.scrollTop = 0;
  ajustarAlturaTexto();
  textoEditado = false;
  mostrarErrosTexto([]);
  atualizarEstadoTexto();
}

// focar=false ao abrir automaticamente (painel=texto), para não rolar a página do livro
function abrirPainelTexto(focar = true) {
  const painel = document.getElementById('painel-texto');
  painel.hidden = false;
  document.getElementById('btn-texto').classList.add('aberto');
  recarregarTexto();
  if (focar && !SISMA_CONFIG.leitura) {
    const area = document.getElementById('texto-modelo');
    area.setSelectionRange(0, 0);
    area.focus({ preventScroll: true });
  }
}

function fecharPainelTexto() {
  document.getElementById('painel-texto').hidden = true;
  document.getElementById('btn-texto').classList.remove('aberto');
}

function alternarPainelTexto() {
  if (painelTextoAberto()) fecharPainelTexto();
  else abrirPainelTexto();
}

function atualizarEstadoTexto() {
  const estado = document.getElementById('texto-estado');
  if (SISMA_CONFIG.leitura) estado.textContent = 'Somente leitura';
  else estado.textContent = textoEditado ? 'Alterado — clique em Aplicar (Ctrl+Enter)' : 'Sincronizado com o diagrama';
  estado.classList.toggle('alterado', textoEditado && !SISMA_CONFIG.leitura);
}

function mostrarErrosTexto(erros) {
  const caixa = document.getElementById('texto-erros');
  caixa.innerHTML = '';
  caixa.hidden = erros.length === 0;
  erros.slice(0, 8).forEach(e => {
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'texto-erro';
    item.textContent = `Linha ${e.linha}: ${e.msg}`;
    item.addEventListener('click', () => selecionarLinha(e.linha));
    caixa.appendChild(item);
  });
  if (erros.length > 8) {
    const mais = document.createElement('div');
    mais.textContent = `… e mais ${erros.length - 8} erro(s).`;
    caixa.appendChild(mais);
  }
}

function selecionarLinha(numero) {
  const area = document.getElementById('texto-modelo');
  const linhas = area.value.split('\n');
  let inicio = 0;
  for (let i = 0; i < numero - 1 && i < linhas.length; i++) inicio += linhas[i].length + 1;
  const fim = inicio + (linhas[numero - 1] || '').length;
  area.focus();
  area.setSelectionRange(inicio, fim);
}

function aplicarTexto() {
  if (SISMA_CONFIG.leitura) return;
  const area = document.getElementById('texto-modelo');
  const r = textoParaModelo(area.value, backupMapa || serializarMapa());
  if (r.erros) {
    mostrarErrosTexto(r.erros);
    selecionarLinha(r.erros[0].linha);
    return;
  }
  pararSimulacao();
  fecharMenus();
  carregarMapaObjeto(r.modelo);
  backupMapa = null;
  limparGrafico();
  recarregarTexto();
  mostrarStatus('Modelo atualizado a partir do texto.');
}

// Mantém o texto atualizado quando o diagrama muda (se o usuário não estiver editando)
let _ultimoTextoSincronizado = '';
function sincronizarTexto() {
  if (!painelTextoAberto() || textoEditado) return;
  const area = document.getElementById('texto-modelo');
  if (document.activeElement === area) return;
  const t = textoDoDiagrama();
  if (t !== _ultimoTextoSincronizado) {
    area.value = t;
    _ultimoTextoSincronizado = t;
    ajustarAlturaTexto();
  }
}

function setupPainelTexto() {
  const area = document.getElementById('texto-modelo');
  area.readOnly = SISMA_CONFIG.leitura;
  area.addEventListener('input', () => {
    textoEditado = true;
    ajustarAlturaTexto();
    atualizarEstadoTexto();
  });
  area.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      aplicarTexto();
    } else if (e.key === 'Tab' && !e.shiftKey && !area.readOnly) {
      e.preventDefault();
      area.setRangeText('  ', area.selectionStart, area.selectionEnd, 'end');
      textoEditado = true;
      atualizarEstadoTexto();
    } else if (e.key === 'Escape') {
      area.blur();
    }
  });
  document.getElementById('btn-texto').addEventListener('click', () => alternarPainelTexto());
  document.getElementById('texto-aplicar').addEventListener('click', aplicarTexto);
  document.getElementById('texto-recarregar').addEventListener('click', recarregarTexto);
  document.getElementById('texto-fechar').addEventListener('click', fecharPainelTexto);
}
