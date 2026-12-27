(function (global) {
  'use strict';

  const { CONFIG } = global.CryoGame;

  class CryoEnvironment {
    constructor() {
      this.width = CONFIG.WIDTH;
      this.height = CONFIG.HEIGHT;
      this.cx = this.width * 0.5;
      this.cy = this.height * 0.5;
      this.mist = [];
      this.initMist();
    }

    initMist() {
      this.mist = [];
      for (let i = 0; i < CONFIG.ENVIRONMENT.MIST_COUNT; i++) {
        this.mist.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          vx: (Math.random() - 0.5) * 14,
          vy: -4 - Math.random() * 10,
          r: 1.5 + Math.random() * 3.8,
          alpha: 0.08 + Math.random() * 0.22,
          phase: Math.random() * Math.PI * 2,
        });
      }
    }

    update(dt) {
      for (const p of this.mist) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.phase += dt * 1.4;

        if (p.y < -20) {
          p.y = this.height + 20;
          p.x = Math.random() * this.width;
        }
        if (p.x < -20) p.x = this.width + 20;
        if (p.x > this.width + 20) p.x = -20;
      }
    }

    draw(ctx, state) {
      const pulse = state.getPulse();
      const t = state.totalTime;

      this.drawVaultBackdrop(ctx, pulse);
      this.drawStructuralRibs(ctx);
      this.drawCryoGrid(ctx);
      this.drawSidePods(ctx, t, pulse);
      this.drawOverheadConduits(ctx, t);
      this.drawCoreChamber(ctx, t, pulse);
      this.drawMistParticles(ctx, t);
      this.drawHudFrame(ctx, state);
      this.drawVignette(ctx);
    }

    drawVaultBackdrop(ctx, pulse) {
      const { PALETTE } = CONFIG;
      const bg = ctx.createRadialGradient(
        this.cx,
        this.cy,
        40,
        this.cx,
        this.cy,
        this.width * 0.65
      );
      bg.addColorStop(0, `rgba(14, 46, 74, ${0.85 + pulse * 0.15})`);
      bg.addColorStop(0.42, PALETTE.vaultMid);
      bg.addColorStop(0.78, PALETTE.vaultDeep);
      bg.addColorStop(1, PALETTE.void);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, this.width, this.height);
    }

    drawStructuralRibs(ctx) {
      const { PALETTE } = CONFIG;
      ctx.save();
      ctx.strokeStyle = PALETTE.ribLine;
      ctx.lineWidth = 2;

      // Angled vault ribs radiating from the chamber
      const ribs = [
        [0, 120, 260, 230],
        [0, 600, 260, 490],
        [this.width, 120, this.width - 260, 230],
        [this.width, 600, this.width - 260, 490],
        [220, 0, 340, 140],
        [this.width - 220, 0, this.width - 340, 140],
        [220, this.height, 340, this.height - 140],
        [this.width - 220, this.height, this.width - 340, this.height - 140],
      ];

      ctx.beginPath();
      for (const [x1, y1, x2, y2] of ribs) {
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
      }
      ctx.stroke();

      // Inner octagonal bulkhead frame
      ctx.strokeStyle = 'rgba(94, 234, 255, 0.14)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(260, 140);
      ctx.lineTo(this.width - 260, 140);
      ctx.lineTo(this.width - 140, 230);
      ctx.lineTo(this.width - 140, 490);
      ctx.lineTo(this.width - 260, this.height - 140);
      ctx.lineTo(260, this.height - 140);
      ctx.lineTo(140, 490);
      ctx.lineTo(140, 230);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    }

    drawCryoGrid(ctx) {
      const { PALETTE } = CONFIG;
      ctx.save();
      ctx.strokeStyle = PALETTE.gridLine;
      ctx.lineWidth = 1;
      const step = 64;

      ctx.beginPath();
      for (let x = step; x < this.width; x += step) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, this.height);
      }
      for (let y = step; y < this.height; y += step) {
        ctx.moveTo(0, y);
        ctx.lineTo(this.width, y);
      }
      ctx.stroke();
      ctx.restore();
    }

    drawSidePods(ctx, t, pulse) {
      const count = CONFIG.ENVIRONMENT.POD_COUNT_SIDE;
      const startY = 200;
      const spacing = 112;

      for (let side = -1; side <= 1; side += 2) {
        const x = side === -1 ? 58 : this.width - 118;
        for (let i = 0; i < count; i++) {
          const y = startY + i * spacing;
          const shimmer = 0.25 + 0.12 * Math.sin(t * 2 + i * 1.3 + side);

          ctx.save();
          // Pod recess
          ctx.fillStyle = '#040c16';
          ctx.strokeStyle = 'rgba(94, 234, 255, 0.22)';
          ctx.lineWidth = 1.5;
          this.roundRect(ctx, x, y, 60, 82, 8);
          ctx.fill();
          ctx.stroke();

          // Internal cryo glow strip
          const glow = ctx.createLinearGradient(x, y, x, y + 82);
          glow.addColorStop(0, `rgba(94, 234, 255, ${shimmer + pulse * 0.15})`);
          glow.addColorStop(0.5, `rgba(18, 92, 128, ${shimmer * 0.9})`);
          glow.addColorStop(1, `rgba(94, 234, 255, ${shimmer * 0.5})`);
          ctx.fillStyle = glow;
          this.roundRect(ctx, x + 10, y + 10, 40, 62, 5);
          ctx.fill();

          // Horizontal frost bars
          ctx.fillStyle = 'rgba(217, 249, 255, 0.22)';
          ctx.fillRect(x + 14, y + 26, 32, 2);
          ctx.fillRect(x + 14, y + 40, 32, 2);
          ctx.fillRect(x + 14, y + 54, 32, 2);
          ctx.restore();
        }
      }
    }

    drawOverheadConduits(ctx, t) {
      ctx.save();
      ctx.strokeStyle = 'rgba(15, 45, 72, 0.9)';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(0, 56);
      ctx.lineTo(310, 56);
      ctx.lineTo(370, 96);
      ctx.lineTo(this.width - 370, 96);
      ctx.lineTo(this.width - 310, 56);
      ctx.lineTo(this.width, 56);
      ctx.stroke();

      // Animated coolant tracer
      const alpha = 0.22 + 0.1 * Math.sin(t * 1.8);
      ctx.strokeStyle = `rgba(94, 234, 255, ${alpha})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([28, 36]);
      ctx.lineDashOffset = -t * 36;
      ctx.beginPath();
      ctx.moveTo(0, 56);
      ctx.lineTo(310, 56);
      ctx.lineTo(370, 96);
      ctx.lineTo(this.width - 370, 96);
      ctx.lineTo(this.width - 310, 56);
      ctx.lineTo(this.width, 56);
      ctx.stroke();
      ctx.restore();
    }

    drawCoreChamber(ctx, t, pulse) {
      const r = CONFIG.ENVIRONMENT.CORE_RADIUS;
      ctx.save();
      ctx.translate(this.cx, this.cy);

      // Ambient halo
      const halo = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 2.25);
      halo.addColorStop(0, `rgba(94, 234, 255, ${0.18 + pulse * 0.18})`);
      halo.addColorStop(0.55, `rgba(38, 134, 178, ${0.08 + pulse * 0.06})`);
      halo.addColorStop(1, 'rgba(3, 8, 16, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, r * 2.25, 0, Math.PI * 2);
      ctx.fill();

      // Outer static calibrated ring
      ctx.strokeStyle = 'rgba(94, 234, 255, 0.26)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, r + 42, 0, Math.PI * 2);
      ctx.stroke();

      // Tick marks around outer ring
      ctx.strokeStyle = 'rgba(94, 234, 255, 0.35)';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        const inner = i % 6 === 0 ? r + 32 : r + 37;
        const outer = r + 47;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
        ctx.lineTo(Math.cos(a) * outer, Math.sin(a) * outer);
        ctx.stroke();
      }

      // Slowly rotating containment arc
      ctx.save();
      ctx.rotate(t * 0.22);
      ctx.strokeStyle = 'rgba(94, 234, 255, 0.45)';
      ctx.lineWidth = 3;
      for (let i = 0; i < 3; i++) {
        const start = i * ((Math.PI * 2) / 3);
        ctx.beginPath();
        ctx.arc(0, 0, r + 18, start, start + 0.9);
        ctx.stroke();
      }
      ctx.restore();

      // Pulsing metronome ring
      const pulseRadius = r + pulse * 14;
      ctx.strokeStyle = `rgba(180, 248, 255, ${0.42 + pulse * 0.5})`;
      ctx.lineWidth = 2 + pulse * 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, pulseRadius, 0, Math.PI * 2);
      ctx.stroke();

      // Inner dark core well
      const coreWell = ctx.createRadialGradient(0, 0, 8, 0, 0, r * 0.86);
      coreWell.addColorStop(0, `rgba(116, 242, 255, ${0.32 + pulse * 0.35})`);
      coreWell.addColorStop(0.35, 'rgba(14, 58, 92, 0.72)');
      coreWell.addColorStop(1, 'rgba(3, 12, 22, 0.92)');
      ctx.fillStyle = coreWell;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.86, 0, Math.PI * 2);
      ctx.fill();

      // Sweeping metronome arm indicator
      const swing = Math.sin(t * (CONFIG.BPM / 60) * Math.PI) * 0.55;
      ctx.save();
      ctx.rotate(swing);
      ctx.strokeStyle = 'rgba(217, 249, 255, 0.78)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, r * 0.52);
      ctx.lineTo(0, -r * 0.72);
      ctx.stroke();
      ctx.fillStyle = '#5eeaff';
      ctx.beginPath();
      ctx.arc(0, -r * 0.72, 4.5 + pulse * 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Core center pin
      ctx.fillStyle = '#d9f9ff';
      ctx.beginPath();
      ctx.arc(0, 0, 6 + pulse * 2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    drawMistParticles(ctx, t) {
      ctx.save();
      for (const p of this.mist) {
        const flicker = 0.7 + 0.3 * Math.sin(t * 2 + p.phase);
        ctx.fillStyle = `rgba(186, 244, 255, ${p.alpha * flicker})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    drawHudFrame(ctx, state) {
      const { PALETTE } = CONFIG;
      ctx.save();
      ctx.font = '600 13px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = PALETTE.frostText;
      ctx.textBaseline = 'top';

      // Top-left chamber identifier
      ctx.fillText('VAULT // G-1067', 28, 22);
      ctx.font = '500 11px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = 'rgba(94, 234, 255, 0.72)';
      ctx.fillText(`STATE: ${state.current}`, 28, 42);

      // Top-right telemetry
      ctx.textAlign = 'right';
      ctx.font = '600 13px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = PALETTE.frostText;
      ctx.fillText(`${state.temperature.toFixed(1)} °C`, this.width - 28, 22);
      ctx.font = '500 11px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = 'rgba(94, 234, 255, 0.72)';
      ctx.fillText(`${state.bpm} BPM  |  BEAT ${state.beatIndex}`, this.width - 28, 42);

      // Bottom-left corner bracket
      ctx.strokeStyle = 'rgba(94, 234, 255, 0.32)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(22, this.height - 46);
      ctx.lineTo(22, this.height - 22);
      ctx.lineTo(56, this.height - 22);
      // Bottom-right corner bracket
      ctx.moveTo(this.width - 22, this.height - 46);
      ctx.lineTo(this.width - 22, this.height - 22);
      ctx.lineTo(this.width - 56, this.height - 22);
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.font = '500 11px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = 'rgba(182, 230, 248, 0.5)';
      ctx.fillText(`CORE STABILITY: ${state.stability.toFixed(0)}%`, 66, this.height - 27);

      ctx.textAlign = 'right';
      ctx.fillText(`T+${state.runTime.toFixed(1)}s`, this.width - 66, this.height - 27);
      ctx.restore();
    }

    drawVignette(ctx) {
      const vig = ctx.createRadialGradient(
        this.cx,
        this.cy,
        this.height * 0.35,
        this.cx,
        this.cy,
        this.width * 0.62
      );
      vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vig.addColorStop(1, 'rgba(1, 5, 11, 0.62)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, this.width, this.height);
    }

    roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }
  }

  global.CryoGame = global.CryoGame || {};
  global.CryoGame.CryoEnvironment = CryoEnvironment;
})(window);
