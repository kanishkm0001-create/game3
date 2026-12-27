(function (global) {
  'use strict';

  const CONFIG = {
    TITLE: 'G1067: CRYO METRONOME',
    WIDTH: 1280,
    HEIGHT: 720,
    MAX_DT: 0.05,
    BPM: 92,
    PALETTE: {
      void: '#030810',
      vaultDeep: '#061220',
      vaultMid: '#0b1e33',
      vaultSteel: '#132a42',
      ribLine: 'rgba(94, 234, 255, 0.10)',
      gridLine: 'rgba(94, 234, 255, 0.06)',
      cryoCyan: '#5eeaff',
      cryoGlow: 'rgba(94, 234, 255, 0.35)',
      cryoSoft: 'rgba(130, 238, 255, 0.16)',
      iceWhite: '#d9f9ff',
      frostText: 'rgba(182, 230, 248, 0.68)',
      amber: '#ff9f43',
      danger: '#ff5268',
    },
    ENVIRONMENT: {
      MIST_COUNT: 42,
      POD_COUNT_SIDE: 3,
      CORE_RADIUS: 118,
    },
  };

  global.CryoGame = global.CryoGame || {};
  global.CryoGame.CONFIG = CONFIG;
})(window);
