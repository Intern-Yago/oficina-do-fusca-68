import Phaser from 'phaser';
import { MUNDO } from '../art/oficina';
import { clima } from '../core/clima';
import { estado } from '../core/estado';
import { som } from '../core/som';
import { ui } from '../ui/ui';

const FOLGA = 60, X0 = MUNDO.rua, PRACA = 960;
const LUZES: [number, number, number][] = [[PRACA + 6, 142, 74], [PRACA + 206, 142, 74], [PRACA + 396, 142, 74], [744, 200, 40], [796, 60, 52], [906, 60, 52], [PRACA + 262, 60, 52], [PRACA + 372, 60, 52], [600, 224, 60], [606, 530, 54]];
/** Noite, chuva e o mecânico molhado. */
export class Tempo {
  /** 0 seco, 1 pingando. */
  molhado = 0;
  /** Pegada de barro que fica no piso da oficina. */
  pisou?: (x: number, y: number) => void;
  /** A cena cuida do mecânico atingido. Enquanto isso, a cor dele não é da chuva. */
  raioEm?: () => void; tostado = false; private azar = 0.35;
  private fora: Phaser.GameObjects.Rectangle; private dentro: Phaser.GameObjects.Rectangle; private luz: Phaser.GameObjects.Image[]; private pingos: Phaser.GameObjects.Graphics; private brilho: Phaser.GameObjects.Graphics;
  private relogio = 0; private passo = { x: 0, y: 0 }; private raio = 9; private encharcou = false; private choveu = clima.chove; private calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  constructor(private c: Phaser.Scene, private j: Phaser.GameObjects.Sprite) {
    const { w, h } = MUNDO;
    this.fora = c.add.rectangle(X0, -FOLGA, w - X0, h + FOLGA, 0x16204a).setOrigin(0).setDepth(880).setAlpha(0);
    this.dentro = c.add.rectangle(0, -FOLGA, X0, h + FOLGA, 0x2a1c30).setOrigin(0).setDepth(880).setAlpha(0);
    if (!c.textures.exists('halo')) { const k = document.createElement('canvas'); k.width = k.height = 64; const g = k.getContext('2d')!; [[30, 0.1], [23, 0.14], [15, 0.2], [8, 0.3]].forEach(([r, a]) => { g.fillStyle = `rgba(255,214,120,${a})`; g.beginPath(); g.arc(32, 32, r, 0, 7); g.fill(); }); c.textures.addCanvas('halo', k); }
    this.luz = LUZES.map(([x, y, r]) => c.add.image(x, y, 'halo').setDisplaySize(r * 2, r * 2).setBlendMode(Phaser.BlendModes.ADD).setDepth(881).setAlpha(0));
    this.pingos = c.add.graphics().setDepth(879); this.brilho = c.add.graphics().setDepth(-3.5);
    // Poças no chão da rua e da praça
    for (const [x, y, a] of [[660, 330, 30], [700, 90, 24], [860, 196, 40], [760, 430, 36], [930, 480, 30], [PRACA + 70, 216, 34], [PRACA + 220, 224, 40], [PRACA + 372, 300, 22], [PRACA + 96, 420, 24], [PRACA + 230, 520, 38], [630, 250, 18]]) this.brilho.fillStyle(0x7fa8bf, 0.75).fillEllipse(x, y, a, a * 0.34).fillStyle(0xc6dde6, 0.8).fillEllipse(x - a * 0.14, y - 1, a * 0.4, a * 0.1);
    this.brilho.setAlpha(clima.chove ? 1 : 0);
  }
  private aoArLivre(): boolean { return this.j.x > X0 - 2; }
  atualizar(dt: number, livre: boolean): void {
    // O relógio espera quem está lendo, consertando ou conversando
    if (livre) clima.passar(dt);
    this.relogio += dt; const { chuva: f, escuro: e } = clima, j = this.j, sai = this.aoArLivre();
    if (clima.chove !== this.choveu) { this.choveu = clima.chove; ui.aviso(clima.chove ? 'Começou a chover!' : 'A chuva passou.'); }
    this.fora.setAlpha(Math.max(e * 0.62, f * 0.24)); this.dentro.setAlpha(e * 0.2); this.luz.forEach((l, i) => l.setAlpha(e * (0.9 + Math.sin(this.relogio * 3 + i) * 0.04)));
    this.brilho.setAlpha(Math.max(0, Math.min(1, this.brilho.alpha + (f > 0.4 ? dt / 12 : -dt / 40))));
    som.chuva(f, !sai);
    this.chover(f);
    if (f > 0.8 && livre && (this.raio -= dt) <= 0) { this.raio = 18 + Math.random() * 30; if (!this.calmo) this.c.tweens.add({ targets: this.c.add.rectangle(X0, -FOLGA, MUNDO.w - X0, MUNDO.h + FOLGA, 0xe8f0ff, 0.4).setOrigin(0).setDepth(882), alpha: 0, duration: 420, onComplete: (_, [x]) => x.destroy() }); if (sai && !this.tostado && Math.random() < this.azar) { this.azar = 0.2; this.raioEm?.(); } else { if (sai) { this.azar += 0.2; if (Math.random() < 0.6) ui.aviso('Trovejou perto! Tempestade se espera dentro da oficina.'); } this.c.time.delayedCall(900 + Math.random() * 900, () => som.trovao()); } }
    this.molhar(dt, f, sai);
  }
  private chover(f: number): void {
    const g = this.pingos.clear(); if (f <= 0) return;
    const v = this.c.cameras.main.worldView, x0 = Math.max(X0, v.x), larg = v.right - x0; if (larg <= 0) return;
    const n = Math.round(f * larg * v.height / (this.calmo ? 2600 : 900)), t = this.calmo ? 0 : this.relogio;
    for (let i = 0; i < n; i++) {
      const s = Math.sin(i * 127.1) * 43758.5, a = s - Math.floor(s), q = Math.sin(i * 311.7) * 24634.6, b = q - Math.floor(q), k = (b + t * (1.5 + a * 0.5)) % 1, x = x0 + ((a * 1.37 + b) % 1) * larg, y = v.y + k * (v.height + 20) - 10;
      g.fillStyle(0xcfe4ee, 0.55).fillRect(Math.round(x - k * 14), Math.round(y), 1, 7);
      if (i % 3 === 0) { const c = (t * 2.4 + a) % 1, w = 2 + c * 5, m = Math.floor(t * 2.4 + a), px = x0 + ((a * 7.3 + m * 0.37) % 1) * larg, py = v.y + ((b * 5.1 + m * 0.61) % 1) * v.height; g.fillStyle(0xd8eef0, 0.7 * (1 - c)).fillRect(Math.round(px - w / 2), Math.round(py), Math.round(w), 1); }
    }
  }
  private molhar(dt: number, f: number, sai: boolean): void {
    const j = this.j, antes = this.molhado, abrigo = estado.sec('guarda').passo === 2 || estado.veste.casaco === 'capa';
    this.molhado = Math.max(0, Math.min(1, this.molhado + (sai && f > 0.2 && !abrigo ? (dt * f) / 6 : -dt / (sai ? 28 : 40))));
    if (this.molhado >= 1 && !this.encharcou) { this.encharcou = true; estado.contar('ensopado'); ui.aviso('Você ficou encharcado! Vai pingar pela oficina toda.'); } if (this.molhado < 0.3) this.encharcou = false;
    if (this.molhado !== antes && !this.tostado) { const k = this.molhado, c = Phaser.Display.Color.GetColor(255 - 95 * k, 255 - 62 * k, 255 - 22 * k); if (k > 0.02) j.setTint(c); else j.clearTint(); }
    if (this.molhado < 0.15 || !j.visible) { this.passo = { x: j.x, y: j.y }; return; }
    // Gotas caindo da roupa
    if (Math.random() < dt * 7 * this.molhado) { const x = j.x - 9 + Math.random() * 18, g = this.c.add.rectangle(x, j.y - 8 - Math.random() * 22, 1, 3, 0x9fd4ea).setDepth(j.y + 1); this.c.tweens.add({ targets: g, y: j.y, duration: 260, ease: 'Quad.easeIn', onComplete: () => g.destroy() }); }
    // Pegadas molhadas no piso seco, que secam devagar
    if (sai && f > 0.2) return; const d = Math.hypot(j.x - this.passo.x, j.y - this.passo.y); if (d < 11) return;
    const lado = Math.round((j.x + j.y) / 11) % 2 ? 3 : -3, deita = Math.abs(j.x - this.passo.x) > Math.abs(j.y - this.passo.y); this.passo = { x: j.x, y: j.y };
    if (!sai && estado.veste.pes !== 'botina' && Math.random() < 0.22) this.pisou?.(j.x, j.y);
    const p = this.c.add.ellipse(j.x + (deita ? 0 : lado), j.y - 1 + (deita ? lado * 0.6 : 0), deita ? 8 : 5, deita ? 4 : 6, 0x3f6a80, 0.25 + 0.4 * this.molhado).setDepth(-2.5); this.c.tweens.add({ targets: p, alpha: 0, scale: 0.6, delay: 5000, duration: 13000, onComplete: () => p.destroy() });
  }
}
