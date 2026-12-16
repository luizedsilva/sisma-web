class Mapa {
    constructor(width, height) {
        this.width = width;
        this.height = height;
        this.compostos = [];
        this.vias = [];
    }

    //Retorna o composto que está na posição x, y
    // Em telas pequenas o mapa é reduzido; a área de toque tem no mínimo
    // ~22 px na tela, para facilitar acertar o composto com o dedo.
    getComposto(x, y) {
        const telas = typeof escalaTela === 'function' ? escalaTela() : 0;
        const minimo = telas > 0 ? 22 / telas : 0;
        let melhor = null;
        let menor = Infinity;
        for (const composto of this.compostos) {
            const d = dist(x, y, composto.x, composto.y);
            if (d < Math.max(composto.w / 2, minimo) && d < menor) {
                melhor = composto;
                menor = d;
            }
        }
        return melhor;
    }

    //Retorna o composto que tenha o nome solicitado
    getCompostoPeloNome(nome){
        return this.compostos.find(c => c.name === nome);
    }

    //Retorna a via que está na posição x, y
    getVia(x, y) {
        for (let i = 0; i < this.vias.length; i++) {
            let via = this.vias[i];
            if (via.contemPonto(x, y)) {
                return via;
            }
        }
        return null;
    }

    deleteVia(via) {
        const index = this.vias.indexOf(via);
        if (index !== -1) {
            this.vias.splice(index, 1);
            via.remover();
        }
    }

    //Verifica se o mouse está dentro do canvas
    // mouseDentro(x, y) {
    //     if (x < 0 || x > this.width || y < myMenu.h || y > this.height) {
    //         return false;
    //     }
    //     return true;
    // }

    //Verifica se o mouse está dentro do canvas
    mouseDentro(x, y) {
        return (x >= 0 && x <= this.width && y >= 0 && y <= this.height);
    }

    insereComposto(composto) {
        this.compostos.push(composto);
    }

    removeComposto(x, y) {
        let composto = this.getComposto(x, y);
        if (composto != null) {
            //Remove as vias conectadas no composto
            const viasParaRemover = [...composto.vias];
            viasParaRemover.forEach(v => this.deleteVia(v));

            //Remove o composto
            const index = this.compostos.indexOf(composto);
            this.compostos.splice(index, 1);
        }
    }

    insereVia(compostoInicial, compostoFinal) {
        // Verifica se ja existe uma via
        const viaExistente = this.vias.find(v => (v.i === compostoInicial && v.j === compostoFinal));

        if (!viaExistente) {
            const reversa = this.vias.find(v => (v.i === compostoFinal && v.j === compostoInicial));
            let offsetIndex = 0;
            const novaVia = new Via(compostoInicial, compostoFinal, offsetIndex);
            if (reversa) {
                //Existe via no sentido contrário
                offsetIndex = +1;
                reversa.offsetIndex = -1; //Ajusta a via reversa
                reversa.curva = true;
                novaVia.curva = true;
                novaVia.offsetIndex = offsetIndex;
            } else {
                novaVia.curva = false;
                novaVia.offsetIndex = 0;
            }
            this.vias.push(novaVia);
            //Adiciona referencia aos compostos
            compostoInicial.vias.push(novaVia);
            compostoFinal.vias.push(novaVia);

            return novaVia;
        }
        return viaExistente; // Retorna a via existente se já existir
    }


    desenhaSeta(x1, y1, x2, y2, offsetIndex, totalVias = 1) {
        push();
        strokeWeight(1.6);
        stroke(20, 25, 33);
        fill(20, 25, 33);
        angleMode(DEGREES);

        // Calcula o ângulo original
        let angle = atan2(y2 - y1, x2 - x1);
        //Evitar divisão por zero
        if (angle === 0) {
            angle = 0.0001;
        } else if (angle === 90 ) {
            angle = 90.0001;
        } else if (angle === -90) {
            angle = -89.9999;
        } else if (angle === 180 || angle === -180) {
            angle = 179.9999;
        }

        //console.log('Angle:', angle);

        // Desloca as pontas para a borda (retangular) de cada composto,
        // com uma folga para a ponta da seta não ficar sob a caixa
        const compostoInicial = this.getComposto(x1, y1);
        const compostoFinal = this.getComposto(x2, y2);
        const recuo = (c) => {
            const cx = Math.abs(cos(angle)), sy = Math.abs(sin(angle));
            const tx = cx > 1e-6 ? (c.w / 2) / cx : Infinity;
            const ty = sy > 1e-6 ? (c.h / 2) / sy : Infinity;
            return Math.min(tx, ty) + 2;
        };

        if (compostoInicial) {
            const d = recuo(compostoInicial);
            x1 += d * cos(angle);
            y1 += d * sin(angle);
        }
        if (compostoFinal) {
            const d = recuo(compostoFinal);
            x2 -= d * cos(angle);
            y2 -= d * sin(angle);
        }

        // Verifica se tem via reversa
        const tempVias = this.vias.filter(v => (v.i === compostoInicial && v.j === compostoFinal) || (v.j === compostoInicial && v.i === compostoFinal));
        totalVias = tempVias.length;

        if (totalVias === 2) {
            // Ponto médio entre compostos
            const mx = (x1 + x2) / 2;
            const my = (y1 + y2) / 2;

            const baseOffset = 40; // força da curva
            const offsetDirection = offsetIndex === 0 ? -1 : 1;

            // Calcula ponto de controle perpendicular
            const perpendicularAngle = angle + 90;
            const cx = mx + cos(perpendicularAngle) * baseOffset * offsetDirection;
            const cy = my + sin(perpendicularAngle) * baseOffset * offsetDirection;

            //Atualiza o ponto controle da via
            const viaAtual = this.vias.find(v => v.i === compostoInicial && v.j === compostoFinal);
            if (viaAtual) {
                viaAtual.pontoControle = { x: cx, y: cy };
            }

            // Desenha curva (quadrática)
            noFill();
            beginShape();
            vertex(x1, y1);
            quadraticVertex(cx, cy, x2, y2);
            endShape();

            // Ângulo da seta (derivado da curva final)
            const arrowAngle = atan2(y2 - cy, x2 - cx);

            push();
            translate(x2, y2);
            rotate(arrowAngle);
            fill(20, 25, 33);
            triangle(-10, -5, -10, 5, 0, 0);
            pop();

        } else {
            // Linha reta se só tiver 1 via
            line(x1, y1, x2, y2);

            translate(x2, y2);
            rotate(angle);
            fill(20, 25, 33);
            triangle(-10, -5, -10, 5, 0, 0);
        }

        pop();
    }


    show() {
        //Desenha a via
        for (let via of this.vias) {
            via.desenhar(this.desenhaSeta.bind(this));
        }
        //Desenha compostos
        for (let composto of this.compostos) {
            this.desenhaComposto(composto);
        }
    }

    // Cartão do composto: o preenchimento (opacidade) e a barra inferior
    // indicam o valor (0 a 100); o nome e o valor aparecem no centro.
    desenhaComposto(c) {
        const lv = c.color.levels;
        const r = lv[0] / 2.55, g = lv[1] / 2.55, b = lv[2] / 2.55;
        const valor = c.getTransparencia();
        // a caixa se alarga para nomes longos (60 a 130 de largura)
        push();
        textStyle(BOLD);
        textSize(12);
        c.w = constrain(Math.ceil(textWidth(c.name)) + 16, 60, 130);
        pop();
        push();
        rectMode(CENTER);
        if (c.destaque) {
            // Composto escolhido como origem de uma nova via
            noFill();
            stroke(31, 41, 90);
            strokeWeight(3);
            drawingContext.setLineDash([5, 4]);
            rect(c.x, c.y, c.w + 10, c.h + 10, 9);
            drawingContext.setLineDash([]);
        }
        // sombra e base branca
        noStroke();
        fill(0, 0, 0, 7);
        rect(c.x + 1, c.y + 2, c.w, c.h, 7);
        fill(100);
        stroke(r, g, b);
        strokeWeight(1.5);
        rect(c.x, c.y, c.w, c.h, 7);
        // preenchimento proporcional ao valor
        noStroke();
        fill(r, g, b, valor * 0.85);
        rect(c.x, c.y, c.w - 1, c.h - 1, 6);
        // barra do valor
        rectMode(CORNER);
        fill(r, g, b);
        const larguraBarra = (c.w - 10) * constrain(valor, 0, 100) / 100;
        rect(c.x - c.w / 2 + 5, c.y + c.h / 2 - 6, larguraBarra, 3, 2);

        // texto com contraste adequado ao fundo
        const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 100;
        const fundo = 1 - (valor * 0.85 / 100) * (1 - lum);
        fill(fundo < 0.55 ? 100 : 12);
        textAlign(CENTER, CENTER);
        textStyle(BOLD);
        let tam = 12;
        textSize(tam);
        while (textWidth(c.name) > c.w - 6 && tam > 7) textSize(--tam);
        text(c.name, c.x, c.y - 6);
        textStyle(NORMAL);
        textSize(10);
        text(formatarValor(valor), c.x, c.y + 7);
        pop();
    }
}

function formatarValor(v) {
    return v >= 10 ? v.toFixed(1) : v.toFixed(2);
}
