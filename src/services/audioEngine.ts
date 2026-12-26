// Web Audio API Procedural Music & Sound Engine for VideoAI

class AudioEngine {
  private ctx: AudioContext | null = null;
  private isPlaying = false;
  private currentGenre: string = 'upbeat';
  private timerId: number | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private clipAudioElement: HTMLAudioElement | null = null;

  private initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.musicGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setMusicVolume(volumePercentage: number) {
    if (this.musicGain && this.ctx) {
      const gain = Math.max(0, Math.min(1, volumePercentage / 100));
      this.musicGain.gain.setValueAtTime(gain, this.ctx.currentTime);
    }
  }

  public playMusic(genre: string = 'upbeat', customUrl?: string) {
    this.initContext();
    this.stopMusic();

    if (customUrl) {
      // Play custom uploaded MP3 / audio
      try {
        if (!this.clipAudioElement) {
          this.clipAudioElement = new Audio();
        }
        this.clipAudioElement.src = customUrl;
        this.clipAudioElement.loop = true;
        this.clipAudioElement.play().catch(e => console.warn('Audio play failed:', e));
        this.isPlaying = true;
        return;
      } catch (err) {
        console.warn('Custom audio playback error:', err);
      }
    }

    this.isPlaying = true;
    this.currentGenre = genre;
    this.scheduleNotes();
  }

  public stopMusic() {
    this.isPlaying = false;
    if (this.timerId) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    if (this.clipAudioElement) {
      this.clipAudioElement.pause();
      this.clipAudioElement.currentTime = 0;
    }
  }

  // Generates real pleasant synthesized musical sequences
  private scheduleNotes() {
    if (!this.ctx || !this.isPlaying) return;

    let step = 0;
    const bpm = this.currentGenre === 'chill' ? 82 : this.currentGenre === 'cinematic' ? 95 : 120;
    const intervalMs = (60 / bpm) * 1000 * 0.5; // eighth notes

    const chordsChill = [
      [261.63, 329.63, 392.00, 493.88], // Cmaj7
      [220.00, 261.63, 329.63, 392.00], // Am7
      [174.61, 220.00, 261.63, 329.63], // Fmaj7
      [196.00, 246.94, 293.66, 349.23], // G7
    ];

    const chordsUpbeat = [
      [261.63, 329.63, 392.00], // C
      [196.00, 246.94, 293.66], // G
      [220.00, 261.63, 329.63], // Am
      [174.61, 220.00, 261.63], // F
    ];

    const chordsCinematic = [
      [220.00, 261.63, 329.63], // Am
      [174.61, 220.00, 261.63], // F
      [261.63, 329.63, 392.00], // C
      [164.81, 196.00, 246.94], // Em
    ];

    this.timerId = window.setInterval(() => {
      if (!this.ctx || !this.isPlaying) return;

      const chordSet = this.currentGenre === 'chill' 
        ? chordsChill 
        : this.currentGenre === 'cinematic' 
        ? chordsCinematic 
        : chordsUpbeat;

      const chordIndex = Math.floor(step / 8) % chordSet.length;
      const currentChord = chordSet[chordIndex];

      // Kick & Snare rhythm
      const beat = step % 8;
      if (this.currentGenre !== 'cinematic') {
        if (beat === 0 || beat === 4) {
          this.playDrum('kick');
        } else if (beat === 2 || beat === 6) {
          this.playDrum('snare');
        }
        if (beat % 2 === 0) {
          this.playDrum('hihat');
        }
      }

      // Melodic notes
      if (step % 2 === 0) {
        const noteIndex = (step / 2) % currentChord.length;
        const freq = currentChord[noteIndex];
        this.playSynthesizerTone(freq, this.currentGenre);
      }

      step = (step + 1) % 64;
    }, intervalMs);
  }

  private playSynthesizerTone(freq: number, genre: string) {
    if (!this.ctx || !this.musicGain) return;
    try {
      const osc = this.ctx.createOscillator();
      const noteGain = this.ctx.createGain();

      osc.type = genre === 'chill' ? 'sine' : genre === 'cinematic' ? 'triangle' : 'triangle';
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

      const now = this.ctx.currentTime;
      noteGain.gain.setValueAtTime(0.001, now);
      noteGain.gain.linearRampToValueAtTime(0.12, now + 0.05);
      noteGain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

      osc.connect(noteGain);
      noteGain.connect(this.musicGain);

      osc.start(now);
      osc.stop(now + 0.65);
    } catch {
      // Audio node failure guard
    }
  }

  private playDrum(type: 'kick' | 'snare' | 'hihat') {
    if (!this.ctx || !this.musicGain) return;
    const now = this.ctx.currentTime;
    try {
      if (type === 'kick') {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.frequency.setValueAtTime(130, now);
        osc.frequency.exponentialRampToValueAtTime(0.01, now + 0.25);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.connect(gain);
        gain.connect(this.musicGain);
        osc.start(now);
        osc.stop(now + 0.26);
      } else if (type === 'snare') {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(220, now);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.connect(gain);
        gain.connect(this.musicGain);
        osc.start(now);
        osc.stop(now + 0.16);
      } else if (type === 'hihat') {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'highpass' as unknown as OscillatorType;
        osc.frequency.setValueAtTime(1000, now);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        osc.connect(gain);
        gain.connect(this.musicGain);
        osc.start(now);
        osc.stop(now + 0.06);
      }
    } catch {
      // Audio node failure guard
    }
  }

  // Play short interactive UI sound effects (click, success, whoosh)
  public playSoundEffect(type: 'click' | 'success' | 'whoosh' | 'delete') {
    this.initContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);

      if (type === 'click') {
        osc.frequency.setValueAtTime(800, now);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        osc.start(now);
        osc.stop(now + 0.06);
      } else if (type === 'success') {
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.1);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc.start(now);
        osc.stop(now + 0.36);
      } else if (type === 'whoosh') {
        osc.frequency.setValueAtTime(200, now);
        osc.frequency.exponentialRampToValueAtTime(800, now + 0.15);
        gain.gain.setValueAtTime(0.09, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.21);
      } else if (type === 'delete') {
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.linearRampToValueAtTime(100, now + 0.15);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.start(now);
        osc.stop(now + 0.17);
      }
    } catch {
      // Audio node failure guard
    }
  }
}

export const audioEngine = new AudioEngine();
