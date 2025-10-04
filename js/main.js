// main.js — create the Game and wire UI
import Game from './Game.js';

const $ = id => /** @type {HTMLElement} */(document.getElementById(id));
const canvas = /** @type {HTMLCanvasElement} */($('game'));
const ui = {
  score: $('score'), aiScore: $('aiScore'),
  time: $('time'), goal: $('goal'), status: $('status'),
  start: $('btnStart'), reset: $('btnReset')
};

const game = new Game(canvas, ui);
(async () => { await game.init(); })();

ui.start?.addEventListener('click', () => game.start());
ui.reset?.addEventListener('click', () => { game.state='MENU'; game.reset(true); });
