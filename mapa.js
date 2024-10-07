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

    //Verifica se o mouse está dentro do canvas
    mouseDentro(x, y) {
        if (x < 0 || x > this.width || y < myMenu.h || y > this.height) {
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
            for (let i = 0; i < composto.vias.length; i++) {
                let via = composto.vias[i];
                let index = via.j.vias.findIndex(v => v.j == composto);
                via.j.vias.splice(index, 1);
                via.i.vias.splice(index, 1);
                console.log("Via removida!");
            }
            let index = this.compostos.indexOf(composto);
            this.compostos.splice(index, 1);
        }

    }
    
    insereVia(via) {
        this.vias.push(via);
    }

    show(){
        //Desenha vias
        for (let i = 0; i < this.compostos.length; i++) {
            push();
            stroke(0);
            strokeWeight(2);
            let composto = this.compostos[i];
            for (let j = 0; j < composto.vias.length; j++) {
                let via = composto.vias[j];
                line(composto.x, composto.y, via.j.x, via.j.y);
            }
            pop();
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