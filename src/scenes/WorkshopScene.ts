import Phaser from 'phaser';
import { FUSCA } from '../art/fusca';
import { MUNDO } from '../art/oficina';
import { usaVestido } from '../art/personagens';
import { Grade, type Ret } from '../core/caminho';
import { estado } from '../core/estado';
import { carro as vivo } from '../core/carro';
import { LUZ_PERFIL, perfil } from '../art/estacoes';
import { som } from '../core/som';
import { FALA_CENA, type Cena } from '../core/cenas';
import { carroRua, CORES_RUA, MODELOS } from '../art/transito';
import { roteiroDa } from './encenar';
import type { Estacao } from '../missions/types';
import { ui } from '../ui/ui';
import { texturaFusca, texturaPessoa } from './BootScene';

const BOX = MUNDO.box;
const FOLGA = 28; // parede extra no alto, para o HUD não cobrir o quadro e o letreiro
const MOVEIS: [string, number, number][] = [ // chave, x esquerdo, y da base
  ['loja', 112, 112], ['estante', 184, 112], ['compressor', 250, 110], ['ferramentas', 306, 112], ['tambor', 356, 108],
  ['bancada', 400, 114], ['pneus', 550, 128], ['sofa', 18, 352], ['planta', 108, 354],
];
const TAPETE = { x: 566, y: 346 }, ESPERA = { x: 372, y: 318 }, SOFA = { x: 60, y: 366 };
const PONTOS_CARRO: [Estacao, number, string][] = [
  ['frente', -7, 'Frente'], ['rodas', 26, 'Rodas'], ['painel', 54, 'Painel'], ['porta', 74, 'Porta'], ['cambio', 92, 'Câmbio'], ['bateria', 111, 'Bateria'], ['pintura', 134, 'Pintura'], ['motor', 172, 'Motor'],
];
interface Alvo { id: string; x: number; y: number; raio: number; rotulo: () => string; ativo: () => boolean; faz: () => void; zona?: Ret }

export class WorkshopScene extends Phaser.Scene {
  private jogador!: Phaser.Physics.Arcade.Sprite;
  private carga!: Phaser.GameObjects.Image;
  private sombra!: Phaser.GameObjects.Ellipse;
  private carro!: Phaser.GameObjects.Image;
  private luzes!: Phaser.GameObjects.Graphics;
  private sombraCarro!: Phaser.GameObjects.Ellipse;
  private corpoCarro!: Phaser.GameObjects.Rectangle;
  private cliente!: Phaser.GameObjects.Sprite;
  private entrega!: Phaser.GameObjects.Image;
  private fumaca!: Phaser.GameObjects.Particles.ParticleEmitter;
  private marcas: Phaser.GameObjects.Arc[] = [];
  private alvos: Alvo[] = [];
  private obstaculos: Ret[] = [];
  private grade!: Grade;
  private rota: { x: number; y: number }[] = [];
  private aoChegar: Alvo | null = null;
  private dir = 'baixo';
  private relogioPasso = 0;
  private parado = 0;
  private barra!: Phaser.GameObjects.Graphics;
  private folego = 1;
  private cansado = false;
  private achatado = false;
  /** Cena curta em andamento: quem manda no boneco é o roteiro. */
  private encenando = false;
  private erguido = 0;
  /** Segundos arfando depois de gastar todo o fôlego. */
  private arfa = 0;
  private transito: { im: Phaser.GameObjects.Image; desce: boolean; vel: number; buzinou: boolean; soou: boolean }[] = [];
  private proximoCarro = 2500;
  private levantando = false;
  /** Segundos desde que levantou: pisca surpreso, depois suspira de olhos fechados. */
  private careta = 0;
  private rosto!: Phaser.GameObjects.Graphics;
  private andado = 0;
  private antes = { x: 0, y: 0 };
  private osAtual = '';
  private entregando = false;
  private animando = false;
  private teclas = new Set<string>();

  constructor() { super('workshop'); }

