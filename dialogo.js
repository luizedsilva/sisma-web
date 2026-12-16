// Diálogos simples (substituem prompt/alert/confirm, que são bloqueados ou
// ficam deslocados quando o SISMA está embutido num iframe).
// Todos retornam Promises.

function abrirDialogo({ mensagem, comEntrada = false, valorPadrao = '', botoes, largo = false }) {
  return new Promise(resolve => {
    const fundo = document.createElement('div');
    fundo.className = 'sisma-dialogo-fundo';

    const caixa = document.createElement('div');
    caixa.className = 'sisma-dialogo' + (largo ? ' largo' : '');
    caixa.setAttribute('role', 'dialog');
    caixa.setAttribute('aria-modal', 'true');

    const texto = document.createElement('p');
    texto.textContent = mensagem;
    caixa.appendChild(texto);

    let entrada = null;
    if (comEntrada) {
      entrada = document.createElement('input');
      entrada.type = 'text';
      entrada.value = valorPadrao ?? '';
      caixa.appendChild(entrada);
    }

    const linha = document.createElement('div');
    linha.className = 'sisma-dialogo-botoes';
    caixa.appendChild(linha);

    const fechar = (resultado) => {
      document.removeEventListener('keydown', teclado, true);
      fundo.remove();
      resolve(resultado);
    };

    botoes.forEach(b => {
      const btn = document.createElement('button');
      btn.textContent = b.rotulo;
      btn.className = b.primario ? 'primario' : (b.classe || '');
      btn.addEventListener('click', () => fechar(b.valor(entrada)));
      linha.appendChild(btn);
    });

    const cancelar = botoes.find(b => b.cancelar);
    const confirmar = botoes.find(b => b.primario);
    const teclado = (e) => {
      if (e.key === 'Escape' && cancelar) {
        e.stopPropagation();
        e.preventDefault();
        fechar(cancelar.valor(entrada));
      } else if (e.key === 'Enter' && confirmar) {
        e.stopPropagation();
        e.preventDefault();
        fechar(confirmar.valor(entrada));
      }
    };
    document.addEventListener('keydown', teclado, true);
    fundo.addEventListener('mousedown', (e) => {
      if (e.target === fundo && cancelar) fechar(cancelar.valor(entrada));
    });

    fundo.appendChild(caixa);
    document.getElementById('sisma-app').appendChild(fundo);

    setTimeout(() => {
      if (entrada) { entrada.focus(); entrada.select(); }
      else linha.querySelector('.primario')?.focus();
    }, 0);
  });
}

// Retorna o texto digitado ou null se cancelado.
function pedirTexto(mensagem, valorPadrao = '') {
  return abrirDialogo({
    mensagem, comEntrada: true, valorPadrao,
    botoes: [
      { rotulo: 'Cancelar', cancelar: true, valor: () => null },
      { rotulo: 'OK', primario: true, valor: (e) => e.value },
    ],
  });
}

// Retorna true/false.
function confirmar(mensagem) {
  return abrirDialogo({
    mensagem,
    botoes: [
      { rotulo: 'Cancelar', cancelar: true, valor: () => false },
      { rotulo: 'Confirmar', primario: true, valor: () => true },
    ],
  });
}

// Novo projeto: retorna 'salvar', 'limpar' ou null (cancelado).
function perguntarNovoProjeto() {
  return abrirDialogo({
    mensagem: 'Começar um novo projeto? O mapa atual será apagado. Deseja salvá-lo antes?',
    largo: true,
    botoes: [
      { rotulo: 'Cancelar', cancelar: true, valor: () => null },
      { rotulo: 'Limpar sem salvar', classe: 'perigo', valor: () => 'limpar' },
      { rotulo: 'Salvar e limpar', primario: true, valor: () => 'salvar' },
    ],
  });
}

function avisar(mensagem) {
  return abrirDialogo({
    mensagem,
    botoes: [{ rotulo: 'OK', primario: true, cancelar: true, valor: () => undefined }],
  });
}

// Mensagem curta e discreta na barra de status (não bloqueia).
let _statusTimer = null;
function mostrarStatus(texto, ms = 2500) {
  const el = document.getElementById('sisma-status');
  if (!el) return;
  // aparece sobre o topo do mapa, sem cobrir a barra de botões
  const mapaEl = document.getElementById('canvas-container');
  if (mapaEl) el.style.top = (mapaEl.offsetTop + 10) + 'px';
  el.textContent = texto;
  el.classList.toggle('visivel', !!texto);
  clearTimeout(_statusTimer);
  if (texto && ms > 0) {
    _statusTimer = setTimeout(() => el.classList.remove('visivel'), ms);
  }
}
