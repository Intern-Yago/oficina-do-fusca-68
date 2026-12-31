import Phaser from 'phaser';
import { clima } from '../core/clima';
import { estado } from '../core/estado';
import type { Mancha } from '../core/sujeira';
import type { Visual } from '../art/personagens';
import { APRENDIZ } from '../data/aprendiz';
import { texturaPessoa } from './BootScene';
import type { Chao } from './chao';
type XY = { x: number; y: number };
/** Lugares onde ele para: olhando as ferramentas, a estante, os pneus e o carro no box. */
const POSTOS: (XY & { lado: string })[] = [{ x: 330, y: 132, lado: 'cima' }, { x: 206, y: 132, lado: 'cima' }, { x: 500, y: 330, lado: 'cima' }, { x: 300, y: 338, lado: 'cima' }, { x: 440, y: 350, lado: 'baixo' }];
/** O Rafa de aprendiz: anda pela oficina, olha o serviço e varre uma mancha de vez em quando. De noite ele vai para casa. */
export class Aprendiz {
  readonly im: Phaser.GameObjects.Sprite; private vassoura: Phaser.GameObjects.Image; private sinal: Phaser.GameObjects.Image; private sombra: Phaser.GameObjects.Ellipse;
  private rastro: XY[] = []; private espera = 2; private t = 0; private lado = 'baixo'; private mancha?: Mancha; private varre = 0; private folga = 12; private indo = false; private n = 0;
  constructor(private c: Phaser.Scene, private chao: Chao, private rota: (de: XY, ate: XY) => XY[], v: Visual) {
    texturaPessoa(c, 'aprendiz', { camisa: v.camisa, calca: v.calca, pele: v.pele, cabelo: v.cabelo });
    this.sombra = c.add.ellipse(0, 0, 20, 7, 0x1d1519, 0.3).setDepth(-1).setVisible(false); this.im = c.add.sprite(POSTOS[0].x, POSTOS[0].y, 'aprendiz', 'baixo-0').setOrigin(0.5, 0.94).setVisible(false);
    this.vassoura = c.add.image(0, 0, 'rodo').setOrigin(0.5, 0.94).setVisible(false); this.sinal = c.add.image(0, 0, 'pedido').setOrigin(0.5, 1).setDepth(902).setVisible(false);
  }
  /** Está na oficina agora. Quando ele é o cliente, não aparece duas vezes. */
  get presente(): boolean { return estado.aprendiz && clima.periodo !== 'noite' && estado.trabalho?.os.cliente.nome !== APRENDIZ && !estado.espera.some((o) => o.cliente.nome === APRENDIZ); }
  chegar(de: XY): void { this.im.setPosition(de.x, de.y); this.rastro = []; this.espera = 1; }
  despedir(ate: XY): void { this.indo = true; this.mancha = undefined; this.varre = 0; this.rastro = [...this.rota(this.im, ate), ate]; }
  atualizar(dt: number, livre: boolean, j: XY): void {
    const im = this.im, ve = this.presente || this.indo; this.t += dt; im.setVisible(ve); this.sombra.setVisible(ve).setPosition(im.x, im.y);
    this.sinal.setVisible(this.presente && livre && estado.temAula).setPosition(im.x, im.y - 52 + Math.sin(this.t * 4) * 2); this.vassoura.setVisible(ve && this.varre > 0); if (!ve) return;
    this.folga -= dt; let anda = false;
    // Conversando ou com você do lado, ele para e olha
    const perto = !this.indo && Math.hypot(j.x - im.x, j.y - im.y) < 34; if (!livre && !this.indo) { im.setFrame('baixo-0').setFlipX(false); return; }
    if (this.rastro.length && !perto) {
      anda = true; let passo = 62 * dt;
      while (passo > 0 && this.rastro.length) { const p = this.rastro[0], dx = p.x - im.x, dy = p.y - im.y, d = Math.hypot(dx, dy); if (d > 0.5) { this.lado = Math.abs(dx) > Math.abs(dy) ? 'lado' : dy < 0 ? 'cima' : 'baixo'; im.setFlipX(this.lado === 'lado' && dx > 0); } if (d <= passo) { im.setPosition(p.x, p.y); this.rastro.shift(); passo -= d; } else { im.setPosition(im.x + (dx / d) * passo, im.y + (dy / d) * passo); passo = 0; } }
      if (!this.rastro.length) { if (this.indo) { this.indo = false; im.setVisible(false); this.sombra.setVisible(false); return; } if (this.mancha) this.varre = 2.2; else { this.lado = POSTOS[this.n].lado; im.setFlipX(false); this.espera = 6 + Math.random() * 8; } }
    } else if (this.varre > 0) {
      this.varre -= dt; this.vassoura.setPosition(im.x + 9 + Math.sin(this.t * 9) * 5, im.y + 3).setDepth(im.y + 1).setAngle(Math.sin(this.t * 9) * 8); this.lado = 'baixo';
      if (this.varre <= 0) { if (this.mancha) this.chao.apagar(this.mancha); this.mancha = undefined; this.folga = 22; this.espera = 2; }
    } else if (!perto && (this.espera -= dt) <= 0) {
      this.mancha = this.folga <= 0 ? this.chao.sujo() : undefined; const m = this.mancha;
      if (m) this.rastro = this.rota(im, { x: m[1] - 8, y: m[2] - 2 }); else { this.n = (this.n + 1 + Math.floor(Math.random() * (POSTOS.length - 1))) % POSTOS.length; this.rastro = this.rota(im, POSTOS[this.n]); }
      if (!this.rastro.length) { this.mancha = undefined; this.espera = 3; }
    }
    im.setFrame(`${perto && !anda && !(this.varre > 0) ? 'baixo' : this.lado}-${anda ? Math.floor(this.t * 8) % 4 : 0}`).setDepth(im.y);
  }
}
