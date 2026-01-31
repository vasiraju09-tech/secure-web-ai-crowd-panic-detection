
class AudioService {
  private audioCtx: AudioContext | null = null;
  private dangerInterval: number | null = null;

  private init() {
    if (!this.audioCtx) {
      this.audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }

  public playSingleBeep(frequency = 440, duration = 0.2) {
    this.init();
    if (!this.audioCtx) return;

    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();

    osc.connect(gain);
    gain.connect(this.audioCtx.destination);

    osc.frequency.value = frequency;
    osc.type = 'sine';

    gain.gain.setValueAtTime(0, this.audioCtx.currentTime);
    gain.gain.linearRampToValueAtTime(0.1, this.audioCtx.currentTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, this.audioCtx.currentTime + duration);

    osc.start();
    osc.stop(this.audioCtx.currentTime + duration);
  }

  public startDangerAlert() {
    if (this.dangerInterval) return;
    this.playSingleBeep(880, 0.1);
    this.dangerInterval = window.setInterval(() => {
      this.playSingleBeep(880, 0.1);
    }, 400);
  }

  public stopDangerAlert() {
    if (this.dangerInterval) {
      clearInterval(this.dangerInterval);
      this.dangerInterval = null;
    }
  }
}

export const audioService = new AudioService();
