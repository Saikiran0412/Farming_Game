// Obstacle.js — blocking scarecrow and moving crow hazard
export class Scarecrow {
    constructor(x, y) { this.x = x; this.y = y; this.w = 26; this.h = 46; this.dead = false; }
    update() {}
    draw(ctx) {
      const { x, y, w, h } = this;
      ctx.fillStyle = '#9b7653'; ctx.fillRect(x + w/2 - 3, y, 6, h); // pole
      ctx.fillStyle = '#c28e0e'; ctx.beginPath(); ctx.arc(x + w/2, y + 10, 10, 0, Math.PI*2); ctx.fill(); // head
      ctx.strokeStyle = '#6b4f2a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y + 18); ctx.lineTo(x + w, y + 18); ctx.stroke(); // arms
    }
  }
  
  export class Crow { // hazard: reduces time on touch, moves and bounces
    constructor(x, y) { this.x = x; this.y = y; this.w = 28; this.h = 18; this.vx = 160 * (Math.random()<.5?-1:1); this.dead=false; this._cd=0; }
    update(dt, game) {
      this.x += this.vx * dt;
      if (this.x < 0 || this.x + this.w > game.width) this.vx *= -1;
      if (this._cd > 0) this._cd -= dt;
      const p = game.player;
      if (p && this._cd<=0 && p.x < this.x + this.w && p.x + p.w > this.x && p.y < this.y + this.h && p.y + p.h > this.y) {
        game.timeLeft = Math.max(0, game.timeLeft - 3); // -3s penalty
        this._cd = 1.0; // cooldown
      }
    }
    draw(ctx) {
      const { x, y, w, h } = this; ctx.fillStyle = '#222'; ctx.beginPath();
      ctx.ellipse(x + w/2, y + h/2, w/2, h/2, 0, 0, Math.PI*2); ctx.fill(); // body
      ctx.beginPath(); ctx.moveTo(x + w - 3, y + h/2); ctx.lineTo(x + w + 6, y + h/2 - 3); ctx.lineTo(x + w + 6, y + h/2 + 3); ctx.closePath(); ctx.fill(); // beak
    }
  }
  