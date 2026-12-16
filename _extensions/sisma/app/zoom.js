// Zoom e deslocamento do mapa.
//
// Coordenadas: tela (px do canvas) = escala * (zoomMapa * mundo + vista)
//   - escala: ajuste do mapa lógico (MUNDO_W x MUNDO_H) à largura disponível;
//   - zoomMapa: ampliação escolhida pelo usuário;
//   - vista: deslocamento, em unidades do mundo "sem zoom".
//
// Controles: botões no canto do mapa, Ctrl + roda do mouse (ou pinça no touchpad),
// pinça com dois dedos no celular e arrastar o fundo quando ampliado.

const ZOOM_MIN = 0.4;
const ZOOM_MAX = 4;
let zoomMapa = 1;
const vista = { x: 0, y: 0 };
let panorama = null; // arraste do fundo em andamento
let pinca = null;    // pinça com dois dedos em andamento

function escalaTela() {
  return escala * zoomMapa;
}

function mundoParaTela(x, y) {
  return { x: escala * (zoomMapa * x + vista.x), y: escala * (zoomMapa * y + vista.y) };
}

// Mantém o mapa à vista: ampliado, não deixa sobrar borda; reduzido, não deixa sair do canvas.
function limitarVista() {
  const sobraX = MUNDO_W - zoomMapa * MUNDO_W;
  const sobraY = MUNDO_H - zoomMapa * MUNDO_H;
  vista.x = constrain(vista.x, Math.min(0, sobraX), Math.max(0, sobraX));
  vista.y = constrain(vista.y, Math.min(0, sobraY), Math.max(0, sobraY));
  atualizarIndicadorZoom();
}

// Muda o zoom mantendo fixo o ponto (bx, by) do canvas, em unidades sem zoom.
function definirZoom(z, bx = MUNDO_W / 2, by = MUNDO_H / 2) {
  z = constrain(z, ZOOM_MIN, ZOOM_MAX);
  const wx = (bx - vista.x) / zoomMapa;
  const wy = (by - vista.y) / zoomMapa;
  zoomMapa = z;
  vista.x = bx - z * wx;
  vista.y = by - z * wy;
  limitarVista();
}

function restaurarZoom() {
  zoomMapa = 1;
  vista.x = 0;
  vista.y = 0;
  limitarVista();
}

// Enquadra todos os compostos.
function ajustarZoomAoModelo(zoomMaximo = 2.5) {
  if (!mapa || mapa.compostos.length === 0) {
    restaurarZoom();
    return;
  }
  const margem = 50;
  const minX = Math.min(...mapa.compostos.map(c => c.x - c.w / 2)) - margem;
  const maxX = Math.max(...mapa.compostos.map(c => c.x + c.w / 2)) + margem;
  const minY = Math.min(...mapa.compostos.map(c => c.y - c.h / 2)) - margem;
  const maxY = Math.max(...mapa.compostos.map(c => c.y + c.h / 2)) + margem;
  const z = constrain(Math.min(MUNDO_W / (maxX - minX), MUNDO_H / (maxY - minY)), ZOOM_MIN, zoomMaximo);
  zoomMapa = z;
  vista.x = MUNDO_W / 2 - z * (minX + maxX) / 2;
  vista.y = MUNDO_H / 2 - z * (minY + maxY) / 2;
  limitarVista();
}

// zoom=ajustar ou zoom=<número> na URL / shortcode
function aplicarZoomInicial() {
  const z = SISMA_CONFIG.zoom;
  if (!z) return;
  if (z === 'ajustar') ajustarZoomAoModelo();
  else {
    const n = parseFloat(String(z).replace(',', '.').replace('%', ''));
    if (!isNaN(n)) definirZoom(n > 10 ? n / 100 : n);
  }
}

function atualizarIndicadorZoom() {
  const valor = document.getElementById('zoom-valor');
  if (!valor) return;
  valor.textContent = Math.round(zoomMapa * 100) + '%';
  document.getElementById('zoom-mais').disabled = zoomMapa >= ZOOM_MAX - 1e-6;
  document.getElementById('zoom-menos').disabled = zoomMapa <= ZOOM_MIN + 1e-6;
}

