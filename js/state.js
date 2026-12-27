(function (global) {
  'use strict';

  const GameStates = Object.freeze({
    BOOT: 'BOOT',
    TITLE: 'TITLE',
    PLAYING: 'PLAYING',
    PAUSED: 'PAUSED',
    GAME_OVER: 'GAME_OVER',
  });

  class StateManager {
    constructor(initialState) {
      this.current = initialState || GameStates.BOOT;
      this.previous = null;
      this.listeners = [];
      this.runTime = 0;
      this.totalTime = 0;
      this.bpm = global.CryoGame.CONFIG.BPM;
      this.beatPhase = 0;
      this.beatIndex = 0;
      this.temperature = -196.4;
      this.stability = 100;
    }

    onChange(callback) {
      this.listeners.push(callback);
    }

    set(nextState) {
      if (this.current === nextState) return;
      this.previous = this.current;
      this.current = nextState;
      for (const listener of this.listeners) {
        listener(this.current, this.previous);
      }
    }

    resetRun() {
      this.runTime = 0;
      this.beatPhase = 0;
      this.beatIndex = 0;
      this.temperature = -196.4;
      this.stability = 100;
    }

    updateTimers(dt) {
      this.totalTime += dt;
      if (this.current === GameStates.PLAYING) {
        this.runTime += dt;
      }

      const beatsPerSecond = this.bpm / 60;
      const prevFloor = Math.floor(this.beatPhase);
      this.beatPhase += dt * beatsPerSecond;
      const nextFloor = Math.floor(this.beatPhase);
      if (nextFloor > prevFloor) {
        this.beatIndex = nextFloor;
      }
    }

    getBeatProgress() {
      return this.beatPhase % 1;
    }

    getPulse() {
      const t = this.getBeatProgress();
      return Math.pow(1 - t, 3.2);
    }
  }

  global.CryoGame = global.CryoGame || {};
  global.CryoGame.GameStates = GameStates;
  global.CryoGame.StateManager = StateManager;
})(window);
