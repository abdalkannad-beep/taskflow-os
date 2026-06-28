import type { EnvironmentScene } from '../types/environment';

class AmbientSoundService {
  private ctx: AudioContext | null = null;
  private nodes: AudioNode[] = [];
  private current: EnvironmentScene | null = null;
  private enabled = false;

  async enable() {
    this.enabled = true;
    if (!this.ctx) this.ctx = new AudioContext();
    if (this.ctx.state === 'suspended') await this.ctx.resume();
  }

  disable() {
    this.enabled = false;
    this.stop();
  }

  async play(scene: EnvironmentScene) {
    if (!this.enabled) return;
    if (!this.ctx) this.ctx = new AudioContext();
    if (this.ctx.state === 'suspended') await this.ctx.resume();
    if (this.current === scene && this.nodes.length) return;
    this.stop();
    this.current = scene;
    if (scene === 'rain' || scene === 'storm') this.rain(scene === 'storm' ? 0.16 : 0.08);
    else if (scene === 'dawn' || scene === 'sunrise' || scene === 'morning') this.birds();
    else if (scene === 'night' || scene === 'midnight') this.nightPad();
    else if (scene === 'snow' || scene === 'fog') this.wind(0.025);
    else this.softAir();
  }

  stop() {
    for (const node of this.nodes) {
      try { (node as AudioScheduledSourceNode).stop?.(); } catch {}
      try { node.disconnect(); } catch {}
    }
    this.nodes = [];
    this.current = null;
  }

  private add(node: AudioNode) { this.nodes.push(node); return node; }

  private gain(value: number) {
    const g = this.ctx!.createGain();
    g.gain.value = value;
    g.connect(this.ctx!.destination);
    this.add(g);
    return g;
  }

  private oscillator(type: OscillatorType, freq: number, gainValue: number) {
    const osc = this.ctx!.createOscillator();
    osc.type = type;
    osc.frequency.value = freq;
    osc.connect(this.gain(gainValue));
    osc.start();
    this.add(osc);
  }

  private noise(gainValue: number, filterFreq = 900) {
    const length = this.ctx!.sampleRate * 2;
    const buffer = this.ctx!.createBuffer(1, length, this.ctx!.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i=0;i<length;i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx!.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = this.ctx!.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = filterFreq;
    src.connect(filter); filter.connect(this.gain(gainValue));
    src.start(); this.add(src); this.add(filter);
  }

  private rain(level: number) { this.noise(level, 1800); this.noise(level * .5, 450); }
  private wind(level: number) { this.noise(level, 350); }
  private softAir() { this.noise(0.012, 280); }
  private nightPad() { this.noise(0.014, 250); this.oscillator('sine', 110, 0.004); }
  private birds() { this.softAir(); this.oscillator('sine', 840, 0.0025); this.oscillator('triangle', 1240, 0.0018); }
}
export const ambientSoundService = new AmbientSoundService();
