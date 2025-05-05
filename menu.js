const Interaction = {
  Inside: "Inside",
  Outside: "Outside"
}

class Menu {
  constructor(x, y, w, h, items) {
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
    this.items = [...items];
  }
  addItem(item) {
    this.items.push(item);
  }
  getItemsLength() {
    // -1 Pois o header não é um botão valido para contagem
    return this.items.length - 1;
  }
  delete() {
    this.items.pop();
  }
  draw() {
    push();
    // for all the subsequent draw calls for items
    translate(this.x, this.y);
    stroke(0);
    fill(255);
    rect(0, 0, this.w, this.h);
    for (let i = 0; i < this.items.length; i++) {
      this.items[i].draw();
    }
    pop();
  }
  interact(mx, my) {
    for (let i = this.items.length - 1; i >= 0; i--) {
      let item = this.items[i];
      // remember coords always relative to menu
      let inter = item.interact(mx - this.x, my - this.y);
      if (inter == Interaction.Inside) return item;
    }
    return null;
  }
  shift(dx, dy) {
    this.x += dx;
    this.y += dy;
  }
}


class Item {
  // x and w relative to menu
  constructor(x, y, w, h) {
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
  }

  draw() { /* OVERRIDE IN CHILD CLASS */ }
  interact(mx, my) {
    if (mx > this.x && mx < this.x + this.w && my > this.y && my < this.y + this.h) {
      return Interaction.Inside;
    }
    return Interaction.Outside;
  }
  mousePress(pressed, side) { /* OVERRIDE IN CHILD CLASS */ }
  mouseDrag(ev) { /* OVERRIDE IN CHILD CLASS */ }
}

class Header extends Item {
  constructor(x, y, w, h, title, mdcbfn = (dx, dy) => { }, border = color(0), bg = color(0, 0, 0), textc = color(255)) {
    super(x, y, w, h);
    this.title = title;
    this.border = border;
    this.bg = bg;
    this.textc = textc;
    this.mdcbfn = mdcbfn;
  }
  draw() {
    push();
    stroke(this.border);
    fill(this.bg);
    rect(this.x, this.y, this.w, this.h);
    noStroke();
    fill(this.textc)
    textSize(this.h * 0.75); // for padding
    text(this.title,
      this.x + ((this.w - textWidth(this.title)) / 2),
      this.y + this.h * 0.75 // padding
    )
    pop();
  }
  mouseDrag(ev) {
    this.mdcbfn(ev.movementX, ev.movementY);
  }
}

class Button extends Item {
  constructor(x, y, w, h, txt, menu, cbfn, border = color(0), bg = color(220), ibg = color(120), textc = color(0)) {
    super(x, y, w, h);
    this.txt = txt;
    this.border = border;
    this.ibg = ibg;
    this.bg = bg;
    this.callback_fn = cbfn;
    this.textc = textc;
    this.interacted = false;
    this.lastFramePressed = 0;
    if (!menu) {
      this.span = createSpan(`<span class="material-symbols-outlined">${txt}</span>`);
      this.span.style('font-size', `${h * 0.75}px`);
      this.span.style('line-height', `${h}px`);
      this.span.style('display', 'inline-block');
      this.span.style('text-align', 'center');
      this.span.style('width', `${w}px`);
      this.span.position(x, y);
    }
    this.menu = menu;
  }
  draw() {
    push();
    stroke(this.border);
    if (this.interacted) fill(this.ibg);
    else fill(this.bg)
    rect(this.x, this.y, this.w, this.h, 5);
    noStroke();
    fill(this.textc)
    textSize(this.h * 0.75); // for padding
    if (!this.menu) {
      this.span.position(this.x, this.y + (this.h - this.span.elt.offsetHeight) / 2 + 2);
    } else {
      text(this.txt,
        this.x + ((this.w - textWidth(this.txt)) / 2),
        this.y + this.h * 0.75 // padding
      )
    }
    pop();
  }
  interact(mx, my) {
    let inter = super.interact(mx, my);
    if (inter == Interaction.Inside) this.interacted = true;
    else this.interacted = false;
    return inter;
  }
  mousePress(pressed, side) {
    if (pressed && side == LEFT && frameCount - this.lastFramePressed > 10) {
      this.callback_fn();
      this.lastFramePressed = frameCount;
    }
  }
}

class Texto extends Item {
  constructor(x, y, w, h, txt, border = color(0), bg = color(220), textc = color(0)) {
    super(x, y, w, h);
    this.txt = txt;
    this.border = border;
    this.bg = bg;
    this.textc = textc;
  }
  draw() {
    push();
    stroke(this.border);
    fill(this.bg);
    rect(this.x, this.y, this.w, this.h, 5);
    noStroke();
    fill(this.textc)
    textSize(this.h * 0.75); // for padding
    text(this.txt,
      this.x + ((this.w - textWidth(this.txt)) / 2),
      this.y + this.h * 0.75 // padding
    )
    pop();
  }
}