#!/usr/bin/env python3
"""Converte mapas do SISMA antigo (Java, arquivos .sis) para o formato texto do
SISMA WEB.

Uso:  python3 scripts/sis-para-txt.py mapa.sis [saida.txt] [--titulo "Título"]

Lê os dois formatos do SISMA antigo:
- XML (versões a partir de 2017);
- serialização binária do Java (versões mais antigas). Este precisa do pacote
  javaobj-py3:  pip install javaobj-py3

O que é convertido:
- compostos: nome, valor inicial (level), cor, posição e plot="false"
  (vira "oculto": fora do gráfico);
- vias: as constantes da equação (como Vm, Km, k) são trocadas pelos seus
  valores; a equação original e os valores ficam num comentário. No SISMA
  antigo só o composto de origem e o de destino são lidos da simulação;
  qualquer outro nome na equação é uma constante (no formato binário, A é a
  origem, B o destino e as outras letras são constantes);
- textos do mapa (DrawAreaTexto) viram comentários no início do arquivo.

O que não é convertido: imagens (DrawImagem) e a curvatura das setas.
As posições são reescaladas para caber no mapa do SISMA WEB (800 x 535).
"""
import re
import sys
import textwrap
import xml.etree.ElementTree as ET

MUNDO_W, MUNDO_H = 800, 535
MARGEM_X, MARGEM_Y = 70, 40
# tamanho aproximado da caixa de um composto no SISMA antigo (posX/posY = canto)
CAIXA_W, CAIXA_H = 80, 40

CORES = {
    'red': '#e15759', 'blue': '#4e79a7', 'green': '#59a14f', 'black': '#555555',
    'yellow': '#edc948', 'orange': '#f28e2b', 'purple': '#b07aa1', 'magenta': '#d37295',
    'pink': '#ff9da7', 'cyan': '#76b7b2', 'gray': '#9a9a9a', 'grey': '#9a9a9a',
    'darkgray': '#6b6b6b', 'lightgray': '#c0c0c0', 'white': '#d0d0d0', 'brown': '#9c755f',
}
PALETA = ['#4e79a7', '#f28e2b', '#e15759', '#76b7b2', '#59a14f', '#edc948', '#b07aa1', '#9c755f']

NOME_VALIDO = re.compile(r'^[^\W\d]\w*$', re.UNICODE)


def numero(v):
    x = float(v)
    return str(int(x)) if x == int(x) and abs(x) < 1e15 else repr(x)


def nome_valido(nome, usados):
    """Nome aceito pelo SISMA WEB: letras, números e _, sem começar por número."""
    n = nome.strip().replace(',', '_').replace('+', '_mais').replace('−', '_menos')
    n = re.sub(r'\W+', '_', n, flags=re.UNICODE).strip('_') or 'Composto'
    n = re.sub(r'_+', '_', n)
    if not NOME_VALIDO.match(n):
        n = '_' + n
    base, i = n, 2
    while n in usados:
        n = f'{base}_{i}'
        i += 1
    usados.add(n)
    return n


def substituir_constantes(eq, valores, compostos_via):
    """Troca constantes pelos seus valores e os nomes da origem e do destino pelos
    nomes novos. Como no SISMA antigo, um nome desconhecido vale 50 (o valor
    padrão de uma constante nova). Retorna (fórmula, nomes desconhecidos)."""
    # origem e destino (nomes com espaços, hífens etc.): troca o nome inteiro primeiro
    protegidos = {}
    for k, (antigo, novo) in enumerate(sorted(compostos_via.items(), key=lambda x: -len(x[0]))):
        if not antigo:
            continue
        marca = f'\x00{k}\x00'
        # só o nome inteiro (Glc não pode casar dentro de Glc6P)
        eq, n = re.subn(r'(?<!\w)' + re.escape(antigo) + r'(?!\w)', marca, eq, flags=re.UNICODE)
        if n:
            protegidos[marca] = novo
    desconhecidos = []

    def troca(m):
        nome = m.group(0)
        v = valores.get(nome)
        if v is None:
            desconhecidos.append(nome)
            v = '50'
        v = numero(v)
        return f'({v})' if v.startswith('-') else v
    eq = re.sub(r'[^\W\d]\w*', troca, eq, flags=re.UNICODE)
    for marca, novo in protegidos.items():
        eq = eq.replace(marca, novo)
    return eq, desconhecidos


