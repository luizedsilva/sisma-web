class Mapa {
    constructor(width, height) {
        this.width = width;
        this.height = height;
        this.compostos = [];
        this.vias = [];
    }

    //Retorna o composto que está na posição x, y
    getComposto(x, y) {
        for (let i = 0; i < this.compostos.length; i++) {
            let composto = this.compostos[i];
            if (dist(x, y, composto.x, composto.y) < composto.w / 2) {
                return composto;
            }
        }
        return null;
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
        strokeWeight(2);
        fill(0);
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

        //Desloca o ponto inicial para a borda do composto
        const compostoInicial = this.getComposto(x1, y1);
        const compostoFinal = this.getComposto(x2, y2);

        if (compostoInicial) {
            const offsetX1 = (compostoInicial.w / 2) * cos(angle);
            const offsetY1 = (compostoInicial.h / 2) * sin(angle);
            x1 += offsetX1;
            y1 += offsetY1;
        }
        if (compostoFinal) {
            const offsetX2 = (compostoFinal.w / 2) * cos(angle);
            const offsetY2 = (compostoFinal.h / 2) * sin(angle);
            x2 -= offsetX2;
            y2 -= offsetY2;
        }

        // Verifica se tem via reversa
        const tempVias = this.vias.filter(v => (v.i === this.getComposto(x1, y1) && v.j === this.getComposto(x2, y2)) || (v.j === this.getComposto(x1, y1) && v.i === this.getComposto(x2, y2)));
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
            const viaAtual = this.vias.find(v => v.i === this.getComposto(x1, y1) && v.j === this.getComposto(x2, y2));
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
            fill(0);
            triangle(-10, -5, -10, 5, 0, 0);
            pop();

        } else {
            // Linha reta se só tiver 1 via
            line(x1, y1, x2, y2);

            translate(x2, y2);
            rotate(angle);
            fill(0);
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
            push();
            rectMode(CENTER);
            if (composto.destaque) {
                // Composto escolhido como origem de uma nova via
                noFill();
                stroke(93, 32, 32);
                strokeWeight(3);
                rect(composto.x, composto.y, composto.w + 8, composto.h + 8, 4);
            }
            fill(composto.color);
            // contorno leve: o composto continua visível mesmo com valor 0
            stroke(0, 0, 0, 25);
            strokeWeight(1);
            rect(composto.x, composto.y, composto.w, composto.h);
            noStroke();
            fill(0);
            textSize(12);
            textStyle(BOLD);
            fill(composto.colorText);
            textAlign(CENTER, CENTER);
            text(composto.name, composto.x, composto.y, composto.w, composto.h);
            pop();
        }

    }
}