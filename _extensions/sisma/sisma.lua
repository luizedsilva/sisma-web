-- Shortcode {{< sisma >}}: embute o simulador SISMA numa página Quarto.
--
-- Parâmetros (todos opcionais):
--   modelo="modelos/x.json"   arquivo do modelo, relativo ao .qmd
--   exemplo="ecossistema"     exemplo embutido (presa-predador, ecossistema, michaelis, vazio)
--   texto="A = 100; B = 0; A -> B : A*0.1"   modelo escrito no formato texto
--   painel="texto"            abre o painel "Modelo em texto"
--   modo="leitura"            esconde as ferramentas de edição
--   grafico="false"           esconde o gráfico
--   titulo="Texto"            título na barra do simulador ("" para nenhum)
--   autoplay="true"           inicia a simulação ao carregar
--   velocidade="2"            velocidade inicial (0.25, 0.5, 1, 2, 5, 10 ou 20)
--   zoom="ajustar"            zoom inicial: "ajustar" (enquadra o modelo) ou número (1.5)
--   altura="850"              altura inicial em px (ajustada automaticamente depois)
--   coluna="page"             largura no layout do Quarto: body, body-outset, page, screen-inset...
--   legenda="Texto"           legenda abaixo do simulador
--   imagem="figs/x.png"       imagem estática usada no PDF/Word no lugar do simulador
--   src="https://..."         usar outra cópia do aplicativo (ex.: hospedada no GitHub Pages)
--
-- Valores padrão para o livro todo podem ir em _quarto.yml:
--   sisma:
--     altura: 850
--     coluna: body-outset
--     src: https://...
--     url-online: https://meu-livro.github.io   (link mostrado no PDF)

local APP_ARQUIVOS = {
  "index.html", "style.css", "config.js", "dialogo.js", "embed.js",
  "sketch.js", "menu.js", "mapa.js", "composto.js", "formula.js", "via.js", "texto.js", "zoom.js", "sobre.js",
  "images/favicon.jpg", "versao.txt",
}

local function texto(v)
  if v == nil then return nil end
  local s = pandoc.utils.stringify(v)
  if s == "" then return nil end
  return s
end

local function urlencode(s)
  return (s:gsub("[^%w%-%._~]", function(c)
    return string.format("%%%02X", string.byte(c))
  end))
end

local function attr(s)
  return (s:gsub("&", "&amp;"):gsub('"', "&quot;"):gsub("<", "&lt;"):gsub(">", "&gt;"))
end

-- Versão do aplicativo (hash do conteúdo, gerado por scripts/empacotar-extensao.sh).
-- Entra no nome da pasta publicada, para que o cache do navegador nunca
-- misture arquivos de versões diferentes.
local function versao_app()
  local f = io.open(quarto.utils.resolve_path("app/versao.txt"), "r")
  if not f then return "1.0.0" end
  local v = f:read("*l") or ""
  f:close()
  v = v:gsub("[^%w]", "")
  if v == "" then return "1.0.0" end
  return "1.0.0-" .. v
end

local function adicionar_dependencia()
  local recursos = {}
  for _, arq in ipairs(APP_ARQUIVOS) do
    table.insert(recursos, { name = "app/" .. arq, path = "app/" .. arq })
  end
  quarto.doc.add_html_dependency({
    name = "sisma",
    version = versao_app(),
    scripts = { "sisma-embed.js" },
    resources = recursos,
  })
end

return {
  ["sisma"] = function(args, kwargs, meta)
    local cfg = meta["sisma"] or {}
    local function opcao(nome, padrao)
      local v = texto(kwargs[nome])
      if v == nil and type(cfg) == "table" then v = texto(cfg[nome]) end
      if v == nil then return padrao end
      return v
    end

    local legenda = opcao("legenda", nil)

    -- Formatos sem JavaScript (PDF, Word, ePub): imagem estática ou aviso.
    if not quarto.doc.is_format("html:js") then
      local blocos = {}
      local imagem = texto(kwargs["imagem"])
      if imagem then
        table.insert(blocos, pandoc.Para({ pandoc.Image(legenda or "", imagem) }))
      end
      local aviso = { pandoc.Emph({ pandoc.Str("Simulação interativa SISMA disponível na versão online.") }) }
      local online = opcao("url-online", nil)
      if online then
        table.insert(aviso, pandoc.Space())
        table.insert(aviso, pandoc.Link({ pandoc.Str(online) }, online))
      end
      table.insert(blocos, pandoc.Para(aviso))
      return blocos
    end

    adicionar_dependencia()

    local params = {}
    for _, nome in ipairs({ "exemplo", "texto", "painel", "modo", "grafico", "autoplay", "velocidade", "zoom" }) do
      local v = opcao(nome, nil)
      if v then table.insert(params, nome .. "=" .. urlencode(v)) end
    end
    -- titulo pode ser vazio de propósito (sem título)
    -- (kwargs devolve "" para chaves ausentes; rawget distingue ausente de vazio)
    local titulo_kw = rawget(kwargs, "titulo")
    if titulo_kw ~= nil then
      table.insert(params, "titulo=" .. urlencode(pandoc.utils.stringify(titulo_kw)))
    elseif type(cfg) == "table" and cfg["titulo"] ~= nil then
      table.insert(params, "titulo=" .. urlencode(pandoc.utils.stringify(cfg["titulo"])))
    end

    local altura = opcao("altura", "850")
    local coluna = opcao("coluna", nil)
    local classes = "sisma-embed"
    if coluna then classes = classes .. " column-" .. coluna end

    local extras = ""
    local modelo = opcao("modelo", nil)
    if modelo then extras = extras .. ' data-sisma-modelo="' .. attr(modelo) .. '"' end
    local src = opcao("src", nil)
    if src then extras = extras .. ' data-sisma-src="' .. attr(src) .. '"' end

    local html = '<div class="' .. classes .. '" style="margin: 1em 0;">'
      .. '<iframe data-sisma data-sisma-params="' .. attr(table.concat(params, "&")) .. '"' .. extras
      .. ' title="' .. attr(legenda or "Simulador SISMA") .. '"'
      .. ' allowfullscreen loading="lazy"'
      .. ' style="display:block; width:100%; height:' .. attr(altura) .. 'px;'
      .. ' border:1px solid #d0d5da; border-radius:6px;"></iframe>'
    if legenda then
      html = html .. '<div class="figure-caption" style="margin-top:.4em;">' .. attr(legenda) .. '</div>'
    end
    html = html .. '<noscript>O simulador SISMA precisa de JavaScript.</noscript></div>'
    return pandoc.RawBlock("html", html)
  end
}
