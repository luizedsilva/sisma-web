class Composto {
    constructor(x, y, name) {
        this.x = x;
        this.y = y;
        this.name = name;
        this.w = 60;
        this.h = 40;
        this.color = color(255);
        this.colorText = color(0);
        this.points = [];
        this.ligacoes = 0;
    }

    inserePonto(composto) {
        this.points.push({ i: this, j: composto});
        composto.points.push({ i: composto, j: this});
        this.ligacoes++;
        composto.ligacoes++;
    }

    //desenhaCompostos()

    //Revisar função show() para ser chamada uma unica vez.
    //loops ficam fora do show()

    show() {
        push();
        stroke(0);
        strokeWeight(2);
        // console.log("", this.points.length);
        for (let i = 0; i < this.points.length; i++) {
            let p = this.points[i];
            line(this.x, this.y, p.j.x, p.j.y);
        }
        pop();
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