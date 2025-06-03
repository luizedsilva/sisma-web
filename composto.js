class Composto {
    constructor(x, y, name, transparencia) {
        this.x = x;
        this.y = y;
        this.name = name;
        if (transparencia == undefined) {
            this.transparencia = 100;
        } else {
            this.transparencia = transparencia;
        }
        this.w = 60;
        this.h = 40;
        this.color = color(100, 0, 0, this.transparencia);
        this.colorText = color(0);
        this.vias = [];
        //this.alpha = 1;
    }

    // Define a cor do composto
    defineCor(r, g, b) {
        this.color = color(r, g, b, this.transparencia);
    }

    // Define a transparência do composto
    defineTransparencia(valor) {
        this.color.setAlpha(valor);
    } 

    getTransparencia() {
        return alpha(this.color);
    }

    inserePonto(composto) {
        this.points.push({ i: this, j: composto });
        composto.points.push({ i: composto, j: this });
        this.ligacoes++;
        composto.ligacoes++;
    }

    insereVia(composto, mapa) {
        //Verifica se exite a via de a para b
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

    getColor() {
        return this.color;
    }

    setColor(r, g, b, a) {
        if (a == undefined) {
            this.color = color(r, g, b, this.alpha);
        }
        else {
            this.color = color(r, g, b, a);
        }
    }

    setAlpha(a) {
        let red = this.color.levels[0];
        let green = this.color.levels[1];
        let blue = this.color.levels[2];
        this.color = color(red, green, blue, parseInt(a));
        console.log(red, green, blue, a);
    }

    getAlpha() {
        return this.alpha;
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