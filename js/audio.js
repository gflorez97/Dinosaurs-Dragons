/* Dinosaurs & Dragons — Procedural Web Audio SFX Engine */
(function (global) {
  'use strict';

  let ctx = null;
  let muted = false;

  function ensureContext() {
    if (muted) return null;
    if (!ctx) {
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function setMuted(next) {
    muted = Boolean(next);
  }

  function isMuted() {
    return muted;
  }

  function playTone(freq, endFreq, duration, type, volume, startOffset) {
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime + (startOffset || 0);
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq && endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume || 0.14, now + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  function playNoise(duration, filterFreq, volume, startOffset) {
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime + (startOffset || 0);
    const bufferSize = Math.floor(ac.sampleRate * duration);
    const buffer = ac.createBuffer(1, bufferSize, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = ac.createBufferSource();
    noise.buffer = buffer;

    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq || 600, now);
    filter.Q.setValueAtTime(1.1, now);

    const gain = ac.createGain();
    gain.gain.setValueAtTime(volume || 0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    noise.start(now);
    noise.stop(now + duration + 0.02);
  }

  const SFX = {
    select() {
      playTone(540, 720, 0.075, 'triangle', 0.08, 0);
    },
    summon(faction) {
      if (faction === 'dragons') {
        playTone(150, 62, 0.34, 'sawtooth', 0.12, 0);
        playNoise(0.28, 420, 0.14, 0.02);
      } else {
        playTone(115, 42, 0.36, 'triangle', 0.18, 0);
        playNoise(0.24, 210, 0.16, 0.01);
      }
      playTone(320, 180, 0.12, 'square', 0.05, 0.03);
    },
    evolve(level) {
      if (level >= 3) {
        // Grand Imperial Lv.3 Fanfare: sub-boom + soaring octave arpeggio + chime wash
        playTone(110, 46, 0.55, 'triangle', 0.22, 0);
        playNoise(0.42, 1400, 0.09, 0.02);
        const notes = [261.63, 329.63, 392, 523.25, 659.25, 783.99, 1046.5];
        notes.forEach((n, idx) => {
          playTone(n, n * 1.01, 0.52, 'triangle', 0.13, idx * 0.068);
          playTone(n * 2, n * 2, 0.34, 'sine', 0.055, idx * 0.068 + 0.02);
        });
        playTone(1046.5, 1046.5, 0.65, 'sine', 0.075, 0.48);
        playTone(1318.5, 1318.5, 0.65, 'sine', 0.06, 0.48);
        playTone(1567.98, 1567.98, 0.65, 'sine', 0.05, 0.48);
      } else {
        const notes = [329.63, 440, 554.37, 659.25];
        notes.forEach((n, idx) => {
          playTone(n, n * 1.015, 0.34, 'triangle', 0.12, idx * 0.072);
          playTone(n * 2, n * 2, 0.2, 'sine', 0.045, idx * 0.072);
        });
        playNoise(0.28, 1500, 0.06, 0.04);
      }
    },
    swiftStrike() {
      playNoise(0.18, 2200, 0.16, 0);
      playTone(980, 240, 0.16, 'sawtooth', 0.09, 0);
    },
    riptide() {
      playNoise(0.32, 420, 0.16, 0);
      playTone(300, 120, 0.3, 'sine', 0.14, 0);
      playTone(180, 280, 0.26, 'triangle', 0.08, 0.08);
    },
    thorns() {
      playTone(760, 1180, 0.09, 'triangle', 0.11, 0);
      playTone(1240, 520, 0.14, 'sawtooth', 0.06, 0.02);
    },
    chill() {
      playTone(1320, 1760, 0.26, 'sine', 0.09, 0);
      playTone(1980, 2640, 0.22, 'triangle', 0.05, 0.04);
      playNoise(0.2, 3400, 0.06, 0.01);
    },
    block() {
      playTone(280, 190, 0.14, 'square', 0.07, 0);
      playTone(520, 380, 0.11, 'triangle', 0.07, 0.01);
    },
    packFlip(rarity) {
      if (rarity === 'epic') {
        playTone(523.25, 1046.5, 0.38, 'triangle', 0.12, 0);
        playTone(783.99, 1567.98, 0.36, 'sine', 0.07, 0.06);
      } else if (rarity === 'rare') {
        playTone(440, 880, 0.26, 'triangle', 0.1, 0);
      } else {
        playTone(560, 740, 0.1, 'sine', 0.07, 0);
      }
    },
    spellBuff() {
      playTone(440, 880, 0.28, 'sine', 0.1, 0);
      playTone(554.37, 1108.7, 0.32, 'triangle', 0.07, 0.06);
      playTone(659.25, 1318.5, 0.28, 'sine', 0.06, 0.12);
    },
    spellDamage(faction) {
      playNoise(0.34, faction === 'dragons' ? 950 : 280, 0.2, 0);
      playTone(220, 58, 0.34, 'sawtooth', 0.13, 0);
    },
    clash() {
      playNoise(0.22, 520, 0.24, 0);
      playTone(170, 48, 0.24, 'sawtooth', 0.16, 0);
      playTone(92, 34, 0.3, 'triangle', 0.2, 0.01);
    },
    excessHit() {
      playTone(135, 36, 0.32, 'sawtooth', 0.18, 0);
      playNoise(0.18, 300, 0.18, 0);
    },
    death() {
      playTone(260, 55, 0.42, 'sawtooth', 0.12, 0);
      playNoise(0.38, 650, 0.11, 0.05);
    },
    victory() {
      const chord = [392, 493.88, 587.33, 783.99];
      chord.forEach((n, i) => playTone(n, n, 0.55, 'triangle', 0.12, i * 0.09));
    },
    defeat() {
      const notes = [293.66, 261.63, 220, 174.61];
      notes.forEach((n, i) => playTone(n, n * 0.96, 0.42, 'sawtooth', 0.08, i * 0.13));
    },
    draw() {
      playTone(620, 820, 0.08, 'sine', 0.05, 0);
    },
    error() {
      playTone(180, 140, 0.14, 'square', 0.07, 0);
    }
  };

  global.DDAudio = {
    unlock: ensureContext,
    setMuted,
    isMuted,
    SFX
  };
})(window);
