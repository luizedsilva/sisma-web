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

    //Retorna a via que está na posição x, y
    getVia(x, y) {
        for (let i = 0; i < this.vias.length; i++) {
            let via = this.vias[i];
            let x1 = via.i.x;
            let y1 = via.i.y;
            let x2 = via.j.x;
            let y2 = via.j.y;
            let d = dist(x, y, x1, y1) + dist(x, y, x2, y2);
            let d2 = dist(x1, y1, x2, y2);
            if (d - d2 < 3) {
                return via;
            }
        }
        return null;
    }

    deleteVia(via) {
        //Percorre todas as vias e desassocia de todos os compostos
        for (let i = 0; i < this.vias.length; i++) {
            if (this.vias[i] == via) {
                let composto1 = this.vias[i].i;
                let composto2 = this.vias[i].j;
                let index = composto1.vias.findIndex(v => v.j == composto2);
                composto1.vias.splice(index, 1);
                index = composto2.vias.findIndex(v => v.j == composto1);
                composto2.vias.splice(index, 1);
                this.vias.splice(i, 1);
                break;
            }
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
        if (x < 0 || x > this.width || y < 0 || y > this.height) {
            return false;
        }
        return true;
    }

    insereComposto(composto) {
        this.compostos.push(composto);
    }

    removeComposto(x, y) {
        let composto = this.getComposto(x, y);
        if (composto != null) {
            let index = this.compostos.indexOf(composto);
            this.compostos.splice(index, 1);
            //Atualiza todos os compostos que tinham ligação com o composto removido
            for (let i = 0; i < composto.vias.length; i++) {
                let composto2 = composto.vias[i].j;
                let index2 = composto2.vias.findIndex(v => v.j == composto);
                composto2.vias.splice(index2, 1);
                let index3 = this.vias.findIndex(v => v.j == composto);
                this.vias.splice(index3, 1);
            }
        }

    }

    desenhaSeta(x1, y1, x2, y2) {
        push();
        strokeWeight(2);
        fill(0);
        angleMode(DEGREES);
        let angle = atan2(y2 - y1, x2 - x1);
        console.log(angle);
        //console.log(angle);
        //Matematica para definir a posição da seta

        //Composto 1 na esquerda/baixo do composto 2
        if (angle <= 0 && angle >= -45) {
            x1 = x1 + 30;
            y1 = y1 + 20 * tan(angle);
            x2 = x2 - 30;
            y2 = y2 - 20 * tan(angle);

            //Composto 1 na esquerda/baixo do composto 2
        } else if (angle < -45 && angle >= -90) {
            x1 = x1 - 30 / tan(angle);
            y1 = y1 - 20;
            x2 = x2 + 30 / tan(angle);
            y2 = y2 + 20;

            //Composto 1 na direita/baixo do composto 2
        } else if (angle < -90 && angle >= -135) {
            x1 = x1 - 30 / tan(angle);
            y1 = y1 - 20;
            x2 = x2 + 30 / tan(angle);
            y2 = y2 + 20;

            //Composto 1 na direita/baixo do composto 2
        } else if (angle < -135 && angle >= -180) {
            x1 = x1 - 30;
            y1 = y1 - 20 * tan(angle);
            x2 = x2 + 30;
            y2 = y2 + 20 * tan(angle);

            //Composto 1 na esqueda/cima do composto 2
        } else if (angle >= 0 && angle <= 45) {
            x1 = x1 + 30;
            y1 = y1 + 20 * tan(angle);
            x2 = x2 - 30;
            y2 = y2 - 20 * tan(angle);

            //Composto 1 em cima/esquerda do composto 2
        } else if (angle > 45 && angle <= 90) {
            x1 = x1 + 30 / tan(angle);
            y1 = y1 + 20;
            x2 = x2 - 30 / tan(angle);
            y2 = y2 - 20;

            //Composto 1 em cima/direita do composto 2
        } else if (angle > 90 && angle <= 135) {
            x1 = x1 + 30 / tan(angle);
            y1 = y1 + 20;
            x2 = x2 - 30 / tan(angle);
            y2 = y2 - 20;

            //Composto 1 na direita/cima do composto 2
        } else if (angle > 135 && angle <= 180) {
            x1 = x1 - 30;
            y1 = y1 - 20 * tan(angle);
            x2 = x2 + 30;
            y2 = y2 + 20 * tan(angle);
        }
        line(x1, y1, x2, y2);
        translate(x2, y2);
        rotate(angle - 90);
        line(0, 0, -15, -15);
        line(0, 0, 15, -15);
        pop();
    }

    insereVia(via) {
        this.vias.push(via);
    }

    show() {
        //Desenha a via
        for (let i = 0; i < this.vias.length; i++) {
            let x1 = this.vias[i].i.x;
            let y1 = this.vias[i].i.y;
            let x2 = this.vias[i].j.x;
            let y2 = this.vias[i].j.y;
            this.desenhaSeta(x1, y1, x2, y2);
        }
        //Desenha compostos
        for (let i = 0; i < this.compostos.length; i++) {
            push();
            fill(this.compostos[i].color);
            noStroke();
            rectMode(CENTER);
            rect(this.compostos[i].x, this.compostos[i].y, this.compostos[i].w, this.compostos[i].h);
            fill(0);
            textSize(12);
            textStyle(BOLD);
            fill(this.compostos[i].colorText);
            textAlign(CENTER, CENTER);
            text(this.compostos[i].name, this.compostos[i].x, this.compostos[i].y, this.compostos[i].w, this.compostos[i].h);
            pop();
        }
    }
}