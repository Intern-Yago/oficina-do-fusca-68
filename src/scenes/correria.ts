import Phaser from 'phaser';
import { biela, extintor, folhas, rodaSolta } from '../art/correrias';
import { desenharFusca } from '../art/fusca';
import { clima } from '../core/clima';
import { estado } from '../core/estado';
import { som } from '../core/som';
import { barulho, CORRERIAS, DIANTE_DO_FOGO, prazoFogo, sonoEm, velRoda, type CorreriaId, type Sono } from '../data/correrias';
import type { Cliente } from '../missions/types';
import { ui } from '../ui/ui';
import type { AlvoPraca } from './praca';

type XY = [number, number];
interface Api { /** Distância a pé entre dois pontos, desviando do que é sólido. */ caminho: (de: XY, ate: XY) => number; /** Fôlego cheio, roupa seca e rua vazia. */ preparar: () => void; livre: () => boolean }
export const EXTINTOR: XY = [391, 72], FOGO: XY = [1150, 622], TRASEIRA: XY = [FOGO[0] + 164, FOGO[1] + 6];
const GOL: XY = [1330, 504], PERCURSO: XY[] = [[655, 250], [690, 330], [745, 430], [870, 440], [960, 385], [1060, 420], [1100, 500], GOL];
const CAMAS: XY[] = [[850, 430], [1230, 610], [1110, 455], [1405, 420], [850, 200]];

/** As missões que precisam de perna ou de silêncio. O que é conta fica em `data/correrias.ts`. */
export class Correria {
  /** O relógio só começa no primeiro passo do jogador. */
  private largou = false; private resta = 0; private total = 1; private t = 0; private barra: Phaser.GameObjects.Graphics;
  private ext: Phaser.GameObjects.Image; private carro: Phaser.GameObjects.Image; private sombraCarro: Phaser.GameObjects.Ellipse; private roda: Phaser.GameObjects.Image; private gata: Phaser.GameObjects.Image; private folhas: Phaser.GameObjects.Image[] = [];
  private curva = new Phaser.Curves.Spline(PERCURSO.map(([x, y]) => new Phaser.Math.Vector2(x, y))); private andou = 0;
  private cama = 0; private ruido = 0; private fugindo = false; private limpo = true; private chama = 1; private jato = false; private ocioso = 0;

  constructor(private c: Phaser.Scene, private j: Phaser.Physics.Arcade.Sprite, private api: Api) {
    const tex: Record<string, () => HTMLCanvasElement> = { extintor, 'roda-solta': rodaSolta, 'biela-dorme': () => biela('dorme'), 'biela-orelha': () => biela('orelha'), 'biela-olha': () => biela('olha'), folhas, 'fusca-fogo': () => desenharFusca({ cor: '#d9b45a' }) };
    for (const [k, f] of Object.entries(tex)) if (!c.textures.exists(k)) c.textures.addCanvas(k, f());
    const im = (k: string): Phaser.GameObjects.Image => c.add.image(0, 0, k).setOrigin(0.5, 1).setVisible(false);
    this.ext = c.add.image(...EXTINTOR, 'extintor').setOrigin(0.5, 1).setDepth(-4);
    this.carro = c.add.image(...FOGO, 'fusca-fogo').setOrigin(0, 0.97).setDepth(FOGO[1] - 4).setVisible(false); this.sombraCarro = c.add.ellipse(FOGO[0] + 83, FOGO[1], 158, 14, 0x1d1519, 0.4).setDepth(-2).setVisible(false);
    this.roda = im('roda-solta').setOrigin(0.5); this.gata = im('biela-dorme'); this.barra = c.add.graphics().setDepth(904);
    const lata = c.add.rectangle(FOGO[0] + 80, FOGO[1] - 12, 150, 22).setVisible(false); c.physics.add.existing(lata, true); c.physics.add.collider(j, lata, undefined, () => this.carro.visible);
  }
  get ativa(): CorreriaId | null { return estado.correria?.id ?? null; }
  /** O ponto fica embaixo do Fusca que está pegando fogo. */
  noFogo(x: number, y: number): boolean { return this.carro.visible && x > FOGO[0] - 4 && x < FOGO[0] + 160 && y > FOGO[1] - 26 && y < FOGO[1] + 3; }

