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

    desenhaSeta(x1, y1, x2, y2) {
        push();
        strokeWeight(2);
        fill(0);
        angleMode(DEGREES);
        let angle = atan2(y2 - y1, x2 - x1);
        console.log(angle);
        //Matematica para definir a posição da seta
        //Composto 1 na esquerda do composto 2
        if(angle <= 0 && angle >= -45){
            x2 = x2 - 30;
            y2 = y2 - 20 * tan(angle);
        }else if(angle < -45 && angle >= -90){
            x2 = x2 + 30 / tan(angle);
            y2 = y2 + 20;
        }else if(angle < -90 && angle >= -135){
            x2 = x2 + 30 / tan(angle);
            y2 = y2 + 20;
        }else if(angle < -135 && angle >= -180){
            x2 = x2 + 30;
            y2 = y2 + 20 * tan(angle);
        }else if(angle >= 0 && angle <= 45){
            x2 = x2 - 30;
            y2 = y2 - 20 * tan(angle);
        }else if(angle > 45 && angle <= 90){
            x2 = x2 - 30 / tan(angle);
            y2 = y2 - 20;
        }else if(angle > 90 && angle <= 135){
            x2 = x2 - 30 / tan(angle);
            y2 = y2 - 20;
        }else if(angle > 135 && angle <= 180){
            x2 = x2 + 30;
            y2 = y2 + 20 * tan(angle);
        }
        line(x1, y1, x2, y2);
        //2o quadrante
        //3o quadrante
        //4o quadrante
        translate(x2, y2);
        rotate(angle - 90);
        line(0, 0, -15, -15);
        line(0, 0, 15, -15);
        pop();
    }
    
    insereVia(via) {
        this.vias.push(via);
    }

    show(){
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