(function (global) {
  'use strict';

  const { CONFIG } = global.CryoGame;

  class Renderer {
    constructor(canvas, environment) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.environment = environment;
      this.viewWidth = 0;
      this.viewHeight = 0;
      this.dpr = 1;
      this.resize();
    }

    resize() {
      const rect = this.canvas.parentElement.getBoundingClientRect();
      this.viewWidth = Math.max(1, Math.floor(rect.width));
      this.viewHeight = Math.max(1, Math.floor(rect.height));
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      this.canvas.width = Math.floor(this.viewWidth * this.dpr);
      this.canvas.height = Math.floor(this.viewHeight * this.dpr);
    }

    render(state) {
      const ctx = this.ctx;
      ctx.save();
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

      // Clear outer letterbox region
      ctx.fillStyle = CONFIG.PALETTE.void;
      ctx.fillRect(0, 0, this.viewWidth, this.viewHeight);

      // Fit logical 1280x720 scene cleanly inside viewport
      const scale = Math.min(
        this.viewWidth / CONFIG.WIDTH,
        this.viewHeight / CONFIG.HEIGHT
      );
      const offsetX = (this.viewWidth - CONFIG.WIDTH * scale) * 0.5;
      const offsetY = (this.viewHeight - CONFIG.HEIGHT * scale) * 0.5;

      ctx.translate(offsetX, offsetY);
      ctx.scale(scale, scale);

      // Clip to logical vault frame
      ctx.beginPath();
      ctx.rect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);
      ctx.clip();

      // Layer 1: Cryogenic vault environment
      this.environment.draw(ctx, state);

      // Layer 2: Future gameplay entities will render here

      ctx.restore();
    }
  }

  global.CryoGame = global.CryoGame || {};
  global.CryoGame.Renderer = Renderer;
})(window);
