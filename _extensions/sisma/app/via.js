class Via {

    constructor(composto1, composto2, offsetIndex = 0, curva = false, pontoControle = null) {
        this.i = composto1;
        this.j = composto2;
        this.offsetIndex = offsetIndex;
        this.curva = curva;
        this.pontoControle = pontoControle;
    }

    contemPonto(x, y) {
        const x1 = this.i.x;
        const y1 = this.i.y;
        const x2 = this.j.x;
        const y2 = this.j.y;

        if (this.curva && this.pontoControle) {
            const cx = this.pontoControle.x;
            const cy = this.pontoControle.y;

            const minX = Math.min(x1, x2, cx) - 5;
            const maxX = Math.max(x1, x2, cx) + 5;
            const minY = Math.min(y1, y2, cy) - 5;
            const maxY = Math.max(y1, y2, cy) + 5;
            if (x < minX || x > maxX || y < minY || y > maxY) {
                return false;
            }

            let minDist = Infinity;
            const steps = 20;
            for (let k = 0; k <= steps; k++) {
                const t = k / steps;
                const bx = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * cx + t * t * x2;
                const by = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * cy + t * t * y2;
                minDist = Math.min(minDist, dist(x, y, bx, by));
            }
            return minDist < 10;
        }

        const d1 = dist(x, y, x1, y1);
        const d2 = dist(x, y, x2, y2);
        const lineLen = dist(x1, y1, x2, y2);
        const buffer = 10; // margem de erro
        return (d1 + d2 >= lineLen - buffer) && (d1 + d2 <= lineLen + buffer);
    }

    desenhar(desenhaSeta) {
        push();
        desenhaSeta(this.i.x, this.i.y, this.j.x, this.j.y, this.offsetIndex);
        pop();
    }

    //Remove a via, desfazendo a conexão entre os pontos
    remover() {
        //Remove do composto 1
        this.i.vias = this.i.vias.filter(v => v !== this);
        //Remove do composto 2
        this.j.vias = this.j.vias.filter(v => v !== this);
        //Se havia via reversa, atualiza para voltar a ser reta
        const viaRestante = this.j.vias.find(v => v.j === this.i);
        if (viaRestante) {
            viaRestante.curva = false;
            viaRestante.offsetIndex = 0;
            viaRestante.pontoControle = null;
        }
    }
}