def afastar_sobrepostos(pos, min_dx=78, min_dy=46, passos=60):
    """Empurra para os lados (ou para cima/baixo) as caixas que se sobrepõem."""
    for _ in range(passos):
        mexeu = False
        for i in range(len(pos)):
            for j in range(i + 1, len(pos)):
                ddx = pos[j][0] - pos[i][0]
                ddy = pos[j][1] - pos[i][1]
                fx, fy = min_dx - abs(ddx), min_dy - abs(ddy)
                if fx > 0 and fy > 0:
                    mexeu = True
                    # separa pelo eixo que precisa de menos deslocamento
                    if fx / min_dx <= fy / min_dy:
                        d = (fx / 2 + 1) * (1 if ddx >= 0 else -1)
                        pos[i][0] -= d
                        pos[j][0] += d
                    else:
                        d = (fy / 2 + 1) * (1 if ddy >= 0 else -1)
                        pos[i][1] -= d
                        pos[j][1] += d
        for p in pos:
            p[0] = min(max(p[0], 40), MUNDO_W - 40)
            p[1] = min(max(p[1], 28), MUNDO_H - 28)
        if not mexeu:
            break


def int_ou(id_, compostos):
    """Posição do composto com esse id."""
    for i, c in enumerate(compostos):
        if c['id'] == id_:
            return i
    raise KeyError(id_)


def ler_xml(caminho):
    raiz = ET.parse(caminho).getroot()
    compostos = [{
        'id': c.get('id'), 'nome': c.get('nome', ''), 'cor': c.get('cor') or '',
        'valor': c.get('level', '0'), 'plot': c.get('plot') != 'false',
        'x': float(c.get('posX', 0)), 'y': float(c.get('posY', 0)),
    } for c in raiz.iter('composto')]
    vias = [{
        'a': v.get('idCompostoA'), 'b': v.get('idCompostoB'),
        'eq': (v.get('equation') or '').strip(),
        'valores': {x.get('nome'): x.get('valor') for x in v.iter('variavel')},
    } for v in raiz.iter('via')]
    textos = [t.get('texto', '').strip() for t in raiz.iter('DrawAreaTexto')]
    imagens = raiz.find('.//DrawImagem') is not None
    return (raiz.get('nome') or '').strip(' .'), compostos, vias, textos, imagens


def ler_serializado(caminho):
    """Formato antigo: o mapa era gravado com a serialização do próprio Java."""
    try:
        import javaobj.v2 as jo
    except ImportError:
        sys.exit('Este .sis usa o formato binário antigo; instale: pip install javaobj-py3')

    def campos(o):
        d = {}
        for _, fs in getattr(o, 'field_data', {}).items():
            for f, v in fs.items():
                d[f.name] = v
        return d

    def lista(o):
        for _, ann in getattr(o, 'annotations', {}).items():
            return list(ann[1:])
        return []

    with open(caminho, 'rb') as f:
        mapa = campos(jo.load(f))
    nome = str(campos(mapa['name']).get('text') or '')
    objs = lista(mapa['Compostos'])
    ids = {id(o): str(i) for i, o in enumerate(objs)}
    compostos = []
    for i, o in enumerate(objs):
        c = campos(o)
        compostos.append({
            'id': str(i), 'nome': str(c['nome']), 'cor': str(campos(c['grupoCor']).get('nome') or ''),
            'valor': str(c['volume']), 'plot': bool(c.get('plot', True)),
            'x': float(c['posX']), 'y': float(c['posY']),
        })
    vias = []
    for o in lista(mapa['Vias']):
        v = campos(o)
        e = campos(v['equacao'])
        valores = {str(campos(x)['nome']): str(campos(x)['valor']) for x in lista(e['listVariable'])}
        a, b = ids.get(id(v['A'])), ids.get(id(v['B']))
        eq = str(e.get('equationString') or '')
        # A e B são a origem e o destino; as outras letras são constantes
        valores.pop('A', None)
        valores.pop('B', None)
        if a is not None and b is not None:
            eq = re.sub(r'\bA\b', '\x01', eq)
            eq = re.sub(r'\bB\b', '\x02', eq)
        vias.append({'a': a, 'b': b, 'eq': eq, 'valores': valores, 'letras': True})
    textos = []
    for t in lista(mapa['AreasDeTexto']):
        for k, v in campos(t).items():
            if isinstance(v, str) and v.strip() and k.lower().startswith('text'):
                textos.append(v.strip())
    return nome.strip(' .'), compostos, vias, textos, False


