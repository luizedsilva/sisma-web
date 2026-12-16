// Janela "Sobre o SISMA": créditos e autores.

const SISMA_AUTORES = [
  {
    titulo: 'Idealização',
    nomes: ['José Maurício Schneedorf Ferreira da Silva'],
  },
  {
    titulo: 'Versão SISMA',
    nota: 'Registro / PI: 08869-3 — registro concedido em 19/05/2008',
    nomes: [
      'José Alexandre Macedo',
      'José Maurício Schneedorf Ferreira da Silva',
      'Luiz Eduardo da Silva',
      'Melise Maria Veiga de Paula',
      'Neubio Matos Ferreira',
    ],
  },
  {
    titulo: 'Atualização no Trabalho de Conclusão de Curso (2022)',
    nomes: ['Nicolas Marcelli Bontempo Vespuccio'],
  },
  {
    titulo: 'Versão Web desenvolvida no Trabalho de Conclusão de Curso (2025)',
    nomes: ['Leonardo Pessoa Oliveira Alves'],
  },
];

const SISMA_REPOSITORIO = 'https://github.com/luizedsilva/sisma-web';

const SISMA_LICENCA_URL = 'https://creativecommons.org/licenses/by-nc-sa/4.0/deed.pt-br';

function abrirSobre() {
  if (document.querySelector('.sisma-sobre')) return;

  const fundo = document.createElement('div');
  fundo.className = 'sisma-dialogo-fundo sisma-sobre-fundo';

  const caixa = document.createElement('div');
  caixa.className = 'sisma-dialogo sisma-sobre';
  caixa.setAttribute('role', 'dialog');
  caixa.setAttribute('aria-modal', 'true');
  caixa.setAttribute('aria-labelledby', 'sisma-sobre-titulo');

  const cabecalho = document.createElement('div');
  cabecalho.className = 'sisma-sobre-cabecalho';
  cabecalho.innerHTML = `
    <span class="material-icons-round" aria-hidden="true">hub</span>
    <div>
      <h2 id="sisma-sobre-titulo">SISMA WEB</h2>
      <p>Simulador de mapas de compostos e vias</p>
    </div>`;
  caixa.appendChild(cabecalho);

  const lista = document.createElement('div');
  lista.className = 'sisma-sobre-autores';
  const h3 = document.createElement('h3');
  h3.textContent = 'Autores';
  lista.appendChild(h3);
  SISMA_AUTORES.forEach(grupo => {
    const secao = document.createElement('section');
    const titulo = document.createElement('h4');
    titulo.textContent = grupo.titulo;
    secao.appendChild(titulo);
    if (grupo.nota) {
      const nota = document.createElement('p');
      nota.className = 'sisma-sobre-nota';
      nota.textContent = grupo.nota;
      secao.appendChild(nota);
    }
    const ul = document.createElement('ul');
    grupo.nomes.forEach(nome => {
      const li = document.createElement('li');
      li.textContent = nome;
      ul.appendChild(li);
    });
    secao.appendChild(ul);
    lista.appendChild(secao);
  });
  caixa.appendChild(lista);

  const licenca = document.createElement('div');
  licenca.className = 'sisma-sobre-licenca';
  licenca.innerHTML = `
    <h3>Licença</h3>
    <p>Este trabalho está licenciado sob a Licença Creative Commons
      <a href="${SISMA_LICENCA_URL}" target="_blank" rel="noopener">Atribuição-NãoComercial-CompartilhaIgual
      4.0 Internacional (CC BY-NC-SA 4.0)</a>.</p>
    <p>É permitido copiar, distribuir e adaptar o material, desde que seja atribuído o
      devido crédito ao autor, que o uso não tenha fins comerciais e que as obras
      derivadas sejam distribuídas sob a mesma licença. A venda deste livro por
      terceiros, impressa ou digital, não é permitida sem autorização do autor.</p>`;
  caixa.appendChild(licenca);

  const rodape = document.createElement('div');
  rodape.className = 'sisma-dialogo-botoes sisma-sobre-rodape';
  const link = document.createElement('a');
  link.href = SISMA_REPOSITORIO;
  link.target = '_blank';
  link.rel = 'noopener';
  link.textContent = 'Código-fonte';
  const fechar = document.createElement('button');
  fechar.className = 'primario';
  fechar.textContent = 'Fechar';
  rodape.appendChild(link);
  rodape.appendChild(fechar);
  caixa.appendChild(rodape);

  const sair = () => {
    document.removeEventListener('keydown', teclado, true);
    fundo.remove();
  };
  const teclado = (e) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      e.preventDefault();
      sair();
    }
  };
  fechar.addEventListener('click', sair);
  fundo.addEventListener('mousedown', (e) => { if (e.target === fundo) sair(); });
  document.addEventListener('keydown', teclado, true);

  fundo.appendChild(caixa);
  document.getElementById('sisma-app').appendChild(fundo);
  fechar.focus({ preventScroll: true });
}

function setupSobre() {
  document.getElementById('btn-sobre').addEventListener('click', abrirSobre);
}