  create(): void {
    const { w, h, rua } = MUNDO;
    this.add.image(0, 0, 'fundo').setOrigin(0).setDepth(-10);
    this.add.rectangle(0, -FOLGA, rua, FOLGA, 0xdcd8c6).setOrigin(0);
    this.add.rectangle(rua, -FOLGA, 28, FOLGA, 0xb4aea2).setOrigin(0);
    this.add.rectangle(rua + 28, -FOLGA, 80, FOLGA, 0x4b4850).setOrigin(0);
    this.add.image(54, 2, 'quadro').setOrigin(0).setDepth(-5);
    this.add.image(TAPETE.x, TAPETE.y, 'porta').setDepth(-4);
    const parede: Ret[] = [{ x: 0, y: 0, w: rua, h: MUNDO.parede }, { x: 0, y: h - 8, w, h: 20 }, { x: -10, y: 0, w: 10, h }, { x: rua - 12, y: 0, w: 200, h }];
    for (const [k, x, y] of MOVEIS) {
      const im = this.add.image(x, y, k).setOrigin(0, 1).setDepth(y);
      this.add.ellipse(x + im.width / 2, y - 1, im.width + 4, 9, 0x1d1519, 0.25).setDepth(-3);
      this.obstaculos.push({ x: x + 3, y: y - 16, w: im.width - 6, h: 14 });
    }
    this.obstaculos.push(...parede);
    const solidos = this.physics.add.staticGroup();
    for (const o of this.obstaculos) solidos.add(this.add.rectangle(o.x + o.w / 2, o.y + o.h / 2, o.w, o.h).setVisible(false));
    this.corpoCarro = this.add.rectangle(BOX.x + FUSCA.w / 2, BOX.y - 14, FUSCA.w - 10, 28).setVisible(false);
    this.physics.add.existing(this.corpoCarro, true);

    this.sombraCarro = this.add.ellipse(0, 0, FUSCA.w - 6, 14, 0x1d1519, 0.4).setDepth(-2).setVisible(false);
    texturaFusca(this, '#2e7d6b');
    this.carro = this.add.image(0, 0, 'fusca').setOrigin(0, FUSCA.chao / FUSCA.h).setVisible(false);
    this.barra = this.add.graphics(); this.rosto = this.add.graphics();
    this.luzes = this.add.graphics();
    const pixel = this.add.graphics().fillStyle(0xd8d4cc).fillRect(0, 0, 3, 3);
    pixel.generateTexture('fumaca-px', 3, 3);
    pixel.destroy();
    this.fumaca = this.add.particles(0, 0, 'fumaca-px', { lifespan: 900, speedX: { min: 8, max: 26 }, speedY: { min: -12, max: -3 }, scale: { start: 1, end: 3 }, alpha: { start: 0.5, end: 0 }, frequency: 130, emitting: false });
    texturaPessoa(this, 'cliente', { camisa: '#8e44ad', calca: '#38405a', pele: '#f0c297', cabelo: '#e8e8e8' });
    this.cliente = this.add.sprite(0, 0, 'cliente', 'baixo-0').setOrigin(0.5, 0.94).setVisible(false);
    this.entrega = this.add.image(TAPETE.x, TAPETE.y - 6, 'caixa').setDepth(TAPETE.y).setVisible(false);

    this.sombra = this.add.ellipse(0, 0, 20, 7, 0x1d1519, 0.35).setDepth(-1);
    this.jogador = this.physics.add.sprite(300, 330, 'mecanico', 'baixo-0').setOrigin(0.5, 0.94);
    this.jogador.body!.setSize(14, 7).setOffset(6, 40);
    this.carga = this.add.image(0, 0, 'caixa').setVisible(false);
    this.physics.add.collider(this.jogador, solidos);
    this.physics.add.collider(this.jogador, this.corpoCarro, undefined, () => this.carro.visible && !this.animando);
    this.physics.world.setBounds(0, 0, w, h);

    this.montarAlvos();
    this.marcas = this.alvos.map((a) => this.add.circle(a.x, a.y, 2.5, 0xffc629).setStrokeStyle(1, 0x1d1519).setDepth(900).setVisible(false));
    this.refazGrade();

    this.cameras.main.setBounds(0, -FOLGA, w, h + FOLGA).startFollow(this.jogador, true, 0.14, 0.14);
    this.scale.on('resize', () => this.enquadrar());
    this.enquadrar();
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => this.clique(p));
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => { this.input.setDefaultCursor(this.alvoEm(p) ? 'pointer' : 'default'); });

    window.addEventListener('keydown', (e) => { if (!ui.ocupado()) this.teclas.add(e.code); });
    window.addEventListener('keyup', (e) => this.teclas.delete(e.code));
    window.addEventListener('blur', () => this.teclas.clear());
    ui.aoInteragir = () => this.interagir();
    ui.aoTestarNaRua = (fim) => this.testarNaRua(fim);
    ui.aoCena = (c, fim) => this.encenar(c, fim);
    estado.addEventListener('mudou', () => this.sincronizar());
    this.sincronizar();
    // Recarregou a página no meio do jogo: volta para onde estava, sem passar pela tela inicial.
    const r = estado.progresso.resultado, jogando = sessionStorage.getItem('jogando');
    sessionStorage.setItem('jogando', '1');
    if (estado.trabalho?.fase === 'saindo') return;
    if (r) ui.resultado(r); else if (!jogando || !estado.trabalho) ui.titulo(); else ui.retomar();
  }

  private enquadrar(): void {
    const { width: w, height: h } = this.scale;
    this.cameras.main.setZoom(Math.max(Math.round(h / 350), w / MUNDO.w, h / MUNDO.h));
  }
  private refazGrade(): void {
    const o = this.carro.visible ? [...this.obstaculos, { x: BOX.x + 5, y: BOX.y - 28, w: FUSCA.w - 10, h: 28 }] : this.obstaculos;
    this.grade = new Grade(MUNDO.w, MUNDO.h, o, [8, 4]);
  }

  private montarAlvos(): void {
    const t = () => estado.trabalho;
    const noBox = () => !!t() && !['chegando', 'relato', 'saindo'].includes(t()!.fase) && !this.animando;
    const tem = (l: string) => !!t()?.pecas.some((p) => p.local === l);
    this.alvos = [
      { id: 'quadro', x: 82, y: 96, raio: 26, rotulo: () => 'Quadro de missões', ativo: () => true, faz: () => ui.quadro(), zona: { x: 54, y: 0, w: 54, h: 42 } },
      { id: 'loja', x: 145, y: 124, raio: 26, rotulo: () => 'PC: Peças do Zé', ativo: () => true, faz: () => ui.loja(), zona: { x: 112, y: 56, w: 66, h: 58 } },
      { id: 'bancada', x: 458, y: 126, raio: 46, rotulo: () => (estado.carregando() === 'caixa' ? 'Abrir a caixa e testar na bancada' : tem('testada') ? 'Pegar a peça conferida' : 'Bancada'), ativo: () => true, faz: () => this.usarBancada(), zona: { x: 400, y: 62, w: 116, h: 54 } },
      { id: 'entrega', x: TAPETE.x, y: TAPETE.y + 8, raio: 32, rotulo: () => 'Pegar a caixa', ativo: () => tem('porta'), faz: () => this.pegarCaixa(), zona: { x: TAPETE.x - 27, y: TAPETE.y - 22, w: 54, h: 38 } },
      { id: 'cliente', x: ESPERA.x, y: ESPERA.y, raio: 30, rotulo: () => `Falar com ${t()?.os.cliente.nome ?? 'cliente'}`, ativo: () => this.cliente.visible && !this.animando && !!t(), faz: () => this.falar() },
      ...PONTOS_CARRO.map(([id, dx, nome]): Alvo => ({
        id, x: BOX.x + dx, y: BOX.y + (id === 'frente' || id === 'motor' ? 0 : 9), raio: 24, rotulo: () => nome, ativo: noBox, faz: () => ui.estacao(id),
      })),
    ];
  }
  private usarBancada(): void {
    if (estado.mover('maosFechada', 'bancada')) som.caixa();
    ui.bancada();
  }
  private pegarCaixa(): void {
    if (estado.carregando()) { ui.aviso('Suas mãos estão ocupadas. Deixe a peça no carro ou na bancada primeiro.'); return; }
    if (estado.mover('porta', 'maosFechada')) { som.caixa(); ui.aviso('Leve a caixa até a bancada para abrir e conferir.'); }
  }
  private falar(): void {
    const t = estado.trabalho!, c = t.os.cliente;
    if (t.fase === 'relato') ui.conversa(c, c.falas, () => { estado.fase('investigar'); this.andar(this.cliente, [{ x: 140, y: 330 }, SOFA], 70); });
    else if (t.fase === 'entregar') ui.conversa(c, [c.despedida], () => { const r = estado.entregar(); som.dinheiro(); this.sair(() => ui.resultado(r)); });
    else ui.conversa(c, [c.espera ?? 'Fico aqui no sofá. Quando estiver pronto, me chama.']);
  }
  private interagir(): void {
    const a = this.achatado || this.arfa ? null : this.maisPerto();
    if (a) { this.rota = []; a.faz(); }
  }
  private maisPerto(): Alvo | null {
    let m: Alvo | null = null, d = Infinity;
    for (const a of this.alvos) {
      if (!a.ativo()) continue;
      const k = Math.hypot(a.x - this.jogador.x, a.y - this.jogador.y);
      if (k < a.raio && k < d) { d = k; m = a; }
    }
    return m;
  }
  private alvoEm(p: Phaser.Input.Pointer): Alvo | undefined {
    const { x, y } = this.cameras.main.getWorldPoint(p.x, p.y);
    // Em qualquer ponto da lataria vale a parte do carro mais próxima.
    if (x > BOX.x - 14 && x < BOX.x + FUSCA.w + 8 && y > BOX.y - 62 && y < BOX.y + 4) {
      const partes = this.alvos.filter((a) => PONTOS_CARRO.some(([id]) => id === a.id) && a.ativo());
      if (partes.length) return partes.reduce((m, a) => (Math.abs(a.x - x) < Math.abs(m.x - x) ? a : m));
    }
    return this.alvos.find((a) => {
      if (!a.ativo()) return false;
      const z = a.id === 'cliente' ? { x: this.cliente.x - 13, y: this.cliente.y - 44, w: 26, h: 48 } : a.zona;
      return !!z && x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h;
    });
  }
  private clique(p: Phaser.Input.Pointer): void {
    if (ui.ocupado() || this.achatado || this.arfa) return;
    const a = this.alvoEm(p), m = this.cameras.main.getWorldPoint(p.x, p.y);
    if (a && Math.hypot(a.x - this.jogador.x, a.y - this.jogador.y) < 12) { a.faz(); return; }
    this.rota = this.grade.rota(this.jogador.x, this.jogador.y, a ? a.x + (a.id === 'cliente' ? 24 : 0) : m.x, a?.y ?? m.y);
    this.aoChegar = a ?? null;
    if (!a) { const c = this.add.circle(m.x, m.y, 3).setStrokeStyle(1, 0xffc629); this.tweens.add({ targets: c, scale: 2.4, alpha: 0, duration: 350, onComplete: () => c.destroy() }); }
  }

  // --- Roteiro da OS: chegada, espera e saída ---
  private sincronizar(): void {
    const t = estado.trabalho;
    this.entrega.setVisible(!!t?.pecas.some((p) => p.local === 'porta'));
    const ligado = t?.chave === 'running' && !this.animando;
    this.fumaca.emitting = ligado;
    if (!this.animando) som.motor(ligado);
    if (t) som.jeito(vivo.reacoes().motor);
    if (!t) {
      if (this.osAtual) { this.osAtual = ''; this.carro.setVisible(false); this.sombraCarro.setVisible(false); this.cliente.setVisible(false); this.refazGrade(); }
      return;
    }
    if (t.pecas.some((p) => p.local === 'caminho') && !this.entregando) {
      this.entregando = true;
      this.time.delayedCall(3500, () => {
        this.entregando = false;
        if (estado.mover('caminho', 'porta')) { som.campainha(); ui.aviso('Campainha! A entrega da Peças do Zé está na porta.'); }
      });
    }
    if (this.osAtual === t.os.id) return;
    this.osAtual = t.os.id;
    this.vestir(sessionStorage.getItem('sujo') === t.os.id); // roupa limpa a cada serviço
    const c = t.os.cliente;
    texturaFusca(this, c.corCarro);
    texturaPessoa(this, 'cliente', { camisa: c.camisa, calca: c.calca, pele: c.pele, cabelo: c.cabelo, vestido: usaVestido(c.nome) });
    this.carro.setTexture('fusca').setVisible(true);
    this.sombraCarro.setVisible(true);
    this.cliente.setTexture('cliente', 'baixo-0');
    if (t.fase === 'saindo') {
      const r = estado.progresso.resultado;
      this.porCarro(BOX.x); this.cliente.setPosition(ESPERA.x, ESPERA.y).setVisible(true); this.refazGrade();
      ui.retomar(); this.sair(() => (r ? ui.resultado(r) : ui.titulo())); return;
    }
    if (t.fase === 'chegando') { this.chegar(); return; }
    this.porCarro(BOX.x);
    const p = t.fase === 'relato' ? ESPERA : SOFA;
    this.cliente.setPosition(p.x, p.y).setDepth(p.y).setVisible(true);
    this.refazGrade();
  }
  private porCarro(x: number): void {
    this.carro.setPosition(x, BOX.y).setDepth(BOX.y - 4);
    this.sombraCarro.setPosition(x + FUSCA.w / 2, BOX.y);
    this.fumaca.setPosition(x + FUSCA.w - 4, BOX.y - 8).setDepth(BOX.y - 5);
  }
  /** `mudo`: o motor não pega e o carro chega empurrado. */
  private dirigir(de: number, para: number, ms: number, fim: () => void, mudo = false): void {
    this.animando = true;
    this.rota = [];
    if (!mudo) { som.motor(true); som.acelerar(true); }
    this.time.delayedCall(ms * (para < de ? 0.35 : 0.85), () => som.acelerar(false));
    this.fumaca.emitting = !mudo;
    this.porCarro(de);
    this.tweens.addCounter({
      from: de, to: para, duration: ms, ease: para < de ? 'Sine.easeOut' : 'Sine.easeIn',
      onUpdate: (tw) => { const x = Math.round(tw.getValue() ?? para); this.porCarro(x); this.atropelar(x); this.carro.setTexture(`fusca-${Math.abs(Math.floor(x / 4)) % 4}`); },
      onComplete: () => { this.porCarro(para); this.carro.setTexture('fusca'); this.fumaca.emitting = false; som.motor(false); this.animando = false; fim(); if (this.achatado) this.levantar(); },
    });
  }
  /** O mecânico entra, sai de ré, dá a volta na rua e estaciona de novo no box. */
  private testarNaRua(fim: () => void): void {
    const j = this.jogador, fora = MUNDO.w + 20;
    ui.travado = true; this.rota = []; this.aoChegar = null; j.setVisible(false).setVelocity(0, 0); this.sombra.setVisible(false);
    this.dirigir(BOX.x, fora, 2200, () => ui.volta(() => this.dirigir(fora, BOX.x, 2200, () => {
      this.refazGrade(); j.setPosition(BOX.x + 86, BOX.y + 40).setVisible(true); this.sombra.setVisible(true); this.tirarDoCarro();
      ui.travado = false; ui.retomar(); fim();
    })));
  }
  /** Ficou no caminho do Fusca: vira tapete por um instante, como em desenho animado. */
  private atropelar(x: number): void {
    const j = this.jogador, dentro = j.visible && j.y > BOX.y - 30 && j.y < BOX.y + 12 && j.x > x + 6 && j.x < x + FUSCA.w - 6;
    if (dentro && !this.achatado) {
      this.achatado = true; this.rota = []; this.aoChegar = null; j.setVelocity(0, 0).setFrame('baixo-0'); som.amassou();
      this.tweens.add({ targets: j, scaleX: 1.7, scaleY: 0.16, duration: 90 });
    } else if (this.achatado && !dentro) this.levantar();
  }
  private levantar(): void {
    if (this.levantando) return;
    this.levantando = true;
    this.time.delayedCall(700, () => {
      som.desamassou(); ui.aviso(['Ai! Estou bem. Só fiquei um pouco mais largo.', 'Lição de oficina: nunca fique no caminho do carro.', 'Alguém anotou a placa?'][Math.floor(Math.random() * 3)]);
      this.tweens.add({ targets: this.jogador, scaleX: 1, scaleY: 1, duration: 650, ease: 'Elastic.easeOut', onComplete: () => { this.careta = 0.001; } });
    });
  }
  private vestir(sujo: boolean): void { this.jogador.setTexture(sujo ? 'mecanico-sujo' : 'mecanico', 'baixo-0'); }
  /** Toca uma cena curta. Qualquer tecla ou clique pula. */
  private encenar(c: Cena, fim: () => void): void {
    const j = this.jogador, r = roteiroDa(c), g = this.add.graphics(), volta = { x: j.x, y: j.y }, corpo = j.body as Phaser.Physics.Arcade.Body, t = estado.trabalho!;
    ui.travado = true; this.encenando = true; this.rota = []; this.aoChegar = null; j.setVelocity(0, 0); corpo.enable = false; this.sombra.setVisible(false);
    this.dir = 'baixo'; ui.aviso(FALA_CENA[c]);
    let antes = -0.001, acabou = false;
    const sujar = () => { sessionStorage.setItem('sujo', t.os.id); this.vestir(true); };
    const palco = { j, g, box: BOX, cor: parseInt(t.os.cliente.corCarro.slice(1), 16), erguer: (px: number) => { this.erguido = px; }, sujar };
    const encerrar = () => {
      if (acabou) return; acabou = true;
      if (c === 'oleo') sujar();
      window.removeEventListener('keydown', tecla, true); this.input.off('pointerdown', pular); tw.remove(); g.destroy(); this.rosto.clear(); this.careta = 0; this.achatado = this.levantando = false;
      this.erguido = 0; j.clearTint().setAngle(0).setFlipX(false).setFrame('baixo-0'); corpo.enable = true; corpo.reset(volta.x, volta.y); this.sombra.setVisible(true);
      this.encenando = false; ui.travado = false; ui.retomar(); fim();
    };
    const tw = this.tweens.addCounter({
      from: 0, to: r.dur, duration: r.dur * 1000,
      onUpdate: (q) => { const s = q.getValue() ?? 0; g.clear(); r.quadro(s, antes, palco); antes = s; },
      onComplete: () => {
        if (!r.careta) { encerrar(); return; }
        g.clear(); j.clearTint().setAngle(0).setFrame('baixo-0'); this.careta = r.careta;
        const espera = this.time.addEvent({ delay: 60, loop: true, callback: () => { if (acabou || !this.careta) { espera.remove(); encerrar(); } } });
      },
    });
    const pular = () => encerrar(), tecla = (e: KeyboardEvent) => { if (e.repeat || ['Shift', 'Control', 'Alt', 'Meta', 'Tab'].includes(e.key)) return; e.preventDefault(); e.stopPropagation(); encerrar(); };
    window.addEventListener('keydown', tecla, true); this.input.on('pointerdown', pular);
  }
  /** Correu até acabar o fôlego: para, curva o corpo e arfa. Não dá para pular. */
  private arfar(dt: number): void {
    if (!this.arfa || this.encenando || this.achatado) return;
    const j = this.jogador, g = this.rosto.clear(), antes = this.arfa, t = (this.arfa += dt), carga = estado.carregando();
    if (t > 2.6) { g.clear(); this.arfa = 0; j.setScale(1); return; }
    // Uma respiração a cada 0,52 s: enche o peito e solta o ar.
    const f = (t / 0.52) % 1, enche = 0.5 - 0.5 * Math.cos(f * Math.PI * 2), fim = Math.min(1, (2.6 - t) / 0.4), baixa = 0.12 * fim * (1 - enche);
    this.dir = 'baixo'; j.setFlipX(false).setFrame(`baixo${carga ? '-carga' : ''}-0`).setScale(1 + baixa * 0.7, 1 - baixa);
    if (Math.floor(t / 0.52) !== Math.floor(antes / 0.52) || antes < 0.01) som.arfa();
    const x0 = Math.round(j.x) - 13, y0 = Math.round(j.y - 43.24 * (1 - baixa)), r = (cor: number, x: number, y: number, w: number, h: number) => g.fillStyle(cor, 1).fillRect(x0 + x, y0 + y, w, h), traco = 0x1d1519;
    g.setDepth(j.y + 1.5);
    r(0xd98a68, 8, 10, 10, 6); r(0xe0705a, 7, 13, 3, 2); r(0xe0705a, 16, 13, 3, 2); // rosto corado
    for (const [x, d] of [[8, 1], [14, -1]]) { r(traco, x, 11, 2, 1); r(traco, x + 1 + (d > 0 ? 1 : 0), 12, 2, 1); r(traco, x, 13, 2, 1); } // olhos apertados
    r(traco, 10, 15, 6, enche > 0.5 ? 2 : 4); if (enche <= 0.5) r(0xe2574d, 12, 17, 3, 3); // boca aberta, língua de fora
    for (let i = 0; i < 3; i++) { const k = (t * 1.1 + i / 3) % 1; g.fillStyle(0x7fc4dc, 1 - k).fillRect(x0 + [3, 22, 5][i] + (i === 1 ? k * 5 : -k * 5), y0 + 5 + k * k * 18, 2, 3); }
    if (f > 0.45) { const k = (f - 0.45) / 0.55; for (const s of [-1, 1]) g.fillStyle(0xf4f7f5, 0.7 * (1 - k)).fillCircle(x0 + 13 + s * (5 + k * 9), y0 + 18 + k * 2, 1.5 + k * 2.5); }
  }
  /** Movimento da rua. Quem vem freia e buzina se o Fusca estiver atravessando. */
  private rodarTransito(dt: number): void {
    const meio = MUNDO.rua + 68;
    if ((this.proximoCarro -= dt * 1000) <= 0 && !this.animando) {
      this.proximoCarro = 6000 + Math.random() * 11000;
      const desce = Math.random() < 0.5, chave = `rua-${this.time.now}`, s = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];
      this.textures.addCanvas(chave, carroRua(s(MODELOS), s(CORES_RUA), desce));
      this.transito.push({ im: this.add.image(meio + (desce ? -19 : 19), desce ? -FOLGA - 10 : MUNDO.h + 55, chave).setOrigin(0.5, 0.96), desce, vel: 95 + Math.random() * 50, buzinou: false, soou: false });
    }
    this.transito = this.transito.filter((c) => {
      const { im, desce } = c, chegou = desce ? im.y > BOX.y - 125 && im.y < BOX.y - 78 : im.y < BOX.y + 100 && im.y > BOX.y + 62, espera = this.animando && chegou;
      if (espera && !c.buzinou) { c.buzinou = true; som.buzinaRua(); }
      if (!c.soou && Math.abs(im.y - BOX.y) < 120) { c.soou = true; som.passaCarro(); }
      if (!espera) im.y += (desce ? 1 : -1) * c.vel * dt;
      im.setDepth(im.y - 30);
      if (im.y < -FOLGA - 12 || im.y > MUNDO.h + 60) { const k = im.texture.key; im.destroy(); this.textures.remove(k); return false; }
      return true;
    });
  }
  private fazerCareta(dt: number): void {
    if (!this.careta) return;
    const g = this.rosto.clear(), j = this.jogador, x0 = Math.round(j.x) - 13, y0 = Math.round(j.y - 43.24), antes = this.careta, t = (this.careta += dt);
    if (t > 2.7) { g.clear(); this.careta = 0; this.achatado = this.levantando = false; return; }
    g.setDepth(j.y + 1);
    const r = (cor: number, x: number, y: number, w: number, h: number) => g.fillStyle(cor, 1).fillRect(x0 + x, y0 + y, w, h), pele = 0xc98a5a, traco = 0x1d1519;
    r(pele, 8, 10, 10, 5);
    if (t < 1.1 && Math.floor(t / 0.14) % 2 === 0) for (const x of [8, 14]) { r(0xf2f1e6, x, 10, 4, 5); r(traco, x + 1, 12, 2, 2); }
    else for (const x of [8, 14]) { r(traco, x, 12, 4, 1); r(traco, x, 11, 1, 1); r(traco, x + 3, 11, 1, 1); }
    r(traco, 11, 15, t < 1.1 ? 3 : 2, 2);
    if (antes < 1.2 && t >= 1.2) som.suspiro();
    // Fumacinha do suspiro, saindo da boca.
    if (t > 1.2) for (let i = 0; i < 4; i++) { const k = (t - 1.2 - i * 0.13) / 0.95; if (k > 0 && k < 1) g.fillStyle(0xf4f7f5, 0.9 * (1 - k)).fillCircle(x0 + 15 + k * 17, y0 + 17 + Math.sin(k * 5 + i) * 1.5 - k * 4, 1.2 + k * 3.4); }
  }
  private chegar(): void {
    const naoPega = estado.trabalho!.os.naoPega;
    if (naoPega) ui.aviso('Este chegou empurrado: o motor não pega.'); else if (vivo.reacoes().buzina) som.buzina();
    this.cliente.setVisible(false);
    this.dirigir(MUNDO.w + 20, BOX.x, naoPega ? 4600 : 2600, () => {
      this.refazGrade();
      this.tirarDoCarro();
      this.cliente.setPosition(BOX.x + 86, BOX.y + 12).setVisible(true);
      this.andar(this.cliente, [ESPERA], 70, () => estado.fase('relato'));
    }, naoPega);
  }
  private tirarDoCarro(): void {
    const r = new Phaser.Geom.Rectangle(BOX.x - 4, BOX.y - 36, FUSCA.w + 8, 42);
    if (r.contains(this.jogador.x, this.jogador.y)) this.jogador.setPosition(300, 330);
  }
  private sair(fim: () => void): void {
    this.andar(this.cliente, [{ x: 140, y: 330 }, { x: BOX.x + 86, y: BOX.y + 12 }], 110, () => {
      this.cliente.setVisible(false);
      this.dirigir(BOX.x, MUNDO.w + 20, 2200, () => { estado.desistir(); fim(); });
    });
  }
  private andar(s: Phaser.GameObjects.Sprite, pontos: { x: number; y: number }[], vel: number, fim?: () => void): void {
    const [p, ...resto] = pontos;
    if (!p) { s.setFrame('baixo-0').setFlipX(false); fim?.(); return; }
    const dx = p.x - s.x, dy = p.y - s.y, d = Math.abs(dx) > Math.abs(dy) ? 'lado' : dy < 0 ? 'cima' : 'baixo';
    s.setFlipX(d === 'lado' && dx > 0);
    this.tweens.add({
      targets: s, x: p.x, y: p.y, duration: (Math.hypot(dx, dy) / vel) * 1000,
      onUpdate: () => { s.setFrame(`${d}-${Math.floor(this.time.now / 130) % 4}`).setDepth(s.y); },
      onComplete: () => this.andar(s, resto, vel, fim),
    });
  }

  /** Farol, setas, lanterna e palheta do carro parado no box, no mesmo estado das telas de inspeção. */
  private desenharLuzes(): void {
    const g = this.luzes.clear(), v = vivo.vivo, c = this.carro; if (!c.visible || this.animando) return;
    g.setDepth(c.depth + 0.5);
    const em = (k: keyof typeof LUZ_PERFIL) => { const [x, y] = perfil(LUZ_PERFIL[k]); return { x: c.x + x, y: c.y - FUSCA.chao + y }; };
    const luz = (p: { x: number; y: number }, cor: number, r: number, halo: number, nucleo = true) => { g.fillStyle(cor, 0.16).fillCircle(p.x, p.y, halo).fillStyle(cor, 0.28).fillCircle(p.x, p.y, halo * 0.55); if (nucleo) g.fillStyle(0xfff3c0, 1).fillCircle(p.x, p.y, r); };
    if (v.farolE) {
      const p = em('farol'), f = v.farolE / 2;
      for (const [comp, a] of [[70, 0.13], [44, 0.13]]) g.fillStyle(0xfff3c0, a * f).fillPoints([{ x: p.x, y: p.y - 4 }, { x: p.x - comp, y: p.y - 10 }, { x: p.x - comp, y: p.y + 24 }, { x: p.x, y: p.y + 4 }], true);
      luz(p, 0xffe9a0, 2 + f, 5 + 6 * f);
    }
    if (v.lanterna) { luz(em('lanterna'), 0xff4a3a, 0, 8, false); const p = em('lanterna'); g.fillStyle(0xff5a4a, 1).fillEllipse(p.x, p.y, 4, 6); }
    // O carro mostra o lado esquerdo: da seta direita só se vê o clarão por cima do para-lama.
    for (const [k, perto, longe] of [['seta', v.setaFE, v.setaFD], ['setaTras', v.setaTE, v.setaTD]] as const) if (perto) luz(em(k), 0xffa030, 2, 4 + 4 * perto); else if (longe) luz({ x: em(k).x, y: em(k).y - 3 }, 0xffa030, 0, 7, false);
    const w = em('palheta'), a = -0.95 + v.palheta * 0.75, l = 5 + v.palheta * 6;
    g.lineStyle(1, 0x2b252b, 1).lineBetween(w.x, w.y, w.x + Math.cos(a) * l, w.y + Math.sin(a) * l);
  }

  /** Fôlego: correr gasta, andar recupera devagar e parado recupera rápido. Zerou, precisa respirar antes de correr de novo. */
  private respirar(s: number, corre: boolean, anda: boolean, carga: boolean): void {
    this.folego = Math.min(1, Math.max(0, this.folego + s * (corre ? (carga ? -1 / 3.5 : -1 / 5) : anda ? 1 / 8 : 1 / 3.5)));
    if (this.folego === 0 && !this.cansado) { this.cansado = true; this.arfa = 0.001; this.rota = []; this.aoChegar = null; this.teclas.clear(); } else if (this.folego > 0.4 && !this.arfa) this.cansado = false;
    const g = this.barra.clear(), { x, y } = this.jogador; if (this.folego >= 1) return;
    g.setDepth(y + 2).fillStyle(0x1d1519, 1).fillRect(x - 13, y + 5, 26, 5).fillStyle(this.cansado ? 0xc2272d : this.folego < 0.35 ? 0xffc629 : 0x5fbf80, 1).fillRect(x - 12, y + 6, Math.max(1, 24 * this.folego), 3);
  }

  update(_t: number, dt: number): void {
    const j = this.jogador, k = this.teclas, livre = !ui.ocupado() && !this.achatado && !this.arfa;
    vivo.passo(Math.min(0.1, dt / 1000), ui.noCarro());
    this.fazerCareta(dt / 1000); this.arfar(dt / 1000); this.rodarTransito(Math.min(0.1, dt / 1000));
    if (!this.animando) {
      const b = vivo.balanco();
      this.carro.setPosition(BOX.x + b.x * 0.6, BOX.y + b.y * 0.6 - this.erguido); this.fumaca.frequency = 190 - vivo.vivo.giro * 150;
    }
    this.desenharLuzes();
    let vx = 0, vy = 0;
    if (livre) {
      vx = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0) + ui.manche.x;
      vy = (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0) - (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) + ui.manche.y;
    } else k.clear();
    const carga = estado.carregando();
    const quer = livre && (k.has('ShiftLeft') || k.has('ShiftRight') || ui.correndo), corre = quer && !this.cansado;
    let vel = (corre ? 210 : k.has('ControlLeft') || k.has('KeyC') ? 50 : 140) * (carga ? 0.7 : 1);
    if (vx || vy) { this.rota = []; this.aoChegar = null; }
    else if (livre && this.rota.length) {
      const p = this.rota[0], d = Math.hypot(p.x - j.x, p.y - j.y);
      if (d < 4) {
        this.rota.shift();
        if (!this.rota.length && this.aoChegar) { const a = this.aoChegar; this.aoChegar = null; if (a.ativo()) a.faz(); }
      } else if ((this.parado = Math.hypot(j.x - this.antes.x, j.y - this.antes.y) < 0.1 ? this.parado + dt : 0) > 400) {
        this.parado = 0; this.rota = []; this.aoChegar = null; // preso num canto: para em vez de andar no lugar
      } else { vx = (p.x - j.x) / d; vy = (p.y - j.y) / d; vel *= 1.15; }
    }
    this.antes = { x: j.x, y: j.y };
    const m = Math.hypot(vx, vy);
    if (m > 1) { vx /= m; vy /= m; }
    if (!this.encenando) j.setVelocity(vx * vel, vy * vel).setDepth(this.achatado ? BOX.y - 6 : j.y);
    const anda = m > 0.15;
    this.respirar(dt / 1000, anda && corre, anda, !!carga);
    // Um minuto de serviço a cada segundo andando: correndo se chega antes.
    if (anda && (this.andado += dt) >= 1000) { this.andado = 0; estado.andou(1); }
    if (anda) {
      this.dir = Math.abs(vx) > Math.abs(vy) * 1.1 ? 'lado' : vy < 0 ? 'cima' : 'baixo';
      if (this.dir === 'lado') j.setFlipX(vx > 0);
      const antes = Math.floor(this.relogioPasso);
      this.relogioPasso += (dt / 1000) * (vel / 14);
      if (Math.floor(this.relogioPasso) !== antes && Math.floor(this.relogioPasso) % 2) som.passo();
    } else this.relogioPasso = 0;
    if (!this.achatado && !this.encenando && !this.arfa) j.setFrame(`${this.dir}${carga ? '-carga' : ''}-${anda ? Math.floor(this.relogioPasso) % 4 : 0}`);
    this.sombra.setPosition(j.x, j.y);
    this.carga.setVisible(!!carga && !this.encenando);
    if (carga) this.carga.setTexture(carga === 'caixa' ? 'caixa' : 'peca').setPosition(j.x + (this.dir === 'lado' ? (j.flipX ? 11 : -11) : 0), j.y - 17).setDepth(j.y + (this.dir === 'cima' ? -1 : 1));

    const cli = this.alvos.find((a) => a.id === 'cliente')!;
    cli.x = this.cliente.x; cli.y = this.cliente.y;
    const perto = livre ? this.maisPerto() : null;
    this.alvos.forEach((a, i) => this.marcas[i].setPosition(a.x, a.y - (a.id === 'cliente' ? 54 : 0)).setVisible(livre && a !== perto && a.ativo() && Math.hypot(a.x - j.x, a.y - j.y) < 90));
    if (perto) {
      const c = this.cameras.main, topo = perto.id === 'cliente' ? 52 : 44;
      ui.placa(perto.rotulo(), (j.x - c.worldView.x) * c.zoom, (j.y - topo - c.worldView.y) * c.zoom);
    } else ui.placa(null);
  }
}
