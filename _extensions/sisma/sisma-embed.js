// Lado da página hospedeira (livro Quarto): monta os iframes do SISMA e
// ajusta a altura de cada um conforme o conteúdo informado pelo aplicativo.
(function () {
  var script = document.currentScript;
  var base = script ? script.src : window.location.href;
  var appPadrao = new URL('app/index.html', base).href;

  function montar(iframe) {
    if (iframe.getAttribute('data-sisma-montado')) return;
    var origem = iframe.getAttribute('data-sisma-src');
    var url = new URL(origem ? new URL(origem, window.location.href).href : appPadrao);
    var params = new URLSearchParams(iframe.getAttribute('data-sisma-params') || '');
    params.forEach(function (v, k) { url.searchParams.set(k, v); });
    var modelo = iframe.getAttribute('data-sisma-modelo');
    if (modelo) {
      // Caminho do modelo relativo à página do livro (e não ao aplicativo)
      url.searchParams.set('modelo', new URL(modelo, window.location.href).href);
    }
    url.searchParams.set('embed', '1');
    iframe.setAttribute('data-sisma-montado', '1');
    iframe.src = url.href;
  }

  function montarTodos() {
    document.querySelectorAll('iframe[data-sisma]').forEach(montar);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', montarTodos);
  } else {
    montarTodos();
  }

  window.addEventListener('message', function (e) {
    if (!e.data || e.data.sisma !== 'altura' || typeof e.data.altura !== 'number') return;
    document.querySelectorAll('iframe[data-sisma]').forEach(function (iframe) {
      if (iframe.contentWindow === e.source) {
        iframe.style.height = Math.max(150, e.data.altura) + 'px';
      }
    });
  });
})();
