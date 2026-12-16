# Livro de exemplo

Publicado automaticamente no GitHub Pages pela action
[`.github/workflows/pages.yml`](../.github/workflows/pages.yml) a cada push na
branch `main`. O simulador autônomo fica em `/simulador/` no mesmo site.

Para renderizar localmente a partir do repositório:

```bash
cd exemplo-livro
cp -r ../_extensions .      # ou: quarto add luizedsilva/sisma-web
quarto preview
```

Os modelos JSON usados pelo shortcode precisam estar listados como recurso
em `_quarto.yml` (`project: resources:`).
