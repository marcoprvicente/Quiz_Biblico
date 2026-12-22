/* =========================================================================
       SISTEMA DE ÁUDIO SINTETIZADO (WEB AUDIO API)
       ========================================================================= */
    const Sound = (() => {
      let ctx = null;
      let enabled = true;

      function ensureCtx() {
        if (!ctx) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (AudioCtx) ctx = new AudioCtx();
        }
        if (ctx && ctx.state === 'suspended') ctx.resume();
      }

      function tone(freq, type = 'sine', dur = 0.16, gainVal = 0.12, delay = 0) {
        if (!enabled) return;
        try {
          ensureCtx();
          if (!ctx) return;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = type;
          osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
          gain.gain.setValueAtTime(gainVal, ctx.currentTime + delay);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + dur);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(ctx.currentTime + delay);
          osc.stop(ctx.currentTime + delay + dur);
        } catch (e) {}
      }

      return {
        isEnabled: () => enabled,
        toggle() { enabled = !enabled; return enabled; },
        tick() { tone(760, 'triangle', 0.04, 0.08); },
        click() { tone(520, 'triangle', 0.08, 0.1); },
        correct() {
          tone(523.25, 'triangle', 0.15, 0.14, 0);
          tone(659.25, 'triangle', 0.15, 0.14, 0.09);
          tone(783.99, 'triangle', 0.25, 0.16, 0.18);
        },
        wrong() {
          tone(210, 'sawtooth', 0.18, 0.12, 0);
          tone(165, 'sawtooth', 0.26, 0.12, 0.13);
        },
        bankrupt() {
          tone(300, 'sawtooth', 0.15, 0.13, 0);
          tone(220, 'sawtooth', 0.18, 0.13, 0.12);
          tone(140, 'sawtooth', 0.35, 0.15, 0.24);
        },
        fanfare() {
          const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
          notes.forEach((n, i) => tone(n, 'triangle', 0.28, 0.16, i * 0.12));
        }
      };
    })();

    function toggleSound() {
      const on = Sound.toggle();
      document.getElementById('btnSoundToggle').textContent = on ? '🔊 Som ligado' : '🔇 Som mudo';
      if (on) Sound.click();
    }

    function toggleFullscreen() {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    }
