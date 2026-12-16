#!/usr/bin/env bash
# Copia o aplicativo SISMA para dentro da extensão Quarto (_extensions/sisma/app).
# Rode sempre que alterar o aplicativo, antes de fazer commit.
set -euo pipefail
raiz="$(cd "$(dirname "$0")/.." && pwd)"
destino="$raiz/_extensions/sisma/app"
rm -rf "$destino"
mkdir -p "$destino/images"
cp "$raiz"/{index.html,style.css,config.js,dialogo.js,embed.js,sketch.js,menu.js,mapa.js,composto.js,formula.js,via.js,texto.js} "$destino/"
cp "$raiz"/images/favicon.jpg "$destino/images/"
echo "Aplicativo copiado para $destino"
