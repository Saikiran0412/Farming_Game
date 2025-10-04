// Input.js — keyboard input; demonstrates .bind(this) for add/removeEventListener
export default class Input {
  /** @param {import('./Game.js').default} game */
  constructor(game) {
    this.game = game;
    this.keys = new Set();
    this._onKeyDown = this.onKeyDown.bind(this);
    this._onKeyUp = this.onKeyUp.bind(this);
    window.addEventListener("keydown", this._onKeyDown);
    window.addEventListener("keyup", this._onKeyUp);
  }
  onKeyDown(e) {
    if (e.key === "p" || e.key === "P") this.game.togglePause();
    this.keys.add(e.key);
  }
  onKeyUp(e) { this.keys.delete(e.key); }
  dispose() {
    window.removeEventListener("keydown", this._onKeyDown);
    window.removeEventListener("keyup", this._onKeyUp);
  }
}
