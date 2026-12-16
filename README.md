# SISMA WEB

Simulador de mapas de compostos e vias, feito com [p5.js](https://p5js.org) e
[Chart.js](https://www.chartjs.org). Funciona como página autônoma (`index.html`)
ou embutido em páginas e livros [Quarto](https://quarto.org).

- Livro de exemplo: <https://luizedsilva.github.io/sisma-web/>
- Simulador: <https://luizedsilva.github.io/sisma-web/simulador/>

## Autores

**Idealização**

- José Maurício Schneedorf Ferreira da Silva

**Versão SISMA** (Registro / PI: 08869-3 — registro concedido em 19/05/2008)

- José Alexandre Macedo
- José Maurício Schneedorf Ferreira da Silva
- Luiz Eduardo da Silva
- Melise Maria Veiga de Paula
- Neubio Matos Ferreira

**Atualização no Trabalho de Conclusão de Curso (2022)**

- Nicolas Marcelli Bontempo Vespuccio

**Versão Web desenvolvida no Trabalho de Conclusão de Curso (2025)**

- Leonardo Pessoa Oliveira Alves

Os créditos também aparecem no botão **Sobre** (ⓘ) do simulador.

## Licença

[![CC BY-NC-SA 4.0](https://img.shields.io/badge/licen%C3%A7a-CC%20BY--NC--SA%204.0-lightgrey.svg)](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.pt-br)

Este trabalho está licenciado sob a Licença Creative Commons
[Atribuição-NãoComercial-CompartilhaIgual 4.0 Internacional (CC BY-NC-SA 4.0)](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.pt-br).
É permitido copiar, distribuir e adaptar o material, desde que seja atribuído o
devido crédito ao autor, que o uso não tenha fins comerciais e que as obras
derivadas sejam distribuídas sob a mesma licença. A venda deste livro por
terceiros, impressa ou digital, não é permitida sem autorização do autor.

Veja o arquivo [LICENSE](LICENSE). As bibliotecas de terceiros (p5.js,
Chart.js etc.) continuam sob as suas próprias licenças.

## Uso autônomo

Abra `index.html` por um servidor local (por exemplo, o Live Server do VS Code
ou `python3 -m http.server`). Parâmetros de URL opcionais:

| Parâmetro        | Efeito                                                                 |
|------------------|------------------------------------------------------------------------|
| `exemplo=nome`   | Exemplo embutido: `presa-predador` (padrão), `ecossistema`, `michaelis`, `vazio` |
| `modelo=url`     | Carrega um modelo JSON (salvo pelo botão de download) ou texto (`.txt`) |
| `texto=...`      | Modelo no formato texto (linhas separadas por `;`, veja abaixo)        |
| `painel=texto`   | Abre o painel "Modelo em texto" ao carregar                            |
| `modo=leitura`   | Esconde as ferramentas de edição; só simulação                         |
| `grafico=0`      | Esconde o gráfico                                                      |
| `titulo=Texto`   | Título na barra (vazio = sem título)                                   |
| `autoplay=1`     | Inicia a simulação ao carregar                                         |
| `velocidade=2`   | Velocidade inicial: `0.25`, `0.5`, `1`, `2`, `5`, `10` ou `20`         |
| `zoom=ajustar`   | Zoom inicial do mapa: `ajustar` (enquadra o modelo) ou um número (`1.5`) |
| `embed=1`        | Visual compacto (automático quando dentro de um iframe)                |

Exemplo: `index.html?modelo=modelos/ecossistema.json&modo=leitura`

Em [`modelos/`](modelos/) há também `respiracao-celular.txt`: respiração celular
aeróbica com o ciclo de Krebs, NAD⇄NADH e ADP⇄ATP formando ciclos
(`index.html?modelo=modelos/respiracao-celular.txt`), e `fotossintese.txt`:
etapa fotoquímica e ciclo de Calvin (`index.html?modelo=modelos/fotossintese.txt`).

Em [`modelos/sisma-classico/`](modelos/sisma-classico/) estão 27 mapas da
versão original do SISMA (Java), da
[página do SISMA no Bioquanti](https://bioquanti.netlify.app/pt/nivel/superior/sisma/index_sisma)
e do `Sisma.zip` publicado lá: exercícios de enzimologia (Michaelis-Menten,
Briggs-Haldane, cooperatividade, MWC, KNF, efetores, coenzima…), metabolismo
(glicólise, ciclo de Krebs, metabolismo intermediário) e mapas de outras áreas.
Outros mapas `.sis` podem ser convertidos com
`python3 scripts/sis-para-txt.py mapa.sis saida.txt` (as constantes das
equações são trocadas pelos seus valores; os textos do mapa viram comentários).
Os `.sis` mais antigos, em formato binário do Java, precisam do pacote
`javaobj-py3` (`pip install javaobj-py3`).

### Atalhos de teclado

| Tecla    | Ação                         | Tecla | Ação                          |
|----------|------------------------------|-------|-------------------------------|
| `A`      | Adicionar composto           | `C`   | Conectar compostos            |
| `R`      | Remover composto             | `Espaço` | Simular / pausar           |
| `M`      | Mover                        | `T`   | Painel "Modelo em texto"      |
| `N`      | Renomear                     | `Esc` | Fechar menus / sair do modo   |
| `+`      | Acelerar a simulação         | `−`   | Desacelerar a simulação       |

Os botões ⏪ / ⏩ ao lado do "Simular" mudam a velocidade (0,25× a 20×);
clicar no valor volta para 1×. A 1× são 20 passos por segundo.

Duplo clique num composto ou numa via abre o menu de edição.

**Novo projeto** (ícone de folha com +): limpa o mapa e o gráfico. Se houver
algo no mapa, pergunta antes se deseja salvar o projeto atual (arquivo JSON).

**Salvar** (ícone de download): pede o nome do projeto e salva o arquivo com
esse nome — "Respiração celular" vira `respiracao-celular.json`. O nome sugerido
é o título do modelo (`titulo` no JSON ou `titulo:` no texto), o nome do arquivo
carregado ou o parâmetro `titulo=`.

**Gráfico:** clique num composto da legenda para mostrá-lo ou ocultá-lo; os
botões **Todos** e **Nenhum** mostram ou ocultam todos de uma vez (por exemplo,
oculte todos e depois clique só nos que quer comparar).

**Zoom do mapa:** botões no canto do mapa (reduzir, 100%, ampliar, enquadrar
o modelo), **Ctrl + roda do mouse** (ou pinça no touchpad) e **pinça com dois
dedos** no celular. Ampliado, arraste o fundo para deslocar o mapa. Fora do
livro (página sozinha), a roda do mouse amplia sem precisar do Ctrl.

**Mover** (bom para celular): toque no botão, depois no composto e por fim no
novo lugar. Tocar de novo no mesmo composto cancela. No computador também dá
para arrastar.

## Modelo em texto

O botão **Modelo em texto** (ou a tecla `T`) mostra o modelo num formato
legível, que pode ser editado e aplicado ao diagrama (**Aplicar** ou
`Ctrl+Enter`). Erros aparecem com o número da linha; clique no erro para
selecioná-la.

```
titulo: Presa e predador                       ← título do projeto (opcional)
# comentário
Presa    = 100   cor #e15759   pos 80, 120     ← composto: Nome = valor (0 a 100)
Predador = 0                                   ← cor e pos são opcionais
Presa -> Predador : (Presa*50)/(Presa+50)      ← via: Origem -> Destino : fórmula
```

- `oculto` no fim da linha de um composto faz ele começar escondido no gráfico
  (`Ef = 100  oculto`). Ao salvar, os compostos ocultos na legenda ficam assim.

- Sem `cor`/`pos`, o composto mantém a cor e a posição atuais (ou recebe uma
  cor da paleta e um lugar livre no mapa).
- Nomes: letras (com acento), números e `_`, sem espaços.
- Fórmulas: números, nomes de compostos, `+ - * /`, potência `^` (ou `**`),
  sinal negativo e parênteses.
- Funções: `ln(x)`, `log(x)` (base 10), `exp(x)`, `sen(x)` / `sin(x)`, `cos(x)`,
  `tan(x)` / `tg(x)`, `raiz(x)` / `sqrt(x)`, `abs(x)`. Ângulos em radianos.
  Exemplos: `exp(-0.1*Presa)`, `Presa^2/(Km^2+Presa^2)`, `10*ln(1+Fonte)`.
- Precedência: funções, depois `^` (associa à direita), sinal negativo, `* /`,
  `+ -`. Assim `-2^2 = -4`.
- Se uma fórmula der resultado inválido durante a simulação (como `ln(0)` ou
  `raiz` de negativo), a simulação para e mostra o erro.
- `;` também separa linhas, o que permite escrever o modelo numa linha só
  (parâmetro `texto=` e shortcode).
- O botão de abrir arquivo aceita tanto JSON quanto texto (`.txt`).

## Uso num livro Quarto

O repositório é também uma extensão Quarto que fornece o shortcode `{{< sisma >}}`.

1. Instale a extensão na pasta do livro:

   ```bash
   quarto add luizedsilva/sisma-web
   ```

2. Use o shortcode em qualquer capítulo:

   ```markdown
   {{< sisma exemplo="ecossistema" >}}

   {{< sisma modelo="modelos/ecossistema.json" modo="leitura" legenda="Ecossistema." >}}

   {{< sisma texto="S = 100; P = 0; S -> P : (S*10)/(S+50)" painel="texto" >}}
   ```

3. Se usar modelos em arquivo, liste-os como recursos no `_quarto.yml`
   (o caminho em `modelo=` é relativo ao `.qmd`):

   ```yaml
   project:
     resources:
       - modelos/*.json
   ```

Parâmetros do shortcode: os mesmos da tabela acima, mais

| Parâmetro       | Efeito                                                                   |
|-----------------|--------------------------------------------------------------------------|
| `legenda`       | Legenda abaixo do simulador                                              |
| `coluna`        | Largura no layout do Quarto: `body-outset`, `page`, `screen-inset`…      |
| `altura`        | Altura inicial em px (depois é ajustada automaticamente ao conteúdo)     |
| `imagem`        | Imagem estática usada no PDF/Word no lugar do simulador                  |
| `src`           | Usar outra cópia do aplicativo (ex.: hospedada no GitHub Pages)          |

Padrões para o livro inteiro podem ir no `_quarto.yml`:

```yaml
sisma:
  titulo: "SISMA"
  coluna: body-outset
  url-online: https://meu-livro.github.io   # link mostrado no PDF
```

Veja um livro completo em [`exemplo-livro/`](exemplo-livro/).

Notas:

- O Quarto copia o aplicativo para `site_libs/` automaticamente; não é preciso
  copiar nada à mão.
- No PDF/Word o simulador é substituído pela `imagem` (se houver) e por um aviso.
- Não funciona com `embed-resources: true` (HTML autocontido), pois o simulador
  roda num iframe.

## Desenvolvimento

O aplicativo fica na raiz do repositório. A extensão Quarto leva uma cópia em
`_extensions/sisma/app/`; **depois de alterar o aplicativo, rode**:

```bash
./scripts/empacotar-extensao.sh
```

O script também gera uma impressão digital da versão (`app/versao.txt`), usada
no nome da pasta publicada e nos links dos scripts. Assim o cache do navegador
nunca mistura arquivos de versões diferentes. Sem rodar o script, quem já
visitou o site pode ver uma versão quebrada.

Arquivos principais:

- `sketch.js` — ciclo do p5, interação, menus, simulação e gráfico
- `mapa.js`, `composto.js`, `via.js` — modelo e desenho
- `formula.js` — conversão e avaliação das fórmulas (notação polonesa reversa)
- `config.js` — parâmetros de URL e tamanho lógico do mapa (800 × 535)
- `texto.js` — formato texto do modelo e painel de edição
- `dialogo.js` — diálogos (substituem `prompt`/`alert`/`confirm`)
- `embed.js` — informa a altura à página hospedeira; tela cheia
- `_extensions/sisma/` — shortcode Lua e script da página hospedeira
