// @ts-nocheck
// Game.js — main game, state machine, RAF loop, levels, JSON-configurable difficulty
import { WIDTH, HEIGHT, TILE, State, clamp, aabb, DEFAULT_GAME_LEN, DEFAULT_GOAL, pickWeighted } from './utils.js';
import Input from './Input.js';
import Farmer from './Farmer.js';
import Crop from './Crop.js';
import { Scarecrow, Crow } from './Obstacle.js';
import SpeedBoost from './PowerUp.js';
import AIFarmer from './AIFarmer.js';

export default class Game {
  constructor(canvas, ui){
    this.canvas=canvas; this.ctx=canvas.getContext('2d');
    this.width=WIDTH; this.height=HEIGHT; this.state=State.MENU;
    this.ui = ui;

    // world
    this.player=null; this.ai=null;
    this.crops=[]; this.obstacles=[]; this.hazards=[]; this.powerups=[];

    // timing & scoring
    this.lastTime=0; this.timeLeft=DEFAULT_GAME_LEN;
    this.score=0; this.aiScore=0; this.level=0; this.goal=DEFAULT_GOAL;

    // spawns
    this.spawnEvery=0.8; this._accumSpawn=0;
    this._accumPower=0; this.spawnPowerEvery=12;

    // effects
    this.effects = { speedBoostActive:false, speedBoostTimer:0, speedBoostMultiplier:1.5 };

    // input
    this.input=new Input(this);

    // RAF tick — arrow fn keeps lexical `this`
    this.tick = (ts)=>{
      const dt = Math.min((ts - this.lastTime) / 1000, 0.033);
      this.lastTime = ts;
      this.update(dt);
      this.render();
      requestAnimationFrame(this.tick);
    };

    this._onResize = ()=>{};
    window.addEventListener('resize', this._onResize);

    this.config = null; // loaded from JSON
  }

  async init(){
    try {
      const res = await fetch('./config/difficulty.json');
      this.config = await res.json();
    } catch (e) {
      console.warn('Failed to load config/difficulty.json, using defaults.', e);
      this.config = null;
    }
    this.reset(true);
  }

  reset(hard=false){
    if (hard){ this.level=0; this.score=0; this.aiScore=0; }

    // entities
    this.player = new Farmer(this.width/2 - 17, this.height - 80);
    this.ai = new AIFarmer(this.width/2 - 17, 60);

    // clear arrays
    this.crops.length=0; this.obstacles.length=0; this.hazards.length=0; this.powerups.length=0;

    // effects
    this.effects.speedBoostActive=false; this.effects.speedBoostTimer=0;

    // static obstacles
    this.obstacles.push(new Scarecrow(200, 220), new Scarecrow(650, 160));

    // level setup from config
    const L = this._currentLevelDef();
    this.goal = L.goal ?? DEFAULT_GOAL;
    this.timeLeft = L.time ?? DEFAULT_GAME_LEN;
    this.spawnEvery = L.spawnEvery ?? 0.8;
    this.spawnPowerEvery = (this.config?.powerups?.speedBoost?.chanceEvery) ?? 12;

    // apply per-level AI speed (Option B)
    if (this.ai) this.ai.speed = (L.aiSpeed ?? 150);

    // hazards (crows)
    for (let i=0; i<(L.crows||0); i++) {
      this.hazards.push(new Crow(80 + i*140, 60 + 30*i));
    }

    this._accumSpawn=0; this._accumPower=0; this.lastTime=performance.now();
    this._syncUI('Menu');
  }

  _currentLevelDef(){
    const levels = this.config?.levels;
    if (!levels || !levels.length) {
      // default if config missing
      return {
        goal: DEFAULT_GOAL,
        time: DEFAULT_GAME_LEN,
        spawnEvery: 0.8,
        cropWeights: { yellow: 0.6, orange: 0.28, green: 0.12 },
        crows: 0,
        aiSpeed: 150
      };
    }
    return levels[Math.min(this.level, levels.length - 1)];
  }

  start(){
    if (this.state===State.MENU || this.state===State.GAME_OVER || this.state===State.WIN){
      this.reset(this.state!==State.MENU);
      this.state = State.PLAYING;
      this._syncUI('Playing...');
      requestAnimationFrame(this.tick);
    } else if (this.state===State.PAUSED){
      this.state = State.PLAYING;
      this._syncUI('Playing...');
    }
  }

  togglePause(){
    if (this.state===State.PLAYING){
      this.state = State.PAUSED;
      this._syncUI('Paused');
    } else if (this.state===State.PAUSED){
      this.state = State.PLAYING;
      this._syncUI('Playing...');
    }
  }

  _syncUI(status){
    if (this.ui.score) this.ui.score.textContent = String(this.score);
    if (this.ui.aiScore) this.ui.aiScore.textContent = String(this.aiScore);
    if (this.ui.time) this.ui.time.textContent = Math.ceil(this.timeLeft);
    if (this.ui.goal) this.ui.goal.textContent = String(this.goal);

    if (this.ui.status && status){
      const lvl = this.level ? ` (Level ${this.level + 1})` : '';
      let race = '';
      if (this.state === State.PLAYING || this.state === State.LEVEL_CLEAR){
        const diff = this.score - this.aiScore;
        race = diff > 0 ? ` — You’re ahead by ${diff}`
             : diff < 0 ? ` — AI ahead by ${-diff}`
             : ` — Tied`;
      }
      this.ui.status.textContent = `${status}${lvl}${race}`;
    }
  }

