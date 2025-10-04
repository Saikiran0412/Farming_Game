// Crop.js — three crop colors with 1/2/3 points and a simple sway animation
import { TILE } from './utils.js';

export const CROP_TYPES = {
  yellow: { points: 1, color: '#ffd54d' },  // 1 point
  orange: { points: 2, color: '#ff9800' },  // 2 points
  green:  { points: 3, color: '#66bb6a' }   // 3 points
};

export default class Crop {
  constructor(x, y, type = 'yellow') {
    this.x = x; this.y = y; this.w = 20; this.h = 26;
    this.type = (type in CROP_TYPES) ? type : 'yellow';
    this.dead = false; this.sway = Math.random() * Math.PI * 2;
  }
  get points() { return CROP_TYPES[this.type].points; }
  update(dt) { this.sway += dt * 2; }
  draw(ctx) {
    const { x, y, w, h } = this; const color = CROP_TYPES[this.type].color;
    ctx.strokeStyle = '#2f7d32'; ctx.lineWidth = 3; ctx.beginPath();
    ctx.moveTo(x + w/2, y + h);
    ctx.quadraticCurveTo(x + w/2 + Math.sin(this.sway)*3, y + h/2, x + w/2, y);
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.ellipse(x + w/2, y, 8, 6, 0, 0, Math.PI*2); ctx.fill();
  }
  static randomGridX(width){  return Math.floor(Math.random()*((width-2*TILE)/TILE))*TILE + TILE; }
  static randomGridY(height){ return Math.floor(Math.random()*((height-2*TILE)/TILE))*TILE + TILE; }
}
