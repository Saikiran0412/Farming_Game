// Farmer.js — player with movement and optional sprite rendering
import { clamp } from './utils.js';

export default class Farmer {
  constructor(x, y) {
    this.x=x; this.y=y; this.w=34; this.h=34; this.vx=0; this.vy=0; this.speed=260;
    this.sprite = new Image();
    this.spriteReady = false; this.frame=0; this.animTimer=0; this.dirRow=0; // 0:down,1:left,2:right,3:up
    this.sprite.onload = () => { this.spriteReady = true; };
    this.sprite.src = './sprites/farmer.png'; // optional
  }
  handleInput(input){
    const L=input.keys.has('ArrowLeft'), R=input.keys.has('ArrowRight');
    const U=input.keys.has('ArrowUp'),   D=input.keys.has('ArrowDown');
    this.vx = (R - L) * this.speed; this.vy = (D - U) * this.speed;
    if (Math.abs(this.vx) > Math.abs(this.vy)) this.dirRow = this.vx>0?2:1; else if (this.vy!==0) this.dirRow = this.vy>0?0:3;
  }
  update(dt, game){
    const mult = game.effects.speedBoostActive ? game.effects.speedBoostMultiplier : 1;
    const nx = clamp(this.x + this.vx * dt * mult, 0, game.width - this.w);
    const ny = clamp(this.y + this.vy * dt * mult, 0, game.height - this.h);
    const oldX=this.x, oldY=this.y; this.x=nx; this.y=ny;
    if (game.obstacles.some(o => this.x < o.x+o.w && this.x+this.w>o.x && this.y < o.y+o.h && this.y+this.h>o.y)) { this.x=oldX; this.y=oldY; }
    const moving = (this.vx||this.vy);
    this.animTimer += dt*(moving?8:0); if (this.animTimer>1){ this.animTimer=0; this.frame=(this.frame+1)%4; }
  }
  draw(ctx){
    if (this.spriteReady){
      const cols=4, rows=4; const fw=this.sprite.width/cols, fh=this.sprite.height/rows;
      const sx=this.frame*fw, sy=this.dirRow*fh; ctx.drawImage(this.sprite, sx,sy,fw,fh, this.x, this.y-18, this.w, this.h+18);
    } else {
      ctx.fillStyle = '#8b5a2b'; ctx.fillRect(this.x, this.y, this.w, this.h);
      ctx.fillStyle = '#c28e0e'; ctx.fillRect(this.x + 4, this.y - 6, this.w - 8, 8); ctx.fillRect(this.x + 10, this.y - 18, this.w - 20, 12);
    }
  }
}
