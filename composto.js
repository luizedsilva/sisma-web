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

    // getComposto(mx, my) {
    //     composto = null;
    //     xDif = dist(this.x, 0, mx, 0);
    //     yDif = dist(0, this.y, 0, my);
    //     for (let i = 0; i < this.compostos.length; i++) {
    //         if (this.compostos[i].x - this.compostos[i].w / 2 < mx && this.compostos[i].x + this.compostos[i].w / 2 > mx && this.compostos[i].y - this.compostos[i].h / 2 < my && this.compostos[i].y + this.compostos[i].h / 2 > my) {
    //             composto = this.compostos[i];
    //         }
    //     }
    //     return composto;
    // }

    // addComposto(mx, my, name) {
    //     this.compostos.push(new Composto(mx, my, name));
    // }

}