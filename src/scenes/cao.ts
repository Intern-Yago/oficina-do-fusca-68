import Phaser from 'phaser';
import { estado } from '../core/estado';
import { ui } from '../ui/ui';
type XY = { x: number; y: number };
/** Onde ele dorme. */
export const CANTO: XY = { x: 540, y: 372 };
interface Api { rota: (de: XY, ate: XY) => XY[]; porta: XY; bancada: XY }
/** O caramelo da oficina: dorme no canto, anda pelo rastro do dono e busca caixa leve. */
export class Cao {
  readonly im: Phaser.GameObjects.Image; private cama: Phaser.GameObjects.Image; private pote: Phaser.GameObjects.Image; private caixa: Phaser.GameObjects.Image;
  private rastro: XY[] = []; private modo: 'canto' | 'segue' | 'busca' | 'leva' = 'canto'; private quieto = 9; private t = 0;
  constructor(private c: Phaser.Scene, private j: Phaser.GameObjects.Sprite, private api: Api) {
    this.cama = c.add.image(CANTO.x, CANTO.y + 4, 'pet-cama').setOrigin(0.5, 1).setDepth(-1).setVisible(false); this.pote = c.add.image(CANTO.x + 30, CANTO.y + 2, 'pet-pote').setOrigin(0.5, 1).setDepth(CANTO.y - 1).setVisible(false);
    this.im = c.add.image(CANTO.x, CANTO.y, 'cao-2').setOrigin(0.5, 1).setVisible(false); this.caixa = c.add.image(0, 0, 'caixa').setOrigin(0.5, 1).setScale(0.5).setVisible(false);
  }
  /** Andando com o dono, ou seja, fora do canto. */
  get solto(): boolean { return this.modo !== 'canto'; }
  get ocupado(): boolean { return this.modo === 'busca' || this.modo === 'leva'; }
  latir(txt = 'Au!'): void { const { x, y } = this.im, k = this.c.add.text(x - 6, y - 34, txt, { fontFamily: '"Jersey 10", monospace', fontSize: '14px', color: '#ffc629', stroke: '#1d1519', strokeThickness: 3 }).setOrigin(0.5).setDepth(900); this.c.tweens.add({ targets: k, y: k.y - 14, alpha: 0, delay: 400, duration: 700, onComplete: () => k.destroy() }); }
  private mudar(m: Cao['modo'], ate: XY): void { if (this.modo === m) return; this.modo = m; this.rastro = this.api.rota(this.im, ate); this.quieto = 0; }
  atualizar(dt: number, livre: boolean): void {
    const e = estado.cao, im = this.im, j = this.j, P = estado.progresso.cao; this.t += dt; im.setVisible(e !== 'nao'); if (e === 'nao') return;
    if (livre) estado.cuidarSozinho();
    this.cama.setVisible(estado.temPet('cama')); this.pote.setVisible(estado.temPet('pote'));
    const leva = !!estado.trabalho?.pecas.some((p) => p.local === 'cao'), segue = e === 'casa' && estado.grauCao >= 1 && !P?.fica && j.visible && !estado.correria;
    if (leva) this.mudar('leva', this.api.bancada); else if (livre && estado.caixaLeve()) this.mudar('busca', this.api.porta); else this.mudar(segue ? 'segue' : 'canto', segue ? j : CANTO);
    const d = Math.hypot(j.x - im.x, j.y - im.y); let anda = false;
    if (this.modo === 'segue') {
      // Quem pula de lugar (cochilo, cena, guincho) leva o cachorro junto
      if (d > 420) { this.rastro = []; im.setPosition(j.x + 20, j.y + 4); }
      const u = this.rastro.at(-1) ?? im; if (Math.hypot(u.x - j.x, u.y - j.y) > 8) this.rastro.push({ x: j.x, y: j.y });
    }
    if (this.rastro.length && (this.modo !== 'segue' || d > 34)) {
      anda = true; let passo = (this.modo === 'segue' ? Phaser.Math.Clamp(d * 2.4, 70, 260) : 95) * dt;
      while (passo > 0 && this.rastro.length) { const p = this.rastro[0], dx = p.x - im.x, dy = p.y - im.y, k = Math.hypot(dx, dy); if (Math.abs(dx) > 0.5) im.setFlipX(dx > 0); if (k <= passo) { im.setPosition(p.x, p.y); this.rastro.shift(); passo -= k; } else { im.setPosition(im.x + (dx / k) * passo, im.y + (dy / k) * passo); passo = 0; } }
    }
    if (!this.rastro.length && this.modo === 'busca') { if (estado.mover('porta', 'cao')) this.latir(); }
    else if (!this.rastro.length && this.modo === 'leva') { estado.mover('cao', 'bancada'); this.latir(); ui.aviso(`${estado.nomeCao} deixou a caixa na bancada. Falta abrir e conferir a peça.`); }
    if (!this.rastro.length && this.modo === 'canto') im.setPosition(CANTO.x, CANTO.y);
    this.quieto = anda ? 0 : this.quieto + dt; const perto = d < 70, deita = !anda && (this.modo === 'canto' ? !perto : this.quieto > 7);
    im.setTexture(`${e !== 'casa' ? 'cao' : estado.temPet('bandana') ? 'caob' : 'caoc'}-${anda ? (Math.floor(this.t * 9) % 2 ? 3 : 0) : deita ? 2 : Math.floor(this.t * 6) % 2}`).setDepth(im.y);
    if (!anda && !deita) im.setFlipX(j.x > im.x);
    this.caixa.setVisible(leva).setPosition(im.x + (im.flipX ? 15 : -15), im.y - 8).setDepth(im.y + 1);
  }
}
