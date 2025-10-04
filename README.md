A canvas mini-game where you race an AI farmer to collect crops before time runs out. This version refactors the starter into ES6 modules, adds fresh gameplay (AI competitor, hazards, power-ups, multi-value crops), and makes difficulty fully configurable via JSON.

🎮 New Features (what’s added)

- AI Competitor (G1): An autonomous farmer (blue) that collects crops using greedy nearest-target logic. Speed scales per level via aiSpeed in config/difficulty.json.
- Multi-Value Crops:
  - Yellow = +1 point
  - Orange = +2 points
  - Green = +3 pointsSpawn probabilities are controlled per level in config/difficulty.json.
- Hazard — Crow: Moving enemy that subtracts 3s on contact (with short cooldown).
- Power-Up — Speed Boost: Blue square adds a temporary movement multiplier (duration and multiplier are configurable).
- Level System (G2): 3 levels with escalating goals, time, spawn rates, crows, and AI speed. Auto-advance on reaching cumulative goals; final Win state.
- Configurable Difficulty (G4): Goals, timers, spawn cadence, crop weights, crows, and aiSpeed live in config/difficulty.json.
- UI/UX Polish:
  - Centered header, game canvas on top, UI card below.
  - Legend explains colors and effects.
  - Status line shows level and race info (e.g., “AI ahead by 3”).

▶️ How to Run

1. Serve the project root (the folder with index.html):
   - VS Code: right-click index.html → Open with Live Server
   - Python: python3 -m http.server 3000 then open http://127.0.0.1:3000/
2. Open the page and click Start.
   Note: ES modules require a server; opening index.html via file:// will break imports.

⌨️ Controls

- Arrow keys — move
- P — pause/resume
- Start / Reset — in the UI card