def converter(caminho, titulo=None):
    with open(caminho, 'rb') as f:
        binario = f.read(2) == b'\xac\xed'
    nome, compostos, vias, textos, imagens = (ler_serializado if binario else ler_xml)(caminho)
    titulo = titulo or nome

    usados, por_id, renomear = set(), {}, []
    vistos_nomes = set()
    for c in compostos:
        n = nome_valido(c['nome'], usados)
        por_id[c['id']] = n
        if n != c['nome']:
            repetido = ' (repetido)' if c['nome'] in vistos_nomes else ''
            renomear.append(f"{c['nome']}{repetido} → {n}")
        vistos_nomes.add(c['nome'])

    # posições: centro aproximado da caixa, reescalado para caber no mapa
    xs = [c['x'] + CAIXA_W / 2 for c in compostos]
    ys = [c['y'] + CAIXA_H / 2 for c in compostos]
    larg = max(xs) - min(xs) if xs else 0
    alt = max(ys) - min(ys) if ys else 0
    # cada eixo tem a sua escala: os mapas antigos eram bem mais largos que o
    # do SISMA WEB; quando a largura é comprimida, a altura pode ser esticada
    # (até 1,5x) para separar melhor os compostos
    escx = min(1.0, (MUNDO_W - 2 * MARGEM_X) / larg) if larg else 1.0
    escy = min(1.0 if escx >= 1 else 1.5, (MUNDO_H - 2 * MARGEM_Y) / alt) if alt else 1.0
    dx = (MUNDO_W - larg * escx) / 2 - min(xs, default=0) * escx
    dy = (MUNDO_H - alt * escy) / 2 - min(ys, default=0) * escy

    pos = [[x * escx + dx, y * escy + dy] for x, y in zip(xs, ys)]
    afastar_sobrepostos(pos)

    linhas = []
    linhas.append(f'# Mapa convertido do SISMA antigo ({caminho.split("/")[-1]})')
    curtos = [t for t in textos if t and '\n' not in t and len(t) <= 30]
    longos = [t for t in textos if t and t not in curtos]
    for t in longos:
        linhas.append('#')
        for par in t.split('\n'):
            par = par.rstrip()
            if not par:
                continue
            for l in textwrap.wrap(par, 76) or ['']:
                linhas.append('# ' + l)
    if curtos:
        linhas.append('#')
        linhas.append('# Rótulos do mapa original: ' + ', '.join(curtos))
    if imagens:
        linhas.append('# (o mapa original tinha imagens, que não foram convertidas)')
    if renomear:
        linhas.append('# Nomes ajustados (sem espaços nem símbolos): '
                      + ', '.join(renomear))
    if titulo:
        linhas.append(f'titulo: {titulo}')
    linhas.append('')

    largura = max([len(n) for n in por_id.values()] + [4])
    linhas.append('# Compostos: Nome = valor inicial (0 a 100)   cor #rrggbb   pos x, y'
                  + ('   [oculto = fora do gráfico]' if any(not c['plot'] for c in compostos) else ''))
    for i, (c, (x, y)) in enumerate(zip(compostos, pos)):
        cor = CORES.get(c['cor'].lower(), PALETA[i % len(PALETA)])
        valor = numero(c['valor'])
        px = round(min(max(x, 35), MUNDO_W - 35))
        py = round(min(max(y, 25), MUNDO_H - 25))
        oculto = '' if c['plot'] else '   oculto'
        linhas.append(f'{por_id[c["id"]].ljust(largura)} = {valor.ljust(5)} cor {cor}   pos {px}, {py}{oculto}')

    linhas.append('')
    linhas.append('# Vias: Origem -> Destino : fórmula')
    vistos = set()
    for v in vias:
        a, b = por_id.get(v['a']), por_id.get(v['b'])
        if not a or not b or a == b or (a, b) in vistos:
            continue
        vistos.add((a, b))
        eq, valores = v['eq'], v['valores']
        if v.get('letras'):
            # formato binário: A = origem, B = destino, outras letras = constantes
            original = eq.replace('\x01', 'A').replace('\x02', 'B')
            formula, desc = substituir_constantes(eq, valores, {'\x01': a, '\x02': b})
            detalhes = [f'A = {a}', f'B = {b}'] + [f'{k} = {numero(val)}' for k, val in valores.items()]
        else:
            original = eq
            nomes_via = {compostos[int_ou(v['a'], compostos)]['nome']: a,
                         compostos[int_ou(v['b'], compostos)]['nome']: b}
            formula, desc = substituir_constantes(eq, valores, nomes_via)
            detalhes = [f'{k} = {numero(val)}' for k, val in valores.items()]
        detalhes += [f'{k} = 50 (valor padrão)' for k in dict.fromkeys(desc)]
        if detalhes:
            linhas.append('# ' + original + '   com ' + ', '.join(detalhes))
        linhas.append(f'{a} -> {b} : {formula}' if formula else f'{a} -> {b}')
    return '\n'.join(linhas) + '\n'


def main(args):
    titulo = None
    if '--titulo' in args:
        i = args.index('--titulo')
        titulo = args[i + 1]
        del args[i:i + 2]
    if not args:
        print(__doc__)
        return 1
    texto = converter(args[0], titulo)
    if len(args) > 1:
        with open(args[1], 'w', encoding='utf-8') as f:
            f.write(texto)
    else:
        sys.stdout.write(texto)
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