  // ---------- começo e fim ----------
  private pessoa(id: CorreriaId): Cliente { const n = CORRERIAS[id].quem, r = ui.rosto(n); return { nome: n, camisa: r.camisa, calca: '#38405a', pele: r.pele, cabelo: r.cabelo, vestido: !!r.vestido, corCarro: '', falas: [], despedida: '' }; }
  chamar(id: CorreriaId): void {
    const k = CORRERIAS[id], p = this.pessoa(id), ops = (dica: boolean): { t: string; f: () => void }[] => [{ t: k.aceita, f: () => this.comecar(id) }, ...(dica ? [{ t: 'Qual é o segredo?', f: () => ui.conversa(p, [`> ${k.dica}`], undefined, ops(false)) }] : []), { t: 'Agora não posso', f: () => { ui.aviso('Alguém vai cuidar disso. Se quiser tentar, está no quadro de missões.'); } }];
    ui.conversa(p, k.chama, undefined, ops(true));
  }
  comecar(id: CorreriaId): void {
    if (!estado.podeCorreria().ok) return;
    this.limpar(); this.limpo = true; this.t = 0; this.api.preparar(); estado.correria = { id, passo: 0 }; estado.mudou(); som.pista();
    if (id === 'fogo') { this.chama = 0.55; this.carro.setVisible(true); this.sombraCarro.setVisible(true); if (this.noFogo(this.j.x, this.j.y)) this.j.setPosition(FOGO[0] - 20, FOGO[1] + 20); this.prazo(prazoFogo(this.api.caminho([this.j.x, this.j.y], [EXTINTOR[0], 116]) + this.api.caminho([EXTINTOR[0], 116], TRASEIRA))); }
    if (id === 'roda') { this.andou = 0; this.c.cameras.main.fadeIn(350, 29, 21, 25); this.j.setPosition(555, 238); this.roda.setVisible(true).setPosition(...PERCURSO[0]); this.prazo(0); }
    if (id === 'gata') { this.cama = Math.floor(Math.random() * CAMAS.length); this.deitar(); ui.botaoAgachar(true); this.prazo(0); }
    ui.aviso(CORRERIAS[id].passos[0]);
  }
  private prazo(s: number): void { this.resta = this.total = s; this.largou = false; }
  private limpar(): void {
    for (const x of [this.carro, this.sombraCarro, this.roda, this.gata]) x.setVisible(false); this.c.tweens.killTweensOf([this.roda, this.gata]); this.folhas.forEach((f) => f.destroy()); this.folhas = []; this.ext.setPosition(...EXTINTOR).setDepth(-4).setAngle(0); this.barra.clear(); this.jato = this.fugindo = false; this.ruido = 0; ui.botaoAgachar(false);
  }
  private acabar(id: CorreriaId, ok: boolean): void {
    const k = CORRERIAS[id], p = this.pessoa(id), limpo = this.limpo; estado.correria = null; this.limpar(); estado.mudou();
    if (!ok) { som.erro(); ui.conversa(p, k.falhou, undefined, [{ t: 'Tentar de novo', f: () => this.comecar(id) }, ...(id === 'fogo' ? [{ t: 'Trazer o carro para a oficina', f: () => estado.trazerQueimado() }] : []), { t: 'Fica para outra vez', f: () => ui.lembrar(k.nome, k.fica) }]); return; }
    som.certo(); ui.conversa(p, k.fim, () => { const v = estado.terminarCorreria(id, limpo); som.dinheiro(); ui.lembrar(`${k.nome}: R$ ${v}`, k.fica); });
  }
  private falhar(): void { this.acabar(this.ativa!, false); }

  // ---------- fogo ----------
  private pegarExtintor(): void { estado.correria = { id: 'fogo', passo: 1 }; estado.mudou(); som.caixa(); ui.aviso(CORRERIAS.fogo.passos[1]); }
  /** Chegou a tempo: o relógio para e entra a cabeça. */
  private diante(i = 0): void {
    const q = DIANTE_DO_FOGO[i], p = this.pessoa('fogo'); if (!q) { this.apagar(); return; }
    this.resta = Infinity; ui.conversa(p, [q.p], undefined, q.ops.map((o) => ({ t: o.t, f: () => { if (!o.ok) { this.limpo = false; som.erro(); } else som.clique(); ui.conversa(p, [`> ${o.diz}`], () => this.diante(o.ok ? i + 1 : i)); } })));
  }
  private apagar(): void {
    this.jato = true; ui.travado = true; this.j.setVelocity(0, 0).setPosition(TRASEIRA[0] + 20, TRASEIRA[1] + 2).setFlipX(false);
    this.c.tweens.add({ targets: this, chama: 0, duration: 1900, onComplete: () => { ui.travado = false; this.acabar('fogo', true); } });
  }

