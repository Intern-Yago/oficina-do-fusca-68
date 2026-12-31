import Phaser from 'phaser';
import { MUNDO } from '../art/oficina';
import { estado } from '../core/estado';
import { som } from '../core/som';
import { COR_SUJEIRA, naManta, nivelSujeira, type Mancha, type TipoSujeira } from '../core/sujeira';
import { ui } from '../ui/ui';

export const LUGAR_RODO = { x: 38, y: 108 };
const ALCANCE = 19;
/** Manchas que ficam no piso da oficina e o rodo que limpa. */
export class Chao {
  naMao = false;
  private vistas: { m: Mancha; im: Phaser.GameObjects.Ellipse }[] = [];
  private parado: Phaser.GameObjects.Image; private rodo: Phaser.GameObjects.Image; private balanco = 0; private antes = { x: 0, y: 0 }; private esfregou = 0; private aviso = 0;
  constructor(private c: Phaser.Scene, private j: Phaser.GameObjects.Sprite) {
    this.parado = c.add.image(LUGAR_RODO.x, LUGAR_RODO.y - 4, 'rodo-balde').setOrigin(0.5, 1).setDepth(LUGAR_RODO.y - 6);
    this.rodo = c.add.image(0, 0, 'rodo').setOrigin(0.5, 0.94).setVisible(false);
    for (const m of estado.sujeira) this.desenhar(m);
    this.aviso = nivelSujeira(estado.sujeira);
  }
  dentro(x: number, y: number): boolean { return x > 8 && x < MUNDO.rua - 14 && y > MUNDO.parede + 14 && y < MUNDO.oficina - 10; }
  private desenhar(m: Mancha): void {
    const [cor, a] = COR_SUJEIRA[m[0]], im = this.c.add.ellipse(m[1], m[2], m[3], m[4], cor, a).setDepth(-3);
    this.vistas.push({ m, im });
  }
  marcar(tipo: TipoSujeira, x: number, y: number, w: number, h: number): void {
    if (tipo === 'oleo' && estado.itens.includes('absorvente') && naManta(x, y)) return;
    const m: Mancha = [tipo, Math.round(x), Math.round(y), Math.round(w), Math.round(h * 10) / 10];
    for (const velha of estado.sujar(m)) { const i = this.vistas.findIndex((v) => v.m === velha); if (i >= 0) { this.vistas[i].im.destroy(); this.vistas.splice(i, 1); } }
    this.desenhar(m);
    const n = nivelSujeira(estado.sujeira);
    if (n > this.aviso) ui.aviso(n === 2 ? 'O chão está imundo! Os clientes vão reclamar no site.' : 'O chão está ficando sujo. Tem um rodo ao lado do quadro.');
    this.aviso = n;
  }
  /** Pingos que sobram embaixo do carro depois de um serviço que abriu o óleo. */
  respingar(x: number, w: number, y: number): void {
    for (let i = 0; i < 4; i++) this.marcar('oleo', x + 20 + Math.random() * (w - 40), y - 2 + Math.random() * 12, 7 + Math.random() * 8, 3 + Math.random() * 2);
  }
  /** Uma mancha para o aprendiz limpar. Com carro na oficina, ele fica fora do box. */
  sujo(): Mancha | undefined { const b = MUNDO.box, box = (x: number, y: number): boolean => x > b.x - 36 && x < b.x + 212 && y > b.y - 90 && y < b.y + 40; return this.vistas.find(({ m }) => this.dentro(m[1], m[2]) && m[2] > 130 && !(estado.trabalho && box(m[1], m[2])))?.m; }
  apagar(m: Mancha): void { const i = this.vistas.findIndex((v) => v.m === m); if (i < 0) return; const [v] = this.vistas.splice(i, 1); estado.limpar(m); this.aviso = nivelSujeira(estado.sujeira); this.c.tweens.add({ targets: v.im, alpha: 0, scaleX: 1.5, duration: 400, onComplete: () => v.im.destroy() }); }
  usar(): void {
    this.naMao = !this.naMao; som.ferramenta(); this.parado.setTexture(this.naMao ? 'balde' : 'rodo-balde');
    if (this.naMao) ui.aviso(estado.sujeira.length ? 'Ande por cima das manchas para limpar.' : 'O chão já está limpo. Que orgulho!');
  }
  atualizar(dt: number, livre: boolean, dir: string): void {
    if (this.naMao && (estado.carregando() || this.j.x > MUNDO.rua)) { this.usar(); ui.aviso('Você guardou o rodo.'); }
    this.rodo.setVisible(this.naMao && this.j.visible && livre); if (!this.naMao) return;
    const j = this.j as Phaser.GameObjects.Sprite, d = Math.hypot(j.x - this.antes.x, j.y - this.antes.y), anda = d > 0.2; this.antes = { x: j.x, y: j.y };
    if (anda) this.balanco += dt * 9;
    const lado = dir === 'lado' ? (j.flipX ? 14 : -14) : 9, x = j.x + lado + Math.sin(this.balanco) * 4, y = j.y + (dir === 'cima' ? -7 : 4);
    this.rodo.setPosition(x, y).setDepth(dir === 'cima' ? j.y - 1 : j.y + 1).setAngle(Math.sin(this.balanco) * 7);
    if (!anda || !livre) return;
    this.esfregou -= dt; let limpou = 0;
    this.vistas = this.vistas.filter((v) => { if (Math.hypot(v.m[1] - x, (v.m[2] - y) * 1.2) > ALCANCE) return true; limpou++; estado.limpar(v.m); this.c.tweens.add({ targets: v.im, alpha: 0, scaleX: 1.5, duration: 260, onComplete: () => v.im.destroy() }); return false; });
    if (!limpou) return;
    if (this.esfregou <= 0) { this.esfregou = 0.16; som.esfrega(); }
    const b = this.c.add.circle(x, y - 2, 2, 0xe4f6fb, 0.9).setDepth(j.y + 2); this.c.tweens.add({ targets: b, y: y - 14, alpha: 0, duration: 420, onComplete: () => b.destroy() });
    this.aviso = nivelSujeira(estado.sujeira);
    if (!estado.sujeira.length) { som.brilho(); estado.contar('faxinas'); ui.aviso('Chão limpo, brilhando! Agora sim dá para receber cliente.'); }
  }
}
