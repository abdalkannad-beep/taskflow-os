import type { EnvironmentIntensity, EnvironmentScene } from '../types/environment';
import { ENVIRONMENT_PROFILES, type EnvironmentProfile } from './environmentProfiles';
import { sceneFromClock } from './solarTime';

interface Dot { x: number; y: number; r: number; vx: number; vy: number; alpha: number; phase: number; }
interface Drop { x: number; y: number; len: number; speed: number; drift: number; alpha: number; }
interface Bird { x: number; y: number; scale: number; speed: number; flap: number; }

type Options = { scene?: EnvironmentScene; intensity?: EnvironmentIntensity; motionEnabled?: boolean };

export class BackgroundCanvasEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private stars: Dot[] = [];
  private drops: Drop[] = [];
  private birds: Bird[] = [];
  private frame = 0;
  private raf = 0;
  private scene: EnvironmentScene = sceneFromClock();
  private intensity: EnvironmentIntensity = 'medium';
  private motionEnabled = true;
  private lightning = 0;

  constructor(canvas: HTMLCanvasElement, options: Options = {}) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas not supported');
    this.ctx = ctx;
    this.scene = options.scene || sceneFromClock();
    this.intensity = options.intensity || 'medium';
    this.motionEnabled = options.motionEnabled ?? true;
    this.resize();
    this.seed();
    window.addEventListener('resize', this.resize);
  }

  update(options: Options) {
    const changed = options.scene && options.scene !== this.scene;
    if (options.scene) this.scene = options.scene;
    if (options.intensity) this.intensity = options.intensity;
    if (typeof options.motionEnabled === 'boolean') this.motionEnabled = options.motionEnabled;
    if (changed) this.seed();
  }

  private multiplier() { return this.intensity === 'low' ? .62 : this.intensity === 'high' ? 1.45 : 1; }

  private resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.floor(innerWidth * dpr);
    this.canvas.height = Math.floor(innerHeight * dpr);
    this.canvas.style.width = `${innerWidth}px`;
    this.canvas.style.height = `${innerHeight}px`;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  private profile(): EnvironmentProfile { return ENVIRONMENT_PROFILES[this.scene]; }

  private seed() {
    const p = this.profile();
    const m = this.multiplier();
    this.stars = Array.from({ length: Math.floor(p.stars.count * m) }, () => ({
      x: Math.random() * innerWidth, y: Math.random() * innerHeight * .72, r: Math.random() * 1.8 + .35,
      vx: Math.random() * .08 - .04, vy: Math.random() * .02 - .01, alpha: Math.random() * p.stars.alpha, phase: Math.random() * 10
    }));
    this.drops = Array.from({ length: Math.floor(p.precipitation.count * m) }, () => ({
      x: Math.random() * innerWidth, y: Math.random() * innerHeight, len: Math.random() * 24 + 10,
      speed: p.precipitation.speed * (.65 + Math.random() * .75), drift: Math.random() * 2.2 - .8, alpha: Math.random() * p.precipitation.alpha + .12
    }));
    this.birds = Array.from({ length: Math.floor(p.birds.count * m) }, () => ({
      x: Math.random() * innerWidth, y: innerHeight * (.18 + Math.random() * .25), scale: .6 + Math.random() * .9, speed: p.birds.speed * (0.7 + Math.random() * .8), flap: Math.random() * 10
    }));
  }

  start() { const tick = () => { this.draw(); this.raf = requestAnimationFrame(tick); }; tick(); }
  stop() { cancelAnimationFrame(this.raf); window.removeEventListener('resize', this.resize); }

  private draw() {
    this.frame += this.motionEnabled ? 1 : 0.18;
    const p = this.profile();
    this.drawSky(p);
    this.drawStars(p);
    this.drawCelestial(p);
    this.drawClouds(p);
    this.drawFog(p);
    this.drawBirds(p);
    this.drawPrecipitation(p);
    this.drawLightEffects(p);
    if (this.scene === 'storm') this.drawLightning();
  }

  private drawSky(p: EnvironmentProfile) {
    const g = this.ctx.createLinearGradient(0, 0, innerWidth, innerHeight);
    p.gradient.forEach((c, i) => g.addColorStop(i / (p.gradient.length - 1), c));
    this.ctx.fillStyle = g;
    this.ctx.fillRect(0, 0, innerWidth, innerHeight);
  }

  private drawStars(p: EnvironmentProfile) {
    if (!p.stars.count) return;
    for (const s of this.stars) {
      if (this.motionEnabled) { s.x += s.vx; s.y += s.vy; }
      if (s.x < -4) s.x = innerWidth + 4; if (s.x > innerWidth + 4) s.x = -4;
      const twinkle = .45 + Math.sin(this.frame * .028 + s.phase) * p.stars.twinkle * .35;
      this.ctx.fillStyle = `rgba(255,255,255,${Math.max(.08, s.alpha * twinkle)})`;
      this.ctx.beginPath(); this.ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); this.ctx.fill();
    }
    if (this.motionEnabled && this.frame % 420 === 0 && (this.scene === 'night' || this.scene === 'midnight')) this.shootingStar();
  }

  private drawCelestial(p: EnvironmentProfile) {
    const drawOrb = (xRatio:number, yRatio:number, r:number, color:string, haloColor:string, moon=false) => {
      const x = innerWidth * xRatio, y = innerHeight * yRatio;
      const halo = this.ctx.createRadialGradient(x, y, 1, x, y, r * 5);
      halo.addColorStop(0, haloColor); halo.addColorStop(1, 'rgba(255,255,255,0)');
      this.ctx.fillStyle = halo; this.ctx.beginPath(); this.ctx.arc(x, y, r * 5, 0, Math.PI*2); this.ctx.fill();
      this.ctx.fillStyle = color; this.ctx.beginPath(); this.ctx.arc(x, y, r, 0, Math.PI*2); this.ctx.fill();
      if (moon) { this.ctx.fillStyle = 'rgba(2,6,23,.42)'; this.ctx.beginPath(); this.ctx.arc(x+r*.35, y-r*.18, r*.86, 0, Math.PI*2); this.ctx.fill(); }
    };
    if (p.sun.visible) drawOrb(p.sun.x, p.sun.y, p.sun.radius, p.sun.color, p.sun.halo);
    if (p.moon.visible) drawOrb(p.moon.x, p.moon.y, p.moon.radius, p.moon.color, p.moon.halo, true);
  }

  private drawClouds(p: EnvironmentProfile) {
    const count = Math.floor(p.clouds.count * this.multiplier());
    this.ctx.fillStyle = `${p.clouds.tint}${p.clouds.alpha})`;
    for (let i=0;i<count;i++) {
      const speed = this.motionEnabled ? p.clouds.speed : p.clouds.speed * .08;
      const baseX = ((this.frame * (speed + i*.008)) + i * 230) % (innerWidth + 360) - 220;
      const y = 70 + (i % 6) * 68 + Math.sin(this.frame*.006 + i)*8;
      const scale = 0.78 + (i % 4) * .16;
      this.ctx.beginPath();
      this.ctx.ellipse(baseX, y, 110*scale, 28*scale, 0, 0, Math.PI*2);
      this.ctx.ellipse(baseX+82*scale, y+8, 135*scale, 34*scale, 0, 0, Math.PI*2);
      this.ctx.ellipse(baseX-72*scale, y+13, 78*scale, 24*scale, 0, 0, Math.PI*2);
      this.ctx.fill();
    }
  }

  private drawFog(p: EnvironmentProfile) {
    if (!p.fog.bands) return;
    for (let i=0;i<p.fog.bands;i++) {
      const y = innerHeight * (.42 + i * .075);
      const x = ((this.frame * p.fog.speed * (i+1)) % 420) - 210;
      const g = this.ctx.createLinearGradient(0, y-40, 0, y+60);
      g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, `rgba(255,255,255,${p.fog.alpha})`); g.addColorStop(1, 'rgba(255,255,255,0)');
      this.ctx.fillStyle = g;
      this.ctx.beginPath();
      this.ctx.ellipse(innerWidth*.5 + Math.sin(i)*160 + x, y, innerWidth*.68, 58, 0, 0, Math.PI*2);
      this.ctx.fill();
    }
  }

  private drawBirds(p: EnvironmentProfile) {
    if (!p.birds.visible) return;
    this.ctx.strokeStyle = 'rgba(15,23,42,.45)'; this.ctx.lineWidth = 2;
    for (const b of this.birds) {
      if (this.motionEnabled) b.x += b.speed * 2.2;
      if (b.x > innerWidth + 60) b.x = -60;
      const flap = Math.sin(this.frame*.12 + b.flap) * 5;
      this.ctx.beginPath();
      this.ctx.moveTo(b.x, b.y);
      this.ctx.quadraticCurveTo(b.x+8*b.scale, b.y-10*b.scale-flap, b.x+19*b.scale, b.y);
      this.ctx.quadraticCurveTo(b.x+30*b.scale, b.y-10*b.scale-flap, b.x+42*b.scale, b.y);
      this.ctx.stroke();
    }
  }

  private drawPrecipitation(p: EnvironmentProfile) {
    if (p.precipitation.type === 'none') return;
    for (const d of this.drops) {
      if (this.motionEnabled) { d.y += d.speed; d.x += d.drift; }
      if (d.y > innerHeight + 30) { d.y = -30; d.x = Math.random() * innerWidth; }
      if (p.precipitation.type === 'rain') {
        this.ctx.strokeStyle = `rgba(191,219,254,${d.alpha})`; this.ctx.lineWidth = 1.2;
        this.ctx.beginPath(); this.ctx.moveTo(d.x, d.y); this.ctx.lineTo(d.x + d.drift*4, d.y + d.len); this.ctx.stroke();
      } else {
        this.ctx.fillStyle = `rgba(255,255,255,${d.alpha})`;
        this.ctx.beginPath(); this.ctx.arc(d.x + Math.sin(this.frame*.02 + d.y)*8, d.y, Math.max(1.2, d.len/12), 0, Math.PI*2); this.ctx.fill();
      }
    }
  }

  private drawLightEffects(p: EnvironmentProfile) {
    const glow = this.ctx.createRadialGradient(innerWidth*.5, innerHeight*.12, 0, innerWidth*.5, innerHeight*.12, innerWidth*.9);
    glow.addColorStop(0, `rgba(255,255,255,${p.glow * .22})`);
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    this.ctx.fillStyle = glow; this.ctx.fillRect(0,0,innerWidth,innerHeight);
  }

  private drawLightning() {
    if (this.motionEnabled && Math.random() < .006) this.lightning = 5;
    if (this.lightning > 0) {
      this.ctx.fillStyle = `rgba(255,255,255,${this.lightning * .08})`;
      this.ctx.fillRect(0,0,innerWidth,innerHeight);
      const x = innerWidth * (.25 + Math.random()*.55);
      this.ctx.strokeStyle = `rgba(224,231,255,${this.lightning*.18})`; this.ctx.lineWidth = 2;
      this.ctx.beginPath(); this.ctx.moveTo(x, 0);
      let cx=x; for(let y=0;y<innerHeight*.55;y+=35){ cx += Math.random()*44-22; this.ctx.lineTo(cx,y); }
      this.ctx.stroke(); this.lightning--;
    }
  }

  private shootingStar() {
    const x = Math.random() * innerWidth * .65;
    const y = Math.random() * innerHeight * .32;
    const grad = this.ctx.createLinearGradient(x, y, x+180, y+70);
    grad.addColorStop(0, 'rgba(255,255,255,.9)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
    this.ctx.strokeStyle = grad; this.ctx.lineWidth = 2;
    this.ctx.beginPath(); this.ctx.moveTo(x, y); this.ctx.lineTo(x+180, y+70); this.ctx.stroke();
  }
}
