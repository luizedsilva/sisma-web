// Integração com a página que embute o SISMA (por exemplo, um livro Quarto).
//
// - Informa a altura do conteúdo à página pai via postMessage, para que o
//   iframe se ajuste automaticamente (veja quarto/_extensions/sisma).
// - Botão de tela cheia.

(function () {
  function informarAltura() {
    if (window.parent === window) return;
    const altura = Math.ceil(document.getElementById('sisma-app').getBoundingClientRect().height);
    window.parent.postMessage({ sisma: 'altura', altura }, '*');
  }

  if (window.ResizeObserver) {
    new ResizeObserver(informarAltura).observe(document.getElementById('sisma-app'));
  }
  window.addEventListener('load', informarAltura);

  const btn = document.getElementById('btn-fullscreen');
  const app = document.getElementById('sisma-app');
  const podeTelaCheia = document.fullscreenEnabled || document.webkitFullscreenEnabled;
  if (!podeTelaCheia) {
    btn.style.display = 'none';
    return;
  }
  btn.addEventListener('click', () => {
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    } else {
      (app.requestFullscreen || app.webkitRequestFullscreen).call(app);
    }
  });
  const atualizarIcone = () => {
    const ativo = !!(document.fullscreenElement || document.webkitFullscreenElement);
    btn.querySelector('.material-icons-round').textContent = ativo ? 'fullscreen_exit' : 'fullscreen';
    app.classList.toggle('tela-cheia', ativo);
  };
  document.addEventListener('fullscreenchange', atualizarIcone);
  document.addEventListener('webkitfullscreenchange', atualizarIcone);
})();
