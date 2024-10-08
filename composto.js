class Composto {
    constructor(x, y, name) {
        this.x = x;
        this.y = y;
        this.name = name;
        this.w = 60;
        this.h = 40;
        this.color = color(255);
        this.colorText = color(0);
        this.vias = [];
    }

    inserePonto(composto) {
        this.points.push({ i: this, j: composto });
        composto.points.push({ i: composto, j: this });
        this.ligacoes++;
        composto.ligacoes++;
    }

    insereVia(composto, mapa) {
        //Verifica se a via já existe
        let index = this.vias.findIndex(v => v.j == composto);
        let index2 = composto.vias.findIndex(v => v.j == this);
        if (index != -1 || index2 != -1) {
            console.log("Via já existe!");
            return;
        }
        //Caso não exista, insere a via
        this.vias.push({ i: this, j: composto });
        composto.vias.push({ i: composto, j: this });
        mapa.insereVia({ i: this, j: composto });
    }

    show() {
        push();
        fill(this.color);
        noStroke();
        rectMode(CENTER);
        rect(this.x, this.y, this.w, this.h);
        fill(0);
        pop();
        push();
        textAlign(CENTER, CENTER);
        textSize(12);
        textStyle(BOLD);
        fill(this.colorText);
        text(this.name, this.x, this.y);
        pop();
    }

}