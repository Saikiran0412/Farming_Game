// PowerUp.js — simple speed boost pickup
export default class SpeedBoost {
    constructor(x, y, duration=6, multiplier=1.5) {
      this.x=x; this.y=y; this.w=20; this.h=20; this.dead=false;
      this.duration = duration; this.multiplier = multiplier;
    }
    update(){}
    draw(ctx){
      ctx.fillStyle = '#66c2ff';
      ctx.fillRect(this.x, this.y, this.w, this.h);
      ctx.fillStyle='#fff';
      ctx.fillRect(this.x+4, this.y+4, this.w-8, this.h-8);
    }
  }
  