  _spawnCrop(){
    const L = this._currentLevelDef();
    const typeKey = pickWeighted(L.cropWeights || { yellow:0.6, orange:0.28, green:0.12 });
    const x = Crop.randomGridX(this.width);
    const y = Crop.randomGridY(this.height);
    this.crops.push(new Crop(x, y, typeKey));
  }

  _spawnPower(){
    const pconf = this.config?.powerups?.speedBoost;
    const dur = pconf?.duration ?? 6;
    const mult = pconf?.multiplier ?? 1.5;
    const x = Math.floor(60 + Math.random()*(this.width-120));
    const y = Math.floor(60 + Math.random()*(this.height-120));
    this.powerups.push(new SpeedBoost(x,y,dur,mult));
  }

  update(dt){
    if (this.state!==State.PLAYING) return;

    // countdown
    this.timeLeft = clamp(this.timeLeft - dt, 0, 999);
    if (this.timeLeft <= 0){ this._onTimeUp(); return; }

    // player & AI
    this.player.handleInput(this.input);
    this.player.update(dt, this);
    this.ai.update(dt, this);

    // spawns
    this._accumSpawn += dt;
    while (this._accumSpawn >= this.spawnEvery){
      this._accumSpawn -= this.spawnEvery;
      this._spawnCrop();
    }
    this._accumPower += dt;
    if (this._accumPower >= this.spawnPowerEvery){
      this._accumPower = 0;
      if (Math.random() < 0.6) this._spawnPower();
    }

    // player collects crops
    for (const c of this.crops){
      if (aabb(this.player, c)){
        c.dead = true;
        this.score += c.points; // 1/2/3 via Crop.js
      }
    }
    this.crops = this.crops.filter(c => !c.dead);

    // player picks powerups
    for (const p of this.powerups){
      if (aabb(this.player, p)){
        p.dead = true;
        this.effects.speedBoostActive = true;
        this.effects.speedBoostTimer = p.duration;
        this.effects.speedBoostMultiplier = p.multiplier;
      }
    }
    this.powerups = this.powerups.filter(p => !p.dead);

    // hazards (crows)
    this.hazards.forEach(h => h.update(dt, this));

    // effect timers
    if (this.effects.speedBoostActive){
      this.effects.speedBoostTimer -= dt;
      if (this.effects.speedBoostTimer <= 0) this.effects.speedBoostActive = false;
    }

    // level clear check
    if (this.score >= this._levelScoreTarget()) this._nextLevel();

    // UI
    this._syncUI();
  }

  _levelScoreTarget(){
    const levels = this.config?.levels || [{goal:DEFAULT_GOAL},{goal:DEFAULT_GOAL},{goal:DEFAULT_GOAL}];
    let sum = 0;
    for (let i=0; i<=this.level; i++){
      sum += levels[Math.min(i, levels.length-1)].goal;
    }
    return sum;
  }

  _nextLevel(){
    const levels = this.config?.levels;
    const lastIndex = levels ? (levels.length - 1) : 2;
    if (this.level >= lastIndex){
      this.state = State.WIN;
      this._syncUI('You Win!');
      return;
    }
    this.state = State.LEVEL_CLEAR;
    this._syncUI(`Level ${this.level+1} complete!`);
    setTimeout(()=>{
      this.level++;
      this.reset(false);
      this.state = State.PLAYING;
      this._syncUI('Playing...');
    }, 800);
  }

  _onTimeUp(){
    const playerBeatsAI = this.score >= this.aiScore;
    this.state = (this.score >= this._levelScoreTarget()) ? State.WIN : State.GAME_OVER;
    this._syncUI(
      this.state === State.WIN
        ? (playerBeatsAI ? 'You Win!' : 'Win, but AI out-harvested you')
        : (playerBeatsAI ? 'Game Over' : 'Game Over — AI out-harvested you')
    );
  }

  render(){
    const ctx = this.ctx;
    ctx.clearRect(0,0,this.width,this.height);

    // field background + grid
    ctx.fillStyle = '#dff0d5';
    ctx.fillRect(0,0,this.width,this.height);
    ctx.strokeStyle = '#c7e0bd';
    ctx.lineWidth = 1;
    for (let y=TILE; y<this.height; y+=TILE){ ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(this.width,y); ctx.stroke(); }
    for (let x=TILE; x<this.width; x+=TILE){ ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,this.height); ctx.stroke(); }

    this.crops.forEach(c=>c.draw(ctx));
    this.obstacles.forEach(o=>o.draw(ctx));
    this.hazards.forEach(h=>h.draw(ctx));
    this.powerups.forEach(p=>p.draw(ctx));
    this.ai.draw(ctx);
    this.player.draw(ctx);

    // state labels
    ctx.fillStyle = '#333';
    ctx.font = '16px system-ui, sans-serif';
    if (this.state===State.MENU) ctx.fillText('Press Start to play', 20, 28);
    else if (this.state===State.PAUSED) ctx.fillText('Paused (P to resume)', 20, 28);
    else if (this.state===State.GAME_OVER) ctx.fillText('Time up! Press Reset to Menu', 20, 28);
    else if (this.state===State.WIN) ctx.fillText('Harvest complete! Press Reset for another run', 20, 28);
  }

  dispose(){
    this.input.dispose();
    window.removeEventListener('resize', this._onResize);
  }
}
