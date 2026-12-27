(function (global) {
  'use strict';

  const {
    CONFIG,
    GameStates,
    StateManager,
    CryoEnvironment,
    Renderer,
  } = global.CryoGame;

  class CryoMetronomeGame {
    constructor() {
      this.canvas = document.getElementById('game-canvas');
      this.overlays = {
        title: document.getElementById('title-overlay'),
        pause: document.getElementById('pause-overlay'),
        gameover: document.getElementById('gameover-overlay'),
      };

      this.state = new StateManager(GameStates.BOOT);
      this.environment = new CryoEnvironment();
      this.renderer = new Renderer(this.canvas, this.environment);

      this.rafId = null;
      this.lastTimestamp = 0;

      this.bindEvents();
      this.state.onChange((next) => this.syncOverlays(next));
      this.state.set(GameStates.TITLE);
    }

    bindEvents() {
      window.addEventListener('resize', () => this.renderer.resize());
      window.addEventListener('keydown', (e) => this.handleKeyDown(e));

      document.getElementById('btn-start').addEventListener('click', () => this.startGame());
      document.getElementById('btn-resume').addEventListener('click', () => this.togglePause());
      document.getElementById('btn-restart').addEventListener('click', () => this.restartGame());
      document.getElementById('btn-retry').addEventListener('click', () => this.restartGame());
    }

    handleKeyDown(e) {
      if (e.repeat) return;

      switch (e.code) {
        case 'Space':
        case 'Enter':
          if (this.state.current === GameStates.TITLE || this.state.current === GameStates.GAME_OVER) {
            e.preventDefault();
            this.startGame();
          }
          break;
        case 'KeyP':
        case 'Escape':
          if (this.state.current === GameStates.PLAYING || this.state.current === GameStates.PAUSED) {
            e.preventDefault();
            this.togglePause();
          }
          break;
        case 'KeyR':
          if (this.state.current === GameStates.PLAYING || this.state.current === GameStates.PAUSED || this.state.current === GameStates.GAME_OVER) {
            e.preventDefault();
            this.restartGame();
          }
          break;
        default:
          break;
      }
    }

    syncOverlays(currentState) {
      this.overlays.title.classList.toggle('visible', currentState === GameStates.TITLE);
      this.overlays.pause.classList.toggle('visible', currentState === GameStates.PAUSED);
      this.overlays.gameover.classList.toggle('visible', currentState === GameStates.GAME_OVER);
    }

    startGame() {
      this.state.resetRun();
      this.state.set(GameStates.PLAYING);
    }

    restartGame() {
      this.state.resetRun();
      this.state.set(GameStates.PLAYING);
    }

    togglePause() {
      if (this.state.current === GameStates.PLAYING) {
        this.state.set(GameStates.PAUSED);
      } else if (this.state.current === GameStates.PAUSED) {
        this.state.set(GameStates.PLAYING);
      }
    }

    start() {
      if (this.rafId !== null) return;
      this.lastTimestamp = performance.now();
      const tick = (now) => {
        const rawDt = (now - this.lastTimestamp) / 1000;
        this.lastTimestamp = now;
        const dt = Math.min(Math.max(rawDt, 0), CONFIG.MAX_DT);

        this.update(dt);
        this.render();
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    update(dt) {
      if (this.state.current !== GameStates.PAUSED) {
        this.state.updateTimers(dt);
        this.environment.update(dt);
      }
    }

    render() {
      this.renderer.render(this.state);
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    const game = new CryoMetronomeGame();
    global.CryoGame.instance = game;
    game.start();
  });
})(window);