/* ===================== Arrastar o fundo ===================== */

function iniciarPanorama() {
  panorama = { mx: mouseTelaX(), my: mouseTelaY(), vx: vista.x, vy: vista.y, moveu: false };
}

// Retorna true se o fundo está sendo arrastado.
function moverPanorama() {
  if (!panorama) return false;
  const dx = mouseX - panorama.mx;
  const dy = mouseY - panorama.my;
  if (!panorama.moveu && Math.hypot(dx, dy) < 4) return true; // tolerância para cliques
  panorama.moveu = true;
  vista.x = panorama.vx + dx / escala;
  vista.y = panorama.vy + dy / escala;
  limitarVista();
  return true;
}

function terminarPanorama() {
  const moveu = panorama && panorama.moveu;
  panorama = null;
  return moveu;
}

/* ===================== Roda do mouse e pinça ===================== */

let _avisoRoda = 0;
function aoRolar(e) {
  // Embutido no livro, a roda sozinha rola a página; Ctrl + roda (ou a pinça
  // do touchpad, que chega como Ctrl + roda) amplia. Sozinho, a roda amplia.
  if (!(e.ctrlKey || e.metaKey || !SISMA_CONFIG.embutido)) {
    if (Date.now() - _avisoRoda > 4000) {
      _avisoRoda = Date.now();
      mostrarStatus('Use Ctrl + roda do mouse para ampliar o mapa.', 2000);
    }
    return;
  }
  e.preventDefault();
  const r = e.currentTarget.getBoundingClientRect();
  const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
  definirZoom(zoomMapa * Math.exp(-dy * 0.0015), (e.clientX - r.left) / escala, (e.clientY - r.top) / escala);
}

function dadosPinca(e) {
  const r = e.currentTarget.getBoundingClientRect();
  const [a, b] = [e.touches[0], e.touches[1]];
  return {
    cx: ((a.clientX + b.clientX) / 2 - r.left) / escala,
    cy: ((a.clientY + b.clientY) / 2 - r.top) / escala,
    d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) || 1,
  };
}

function aoTocarInicio(e) {
  if (e.touches.length !== 2) return;
  e.preventDefault();
  const p = dadosPinca(e);
  pinca = { d0: p.d, z0: zoomMapa, wx: (p.cx - vista.x) / zoomMapa, wy: (p.cy - vista.y) / zoomMapa };
  compostoArrastado = null;
  panorama = null;
  arrastou = true; // o toque não vira clique no mapa
}

function aoTocarMover(e) {
  if (!pinca || e.touches.length !== 2) return;
  e.preventDefault();
  const p = dadosPinca(e);
  const z = constrain(pinca.z0 * p.d / pinca.d0, ZOOM_MIN, ZOOM_MAX);
  zoomMapa = z;
  // mantém sob os dedos o ponto do mapa em que a pinça começou (amplia e desloca)
  vista.x = p.cx - z * pinca.wx;
  vista.y = p.cy - z * pinca.wy;
  limitarVista();
}

function aoTocarFim(e) {
  if (e.touches.length < 2) pinca = null;
}

function setupZoom(canvasEl) {
  canvasEl.addEventListener('wheel', aoRolar, { passive: false });
  canvasEl.addEventListener('touchstart', aoTocarInicio, { passive: false });
  canvasEl.addEventListener('touchmove', aoTocarMover, { passive: false });
  canvasEl.addEventListener('touchend', aoTocarFim);
  canvasEl.addEventListener('touchcancel', aoTocarFim);

  document.getElementById('zoom-mais').addEventListener('click', () => definirZoom(zoomMapa * 1.25));
  document.getElementById('zoom-menos').addEventListener('click', () => definirZoom(zoomMapa / 1.25));
  document.getElementById('zoom-valor').addEventListener('click', restaurarZoom);
  document.getElementById('zoom-ajustar').addEventListener('click', () => ajustarZoomAoModelo());
  atualizarIndicadorZoom();
}
