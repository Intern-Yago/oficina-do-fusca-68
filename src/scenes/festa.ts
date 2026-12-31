import Phaser from 'phaser';
import { Pincel } from '../art/pincel';
import { clima } from '../core/clima';
import { estado } from '../core/estado';
import { som } from '../core/som';
import { ui } from '../ui/ui';

/** A quadra vira pista: cx, cy é o meio dela. */
export const PISTA = { cx: 1225, cy: 508, w: 224, h: 104 } as const;
const CORES = [0xff5f7a, 0x5fc9ff, 0xffd34d, 0x7dff9a, 0xc58bff, 0xff9d4d], BATIDA = 60 / 116, ALTO = 418;
/** Bola de espelhos no fio. */
export function globo(): HTMLCanvasElement {
  const p = new Pincel(34, 34).circ('#5c5a63', 17, 17, 15).circ('#8b8e96', 16, 16, 13.5);
  for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) { const a = 4 + x * 4, b = 4 + y * 4; if (Math.hypot(a + 1.5 - 17, b + 1.5 - 17) < 13) p.ret(['#dfe5ea', '#9fd4ea', '#c3c8cc', '#f4d9ff', '#8b8e96', '#ffe9a0'][(x * 5 + y * 3) % 6], a, b, 3, 3); }
  return p.ret('#ffffff', 10, 8, 3, 3).pronto('#1d1519');
}
export function mesaBebidas(): HTMLCanvasElement {
  const p = new Pincel(48, 34).ret('#8e2f35', 2, 14, 44, 7, 1).ret('#6e2228', 2, 20, 44, 9).ret('#4a3226', 5, 29, 4, 4).ret('#4a3226', 39, 29, 4, 4);
  for (const [x, c] of [[6, '#2f6b4f'], [13, '#2f6b4f'], [20, '#7a4a2c'], [27, '#7a4a2c']] as [number, string][]) p.ret(c, x, 5, 4, 10, 1).ret(c, x + 1, 1, 2, 5).ret('#ffc629', x, 9, 4, 3);
  return p.ret('#d8eef0', 34, 9, 4, 6).ret('#d8eef0', 40, 9, 4, 6).ret('#f2f1e6', 2, 14, 44, 1).pronto('#1d1519');
}
interface Dancarino { x: number; y: number; im: Phaser.GameObjects.Sprite; caiu?: number }
/** Festa da noite: o globo desce quando o mecânico pisa na quadra e todo mundo dança. */
export class Festa {
  dancando = false; ativa = false; private bola: Phaser.GameObjects.Image; private fio: Phaser.GameObjects.Rectangle; private luzes: Phaser.GameObjects.Image[]; private piso: Phaser.GameObjects.Rectangle; readonly mesa: Phaser.GameObjects.Image;
  private t = 0; private desceu = 0; private noite = -1; /** Fim de festa: vai de 1 a 0 enquanto o globo sobe. */ private fim = 0; private tonto = 0; private quieto = 0; private calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  constructor(private c: Phaser.Scene, private j: Phaser.GameObjects.Sprite) {
    const nova = (f: () => HTMLCanvasElement) => { const k = `festa-${Phaser.Math.RND.uuid()}`; c.textures.addCanvas(k, f()); return k; };
    this.piso = c.add.rectangle(PISTA.cx, PISTA.cy, PISTA.w, PISTA.h, 0x2a1c50, 0.45).setDepth(-3).setVisible(false);
    this.fio = c.add.rectangle(PISTA.cx, 0, 1, 10, 0xc3c8cc).setOrigin(0.5, 1).setDepth(899).setVisible(false); this.bola = c.add.image(PISTA.cx, -40, nova(globo)).setDepth(900).setVisible(false);
    this.mesa = c.add.image(PISTA.cx - 142, PISTA.cy - 20, nova(mesaBebidas)).setOrigin(0.5, 1).setDepth(PISTA.cy - 20).setVisible(false);
    this.luzes = CORES.map((k) => c.add.image(0, 0, nova(foco)).setTint(k).setBlendMode(Phaser.BlendModes.ADD).setDepth(883).setVisible(false));
  }
  /** Decide se hoje tem festa: a primeira noite sempre tem, depois quase metade delas. */
  sortear(ja = true): boolean {
    const dia = clima.periodo === 'noite'; if (!dia) { this.noite = -1; this.acabar(ja); return false; }
    if (this.noite < 0) this.noite = !estado.progresso.festas || Math.random() < 0.45 ? 1 : 0;
    const vai = this.noite === 1 && !clima.chove; if (vai && !this.ativa) { this.sumir(); this.ativa = true; for (const x of [this.mesa, this.piso]) x.setVisible(true).setAlpha(1); } if (!vai) this.acabar(ja);
    return vai;
  }
  /** Acaba aos poucos: a música baixa, as luzes apagam e o globo sobe. */
  private acabar(ja: boolean): void {
    if (ja) { this.sumir(); return; } if (!this.ativa) return; this.ativa = false; this.dancando = false; this.quieto = 0; this.fim = 1;
    if (Math.hypot(this.j.x - PISTA.cx, this.j.y - PISTA.cy) < 330) ui.aviso(clima.chove ? 'Choveu na festa! O globo sobe e cada um corre para casa.' : 'Amanheceu. O globo sobe e a turma vai para casa.');
  }
  private sumir(): void { this.ativa = false; this.dancando = false; this.fim = 0; this.desceu = 0; for (const x of [this.bola, this.fio, this.mesa, this.piso, ...this.luzes]) x.setVisible(false); som.festa(0); }
  get dentro(): boolean { return Math.abs(this.j.x - PISTA.cx) < PISTA.w / 2 + 6 && Math.abs(this.j.y - PISTA.cy) < PISTA.h / 2 + 6; }
  /** Quadro do passo de dança: troca a cada meia batida. */
  passo(i: number): string { const n = Math.floor(this.t / (BATIDA / 2)) + i * 3, q = Math.floor(n / 8) % 4; return q === 2 ? `cocar-${n % 2}` : q === 3 && n % 8 < 4 ? `cima-${(n % 2) * 2 + 1}` : `baixo-${(n % 2) * 2 + 1}`; }
  pulo(i: number): number { return this.calmo ? 0 : Math.abs(Math.sin((this.t / BATIDA + i * 0.13) * Math.PI)) * 4; }
  dancar(g: Dancarino, i: number): void { g.im.setFrame(this.passo(i)).setFlipX((Math.floor(this.t / BATIDA) + i) % 4 > 1); g.im.y = g.y - this.pulo(i); }
  beber(q: 'cerveja' | 'guarana' | 'agua'): void {
    som.brilho(); this.estouro(this.j.x, this.j.y - 50, 'SAÚDE!');
    if (q === 'cerveja') { this.tonto = Math.min(80, this.tonto + 35); ui.aviso(this.tonto > 60 ? 'O chão está gentil, mas mexe. Que tal uma água agora?' : 'Um brinde! E hoje você não dirige mais.'); }
    else if (q === 'agua') { this.tonto = Math.max(0, this.tonto - 40); if (!this.tonto) this.j.setAngle(0); ui.aviso('Água gelada. O chão parou de balançar.'); } else ui.aviso('Guaraná bem gelado. Amanhã você acorda inteiro.');
  }
  private estouro(x: number, y: number, txt: string): void { const t = this.c.add.text(x, y, txt, { fontFamily: '"Jersey 10"', fontSize: '16px', color: '#ffc629', stroke: '#1d1519', strokeThickness: 4 }).setOrigin(0.5, 1).setResolution(3).setDepth(905); this.c.tweens.add({ targets: t, y: y - 26, alpha: 0, delay: 500, duration: 900, onComplete: () => t.destroy() }); }
  atualizar(dt: number, livre: boolean, parado: boolean): void {
    this.t += dt; const j = this.j;
    if (this.tonto > 0) { this.tonto = Math.max(0, this.tonto - dt); if (livre) j.setAngle(this.calmo || !this.tonto ? 0 : Math.sin(this.t * 2.3) * Math.min(7, this.tonto / 5)); }
    if (this.fim > 0) {
      this.fim = Math.max(0, this.fim - dt / (this.calmo ? 1 : 5)); if (!this.fim) { this.sumir(); return; }
      som.festa(j.x < 640 ? 0 : Math.max(0.05, 1 - Math.hypot(j.x - PISTA.cx, j.y - PISTA.cy) / 640) ** 2 * this.fim); for (const x of [this.mesa, this.piso]) x.setAlpha(Math.min(1, this.fim * 1.6)); if (this.desceu) this.pendurar(this.fim * this.fim * (3 - 2 * this.fim) * (1 - (1 - this.desceu) ** 3)); return;
    }
    if (!this.ativa) return;
    const d = Math.hypot(j.x - PISTA.cx, j.y - PISTA.cy); som.festa(j.x < 640 ? 0 : Math.max(0.05, 1 - d / 640) ** 2 * (this.desceu > 0 ? 1 : 0.55));
    // Parou na pista, o corpo dança sozinho
    this.quieto = parado && this.dentro && livre && this.desceu > 0 ? this.quieto + dt : 0; this.dancando = this.quieto > 0.7;
    if (!this.desceu && this.dentro && livre) { this.desceu = 0.001; estado.contar('festas'); this.bola.setVisible(true); this.fio.setVisible(true); ui.aviso('Olha o globo descendo! A festa começou de verdade.'); this.estouro(PISTA.cx, ALTO + 60, 'AÊÊÊ!'); som.certo(); }
    if (!this.desceu) return;
    this.desceu = Math.min(1, this.desceu + dt / (this.calmo ? 0.4 : 3.2)); this.pendurar(1 - (1 - this.desceu) ** 3);
  }
  /** Globo e luzes, de 0 (lá em cima, apagado) a 1. */
  private pendurar(k: number): void {
    const topo = this.c.cameras.main.worldView.y - 30, y = topo + (ALTO - topo) * k;
    this.bola.setPosition(PISTA.cx, y).setFlipX(!this.calmo && Math.floor(this.t * 3) % 2 === 0); this.fio.setPosition(PISTA.cx, y - 14).setSize(1, Math.max(1, y - topo + 20));
    this.luzes.forEach((l, i) => { const a = this.calmo ? i * 1.05 : this.t * 0.7 + i * 1.05, r = 0.55 + 0.4 * Math.sin(this.t * (this.calmo ? 0 : 0.35) + i * 2); l.setVisible(true).setAlpha(0.85 * k).setPosition(PISTA.cx + Math.cos(a) * PISTA.w * 0.5 * r, PISTA.cy + Math.sin(a) * PISTA.h * 0.46 * r); });
  }
}
function foco(): HTMLCanvasElement { const k = document.createElement('canvas'); k.width = 56; k.height = 26; const g = k.getContext('2d')!; [[1, 0.18], [0.75, 0.2], [0.5, 0.25]].forEach(([r, a]) => { g.fillStyle = `rgba(255,255,255,${a})`; g.beginPath(); g.ellipse(28, 13, 27 * r, 12 * r, 0, 0, 7); g.fill(); }); return k; }