  // ---------- gata ----------
  private deitar(): void {
    const [x, y] = CAMAS[this.cama]; this.t = 0; this.ruido = 0; this.fugindo = false; this.gata.setPosition(x, y).setDepth(y).setVisible(true); this.folhas.forEach((f) => f.destroy());
    this.folhas = ([[-52, 14], [48, -12], [6, 50]] as XY[]).map(([dx, dy]) => this.c.add.image(x + dx, y + dy, 'folhas').setDepth(-2));
  }
  private fugir(): void {
    this.fugindo = true; this.limpo = false; som.miado(); this.gata.setTexture('biela-olha'); ui.aviso('Acordou! Ela pegou a chave e mudou de cama.');
    this.cama = (this.cama + 1 + Math.floor(Math.random() * (CAMAS.length - 1))) % CAMAS.length; const [x, y] = CAMAS[this.cama], d = Math.hypot(x - this.gata.x, y - this.gata.y);
    this.gata.setFlipX(x > this.gata.x); this.c.tweens.add({ targets: this.gata, x, y, duration: d * 2.6, onComplete: () => { this.gata.setFlipX(false); this.deitar(); } });
  }

  alvos(): AlvoPraca[] {
    const g = this.gata, z = { x: 0, y: 0, w: 40, h: 30 };
    return [
      { id: 'extintor', x: EXTINTOR[0], y: 112, raio: 34, rotulo: () => (this.ativa === 'fogo' ? 'Pegar o extintor' : 'Extintor'), ativo: () => estado.correria?.passo !== 1, faz: () => (this.ativa === 'fogo' ? this.pegarExtintor() : ui.aviso('Extintor na validade e na altura da mão. Confira o ponteiro: tem que estar no verde.')), zona: { x: EXTINTOR[0] - 10, y: EXTINTOR[1] - 30, w: 20, h: 32 } },
      { id: 'fogo', x: TRASEIRA[0], y: TRASEIRA[1], raio: 48, rotulo: () => 'Apagar o fogo', ativo: () => this.ativa === 'fogo' && estado.correria?.passo === 1 && !this.jato, faz: () => this.diante(), zona: { x: FOGO[0], y: FOGO[1] - 62, w: 170, h: 66 } },
      { id: 'biela', get x() { return g.visible ? g.x : -999; }, get y() { return g.y; }, raio: 30, rotulo: () => 'Pegar a chave 10', ativo: () => this.ativa === 'gata' && !this.fugindo, faz: () => this.acabar('gata', true), get zona() { z.x = g.visible ? g.x - 20 : -999; z.y = g.y - 26; return z; } },
    ];
  }

