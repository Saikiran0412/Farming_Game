// AIFarmer — simple greedy competitor
import { clamp } from './utils.js';

export default class AIFarmer {
  constructor(x, y){
    this.x=x; this.y=y; this.w=32; this.h=32; this.speed=220;
    this.target = null; this.color = '#2d6cdf';
  }
  acquireTarget(game){
    if (!game.crops.length){ this.target=null; return; }
    let best=null, bd=Infinity;
    for (const c of game.crops){
      const dx=c.x - this.x, dy=c.y - this.y; const d=dx*dx+dy*dy;
      if (d<bd){ bd=d; best=c; }
    }
    this.target = best;
  }
  update(dt, game){
    if (!this.target || this.target.dead) this.acquireTarget(game);
    if (this.target){
      const dx = this.target.x - this.x, dy = this.target.y - this.y;
      const len = Math.hypot(dx, dy) || 1;
      const vx = (dx/len) * this.speed, vy = (dy/len) * this.speed;
      const nx = clamp(this.x + vx*dt, 0, game.width - this.w);
      const ny = clamp(this.y + vy*dt, 0, game.height - this.h);
      const oldX=this.x, oldY=this.y; this.x=nx; this.y=ny;
      if (game.obstacles.some(o => this.x < o.x+o.w && this.x+this.w>o.x && this.y < o.y+o.h && this.y+this.h>o.y)){
        this.x=oldX; this.y=oldY; this.target=null;
      }
    }
    for (const c of game.crops){
      if (!c.dead && this.x < c.x + c.w && this.x + this.w > c.x && this.y < c.y + c.h && this.y + this.h > c.y){
        c.dead=true; game.aiScore += c.points; if (this.target===c) this.target=null;
      }
    }
  }
  draw(ctx){
    ctx.fillStyle=this.color; ctx.fillRect(this.x, this.y, this.w, this.h);
    ctx.fillStyle = '#0b3a8b'; ctx.fillRect(this.x + 4, this.y - 6, this.w - 8, 8); ctx.fillRect(this.x + 9, this.y - 16, this.w - 18, 10);
  }
}
