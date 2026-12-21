interface ChordVoicing {
  bass: number;
  pad: number[];
  melody: number[];
}

// Warm night-ambient progression in D major / B minor (Dmaj9 -> Bm9 -> Gmaj9 -> A6/9)
const AMBIENT_CHORDS: ChordVoicing[] = [
  {
    bass: 73.42, // D2
    pad: [146.83, 220.0, 277.18, 329.63, 369.99], // D3, A3, C#4, E4, F#4
    melody: [440.0, 493.88, 554.37, 587.33, 659.25, 739.99], // A4, B4, C#5, D5, E5, F#5
  },
  {
    bass: 61.74, // B1
    pad: [123.47, 185.0, 220.0, 277.18, 293.66], // B2, F#3, A3, C#4, D4
    melody: [369.99, 440.0, 493.88, 554.37, 587.33, 659.25], // F#4, A4, B4, C#5, D5, E5
  },
  {
    bass: 98.0, // G2
    pad: [146.83, 196.0, 246.94, 329.63, 369.99], // D3, G3, B3, E4, F#4
    melody: [392.0, 440.0, 493.88, 587.33, 659.25, 739.99], // G4, A4, B4, D5, E5, F#5
  },
  {
    bass: 110.0, // A2
    pad: [164.81, 220.0, 246.94, 277.18, 369.99], // E3, A3, B3, C#4, F#4
    melody: [440.0, 493.88, 554.37, 659.25, 739.99, 880.0], // A4, B4, C#5, E5, F#5, A5
  },
];

class WorkbenchSoundEngine {
  private ctx: AudioContext | null = null;
  public enabled = false;
  public musicEnabled = true;

  // Ambient music bus nodes
  private musicMasterGain: GainNode | null = null;
  private musicDuckGain: GainNode | null = null;
  private musicFilter: BiquadFilterNode | null = null;
  private delaySend: GainNode | null = null;
  private musicRunning = false;
  private chordIndex = 0;
  private chordTimer: number | null = null;
  private melodyTimer: number | null = null;
  private duckResetTimer: number | null = null;

  private ensureContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setEnabled(next: boolean) {
    this.enabled = next;
    if (next) {
      this.ensureContext();
      this.playSwitch();
      if (this.musicEnabled) {
        this.startMusic();
      }
    } else {
      this.stopMusic();
    }
  }

  public setMusicEnabled(next: boolean) {
    this.musicEnabled = next;
    if (next && this.enabled) {
      this.startMusic();
    } else {
      this.stopMusic();
    }
  }

  private ensureMusicBus(ctx: AudioContext) {
    if (this.musicMasterGain && this.musicFilter && this.delaySend && this.musicDuckGain) {
      return;
    }

    // Master fader for smooth fade-in / fade-out
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.connect(ctx.destination);

    // Ducking gain (gently lowers music while playing Ochopintre pads)
    const duck = ctx.createGain();
    duck.gain.setValueAtTime(1.0, ctx.currentTime);
    duck.connect(master);

    // Warm lowpass tone shaper
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1650, ctx.currentTime);
    filter.Q.setValueAtTime(0.5, ctx.currentTime);
    filter.connect(duck);

    // Dreamy damped stereo-ish echo tail
    const delaySend = ctx.createGain();
    delaySend.gain.setValueAtTime(0.36, ctx.currentTime);

    const delayL = ctx.createDelay(1.5);
    delayL.delayTime.setValueAtTime(0.42, ctx.currentTime);
    const delayR = ctx.createDelay(1.5);
    delayR.delayTime.setValueAtTime(0.63, ctx.currentTime);

    const fbL = ctx.createGain();
    fbL.gain.setValueAtTime(0.42, ctx.currentTime);
    const fbR = ctx.createGain();
    fbR.gain.setValueAtTime(0.38, ctx.currentTime);

    const echoFilter = ctx.createBiquadFilter();
    echoFilter.type = 'lowpass';
    echoFilter.frequency.setValueAtTime(1100, ctx.currentTime);

    delaySend.connect(delayL);
    delaySend.connect(delayR);
    delayL.connect(echoFilter);
    delayR.connect(echoFilter);
    echoFilter.connect(duck);
    echoFilter.connect(fbL);
    fbL.connect(delayR);
    echoFilter.connect(fbR);
    fbR.connect(delayL);

