// Configuração do SISMA a partir dos parâmetros da URL.
//
// Parâmetros aceitos (todos opcionais):
//   modelo=<url>       Arquivo do modelo (JSON ou formato texto) a carregar. Caminhos relativos são resolvidos
//                      a partir da página que embute o SISMA (ou do próprio SISMA).
//   exemplo=<nome>     Exemplo embutido: presa-predador | ecossistema | michaelis | vazio
//   texto=<modelo>     Modelo no formato texto (linhas separadas por ";"), ver texto.js
//   painel=texto       Abre o painel "Modelo em texto" ao carregar
//   modo=leitura       Esconde as ferramentas de edição (só simulação).
//   grafico=0          Esconde o gráfico.
//   titulo=<texto>     Título exibido na barra (vazio = sem título).
//   autoplay=1         Inicia a simulação ao carregar.
//   velocidade=2       Velocidade inicial da simulação (0.25, 0.5, 1, 2, 5, 10 ou 20).
//   zoom=ajustar       Zoom inicial do mapa: "ajustar" (enquadra o modelo) ou um número (1.5, 150%).
//   embed=1|0          Força (ou desliga) o modo embutido. Por padrão é detectado
//                      automaticamente quando o SISMA está dentro de um iframe.

const SISMA_CONFIG = (() => {
  const p = new URLSearchParams(window.location.search);
  const bool = (nome, padrao) => {
    if (!p.has(nome)) return padrao;
    const v = p.get(nome).toLowerCase();
    return !(v === '0' || v === 'false' || v === 'nao' || v === 'não' || v === 'off');
  };

  let dentroDeIframe = false;
  try { dentroDeIframe = window.self !== window.top; } catch (e) { dentroDeIframe = true; }

  return {
    modelo: p.get('modelo'),
    texto: p.get('texto'),
    exemplo: p.get('exemplo') || (p.get('modelo') || p.get('texto') ? null : 'presa-predador'),
    painel: (p.get('painel') || '').toLowerCase(),
    leitura: (p.get('modo') || '').toLowerCase() === 'leitura',
    grafico: bool('grafico', true),
    titulo: p.has('titulo') ? p.get('titulo') : 'SISMA WEB',
    autoplay: bool('autoplay', false),
    zoom: (p.get('zoom') || '').toLowerCase(),
    velocidade: parseFloat((p.get('velocidade') || '1').replace(',', '.').replace(/x$/i, '')) || 1,
    embutido: bool('embed', dentroDeIframe),
  };
})();

// Tamanho lógico do mapa. Todas as coordenadas dos compostos (inclusive nos
// arquivos JSON) usam este sistema; o desenho é escalado para caber na largura
// disponível, então o mesmo modelo aparece igual em qualquer tamanho de tela.
const MUNDO_W = 800;
const MUNDO_H = 535;

// Resolve o caminho do modelo relativo à página que embute o SISMA.
function resolverUrlModelo(caminho) {
  const bases = [];
  try { bases.push(window.parent.location.href); } catch (e) { /* outra origem */ }
  if (document.referrer) bases.push(document.referrer);
  bases.push(window.location.href);
  for (const base of bases) {
    try { return new URL(caminho, base).href; } catch (e) { /* tenta a próxima */ }
  }
  return caminho;
}
