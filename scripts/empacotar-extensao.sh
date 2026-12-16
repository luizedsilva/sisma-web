#!/usr/bin/env bash
# Copia o aplicativo SISMA para dentro da extensão Quarto (_extensions/sisma/app).
# Rode sempre que alterar o aplicativo, antes de fazer commit.
#
# Cada versão recebe uma impressão digital (hash do conteúdo), usada:
#  - no nome da pasta publicada (site_libs/quarto-contrib/sisma-<hash>/), via sisma.lua;
#  - nos links do index.html (style.css?v=<hash>, sketch.js?v=<hash>...).
# Assim o navegador nunca mistura arquivos em cache de versões diferentes.
set -euo pipefail
raiz="$(cd "$(dirname "$0")/.." && pwd)"
destino="$raiz/_extensions/sisma/app"
arquivos=(index.html style.css config.js dialogo.js embed.js sketch.js menu.js mapa.js composto.js formula.js via.js texto.js zoom.js sobre.js)

rm -rf "$destino"
mkdir -p "$destino/images"
for f in "${arquivos[@]}"; do cp "$raiz/$f" "$destino/"; done
cp "$raiz"/images/favicon.jpg "$destino/images/"

versao=$(cd "$raiz" && cat "${arquivos[@]}" "$raiz/_extensions/sisma/sisma-embed.js" | sha1sum | cut -c1-10)
echo "$versao" > "$destino/versao.txt"
sed -i -E "s#(src|href)=\"(style\.css|[a-z]+\.js)\"#\1=\"\2?v=$versao\"#g" "$destino/index.html"

echo "Aplicativo copiado para $destino (versão $versao)"