    // Ultra-subtle warm night breeze bed (filtered noise)
    const noiseLen = ctx.sampleRate * 4;
    const noiseBuf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < noiseLen; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02; // soft brown/pinkish noise
      data[i] = last * 1.4;
    }
    const air = ctx.createBufferSource();
    air.buffer = noiseBuf;
    air.loop = true;

    const airFilter = ctx.createBiquadFilter();
    airFilter.type = 'lowpass';
    airFilter.frequency.setValueAtTime(340, ctx.currentTime);

    const airGain = ctx.createGain();
    airGain.gain.setValueAtTime(0.035, ctx.currentTime);

    air.connect(airFilter);
    airFilter.connect(airGain);
    airGain.connect(duck);
    air.start();

    this.musicMasterGain = master;
    this.musicDuckGain = duck;
    this.musicFilter = filter;
    this.delaySend = delaySend;
  }

  private startMusic() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.ensureMusicBus(ctx);

    if (this.musicMasterGain) {
      const now = ctx.currentTime;
      this.musicMasterGain.gain.cancelScheduledValues(now);
      this.musicMasterGain.gain.setTargetAtTime(0.52, now, 0.85);
    }

    if (this.musicRunning) return;
    this.musicRunning = true;

    this.scheduleChordLoop();
    this.scheduleMelodyLoop(1400);
  }

  private stopMusic() {
    this.musicRunning = false;
    if (this.chordTimer !== null) {
      window.clearTimeout(this.chordTimer);
      this.chordTimer = null;
    }
    if (this.melodyTimer !== null) {
      window.clearTimeout(this.melodyTimer);
      this.melodyTimer = null;
    }
    if (this.ctx && this.musicMasterGain) {
      const now = this.ctx.currentTime;
      this.musicMasterGain.gain.cancelScheduledValues(now);
      this.musicMasterGain.gain.setTargetAtTime(0.0001, now, 0.18);
    }
  }

  private duckMusicTemporarily() {
    if (!this.ctx || !this.musicDuckGain || !this.musicRunning) return;
    const now = this.ctx.currentTime;
    this.musicDuckGain.gain.cancelScheduledValues(now);
    this.musicDuckGain.gain.setTargetAtTime(0.32, now, 0.08);
    if (this.duckResetTimer !== null) {
      window.clearTimeout(this.duckResetTimer);
    }
    this.duckResetTimer = window.setTimeout(() => {
      if (this.ctx && this.musicDuckGain) {
        this.musicDuckGain.gain.setTargetAtTime(1.0, this.ctx.currentTime, 0.7);
      }
    }, 2400);
  }

  private scheduleChordLoop() {
    if (!this.musicRunning || !this.enabled || !this.musicEnabled) return;
    const ctx = this.ctx;
    if (!ctx || !this.musicFilter || !this.delaySend) return;

    const chord = AMBIENT_CHORDS[this.chordIndex % AMBIENT_CHORDS.length];
    this.chordIndex = (this.chordIndex + 1) % AMBIENT_CHORDS.length;

    const now = ctx.currentTime;
    const duration = 6.4;

    // Warm deep sub-bass root
    const bassOsc = ctx.createOscillator();
    const bassGain = ctx.createGain();
    bassOsc.type = 'sine';
    bassOsc.frequency.setValueAtTime(chord.bass, now);
    bassGain.gain.setValueAtTime(0.0001, now);
    bassGain.gain.linearRampToValueAtTime(0.11, now + 1.4);
    bassGain.gain.setValueAtTime(0.1, now + duration - 1.8);
    bassGain.gain.exponentialRampToValueAtTime(0.0001, now + duration + 1.2);
    bassOsc.connect(bassGain);
    bassGain.connect(this.musicFilter);
    bassOsc.start(now);
    bassOsc.stop(now + duration + 1.3);

    // Lush slow-breathing pad chord voices
    chord.pad.forEach((freq, idx) => {
      const voiceGain = ctx.createGain();
      const peak = idx === 0 ? 0.042 : 0.032;
      voiceGain.gain.setValueAtTime(0.0001, now);
      voiceGain.gain.linearRampToValueAtTime(peak, now + 1.6 + idx * 0.14);
      voiceGain.gain.setValueAtTime(peak * 0.85, now + duration - 1.5);
      voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + duration + 1.8);

      // Pair of slightly detuned warm oscillators for chorus richness
      const oscA = ctx.createOscillator();
      const oscB = ctx.createOscillator();
      oscA.type = 'sine';
      oscB.type = 'triangle';
      oscA.frequency.setValueAtTime(freq, now);
      oscB.frequency.setValueAtTime(freq * 1.0028, now);

      const mixB = ctx.createGain();
      mixB.gain.setValueAtTime(0.28, now);

      oscA.connect(voiceGain);
      oscB.connect(mixB);
      mixB.connect(voiceGain);

      voiceGain.connect(this.musicFilter!);
      voiceGain.connect(this.delaySend!);

      oscA.start(now);
      oscB.start(now);
      oscA.stop(now + duration + 1.9);
      oscB.stop(now + duration + 1.9);
    });

    this.chordTimer = window.setTimeout(() => {
      this.scheduleChordLoop();
    }, 5800);
  }

  private scheduleMelodyLoop(initialDelayMs?: number) {
    if (!this.musicRunning || !this.enabled || !this.musicEnabled) return;

    const waitMs = initialDelayMs ?? 1500 + Math.random() * 2400;
    this.melodyTimer = window.setTimeout(() => {
      if (!this.musicRunning || !this.enabled || !this.musicEnabled) return;
      this.playGentleNote();
      this.scheduleMelodyLoop();
    }, waitMs);
  }

  private playGentleNote() {
    const ctx = this.ctx;
    if (!ctx || !this.musicFilter || !this.delaySend) return;

    // Pick a note from the currently sounding chord's pentatonic palette
    const currentIdx = (this.chordIndex - 1 + AMBIENT_CHORDS.length) % AMBIENT_CHORDS.length;
    const pool = AMBIENT_CHORDS[currentIdx].melody;
    const freq = pool[Math.floor(Math.random() * pool.length)];

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const overtoneGain = ctx.createGain();
    const env = ctx.createGain();

    // Soft electric-piano / Rhodes bell tone
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 2, now);
    overtoneGain.gain.setValueAtTime(0.14, now);
    overtoneGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

    const velocity = 0.045 + Math.random() * 0.03;
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(velocity, now + 0.035);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 2.6);

    osc.connect(env);
    overtone.connect(overtoneGain);
    overtoneGain.connect(env);

    env.connect(this.musicFilter);
    env.connect(this.delaySend);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + 2.7);
    overtone.stop(now + 2.7);
  }

  /** Crisp mechanical relay switch */
  public playSwitch() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1150, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.032);

    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.038);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.04);
  }

  /** Specimen rotary detent click */
  public playDetent() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.05);

    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  /** Pill dispenser servo step */
  public playDispense() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.linearRampToValueAtTime(420, now + 0.09);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.16);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900, now);

    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  /** Lamp / theme physical toggle */
  public playLampToggle(isNight: boolean) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(isNight ? 380 : 720, now);
    osc.frequency.exponentialRampToValueAtTime(isNight ? 160 : 320, now + 0.045);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, now);

    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  /** Playable Ochopintre beatmaker synth pads (0..7) — works even if user clicks a pad directly */
  public playBeatPad(padIndex: number, forceEnable = false) {
    if (forceEnable && !this.enabled) {
      this.enabled = true;
    }
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.duckMusicTemporarily();
    const now = ctx.currentTime;
    const idx = ((padIndex % 8) + 8) % 8;

    if (idx === 0 || idx === 4) {
      // Deep punchy 808 Kick
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(idx === 0 ? 155 : 120, now);
      osc.frequency.exponentialRampToValueAtTime(38, now + 0.18);
      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.25);
      return;
    }

    if (idx === 1 || idx === 5) {
      // Crisp Snare / Clap burst
      const bufferSize = ctx.sampleRate * 0.14;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(idx === 1 ? 1800 : 2800, now);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(now);
      return;
    }

    if (idx === 2 || idx === 6) {
      // Metallic Hi-Hat
      const bufferSize = ctx.sampleRate * 0.06;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.18));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(idx === 2 ? 7000 : 9500, now);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

      noise.connect(hp);
      hp.connect(gain);
      gain.connect(ctx.destination);
      noise.start(now);
      return;
    }

    // Pentatonic FM Synth stab (idx 3 & 7)
    const freqs = [293.66, 349.23, 440, 523.25];
    const baseFreq = freqs[idx === 3 ? 0 : 2];
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.005, now + 0.22);

    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.28);
  }

  /** Monument discovery harmonic arpeggio */
  public playDiscover() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [440, 554.37, 659.25];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const start = now + i * 0.055;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.11, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.26);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.28);
    });
  }

  /** Collectible commit shard pickup chime */
  public playShard() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(1320, now + 0.09);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  /** 360° Drone Spin / Barrel Roll swoosh */
  public playBarrelRoll() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.exponentialRampToValueAtTime(660, now + 0.13);
    osc.frequency.exponentialRampToValueAtTime(260, now + 0.28);

    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.31);
  }

  /** Grand fanfare when all 8 projects are explored and Future unlocks */
  public playUnlockFuture() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [329.63, 440, 554.37, 659.25, 880];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const start = now + i * 0.08;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.13, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.6);
    });
  }
}

export const soundEngine = new WorkbenchSoundEngine();