  // ---------- a cada quadro ----------
  /** Entre um cliente e outro, de vez em quando alguém chama. */
  private talvez(dt: number): void {
    const id = !clima.chove && this.api.livre() && !ui.ocupado() ? estado.proximaCorreria() : null; this.ocioso = id ? this.ocioso + dt : 0;
    if (id && this.ocioso > 9) { this.ocioso = 0; estado.chamouCorreria(); this.chamar(id); }
  }
  atualizar(dt: number, agachado: boolean): void {
    const id = this.ativa, g = this.barra.clear(), j = this.j; if (!id) { this.talvez(dt); return; }
    if (estado.trabalho) { estado.correria = null; this.limpar(); return; }
    const corre = !ui.ocupado(), alvo: XY = id === 'fogo' ? (estado.correria!.passo ? TRASEIRA : [EXTINTOR[0], 100]) : id === 'roda' ? [this.roda.x, this.roda.y] : [this.gata.x, this.gata.y];
    this.t += corre || this.jato ? dt : 0;
    if (id === 'fogo') this.fogo(g, dt, corre);
    if (id === 'roda' && corre) {
      const L = this.curva.getLength(); this.andou += velRoda(this.t) * dt; const u = Math.min(1, this.andou / L), p = this.curva.getPointAt(u), pulo = Math.abs(Math.sin(this.t * 7)) * (velRoda(this.t) > 150 ? 5 : 2);
      this.roda.setPosition(p.x, p.y - 11 - pulo).setDepth(p.y).setAngle(this.andou * 5); g.fillStyle(0x1d1519, 0.35).fillEllipse(p.x, p.y, 20, 6);
      if (Math.random() < dt * 9) { const f = this.c.add.rectangle(p.x - 8, p.y - 2, 3, 3, 0xd8d4cc, 0.7).setDepth(p.y - 1); this.c.tweens.add({ targets: f, y: f.y - 9, alpha: 0, duration: 420, onComplete: () => f.destroy() }); }
      if (Math.hypot(p.x - j.x, p.y - j.y) < 22) { this.acabar('roda', true); return; } if (u >= 1) { this.falhar(); return; }
    }
    if (id === 'gata' && !this.fugindo) {
      const s: Sono = sonoEm(this.t), v = (j.body as Phaser.Physics.Arcade.Body).velocity.length(), perto = Math.hypot(j.x - this.gata.x, j.y - this.gata.y) < 200, folha = this.folhas.some((f) => Math.abs(f.x - j.x) < 22 && Math.abs(f.y - j.y) < 13);
      this.gata.setTexture(`biela-${s}`); this.ruido = Math.max(0, this.ruido + (corre ? barulho(v, s, folha, perto) : 0) * dt);
      if (folha && v > 8 && Math.random() < dt * 7) som.folha();
      const x = this.gata.x, y = this.gata.y - 32; if (perto) g.fillStyle(0x1d1519).fillRect(x - 17, y, 34, 6).fillStyle(this.ruido > 0.6 ? 0xc2272d : 0xffc629).fillRect(x - 16, y + 1, 32 * Math.min(1, this.ruido), 4);
      if (s === 'dorme') { const f = (this.t % 1.5) / 1.5, zx = x + 8 + f * 8, zy = y - 4 - f * 12; g.lineStyle(1.5, 0xf2f1e6, 1 - f).strokePoints([{ x: zx, y: zy }, { x: zx + 5, y: zy }, { x: zx, y: zy + 5 }, { x: zx + 5, y: zy + 5 }]); } else g.fillStyle(s === 'olha' ? 0xc2272d : 0xffc629).fillRect(x - 1, y - 12, 3, 6).fillRect(x - 1, y - 4, 3, 2);
      if (this.ruido >= 1) this.fugir();
    }
    // Longe demais para ver: uma seta em volta do boneco aponta o caminho.
    const dx = alvo[0] - j.x, dy = alvo[1] - j.y, d = Math.hypot(dx, dy); if (corre && d > 110) { const a = Math.atan2(dy, dx), cx = j.x + Math.cos(a) * 34, cy = j.y - 20 + Math.sin(a) * 34, pt = (r: number, o: number) => ({ x: cx + Math.cos(a + o) * r, y: cy + Math.sin(a + o) * r }); g.fillStyle(0x1d1519).fillPoints([pt(11, 0), pt(9, 2.4), pt(9, -2.4)], true).fillStyle(0xffc629).fillPoints([pt(8, 0), pt(6, 2.4), pt(6, -2.4)], true); }
    ui.correria(id === 'fogo' && Number.isFinite(this.resta) ? { t: `Fogo crescendo: ${Math.ceil(this.resta)} s`, k: this.resta / this.total } : id === 'roda' ? { t: 'Até o gol', k: 1 - Math.min(1, this.andou / this.curva.getLength()) } : id === 'gata' ? { t: agachado ? 'De mansinho' : 'Agache para não fazer barulho', k: 1 - Math.min(1, this.ruido) } : null);
  }
  private fogo(g: Phaser.GameObjects.Graphics, dt: number, corre: boolean): void {
    const leva = estado.correria!.passo === 1, j = this.j; if (leva) this.ext.setPosition(j.x + (j.flipX ? 13 : -13), j.y - 5).setDepth(j.y + 1);
    if (corre && (j.body as Phaser.Physics.Arcade.Body).velocity.length() > 5) this.largou = true;
    if (corre && this.largou && Number.isFinite(this.resta)) { this.resta -= dt; this.chama = 0.55 + 0.45 * (1 - this.resta / this.total); if (this.resta <= 0) { this.falhar(); return; } }
    const x = FOGO[0] + 146, y = FOGO[1] - 26, k = this.chama, q = this.t;
    for (let i = 0; i < 12; i++) { const f = (q * 0.6 + i / 12) % 1, l = 5 + f * 13; g.fillStyle(this.jato ? 0xe8e6df : 0x4a4650, 0.65 * (1 - f) * Math.min(1, k + 0.25)).fillCircle(x + Math.sin(i * 7 + q * 2) * 8 + f * 16, y - f * 78 * k, l); }
    for (let i = 0; i < 7; i++) { const h = (12 + Math.sin(q * 13 + i * 2.1) * 6) * k * (i % 2 ? 1.25 : 0.85), px = x - 12 + i * 4; if (h < 1.5) continue; g.fillStyle(0xe2574d).fillRect(px - 2, y + 4 - h, 5, h + 2).fillStyle(0xffa030).fillRect(px - 1, y + 5 - h * 0.7, 3, h * 0.7).fillStyle(0xffe9a0).fillRect(px, y + 5 - h * 0.35, 1, h * 0.35); }
    if (this.jato) for (let i = 0; i < 16; i++) { const f = (q * 2.6 + i / 16) % 1; g.fillStyle(0xf4f3ec, 0.9 * (1 - f * 0.6)).fillCircle(j.x - 16 - f * (j.x - 16 - x), j.y - 18 + f * (y - j.y + 18) + Math.sin(i * 5) * f * 7, 2 + f * 5); }
  }
}
