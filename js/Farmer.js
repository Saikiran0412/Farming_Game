// Farmer.js — player with movement and optional sprite rendering
import { clamp } from './utils.js';

/**
 * Player-controlled farmer.
 * - 4×4 sprite sheet supported (rows: down, left, right, up; 4 frames each).
 * - Falls back to a drawn rectangle + hat if sprite is missing.
 */
export default class Farmer {
  /**
   * @param {number} x
   * @param {number} y
   */
  constructor(x, y) {
    // position & size
    this.x = x;
    this.y = y;
    this.w = 34;
    this.h = 34;

    // velocity & speed
    this.vx = 0;
    this.vy = 0;
    this.speed = 260;

    // sprite/animation
    this.sprite = new Image();
    this.spriteReady = false;
    this.frame = 0;          // 0..3
    this.animTimer = 0;      // accumulates time for frame stepping
    this.dirRow = 0;         // 0:down, 1:left, 2:right, 3:up

    // load optional sprite (fallback draws a rect if this fails)
    this.sprite.onload = () => { this.spriteReady = true; };
    this.sprite.onerror = () => { this.spriteReady = false; };
    this.sprite.src = './sprites/farmer.png'; // keep this path unless you moved the image
  }

  /**
   * Read keyboard input (from Input.js) and set velocity.
   * @param {{keys:Set<string>}} input
   */
  handleInput(input) {
    const L = input.keys.has('ArrowLeft');
    const R = input.keys.has('ArrowRight');
    const U = input.keys.has('ArrowUp');
    const D = input.keys.has('ArrowDown');

    this.vx = (R - L) * this.speed;
    this.vy = (D - U) * this.speed;

    // face the primary movement direction
    if (Math.abs(this.vx) > Math.abs(this.vy)) {
      this.dirRow = this.vx > 0 ? 2 : 1; // right : left
    } else if (this.vy !== 0) {
      this.dirRow = this.vy > 0 ? 0 : 3; // down : up
    }
  }

  /**
   * Update position, apply speed boosts, block against obstacles, and step animation.
   * @param {number} dt
   * @param {import('./Game.js').default} game
   */
  update(dt, game) {
    // apply temporary speed boost if active
    const mult = game.effects.speedBoostActive ? game.effects.speedBoostMultiplier : 1;

    // tentative new position
    const nx = clamp(this.x + this.vx * dt * mult, 0, game.width  - this.w);
    const ny = clamp(this.y + this.vy * dt * mult, 0, game.height - this.h);

    // simple axis-resolved collision with obstacles (less sticky than all-at-once)
    const oldX = this.x, oldY = this.y;

    // move on X then resolve
    this.x = nx;
    if (game.obstacles.some(o => this._overlaps(o))) {
      this.x = oldX;
    }

    // move on Y then resolve
    this.y = ny;
    if (game.obstacles.some(o => this._overlaps(o))) {
      this.y = oldY;
    }

    // animation: only advance frames while moving
    const moving = (this.vx !== 0 || this.vy !== 0);
    this.animTimer += dt * (moving ? 8 : 0); // 8 fps while moving
    if (this.animTimer > 1) {
      this.animTimer = 0;
      this.frame = (this.frame + 1) % 4;
    }
  }

  /**
   * Render the farmer (sprite if available, otherwise a simple rect + hat).
   * @param {CanvasRenderingContext2D} ctx
   */
  draw(ctx) {
    if (this.spriteReady) {
      const cols = 4, rows = 4;
      const fw = this.sprite.width  / cols;
      const fh = this.sprite.height / rows;
      const sx = this.frame * fw;
      const sy = this.dirRow * fh;

      // draw a bit taller to show the hat nicely
      ctx.drawImage(this.sprite, sx, sy, fw, fh, this.x, this.y - 18, this.w, this.h + 18);
      return;
    }

    // fallback: brown body + yellow hat
    ctx.fillStyle = '#8b5a2b';
    ctx.fillRect(this.x, this.y, this.w, this.h);
    ctx.fillStyle = '#c28e0e';
    ctx.fillRect(this.x + 4,  this.y - 6, this.w - 8, 8);   // brim
    ctx.fillRect(this.x + 10, this.y - 18, this.w - 20, 12); // crown
  }

  // --- helpers ---
  _overlaps(o) {
    return this.x < o.x + o.w && this.x + this.w > o.x &&
           this.y < o.y + o.h && this.y + this.h > o.y;
  }
}
