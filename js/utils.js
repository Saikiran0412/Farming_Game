export const WIDTH = 900, HEIGHT = 540;
export const TILE = 30;
export const DEFAULT_GAME_LEN = 60;
export const DEFAULT_GOAL = 15;

export const State = Object.freeze({
  MENU: "MENU", PLAYING: "PLAYING", PAUSED: "PAUSED",
  GAME_OVER: "GAME_OVER", WIN: "WIN", LEVEL_CLEAR: "LEVEL_CLEAR"
});

export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
export const aabb = (a, b) =>
  a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

export function pickWeighted(weights) {
  const entries = Object.entries(weights);
  const sum = entries.reduce((s, [,w]) => s + w, 0);
  let r = Math.random() * sum;
  for (const [k, w] of entries) { if ((r -= w) <= 0) return k; }
  return entries[entries.length - 1][0];
}
