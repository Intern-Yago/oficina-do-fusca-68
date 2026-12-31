import { fotografar } from './fotografar';
import { FALTOU } from '../data/celular';
import { ABRIR, LEMBRANCAS } from '../data/vidas';
import { LUGAR_LEMBRANCA } from '../art/lembrancas';
import type { Cliente } from '../missions/types';
import type { No } from '../data/praca';
import Phaser from 'phaser';
import { FUSCA } from '../art/fusca';
import { MUNDO } from '../art/oficina';
import { GARAGEM } from '../art/garagem';
import { usaVestido } from '../art/personagens';
import { desenhoTeto } from '../art/plotagem';
import { DURA_BISCOITO, DURA_MARMITA, GENIOS, PRESENTES } from '../data/afinidade';
import type { TetoId } from '../data/plotagens';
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
import { Correria } from './correria';
import { Praca } from './praca';
import { Cao, CANTO } from './cao';
import { LACOS } from '../data/pet';
import { APRENDIZ } from '../data/aprendiz';
import { Aprendiz } from './aprendiz';
import { LUGAR_TACA } from '../art/taca';
import { dobrar, NA_RUA, pelaRua, REBOQUE } from './manobra';
import { LUGARES, NO_SOFA } from './fila';
import { MOTORISTA } from '../core/espera';
import { Tempo } from './tempo';
import { clima } from '../core/clima';
import { texturaFusca, texturaOficina, texturaPessoa } from './BootScene';
import { atender, PEDIDO, type Aparelho } from '../data/telefone';
import { LUGAR, MOVEIS_FIXOS } from '../art/lugares';
import { Chao, LUGAR_RODO } from './chao';
import { MEXE, VAZA, type TipoSujeira } from '../core/sujeira';
import type { OrdemServico } from '../missions/types';
import { cantaPneu, comBagagem, jeitoDe, type MelhoriaId } from '../data/melhorias';

const BOX = MUNDO.box;
const FOLGA = 28; // parede extra no alto, para o HUD não cobrir o quadro e o letreiro
const VISITA = { x: 478, y: 366 }, TAPETE = { x: 566, y: 346 }, ESPERA = { x: 372, y: 318 }, SOFA = LUGARES[0];
const PONTOS_CARRO: [Estacao, number, string][] = [
  ['frente', -7, 'Frente'], ['rodas', 26, 'Rodas'], ['painel', 54, 'Painel'], ['porta', 74, 'Porta'], ['cambio', 92, 'Câmbio'], ['bateria', 111, 'Bateria'], ['pintura', 134, 'Pintura'], ['motor', 172, 'Motor'],
];
/** Onde o carro troca entre a rua e a entrada, e o orelhão da pracinha. */
const ESQUINA = MUNDO.rua - 30, ORELHAO = { x: 744, y: 246 };
const LIGA_MAE = [['Meu filho! Você almoçou?', '> Almocei, mãe.', 'Pastel não é almoço.'], ['Está frio aí? Leva um casaco!', '> Mãe, eu trabalho do lado de um motor.', 'Leva o casaco.'], ['Quando você vem aqui ver o meu carro?', '> Domingo, mãe. O que ele tem?', 'Saudade de você.']];
interface Alvo { id: string; x: number; y: number; raio: number; rotulo: () => string; ativo: () => boolean; faz: () => void; zona?: Ret }

export class WorkshopScene extends Phaser.Scene {
  /** Lojas da rua: fecham à noite. Pelo PC e pelo celular se compra a qualquer hora. */
  private lojas: [Phaser.GameObjects.Image, string][] = [];
  private get lojaAberta(): boolean { return clima.periodo === 'dia'; }
  private entrarNaLoja(l: 'casa' | 'roupas' | 'pet'): void { if (l === 'pet' && estado.cao !== 'casa') { som.tec(); ui.aviso('Em breve. Na porta tem um bilhete: "Abrimos assim que o bairro tiver um freguês de quatro patas".'); } else if (this.lojaAberta) ui.visitar(l); else { som.tec(); ui.aviso('Fechada. A loja da rua abre às 6h. Pelo PC ou pelo celular dá para comprar agora.'); } }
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
  private solidos!: Phaser.Physics.Arcade.StaticGroup;
  private fundo!: Phaser.GameObjects.Image;
  private bagagem!: Phaser.GameObjects.Image;
  private postos = new Set<MelhoriaId>();
  private moveis = new Map<string, Phaser.GameObjects.Image>();
  private visual = '';
  private orelhao!: Phaser.GameObjects.Image;
  private vagas = ''; private praca!: Praca; private tempo!: Tempo; private chao!: Chao;
  private vertical: Phaser.GameObjects.Image | null = null;
  /** Aparelho tocando agora, e há quanto tempo. */
  private toca: Aparelho | null = null; private tocando = 0; private silencio = 9; private ultima = ''; private noFone = false;
  /** Manchas de óleo e de pneu que somem com o tempo. */
  private pingo = 0;
  private grade!: Grade;
  private rota: { x: number; y: number }[] = [];
  private aoChegar: Alvo | null = null;
  private dir = 'baixo';
  private relogioPasso = 0;
  private parado = 0;
  private barra!: Phaser.GameObjects.Graphics;
  private correria!: Correria;
  private folego = 1;
  private cansado = false;
  private achatado = false;
  /** Cena curta em andamento: quem manda no boneco é o roteiro. */
  private encenando = false;
  private erguido = 0; private clienteFalou = false;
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
    this.abriu = this.time.now; this.taca = false;
    const { w, h, rua } = MUNDO;
    this.fundo = this.add.image(0, 0, 'fundo').setOrigin(0).setDepth(-10);
    this.add.rectangle(0, -FOLGA, rua, FOLGA, 0xdcd8c6).setOrigin(0);
    this.add.rectangle(rua, -FOLGA, 28, FOLGA, 0xb4aea2).setOrigin(0);
    this.add.rectangle(rua + 28, -FOLGA, 78, FOLGA, 0x4b4850).setOrigin(0); this.add.rectangle(rua + 106, -FOLGA, w, FOLGA, 0xcfc6ae).setOrigin(0);
    this.add.image(54, 2, 'quadro').setOrigin(0).setDepth(-5);
    this.add.image(TAPETE.x, TAPETE.y, 'porta').setDepth(-4);
    const parede: Ret[] = [{ x: 0, y: 0, w: rua, h: MUNDO.parede }, { x: 0, y: h - 8, w, h: 20 }, { x: -10, y: 0, w: 10, h }, { x: rua - 12, y: 0, w: 16, h: 150 }, { x: rua - 12, y: 300, w: 16, h: GARAGEM.portao.y - 300 }, { x: rua - 12, y: GARAGEM.portao.y + GARAGEM.portao.h, w: 16, h: 40 }, { x: 0, y: GARAGEM.y - 10, w: GARAGEM.porta.x, h: GARAGEM.chao - GARAGEM.y + 10 }, { x: GARAGEM.porta.x + GARAGEM.porta.w, y: GARAGEM.y - 10, w: rua - GARAGEM.porta.x - GARAGEM.porta.w, h: GARAGEM.chao - GARAGEM.y + 10 }, { x: rua, y: -20, w: 110, h: 24 }, { x: rua + 104, y: 0, w: 260, h: 86 }, { x: w - 4, y: 0, w: 20, h }];
    for (const [k, x, y, solido] of [['loja-casa', 744, 84, 0], ['loja-roupas', 854, 84, 0], ['loja-pet', 1386, 84, 0], ['arvore', 780, 300, 1], ['arvore', 888, 262, 1], ['banco', 782, 344, 1], ['banco', 878, 344, 1], ['arvore', 772, 470, 1], ['arvore', 900, 612, 1], ['banco', 806, 640, 1], ['arvore', 1010, 662, 1], ['arvore', 1240, 676, 1], ['banco', 1120, 652, 1], ['arvore', 1408, 650, 1]] as [string, number, number, number][]) {
      const im = this.add.image(x, y, k).setOrigin(0, 1).setDepth(solido ? y : -4); if (k.startsWith('loja-')) this.lojas.push([im, k]);
      if (solido) this.obstaculos.push(k === 'arvore' ? { x: x + 17, y: y - 8, w: 14, h: 7 } : { x: x + 3, y: y - 10, w: im.width - 6, h: 9 });
    }
    this.orelhao = this.add.image(ORELHAO.x, ORELHAO.y, 'orelhao').setOrigin(0.5, 1).setDepth(ORELHAO.y); this.obstaculos.push({ x: ORELHAO.x - 8, y: ORELHAO.y - 7, w: 16, h: 7 });
    for (const [k, x, y] of MOVEIS_FIXOS) {
      const im = this.add.image(x, y, k).setOrigin(0, 1).setDepth(y); this.moveis.set(k, im);
      this.add.ellipse(x + im.width / 2, y - 1, im.width + 4, 9, 0x1d1519, 0.25).setDepth(-3);
      this.obstaculos.push({ x: x + 3, y: y - 16, w: im.width - 6, h: 14 });
    }
    this.obstaculos.push(...parede);
    const solidos = this.solidos = this.physics.add.staticGroup();
    // Fileira de casas e lojas da rua: ninguém anda por cima da fachada
    if (!this.obstaculos.some((o) => o.x === 742)) this.obstaculos.push({ x: 742, y: 0, w: MUNDO.w - 742, h: 82 });
    for (const o of this.obstaculos) solidos.add(this.add.rectangle(o.x + o.w / 2, o.y + o.h / 2, o.w, o.h).setVisible(false));
    this.corpoCarro = this.add.rectangle(BOX.x + FUSCA.w / 2, BOX.y - 14, FUSCA.w - 10, 28).setVisible(false);
    this.physics.add.existing(this.corpoCarro, true);

    this.sombraCarro = this.add.ellipse(0, 0, FUSCA.w - 6, 14, 0x1d1519, 0.4).setDepth(-2).setVisible(false);
    texturaFusca(this, '#2e7d6b');
    this.carro = this.add.image(0, 0, 'fusca').setOrigin(0, FUSCA.chao / FUSCA.h).setVisible(false);
    this.bagagem = this.add.image(0, 0, 'bagageiro').setOrigin(0.5, 1).setVisible(false);
    this.barra = this.add.graphics(); this.rosto = this.add.graphics();
    this.luzes = this.add.graphics();
    const pixel = this.add.graphics().fillStyle(0xd8d4cc).fillRect(0, 0, 3, 3);
    pixel.generateTexture('fumaca-px', 3, 3);
    pixel.destroy();
    this.fumaca = this.add.particles(0, 0, 'fumaca-px', { lifespan: 900, speedX: { min: 8, max: 26 }, speedY: { min: -12, max: -3 }, scale: { start: 1, end: 3 }, alpha: { start: 0.5, end: 0 }, frequency: 130, emitting: false });
    texturaPessoa(this, 'cliente', { camisa: '#8e44ad', calca: '#38405a', pele: '#f0c297', cabelo: '#e8e8e8' });
    this.cliente = this.add.sprite(0, 0, 'cliente', 'baixo-0').setOrigin(0.5, 0.94).setVisible(false);
    this.caida = this.add.image(0, 0, 'caixa').setOrigin(0.5, 0.9).setVisible(false);
    this.cesta = this.add.image(TAPETE.x - 46, TAPETE.y + 2, 'cesta').setOrigin(0.5, 0.9).setDepth(TAPETE.y).setVisible(false);
    ui.aoPresente = (id) => { if (id === 'biscoito' || id === 'marmita') { this.turbo = Math.max(this.turbo, id === 'biscoito' ? DURA_BISCOITO : DURA_MARMITA); this.folego = 1; this.cansado = false; } if (id === 'toalha') this.tempo.molhado = 0; };
    this.visita = this.add.sprite(VISITA.x, VISITA.y, 'cliente', 'baixo-0').setOrigin(0.5, 0.94).setVisible(false); this.sinal = this.add.image(VISITA.x, VISITA.y - 52, 'cesta').setOrigin(0.5, 1).setDepth(902).setVisible(false);
    this.entrega = this.add.image(TAPETE.x, TAPETE.y - 6, 'caixa').setDepth(TAPETE.y).setVisible(false);

    this.sombra = this.add.ellipse(0, 0, 20, 7, 0x1d1519, 0.35).setDepth(-1);
    this.jogador = this.physics.add.sprite(300, 330, 'mecanico', 'baixo-0').setOrigin(0.5, 0.94);
    this.jogador.body!.setSize(14, 7).setOffset(6, 40);
    this.carga = this.add.image(0, 0, 'caixa').setVisible(false);
    this.physics.add.collider(this.jogador, solidos);
    this.physics.add.collider(this.jogador, this.corpoCarro, undefined, () => this.carro.visible && !this.animando);
    const vagaMeu = this.add.rectangle(GARAGEM.fusca.x + 83, GARAGEM.fusca.y - 14, 156, 28).setVisible(false); this.physics.add.existing(vagaMeu, true);
    this.physics.add.collider(this.jogador, vagaMeu, undefined, () => !estado.progresso.passeio);
    this.physics.world.setBounds(0, 0, w, h);

    this.praca = new Praca(this, this.jogador, {
      caminho: (de, ate) => this.grade.rota(...de, ...ate).map((p): [number, number] => [p.x, p.y]),
      solido: (x, y, w, h) => { this.obstaculos.push({ x, y, w, h }); solidos.add(this.add.rectangle(x + w / 2, y + h / 2, w, h).setVisible(false)); },
      vestir: () => this.vestir(!!estado.trabalho && sessionStorage.getItem('sujo') === estado.trabalho.os.id), livre: () => !ui.ocupado() && !this.achatado && !this.encenando, cair: () => this.cairSentado(), guiar: () => this.guiar(),
    });
    this.tempo = new Tempo(this, this.jogador); this.chao = new Chao(this, this.jogador);
    this.tempo.pisou = (x, y) => { if (this.chao.dentro(x, y)) this.chao.marcar('barro', x, y, 8, 4); };
    this.tempo.raioEm = () => this.levarRaio();
    this.aprendiz = new Aprendiz(this, this.chao, (de, ate) => this.grade.rota(de.x, de.y, ate.x, ate.y), this.pessoaDe(APRENDIZ));
    this.cao = new Cao(this, this.jogador, { rota: (de, ate) => this.grade.rota(de.x, de.y, ate.x, ate.y), porta: { x: TAPETE.x, y: TAPETE.y + 12 }, bancada: { x: 458, y: 130 } });
    estado.addEventListener('laco', () => { const g = LACOS[estado.grauCao]; som.certo(); setTimeout(() => ui.aviso(`${estado.nomeCao} agora é ${g.nome.toLowerCase()}! ${g.faz}`), 900); });
    this.vestir(false);
    this.correria = new Correria(this, this.jogador, {
      caminho: (de, ate) => { let [x, y] = de, d = 0; for (const p of this.grade.rota(x, y, ...ate)) { d += Math.hypot(p.x - x, p.y - y); x = p.x; y = p.y; } return d; },
      preparar: () => { this.folego = 1; this.cansado = false; this.arfa = 0; this.tempo.molhado = 0; this.rota = []; this.aoChegar = null; this.proximoCarro = 45000; this.silencio = Math.max(this.silencio, 60); if (clima.chove) clima.por(clima.hora, false); },
      livre: () => !this.animando && !this.achatado && !this.encenando && !this.toca && !this.praca.falante && !this.praca.festa.ativa && !estado.visita,
    });
    ui.fone.aoAbrir = () => { this.jogador.setVelocity(0, 0).setFrame('baixo-0').setFlipX(false); this.rota = []; return fotografar(this, this.jogador, () => Math.max(this.scale.width / MUNDO.w, this.scale.height / MUNDO.h)); };
    ui.aoCorreria = (id) => this.correria.chamar(id);
    this.montarAlvos(); this.alvos.push(...this.praca.alvos(), ...this.correria.alvos());
    this.marcas = this.alvos.map((a) => this.add.circle(a.x, a.y, 2.5, 0xffc629).setStrokeStyle(1, 0x1d1519).setDepth(900).setVisible(false));
    this.refazGrade();

    this.cameras.main.setBounds(0, -FOLGA, w, h + FOLGA).startFollow(this.jogador, true, 0.14, 0.14);
    this.scale.on('resize', () => this.enquadrar());
    this.enquadrar();
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => { if (p.button === 0) this.clique(p); });
    // O menu do botão direito engole o "soltou a tecla" e o boneco sai andando sozinho
    window.addEventListener('contextmenu', (e) => { if (!(e.target as HTMLElement).closest?.('input, textarea, a, img')) e.preventDefault(); });
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => { this.input.setDefaultCursor(this.alvoEm(p) ? 'pointer' : 'default'); });

    window.addEventListener('keydown', (e) => { if (!ui.ocupado()) this.teclas.add(e.code); });
    window.addEventListener('keyup', (e) => this.teclas.delete(e.code));
    window.addEventListener('blur', () => this.teclas.clear());
    // Agachado com Ctrl, um W a mais fecharia a aba: o navegador pergunta antes.
    window.addEventListener('beforeunload', (e) => { if (!ui.ocupado() && this.teclas.has('ControlLeft') && this.teclas.size > 1) e.preventDefault(); });
    window.addEventListener('keydown', (e) => { if (e.ctrlKey && !ui.ocupado() && ['KeyS', 'KeyD', 'KeyA', 'KeyE'].includes(e.code)) e.preventDefault(); });
    ui.aoInteragir = () => this.interagir();
    ui.aoTestarNaRua = (fim) => this.testarNaRua(fim);
    ui.aoCena = (c, fim) => this.encenar(c, fim);
    this.visual = this.cara(); this.mobiliar();
    estado.addEventListener('mudou', () => { this.mobiliar(); this.praca.fila.sincronizar(); this.sincronizar(); this.praca.sincronizar(); const vagas = `${this.praca.fila.chave}${!!estado.progresso.passeio}`; if (this.vagas !== vagas) { this.vagas = vagas; this.refazGrade(); } });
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
    const vaga = this.praca.fila.obstaculos(); if (!estado.progresso.passeio) vaga.push({ x: GARAGEM.fusca.x + 5, y: GARAGEM.fusca.y - 28, w: 156, h: 28 });
    const o = this.carro.visible ? [...this.obstaculos, ...vaga, { x: BOX.x + 5, y: BOX.y - 28, w: FUSCA.w - 10, h: 28 }] : [...this.obstaculos, ...vaga];
    this.grade = new Grade(MUNDO.w, MUNDO.h, o, [8, 4]);
  }

  private taca = false; private abriu = 0;
  /** Quem vence a Grande Final ganha o troféu. Em `festa`, ele acabou de chegar. */
  private porTaca(festa: boolean): void {
    this.taca = true; const { x, y, w } = LUGAR_TACA, im = this.add.image(x + w / 2, y, 'taca').setOrigin(0.5, 1).setDepth(y), o = { x: x + 3, y: y - 11, w: w - 6, h: 10 };
    this.add.ellipse(x + w / 2, y - 1, w + 4, 8, 0x1d1519, 0.25).setDepth(-3); this.obstaculos.push(o); this.solidos.add(this.add.rectangle(o.x + o.w / 2, o.y + o.h / 2, o.w, o.h).setVisible(false)); this.refazGrade();
    const j = this.jogador; if (j.x > o.x - 8 && j.x < o.x + o.w + 8 && j.y > o.y - 4 && j.y < o.y + o.h + 8) j.setPosition(300, 330);
    if (!festa) return; som.brilho(); ui.aviso('O troféu da Copa Besouro chegou! Está ao lado da porta da garagem.'); this.tweens.add({ targets: im, scale: { from: 0, to: 1 }, duration: 700, ease: 'Back.easeOut' });
    for (let i = 0; i < 40; i++) { const c = this.add.rectangle(x + w / 2, y - 40, 3, 4, [0xffc629, 0xc2272d, 0x5b9bb5, 0x5fbf80, 0xf2f1e6][i % 5]).setDepth(903), a = Math.random() * Math.PI * 2, d = 20 + Math.random() * 60; this.tweens.add({ targets: c, x: c.x + Math.cos(a) * d, y: { value: c.y + Math.sin(a) * d + 40, ease: 'Quad.easeIn' }, angle: 360, alpha: 0, duration: 1100 + Math.random() * 700, onComplete: () => c.destroy() }); }
  }
  private lerTaca(): void {
    const n = estado.progresso.taca ?? 1, t = (estado.progresso.campeoes ?? []).filter((c) => !c.nome).map((c) => c.t); som.brilho();
    ui.aviso(`Copa Besouro. ${n === 1 ? 'Uma Grande Final vencida' : `${n} Grandes Finais vencidas`}${t.length ? `, com título na temporada ${t.join(', ')}` : ''}.`);
  }
  /** Põe na oficina o que foi comprado e repinta se o perfil mudou. */
  private mobiliar(): void {
    const v = this.cara();
    for (const id of estado.progresso.lembrancas ?? []) if (!this.naParede.has(id)) { this.naParede.add(id); this.add.image(...LUGAR_LEMBRANCA[id], `lb-${id}`).setOrigin(0).setDepth(-4.5); }
    if (v !== this.visual) { this.visual = v; texturaOficina(this); this.fundo.setTexture('fundo'); this.vestir(!!estado.trabalho && sessionStorage.getItem('sujo') === estado.trabalho.os.id); }
    this.orelhao.setTexture(estado.itens.includes('telefone') && estado.itens.includes('celular') ? 'orelhao-solto' : 'orelhao');
    for (const id of estado.itens) {
      if (this.postos.has(id)) continue;
      this.postos.add(id);
      if (id === 'celular') continue;
      if (id === 'sofa') { this.moveis.get('sofa')!.setTexture('m-sofa'); continue; }
      const [x, y, duro] = LUGAR[id], im = this.add.image(x, y, `m-${id}`).setOrigin(0, 1).setDepth(id === 'absorvente' ? -4.2 : id === 'elevador' ? -4 : duro ? y : ['poster', 'neon', 'telefone', 'relogio', 'samambaia', 'tapete'].includes(id) ? -4 : id === 'miniatura' ? 115 : 113);
      if (id === 'neon') this.tweens.add({ targets: im, alpha: 0.55, duration: 90, yoyo: true, repeat: -1, repeatDelay: 2600 });
      if (!duro) continue;
      const o = { x: x + 2, y: y - 12, w: im.width - 4, h: 11 };
      this.add.ellipse(x + im.width / 2, y - 1, im.width + 4, 8, 0x1d1519, 0.25).setDepth(-3);
      this.obstaculos.push(o); this.solidos.add(this.add.rectangle(o.x + o.w / 2, o.y + o.h / 2, o.w, o.h).setVisible(false)); this.refazGrade();
      const j = this.jogador; if (j.x > o.x - 8 && j.x < o.x + o.w + 8 && j.y > o.y - 4 && j.y < o.y + o.h + 8) j.setPosition(300, 330);
    }
  }
  /** Mancha no piso: na rua some devagar, na oficina fica até alguém limpar. */
  private mancha(x: number, y: number, w: number, h: number, cor: number, alfa: number, ms: number, tipo?: TipoSujeira): void {
    if (tipo && this.chao.dentro(x, y)) { this.chao.marcar(tipo, x, y, w, h); return; }
    const m = this.add.ellipse(x, y, w, h, cor, alfa).setDepth(-3);
    this.tweens.add({ targets: m, alpha: 0, delay: ms * 0.6, duration: ms * 0.4, onComplete: () => m.destroy() });
  }
  private caida!: Phaser.GameObjects.Image; private zonaCaixa = { x: -99, y: -99, w: 28, h: 26 };
  /** A caixa escapa das mãos, quica e fica torta no chão. */
  private derrubar(): void {
    const j = this.jogador, lado = j.flipX ? 1 : -1, x = Math.max(16, Math.min(MUNDO.w - 16, j.x + lado * 18)), y = j.y + 5, quebrou = estado.derrubar(x, y), c = this.caida;
    this.tweens.killTweensOf(c); c.setPosition(j.x, j.y - 16).setAngle(0); this.tweens.add({ targets: c, x, y: { value: y, ease: 'Bounce.easeOut' }, angle: lado * 14, duration: 620 }); this.time.delayedCall(210, () => { som.amassou(); if (quebrou) som.vidro(); });
    ui.aviso(quebrou ? 'A caixa caiu! E alguma coisa fez "crec" lá dentro...' : 'A caixa caiu! Por sorte, esta peça aguenta o tombo.');
  }
  /** O que vai no teto: do Fusca do dono, o que ele comprou. Dos clientes, às vezes um bagageiro. */
  private porTeto(meu: TetoId | null, id: string): void {
    const d = meu && desenhoTeto(meu); if (d) { if (this.textures.exists('teto-dono')) this.textures.remove('teto-dono'); this.textures.addCanvas('teto-dono', d); }
    this.bagagem.setTexture(d ? 'teto-dono' : 'bagageiro').setVisible(meu ? !!d : comBagagem(id));
  }
  private cara(): string { return `${JSON.stringify(estado.perfil)}${['primeiro', 'abrir'].includes(estado.progresso.historia ?? '')}`; }
  private naParede = new Set<string>();
  // ---------- quem vem visitar ----------
  private visita!: Phaser.GameObjects.Sprite; private sinal!: Phaser.GameObjects.Image; private visitante = '';
  private pessoaDe(nome: string): Cliente { const r = ui.rosto(nome); return { nome, camisa: r.camisa, pele: r.pele, cabelo: r.cabelo, calca: '#38405a', corCarro: '', falas: [], despedida: '', vestido: !!r.vestido || usaVestido(nome) }; }
  /** Põe na oficina, entrando pela porta, quem veio conversar. */
  private receber(nome: string): void {
    const c = this.pessoaDe(nome), v = this.visita; this.visitante = nome; this.sinal.setTexture('pedido'); texturaPessoa(this, 'visita', { camisa: c.camisa, calca: c.calca, pele: c.pele, cabelo: c.cabelo, vestido: !!c.vestido }); this.tweens.killTweensOf(v);
    v.setTexture('visita', 'baixo-0').setPosition(TAPETE.x + 20, VISITA.y).setScale(nome === 'Tico' ? 0.72 : 1).setDepth(VISITA.y).setVisible(true); this.andar(v, [VISITA], 90, () => v.setFrame('baixo-0'));
  }
  private sairVisita(): void { const v = this.visita; this.visitante = ''; this.andar(v, [{ x: TAPETE.x + 44, y: VISITA.y }], 90, () => { if (!this.visitante) v.setVisible(false); }); }
  /** Conversa com escolhas. O fim só vem depois da resposta. */
  private contar(c: Cliente, n: No, fim: () => void): void { ui.conversa(c, n.falas, n.ops ? undefined : fim, n.ops?.map((o) => ({ t: o.t, f: () => { if (o.fato) estado.fato(o.fato); if (o.vai) this.contar(c, o.vai, fim); else fim(); } }))); }
  private ouvirVisita(): void {
    const nome = estado.visita; if (!nome) return;
    if (nome === 'Marcão' && estado.temChave) { this.contar(this.pessoaDe(nome), estado.devolverChave(), () => { som.certo(); this.sairVisita(); ui.aviso('Chave devolvida. O Marcão gosta mais de você.'); }); return; }
    if (estado.progresso.visitaPor === 'memoria') { const no = estado.ouvirLembranca(); if (no) this.contar(this.pessoaDe(nome), no, () => { som.certo(); this.sairVisita(); }); else this.sairVisita(); return; }
    const cap = estado.receberVisita(); if (!cap) return;
    const c = this.pessoaDe(nome), fim = (): void => { const d = cap.deixa; som.certo(); if (nome === APRENDIZ && estado.aprendiz) { this.visitante = ''; this.visita.setVisible(false); this.aprendiz.chegar(VISITA); ui.aviso('O Rafa agora é seu aprendiz! Fale com ele depois de cada carro entregue.'); return; } this.sairVisita(); const ganhos = d ? [d.lembranca ? `${LEMBRANCAS[d.lembranca]}. Está na parede` : '', d.item ? `${PRESENTES[d.item].nome} na mochila` : '', d.dinheiro ? `R$ ${d.dinheiro} no caixa` : '', d.fas ? `${d.fas} seguidores novos` : ''].filter(Boolean) : []; ui.aviso(ganhos.length ? `${ganhos.join('. ')}.` : `${nome} vai lembrar desta conversa.`); };
    if (cap.deixa?.lembranca !== 'foto') { this.contar(c, cap.no, fim); return; }
    const [mostra, ...resto] = cap.no.falas; this.contar(c, { falas: [mostra] }, () => this.pegarFoto(() => ui.verFoto(() => this.contar(c, { ...cap.no, falas: resto }, fim))));
  }
  private aprendiz!: Aprendiz; private zonaRafa = { x: 0, y: 0, w: 26, h: 48 };
  /** Uma lição por carro. Depois da última, ele se despede e vai embora pela porta. */
  private ensinar(): void {
    const { no, achou, foi, aprende } = estado.aula(); this.contar(this.pessoaDe(APRENDIZ), no, () => {
      if (foi) { this.aprendiz.despedir({ x: TAPETE.x + 44, y: VISITA.y }); som.certo(); ui.aviso('O Rafa voltou para a faculdade. Você ainda vai encontrar ele na praça.'); }
      else if (aprende) { som.certo(); ui.aviso(`O Rafa aprendeu a ${aprende}.${achou ? ` R$ ${achou} no caixa.` : ''}`); }
    });
  }
  /** Ela estende a foto, você pega com as duas mãos e olha. */
  private pegarFoto(fim: () => void): void {
    const j = this.jogador, v = this.visita, f = this.add.image(v.x, v.y - 18, 'lb-foto').setDepth(Math.max(j.y, v.y) + 3).setScale(0.3);
    ui.travado = this.encenando = true; this.rota = []; this.aoChegar = null; j.setVelocity(0, 0).setFlipX(false).setFrame('baixo-carga-0'); this.dir = 'baixo'; som.papel();
    this.tweens.chain({ targets: f, tweens: [{ scale: 0.8, duration: 260, ease: 'Back.easeOut' }, { x: j.x, y: j.y - 18, duration: 420, delay: 200, ease: 'Sine.easeInOut' }, { y: j.y - 21, duration: 380 }], onComplete: () => { f.destroy(); j.setFrame('baixo-0'); ui.travado = this.encenando = false; fim(); } });
  }
  /** Fim da abertura: a Dona Marta dá a ideia, e a garagem ganha nome. */
  private abrirOficina(): void {
    this.receber('Dona Marta'); this.contar(this.pessoaDe('Dona Marta'), ABRIR, () => ui.batizar(() => { estado.abriuOficina(); this.sairVisita(); som.certo(); this.cameras.main.flash(500, 255, 214, 106); ui.aviso(`${estado.perfil.oficina} está aberta! O quadro de missões mostra quem precisa de você.`); }));
  }
  private cesta!: Phaser.GameObjects.Image;
  private abrirCesta(): void {
    const c = estado.abrirCesta(); if (!c) return; som.caixa();
    ui.bilhete(c.de, c.bilhete, c.item ? `${PRESENTES[c.item].nome}: ${PRESENTES[c.item].faz} Está na mochila (B).` : `Dentro do envelope tinha R$ ${c.dinheiro}.`, c.item);
  }
  /** Segundos de fôlego infinito que ainda restam. */
  private turbo = 0;
  private vaza(): boolean { const o = estado.trabalho?.os; return !!o && this.daCausa(o, VAZA) && !estado.curado(); }
  private daCausa(o: OrdemServico, l: string[]): boolean { return o.hipoteses.some((h) => h.certa && l.includes(h.id)); }

  private montarAlvos(): void {
    const t = () => estado.trabalho;
    const noBox = () => !!t() && !['chegando', 'relato', 'saindo'].includes(t()!.fase) && !this.animando;
    const tem = (l: string) => !!t()?.pecas.some((p) => p.local === l);
    this.alvos = [
      { id: 'quadro', x: 82, y: 96, raio: 26, rotulo: () => 'Quadro de missões', ativo: () => true, faz: () => ui.quadro(), zona: { x: 54, y: 0, w: 54, h: 42 } },
      { id: 'fotoMarta', x: LUGAR_LEMBRANCA.foto[0] + 14, y: 98, raio: 20, rotulo: () => 'Ver a foto da parede', ativo: () => !!estado.progresso.lembrancas?.includes('foto'), faz: () => ui.verFoto(), zona: { x: LUGAR_LEMBRANCA.foto[0] - 1, y: LUGAR_LEMBRANCA.foto[1] - 1, w: 26, h: 22 } },
      { id: 'taca', x: LUGAR_TACA.x + LUGAR_TACA.w / 2, y: LUGAR_TACA.y + 8, raio: 26, rotulo: () => 'Ver o troféu', ativo: () => this.taca, faz: () => this.lerTaca(), zona: { x: LUGAR_TACA.x, y: LUGAR_TACA.y - 82, w: LUGAR_TACA.w, h: 82 } },
      { id: 'rodo', x: LUGAR_RODO.x, y: LUGAR_RODO.y, raio: 24, rotulo: () => (this.chao.naMao ? 'Guardar o rodo' : 'Pegar o rodo'), ativo: () => !estado.carregando(), faz: () => this.chao.usar(), zona: { x: LUGAR_RODO.x - 14, y: LUGAR_RODO.y - 44, w: 28, h: 44 } },
      { id: 'loja', x: 145, y: 124, raio: 26, rotulo: () => 'Usar o PC', ativo: () => true, faz: () => ui.pc(), zona: { x: 112, y: 56, w: 66, h: 58 } },
      { id: 'bancada', x: 458, y: 126, raio: 46, rotulo: () => (estado.carregando() === 'caixa' ? 'Abrir a caixa e testar na bancada' : tem('testada') ? 'Pegar a peça conferida' : 'Bancada'), ativo: () => true, faz: () => this.usarBancada(), zona: { x: 400, y: 62, w: 116, h: 54 } },
      { id: 'entrega', x: TAPETE.x, y: TAPETE.y + 8, raio: 32, rotulo: () => 'Pegar a caixa', ativo: () => tem('porta'), faz: () => this.pegarCaixa(), zona: { x: TAPETE.x - 27, y: TAPETE.y - 22, w: 54, h: 38 } },
      { id: 'rafa', x: 0, y: 0, raio: 30, rotulo: () => (estado.temAula ? 'Ensinar o Rafa' : 'Falar com o Rafa'), ativo: () => this.aprendiz.presente && (estado.temAula || !this.alvos.some((a) => a.id !== 'rafa' && a.ativo() && Math.hypot(a.x - this.jogador.x, a.y - this.jogador.y) < a.raio)), faz: () => this.ensinar(), zona: this.zonaRafa },
      { id: 'cao', x: CANTO.x, y: CANTO.y, raio: 26, rotulo: () => (estado.cao === 'casa' ? `Brincar com ${estado.nomeCao}` : 'Dar comida ao caramelo'), ativo: () => estado.cao !== 'nao' && !this.cao.ocupado && (!this.cao.solto || !this.alvos.some((a) => a.id !== 'cao' && a.ativo() && Math.hypot(a.x - this.jogador.x, a.y - this.jogador.y) < a.raio)), faz: () => { if (estado.cao === 'casa') { ui.verCao(); return; } const m = estado.cuidarCao(); this.cao.latir(); if (m.includes('mora aqui')) som.certo(); else som.clique(); ui.aviso(m); }, zona: this.zonaCao },
      { id: 'visita', x: VISITA.x, y: VISITA.y + 2, raio: 40, rotulo: () => `Falar com ${this.visitante}`, ativo: () => this.visita.visible && !!estado.visita && this.visitante === estado.visita, faz: () => this.ouvirVisita(), zona: { x: VISITA.x - 13, y: VISITA.y - 44, w: 26, h: 48 } },
      { id: 'cesta', x: TAPETE.x - 46, y: TAPETE.y + 6, raio: 30, rotulo: () => `Ver o presente de ${estado.progresso.cesta?.de}`, ativo: () => this.cesta.visible, faz: () => this.abrirCesta(), zona: { x: TAPETE.x - 62, y: TAPETE.y - 22, w: 32, h: 28 } },
      { id: 'caixaChao', x: 0, y: 0, raio: 30, rotulo: () => 'Pegar a caixa do chão', ativo: () => tem('chao') && !estado.carregando(), faz: () => { if (estado.mover('chao', 'maosFechada')) { som.caixa(); ui.aviso('Agora com calma. Leve até a bancada e abra.'); } }, zona: this.zonaCaixa },
      { id: 'cliente', x: ESPERA.x, y: ESPERA.y, raio: 30, rotulo: () => `Falar com ${t()?.os.cliente.nome ?? 'cliente'}`, ativo: () => this.cliente.visible && !this.animando && !!t(), faz: () => this.falar() },
      { id: 'cochilo', x: 60, y: 372, raio: 30, rotulo: () => (clima.periodo === 'dia' ? 'Cochilar até de noite' : 'Dormir até de manhã'), ativo: () => !t() && !this.toca && !estado.espera.length, faz: () => this.cochilar(), zona: { x: 18, y: 308, w: 84, h: 44 } },
      { id: 'orelhao', x: ORELHAO.x, y: ORELHAO.y + 10, raio: 30, rotulo: () => (this.toca === 'orelhao' ? 'Atender o orelhão' : this.orelhao.texture.key === 'orelhao-solto' ? 'Orelhão fora do gancho' : 'Orelhão'), ativo: () => true, faz: () => this.usarOrelhao(), zona: { x: ORELHAO.x - 17, y: ORELHAO.y - 66, w: 34, h: 66 } },
      { id: 'fixo', x: 538, y: 132, raio: 28, rotulo: () => 'Atender o telefone', ativo: () => this.toca === 'telefone', faz: () => this.atender(), zona: { x: 526, y: 28, w: 26, h: 30 } },
      { id: 'celular', x: 0, y: 0, raio: 20, rotulo: () => 'Atender o celular', ativo: () => this.toca === 'celular', faz: () => this.atender() },
      { id: 'lojaCasa', x: 796, y: 94, raio: 26, rotulo: () => this.lojaAberta ? 'Entrar na Casas Baianas' : 'Loja fechada', ativo: () => true, faz: () => this.entrarNaLoja('casa'), zona: { x: 744, y: 0, w: 104, h: 84 } },
      { id: 'lojaRoupas', x: 906, y: 94, raio: 26, rotulo: () => this.lojaAberta ? 'Entrar na Chein' : 'Loja fechada', ativo: () => true, faz: () => this.entrarNaLoja('roupas'), zona: { x: 854, y: 0, w: 104, h: 84 } },
      { id: 'lojaPet', x: 1433, y: 94, raio: 26, rotulo: () => (estado.cao !== 'casa' ? 'Pedigree: em breve' : this.lojaAberta ? 'Entrar na Pedigree' : 'Loja fechada'), ativo: () => true, faz: () => this.entrarNaLoja('pet'), zona: { x: 1386, y: 0, w: 94, h: 84 } },
      ...PONTOS_CARRO.map(([id, dx, nome]): Alvo => ({
        id, x: BOX.x + dx, y: BOX.y + (id === 'frente' || id === 'motor' ? 0 : 9), raio: 24, rotulo: () => nome, ativo: noBox, faz: () => ui.estacao(id),
      })),
    ];
  }
  private cochilar(): void {
    const c = this.cameras.main; ui.travado = true; this.rota = []; this.jogador.setVelocity(0, 0); c.fadeOut(500);
    this.time.delayedCall(900, () => { clima.cochilar(); estado.contar('cochilos'); c.fadeIn(700); ui.travado = false; ui.aviso(`${clima.nome}. ${clima.periodo === 'dia' ? 'Bom dia! O pescoço reclama, mas passa.' : 'Era para ser só cinco minutos.'}`); });
  }
  // --- Telefone ---
  private usarOrelhao(): void {
    if (this.praca.usarOrelhao()) return;
    if (this.toca === 'orelhao') { this.atender(); return; }
    if (this.orelhao.texture.key === 'orelhao-solto') { ui.aviso('Cansei de trote. Deixei o fone pendurado e agora ninguém toca aqui.'); return; }
    // Sem ninguém ligando, dá para usar o orelhão
    const linha = (nome: string) => ({ nome, camisa: '#5c5a63', calca: '#3d383f', pele: '#8b8e96', cabelo: '#3d383f', corCarro: '', falas: [], despedida: '' }), fim = () => { this.noFone = false; som.clique(); };
    this.noFone = true; this.rota = []; this.jogador.setVelocity(0, 0); som.clique();
    ui.conversa(linha('Orelhão'), [['Tuuuuuu...', 'Tuuuuuu... Tem linha!', 'Tuuuu... Tem um chiclete no gancho.'][Math.floor(Math.random() * 3)]], fim, [
      { t: 'Ligar para a hora certa', f: () => ui.conversa(linha('Hora certa'), [`"${clima.nome}. ${clima.chove ? 'Chove na região.' : 'Tempo firme por enquanto.'}"`], fim) },
      { t: 'Ligar para a mãe', f: () => ui.conversa(linha('Mãe'), LIGA_MAE[Math.floor(Math.random() * LIGA_MAE.length)], fim) },
      { t: 'Procurar moeda no troco', f: () => { fim(); if (Math.random() < 0.2) { estado.receber(1); som.dinheiro(); ui.aviso('Achou R$ 1! O dia está pago.'); } else ui.aviso('Só um papel de bala.'); } },
      { t: 'Desligar', f: fim },
    ]);
  }
  /** Só toca com o box livre e sem tela aberta: ligação é convite, não interrupção. */
  private tocar(dt: number): void {
    // Com um carro no box ainda dá para socorrer mais um, que espera na garagem
    const f0 = estado.trabalho?.fase, vaga = f0 ? (!estado.cheia && !estado.buscar && !estado.trabalho!.os.meu && !['chegando', 'relato', 'entregar', 'saindo'].includes(f0)) : !estado.buscar;
    const livre = !!vaga && !ui.ocupado() && !this.animando && !this.achatado && !this.encenando;
    if (this.toca) {
      const antes = this.tocando; this.tocando += dt;
      if (!livre || this.tocando > 26) { if (this.tocando > 26) ui.aviso(this.toca === 'orelhao' && !estado.itens.includes('telefone') ? 'Parou de tocar. Um telefone fixo tocaria aqui dentro: tem na loja Telefonia, no PC.' : 'Parou de tocar.'); this.toca = null; this.silencio = 14 + Math.random() * 16; this.orelhao.setAngle(0); return; }
      if (Math.floor(this.tocando / 2.4) !== Math.floor(antes / 2.4) || !antes) som.telefone();
      if (this.toca === 'orelhao') this.orelhao.setAngle(this.tocando % 2.4 < 0.7 ? Math.sin(this.tocando * 60) * 2.5 : 0);
      return;
    }
    if (!livre || (this.silencio -= f0 ? dt / 5 : dt) > 0) return;
    const tem = estado.itens, f = tem.includes('telefone'), c = tem.includes('celular');
    // Com o fixo, o orelhão ainda toca de vez em quando, só com besteira. Com os dois, ele fica fora do gancho.
    this.toca = c ? 'celular' : f ? (Math.random() < 0.2 ? 'orelhao' : 'telefone') : 'orelhao'; this.tocando = 0;
    ui.aviso({ orelhao: 'O orelhão do outro lado da rua está tocando!', telefone: 'O telefone da oficina está tocando!', celular: 'Seu celular está tocando!' }[this.toca]);
  }
  private atender(): void {
    const a = this.toca; if (!a) return;
    this.toca = null; this.silencio = 14 + Math.random() * 16; this.orelhao.setAngle(0); som.clique();
    const l = atender(a, estado.fama, this.ultima, a === 'orelhao' && estado.itens.includes('telefone')), guincho = !!estado.trabalho || !!estado.espera.length || Math.random() < 0.4;
    const v = { nome: l.voz, camisa: '#5c5a63', calca: '#3d383f', pele: '#8b8e96', cabelo: '#3d383f', corCarro: '', falas: [], despedida: '' };
    this.noFone = true; this.jogador.setVelocity(0, 0); this.rota = [];
    // No celular, a ligação abre o aparelho na conversa. No fixo e no orelhão, segue a fala de sempre.
    const diz = (falas: string[], fim: () => void, ops?: { t: string; f: () => void }[]): void => { if (a === 'celular') ui.ligaram(v.nome, falas, fim, () => { this.noFone = false; }, ops); else ui.conversa(v, falas, ops ? undefined : fim, ops); };
    if (l.tipo !== 'cliente') { this.ultima = l.falas[0]; estado.contar('trotes'); diz(l.falas, () => { this.noFone = false; ui.aviso(l.tipo === 'trote' ? 'Trote. Nem para ser original.' : l.tipo === 'engano' ? 'Era engano.' : 'Não era para você.'); }); return; }
    const fim = () => { this.noFone = false; };
    if (estado.cheia) { diz([PEDIDO.guincho[0], '> A garagem está cheia. Assim que eu entregar um, você pode ligar de novo.'], () => { fim(); if (estado.proximaVaga()) ui.aviso('Dá para ampliar a garagem: a placa fica no fundo dela.'); }); return; }
    if (!guincho) { diz(PEDIDO.anda, () => { fim(); estado.iniciarChamado(false); }); return; }
    const vem = [...PEDIDO.guincho.slice(0, 3), estado.trabalho ? '> Fique aí fora do carro, longe dos outros. Estou com um no box, o seu espera na garagem.' : PEDIDO.guincho[3]];
    diz(vem, fim, [
      { t: 'Eu mesmo vou buscar', f: () => { fim(); if (estado.aceitarSocorro()) ui.aviso(`${estado.buscar!.cliente.nome} espera na rua. O guincho está na garagem.`); } },
      { t: `Mandar um motorista (R$ ${MOTORISTA})`, f: () => { fim(); if (!estado.gastar(MOTORISTA)) { som.erro(); estado.aceitarSocorro(); ui.aviso('O caixa não paga o motorista. Vá você mesmo: o guincho está na garagem.'); return; } estado.aceitarSocorro(); estado.trouxe({ trancos: 0, pulou: true }); } },
      { t: 'Hoje não consigo', f: fim },
    ]);
  }
  /** O mecânico entra no guincho, busca o cliente e volta com o carro. */
  private guiar(): void {
    const os = estado.buscar, j = this.jogador; if (!os || estado.carregando()) { ui.aviso('Largue a peça antes de dirigir.'); return; }
    if (['chegando', 'saindo'].includes(estado.trabalho?.fase ?? '')) { ui.aviso('Espere o carro do box parar de manobrar.'); return; }
    const corpo = j.body as Phaser.Physics.Arcade.Body, desce = (x: number, y: number) => { corpo.enable = true; corpo.reset(x, y); j.setVisible(true); this.sombra.setVisible(true); ui.travado = false; this.dirigindo = null; };
    ui.travado = true; this.rota = []; this.aoChegar = null; j.setVelocity(0, 0).setVisible(false); corpo.enable = false; this.sombra.setVisible(false); this.barra.clear(); som.chave();
    this.praca.fila.partir(() => ui.viagem(os, (v) => {
      ui.travado = true; this.dirigindo = () => desce(BOX.x + FUSCA.w + 40, BOX.y + 34); this.praca.fila.voltou = () => desce(GARAGEM.guincho.x + 40, GARAGEM.guincho.y + 16);
      const onde = estado.trouxe(v); if (onde === 'box') { this.praca.fila.voltou = null; this.praca.fila.guardar(); } else this.dirigindo = null;
      ui.aviso(v.trancos ? `${os.cliente.nome} chegou sacudido: ${v.trancos === 1 ? 'um tranco' : `${v.trancos} trancos`} no caminho e menos paciência.` : v.pulou ? `${os.cliente.nome} chegou com o carro.` : `Viagem sem nenhum tranco! ${os.cliente.nome} pagou R$ 20 a mais.`);
    }));
  }
  private dirigindo: (() => void) | null = null;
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
    if (t.fase === 'relato') ui.conversa(c, [...(t.os.meu ? [] : estado.saudacao(c.nome)), ...c.falas], () => { estado.fase('investigar'); this.andar(this.cliente, [{ x: 140, y: 376 }, SOFA], 70); });
    else if (t.fase === 'entregar') ui.conversa(c, [GENIOS[c.nome] && !t.os.meu ? GENIOS[c.nome].sai[t.errosDiag || t.errosCompra || t.tempo > t.os.prazo ? 'ruim' : 'bom'] : c.despedida], () => { const r = estado.entregar(); som.dinheiro(); if ([t.os, t.os.inicio].some((o) => o && this.daCausa(o, MEXE))) this.chao.respingar(BOX.x, FUSCA.w, BOX.y); this.sair(() => ui.resultado(r)); });
    else if (t.aCombinar) ui.combinar();
    else { const vira = estado.amolecer(c.nome); if (!t.os.meu) estado.prosear(c.nome); if (vira) som.certo(); const m = vira || t.os.meu ? undefined : estado.memoria(c.nome); if (m) { this.contar(c, estado.lembrar(m), () => {}); return; } ui.conversa(c, vira?.falas ?? estado.papo(sessionStorage.getItem('sujo') === t.os.id)); }
  }
  /** O cliente do box está no sofá, parado. */
  private sentado(): boolean { return this.cliente.visible && this.cliente.x === SOFA.x && this.cliente.y === SOFA.y; }
  /** Ficou na rua com a tempestade em cima: raio de desenho animado, com esqueleto e fumaça. */
  private levarRaio(): void {
    const j = this.jogador, g = this.add.graphics().setDepth(905); if (this.encenando || this.achatado || this.arfa || ui.ocupado() || !j.visible) { g.destroy(); return; }
    this.encenando = true; this.tempo.tostado = true; this.rota = []; this.aoChegar = null; j.setVelocity(0, 0).setFlipX(false).setFrame('baixo-0').setAngle(0); this.dir = 'baixo'; som.trovao(); som.choque();
    const x = Math.round(j.x), y = Math.round(j.y), pts = [{ x: x + 26, y: y - 330 }, { x: x - 14, y: y - 250 }, { x: x + 12, y: y - 190 }, { x: x - 16, y: y - 120 }, { x: x + 8, y: y - 84 }, { x, y: y - 44 }];
    let sorri = false; const osso = (a: number, b: number, w: number, h: number) => g.fillRect(x + a, y + b, w, h);
    this.tweens.addCounter({ from: 0, to: 3.6, duration: 3600, onUpdate: (q) => {
      const t = q.getValue() ?? 0; g.clear();
      if (t < 1.1) {
        // Três clarões lentos: silhueta escura com os ossos à mostra
        const aceso = Math.floor(t / 0.36) % 2 === 0; j.setPosition(x + (Math.floor(t * 14) % 2 ? 1 : -1), y - 2).setTintFill(aceso ? 0x1d1519 : 0x3a3f6b);
        if (t < 0.5) g.lineStyle(9, 0x9fb8ff, 0.5).strokePoints(pts).lineStyle(4, 0xffffff, 1).strokePoints(pts);
        g.fillStyle(0xf4f2e6, aceso ? 1 : 0.55); osso(-6, -39, 12, 9); osso(-4, -30, 8, 3); osso(-1, -26, 2, 13); for (const k of [-25, -21, -17]) osso(-6, k, 12, 2); osso(-10, -25, 2, 12); osso(8, -25, 2, 12); osso(-6, -13, 12, 2); osso(-6, -11, 2, 9); osso(4, -11, 2, 9);
        g.fillStyle(0x1d1519, 1); osso(-4, -36, 3, 3); osso(1, -36, 3, 3); return;
      }
      if (t < 3) { if (!sorri) { sorri = true; j.setPosition(x, y).setTint(0x5a5054).setFrame('tonto'); som.suspiro(); } g.fillStyle(0x2b252b, 1); for (let i = -2; i < 3; i++) g.fillTriangle(x + i * 4 - 2, y - 41, x + i * 4 + 2, y - 41, x + i * 5, y - 50); for (let i = 0; i < 4; i++) { const k = (t * 0.7 + i / 4) % 1; g.fillStyle(0xb9b4ac, 0.6 * (1 - k)).fillCircle(x - 6 + i * 4, y - 46 - k * 24, 2.5 + k * 4); } return; }
      j.setTint(0x9a9094).setFrame('baixo-0');
    }, onComplete: () => { g.destroy(); j.clearTint(); this.encenando = false; this.tempo.tostado = false; } });
    estado.contar('raios'); ui.aviso('Zap! Fora do jogo não tem graça: trovejou, entre. Nada de campo aberto nem de árvore.');
  }
  private escorrega = 4;
  private cao!: Cao; private zonaCao = { x: 0, y: 0, w: 34, h: 28 };
  /** Correr de sapato molhado: uma hora o chão some. */
  private escorregar(dt: number, corre: boolean): void {
    if (!corre || this.encenando || estado.veste.pes === 'borracha' || this.tempo.molhado < 0.35 || estado.carregando() === 'peca') { this.escorrega = Math.min(4, this.escorrega + dt * 0.4); return; }
    const piso = this.jogador.x < MUNDO.rua; if ((this.escorrega -= dt * (piso ? 2.2 : 1) * (0.6 + Math.random() * 0.8)) > 0) return;
    this.escorrega = 5 + Math.random() * 4; const j = this.jogador, v = (j.body as Phaser.Physics.Arcade.Body).velocity.clone(); estado.contar('escorregoes'); som.pneu(0.25); if (estado.carregando() === 'caixa') this.derrubar(); this.cairSentado(); j.setVelocity(v.x * 0.9, v.y * 0.9); j.setAngle(v.x > 0 ? -12 : 12);
    this.time.delayedCall(420, () => { j.setVelocity(0, 0).setAngle(0); som.amassou(); });
    ui.aviso(['Sapato molhado não faz curva.', 'Caiu com estilo. Ninguém viu. Quase ninguém.', 'Chão molhado: 1. Mecânico: 0.'][Math.floor(Math.random() * 3)]);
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
    const no = t?.caiu, caida = !!no && t!.pecas.some((p) => p.local === 'chao'); if (caida && !this.caida.visible) this.caida.setPosition(no.x, no.y).setAngle(14).setDepth(no.y); this.caida.setVisible(caida);
    if (no) { const a = this.alvos.find((k) => k.id === 'caixaChao')!; a.x = no.x; a.y = no.y; Object.assign(this.zonaCaixa, { x: no.x - 14, y: no.y - 22 }); }
    const vem = estado.visita && !['chegando', 'relato', 'saindo'].includes(t?.fase ?? '') && t?.os.cliente.nome !== estado.visita ? estado.visita : ''; if (vem && this.visitante !== vem) this.receber(vem); else if (!vem && this.visitante && estado.visita === this.visitante) { this.visita.setVisible(false); this.visitante = ''; }
    this.cesta.setVisible(!!estado.progresso.cesta && t?.fase !== 'saindo');
    this.entrega.setVisible(!!t?.pecas.some((p) => p.local === 'porta'));
    const ligado = t?.chave === 'running' && !this.animando;
    this.fumaca.emitting = ligado;
    if (!this.animando) som.motor(ligado);
    if (t) som.jeito(vivo.reacoes().motor);
    if (!t) {
      if (this.osAtual) { this.osAtual = ''; this.carro.setVisible(false); this.bagagem.setVisible(false); this.sombraCarro.setVisible(false); this.cliente.setVisible(false); this.refazGrade(); }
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
    texturaFusca(this, c.corCarro, t.os.meu);
    texturaPessoa(this, 'cliente', { camisa: c.camisa, calca: c.calca, pele: c.pele, cabelo: c.cabelo, vestido: usaVestido(c.nome) });
    this.carro.setTexture('fusca').setVisible(true); this.porTeto(t.os.meu ? estado.visual.teto : null, t.os.id);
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
    this.bagagem.setPosition(x + 82, BOX.y - 56).setDepth(BOX.y - 3.9);
    this.fumaca.setPosition(x + FUSCA.w - 4, BOX.y - 8).setDepth(BOX.y - 5);
  }
  /** `mudo`: o motor não pega e o carro chega empurrado. */
  private dirigir(de: number, para: number, ms: number, fim: () => void, mudo = false): void {
    this.animando = true;
    this.rota = [];
    if (!mudo) { som.motor(true); som.acelerar(true); }
    this.time.delayedCall(ms * (para < de ? 0.35 : 0.85), () => som.acelerar(false));
    this.fumaca.emitting = !mudo;
    this.porCarro(de); const vaza = this.vaza();
    this.tweens.addCounter({
      from: de, to: para, duration: ms, ease: para < de ? 'Sine.easeOut' : 'Sine.easeIn',
      onUpdate: (tw) => { const x = Math.round(tw.getValue() ?? para); this.porCarro(x); if (vaza && Math.abs(x - this.pingo) > 26 && x < MUNDO.rua) { this.pingo = x; this.mancha(x + FUSCA.w - 30, BOX.y + 2 + Math.random() * 4, 7 + Math.random() * 7, 3, 0x17100d, 0.75, 45000, 'oleo'); } this.atropelar(x); this.carro.setTexture(`fusca-${Math.abs(Math.floor(x / 4)) % 4}`); },
      onComplete: () => { this.porCarro(para); this.carro.setTexture('fusca'); this.fumaca.emitting = false; som.motor(false); this.animando = false; fim(); if (this.achatado) this.levantar(); },
    });
  }
  /** Vem pela rua de frente, vira na esquina e só então entra de lado. */
  private daRua(f: () => void, cor: string): void {
    this.animando = true; this.carro.setVisible(false); this.bagagem.setVisible(false); this.sombraCarro.setVisible(false); this.rota = [];
    if (!estado.trabalho?.os.naoPega) som.motor(true);
    const k = `chega-${Phaser.Math.RND.uuid()}`; this.textures.addCanvas(k, carroRua('fusca', cor, true));
    const im = this.vertical = this.add.image(MUNDO.rua + 49, -FOLGA - 10, k).setOrigin(0.5, 0.96).setDepth(BOX.y - 20);
    this.tweens.add({ targets: im, y: BOX.y + 2, duration: 1300, ease: 'Sine.easeOut', onUpdate: () => this.naRua(im), onComplete: () => { im.destroy(); this.vertical = null; this.textures.remove(k); this.virar(0.25, 1, () => { this.porTeto(estado.trabalho?.os.meu ? estado.visual.teto : null, this.osAtual); f(); }); } });
  }
  private virar(de: number, para: number, f: () => void): void {
    const meio = ESQUINA + FUSCA.w / 2; this.carro.setVisible(true); this.sombraCarro.setVisible(true); this.bagagem.setVisible(false);
    this.tweens.addCounter({ from: de, to: para, duration: 260, onUpdate: (t) => { const k = t.getValue() ?? 1; this.porCarro(ESQUINA); this.carro.setScale(k, 1).setX(meio - (FUSCA.w / 2) * k); this.sombraCarro.setScale(k, 1).setX(meio); }, onComplete: () => { this.carro.setScale(1); this.sombraCarro.setScale(1); this.porCarro(ESQUINA); f(); } });
  }
  private praRua(f: () => void, cor: string, rapido = false): void {
    this.animando = true;
    this.virar(1, 0.25, () => {
      this.carro.setVisible(false); this.sombraCarro.setVisible(false);
      const k = `sai-${this.time.now}`; this.textures.addCanvas(k, carroRua('fusca', cor, false));
      const im = this.vertical = this.add.image(MUNDO.rua + 87, BOX.y + 2, k).setOrigin(0.5, 0.96).setDepth(BOX.y - 20);
      this.tweens.add({ targets: im, y: -FOLGA - 12, duration: rapido ? 800 : 1300, ease: 'Sine.easeIn', onUpdate: () => this.naRua(im), onComplete: () => { im.destroy(); this.vertical = null; this.textures.remove(k); this.animando = false; f(); } });
    });
  }
  /** Atravessou sem olhar: o carro da rua também atropela. */
  private naRua(im: Phaser.GameObjects.Image): void {
    const j = this.jogador; if (this.achatado || !j.visible || Math.abs(j.x - im.x) > 20 || j.y < im.y - 26 || j.y > im.y + 4) return;
    this.achatado = true; estado.contar('amassado'); this.rota = []; this.aoChegar = null; j.setVelocity(0, 0).setFrame('baixo-0'); som.amassou();
    this.tweens.add({ targets: j, scaleX: 1.7, scaleY: 0.16, duration: 90 }); this.time.delayedCall(500, () => this.levantar());
  }
  /** O mecânico entra, sai de ré, dá a volta na rua e estaciona de novo no box. */
  private testarNaRua(fim: () => void): void {
    const j = this.jogador, fora = ESQUINA, cor = estado.trabalho!.os.cliente.corCarro;
    ui.travado = true; this.rota = []; this.aoChegar = null; j.setVisible(false).setVelocity(0, 0); this.sombra.setVisible(false);
    this.dirigir(BOX.x, fora, 2000, () => this.praRua(() => ui.volta(() => this.daRua(() => this.dirigir(fora, BOX.x, 2000, () => {
      this.refazGrade(); j.setPosition(BOX.x + 86, BOX.y + 40).setVisible(true); this.sombra.setVisible(true); this.tirarDoCarro();
      ui.travado = false; ui.retomar(); fim();
    }), cor)), cor));
  }
  /** Ficou no caminho do Fusca: vira tapete por um instante, como em desenho animado. */
  private atropelar(x: number): void {
    const j = this.jogador, dentro = j.visible && j.y > BOX.y - 30 && j.y < BOX.y + 12 && j.x > x + 6 && j.x < x + FUSCA.w - 6;
    if (dentro && !this.achatado) {
      this.achatado = true; estado.contar('amassado'); this.rota = []; this.aoChegar = null; j.setVelocity(0, 0).setFrame('baixo-0'); som.amassou();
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
  private vestir(sujo: boolean): void { this.jogador.setTexture(this.praca?.semBone() ? 'mecanico-sem' : sujo ? 'mecanico-sujo' : 'mecanico', 'baixo-0'); }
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
      if (!espera) this.naRua(im);
      if (!espera) im.y += (desce ? 1 : -1) * c.vel * dt;
      im.setDepth(im.y - 30);
      if (im.y < -FOLGA - 12 || im.y > MUNDO.h + 60) { const k = im.texture.key; im.destroy(); this.textures.remove(k); return false; }
      return true;
    });
  }
  /** Trombada na praça: cai de bunda no chão e levanta rindo. */
  private cairSentado(): void {
    const j = this.jogador; this.encenando = true; this.rota = []; this.aoChegar = null; j.setVelocity(0, 0).setFrame('sentado').setFlipX(false); this.barra.clear();
    this.tweens.add({ targets: j, scaleY: { from: 0.72, to: 1 }, duration: 320, ease: 'Back.easeOut' });
    this.time.delayedCall(1700, () => { j.setScale(1).setFrame('baixo-0'); this.encenando = false; });
  }
  /** Levantou tonto: estrelinhas girando, tira o boné com uma mão, esfrega a cabeça com a outra e veste de novo. */
  private fazerCareta(dt: number): void {
    if (!this.careta) return;
    const g = this.rosto.clear(), j = this.jogador, antes = this.careta, t = (this.careta += dt);
    if (t > 3.3) { this.careta = 0; this.achatado = this.levantando = false; j.setAngle(0).setFrame('baixo-0'); return; }
    const esfrega = t > 0.9 && t < 2.8;
    j.setFlipX(false).setFrame(esfrega ? `cocar-${Math.floor(t * 5) % 2}` : t > 2.95 ? 'baixo-0' : 'tonto').setAngle(t < 0.9 ? Math.sin(t * 9) * 5 * (1 - t / 0.9) : 0);
    if ((antes < 0.9 && t >= 0.9) || (antes < 2.8 && t >= 2.8)) som.clique();
    if (esfrega && Math.floor(t * 5) !== Math.floor(antes * 5)) {
      som.passo(); // e lá se vão as gotas de suor
      const lado = Math.floor(t * 5) % 2 ? 1 : -1, s = this.add.rectangle(j.x + lado * 9, j.y - 40, 2, 4, 0x7fd0e8).setStrokeStyle(1, 0x1d1519).setDepth(j.y + 2);
      this.tweens.add({ targets: s, x: s.x + lado * 11, y: { value: j.y - 14, ease: 'Quad.easeIn' }, alpha: { from: 1, to: 0.2 }, duration: 480, onComplete: () => s.destroy() });
    }
    if (t > 2.5) return;
    // Estrelas em volta da cabeça, passando pela frente e por trás
    for (let i = 0; i < 3; i++) {
      const a = t * 4.5 + (i * Math.PI * 2) / 3, x = Math.round(j.x + Math.cos(a) * 15), y = Math.round(j.y - 45 + Math.sin(a) * 4), k = Math.sin(a) > 0 ? 1 : 0.55;
      g.setDepth(j.y + 1).fillStyle(0x1d1519, k).fillRect(x - 3, y - 1, 7, 3).fillRect(x - 1, y - 3, 3, 7).fillStyle(0xffc629, k).fillRect(x - 2, y, 5, 1).fillRect(x, y - 2, 1, 5);
    }
  }
  private chegar(): void {
    const naoPega = estado.trabalho!.os.naoPega;
    const chamado = (!!estado.trabalho!.os.chamado || !!estado.trabalho!.os.queimado) && naoPega;
    if (naoPega) ui.aviso(chamado ? (estado.trabalho!.os.guardado ? 'O guincho foi buscar o carro na garagem.' : 'O guincho está trazendo o carro.') : 'Este chegou empurrado: o motor não pega.'); else if (vivo.reacoes().buzina) som.buzina();
    const jaEstava = this.praca.fila.saiu; this.cliente.setVisible(!!jaEstava); if (jaEstava) this.cliente.setPosition(jaEstava.x, jaEstava.y).setDepth(jaEstava.y + 1);
    const c = estado.trabalho!.os.cliente, jeito = naoPega ? 'normal' : jeitoDe(c.nome, !!estado.trabalho!.os.urgente), fora = ESQUINA;
    const parou = () => {
      this.refazGrade();
      this.tirarDoCarro();
      if (jaEstava) this.cliente.setPosition(jaEstava.x, jaEstava.y).setVisible(true); else this.cliente.setPosition(BOX.x + 86, BOX.y + 12).setVisible(true);
      this.andar(this.cliente, jaEstava ? [{ x: 140, y: 376 }, ESPERA] : [ESPERA], jeito === 'agoniado' ? 150 : 70, () => { if (estado.trabalho?.fase === 'chegando') estado.fase('relato'); });
    };
    const espera = (ms: number, f: () => void) => { this.animando = true; this.time.delayedCall(ms, f); };
    if (chamado) { this.rebocar(parou); return; }
    this.daRua(() => this.entrar(jeito, fora, naoPega, c.nome, parou, espera), c.corCarro);
  }
  /** O guincho entra de ré com o carro na lança, solta no box e vai embora. */
  private rebocar(parou: () => void): void {
    const g = this.add.image(0, BOX.y + 1, 'guincho').setOrigin(0, 0.97).setDepth(BOX.y - 3), x0 = REBOQUE; this.animando = true; this.praca.guincho.setVisible(false);
    const por = (x: number) => { this.porCarro(x); if (this.dirigindo) this.jogador.setPosition(Math.min(700, x + FUSCA.w + 40), BOX.y + 34); g.setX(x + FUSCA.w - 12); this.atropelar(x); this.carro.setTexture(`fusca-${Math.abs(Math.floor(x / 4)) % 4}`); };
    som.motor(true);
    por(x0); g.setVisible(false); this.carro.setVisible(false); this.sombraCarro.setVisible(false); this.bagagem.setVisible(false);
    pelaRua(this, -FOLGA - 12, BOX.y + 2, estado.trabalho!.os.cliente.corCarro, () => dobrar(this, [this.carro, g], true, () => { this.sombraCarro.setVisible(true); this.porTeto(null, this.osAtual); this.tweens.addCounter({ from: x0, to: BOX.x, duration: 2700, ease: 'Sine.easeInOut', onUpdate: (t) => por(Math.round(t.getValue() ?? BOX.x)), onComplete: () => {
      this.carro.setTexture('fusca'); som.ferramenta(); this.tweens.add({ targets: g, x: NA_RUA, duration: 1700, delay: 500, ease: 'Sine.easeIn', onComplete: () => { dobrar(this, [g], false, () => { g.destroy(); pelaRua(this, BOX.y + 2, MUNDO.h + 60, null, () => this.praca.guincho.setVisible(true), (im) => this.naRua(im)); }); som.motor(false); this.animando = false; this.dirigindo?.(); if (this.achatado) this.levantar(); parou(); } });
    } }); }), (im) => this.naRua(im));
  }
  private entrar(jeito: string, fora: number, naoPega: boolean, nome: string, parou: () => void, espera: (ms: number, f: () => void) => void): void {
    // Ainda está aprendendo: passa do box, volta demais e só acerta na terceira.
    if (jeito === 'aprendiz') this.dirigir(fora, BOX.x - 40, 2900, () => { ui.aviso(`${nome} passou do box. Calma, dá para arrumar.`); espera(700, () => this.dirigir(BOX.x - 40, BOX.x + 26, 1300, () => espera(500, () => this.dirigir(BOX.x + 26, BOX.x, 900, parou)))); });
    // Com pressa: freia cantando pneu antes da vaga e completa num tranco.
    else if (jeito === 'agoniado') { this.dirigir(fora, BOX.x + 44, 1500, () => { ui.aviso(`${nome} chegou com muita pressa.`); espera(350, () => { som.buzina(); this.dirigir(BOX.x + 44, BOX.x, 420, parou); }); }); this.time.delayedCall(900, () => { som.pneu(0.6); this.riscar(BOX.x + 70, BOX.x + 190); }); }
    else this.dirigir(fora, BOX.x, naoPega ? 4600 : 2600, parou, naoPega);
  }
  /** Marcas de pneu no piso. */
  private riscar(de: number, ate: number): void { for (const y of [BOX.y - 1, BOX.y + 5]) for (let x = de; x < ate; x += 12) this.mancha(x, y, 15, 2.4, 0x2b252b, 0.55, 30000, 'pneu'); }
  private tirarDoCarro(): void {
    const r = new Phaser.Geom.Rectangle(BOX.x - 4, BOX.y - 36, FUSCA.w + 8, 42);
    if (r.contains(this.jogador.x, this.jogador.y)) this.jogador.setPosition(300, 330);
  }
  private sair(fim: () => void): void {
    this.andar(this.cliente, [{ x: 140, y: 376 }, { x: BOX.x + 86, y: BOX.y + 12 }], 110, () => {
      this.cliente.setVisible(false);
      const o = estado.trabalho!.os, canta = cantaPneu(o.cliente.nome, !!o.urgente);
      if (canta) { som.pneu(0.9); this.riscar(BOX.x + FUSCA.rodaTraseira - 6, BOX.x + FUSCA.rodaTraseira + 90); }
      this.dirigir(BOX.x, ESQUINA, canta ? 1200 : 2000, () => this.praRua(() => { estado.desistir(); fim(); }, o.cliente.corCarro, canta));
    });
  }
  private andar(s: Phaser.GameObjects.Sprite, pontos: { x: number; y: number }[], vel: number, fim?: () => void): void {
    const [p, ...resto] = pontos;
    if (!p) { s.setFrame('baixo-0').setFlipX(false); fim?.(); return; }
    const dx = p.x - s.x, dy = p.y - s.y, d = Math.abs(dx) > Math.abs(dy) ? 'lado' : dy < 0 ? 'cima' : 'baixo';
    s.setFlipX(d === 'lado' && dx > 0);
    this.tweens.add({
      targets: s, x: p.x, y: p.y, duration: (Math.hypot(dx, dy) / vel) * 1000,
      onUpdate: () => { s.setOrigin(0.5, 0.94).setFrame(`${d}-${Math.floor(this.time.now / 130) % 4}`).setDepth(s.y); },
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
    if (this.turbo > 0) { this.turbo -= s; this.folego = 1; if (this.turbo <= 0) ui.aviso('O efeito do biscoito passou. Voltou o fôlego de sempre.'); }
    if (this.folego === 0 && !this.cansado) { if (estado.carregando() === 'caixa') this.derrubar(); this.cansado = true; this.arfa = 0.001; this.rota = []; this.aoChegar = null; this.teclas.clear(); } else if (this.folego > 0.4 && !this.arfa) this.cansado = false;
    const g = this.barra.clear(), { x, y } = this.jogador; if (this.turbo > 0) { g.setDepth(y + 2).fillStyle(0x1d1519, 1).fillRect(x - 13, y + 5, 26, 5).fillStyle(0xffe27a, 1).fillRect(x - 12, y + 6, Math.max(1, (24 * this.turbo) / DURA_BISCOITO), 3); return; } if (this.folego >= 1) return;
    g.setDepth(y + 2).fillStyle(0x1d1519, 1).fillRect(x - 13, y + 5, 26, 5).fillStyle(this.cansado ? 0xc2272d : this.folego < 0.35 ? 0xffc629 : 0x5fbf80, 1).fillRect(x - 12, y + 6, Math.max(1, 24 * this.folego), 3);
  }

  private congelado = false;
  /** Pausa de verdade: gente, carros, chuva, relógio, telefone e motor param juntos. */
  private congelar(p: boolean): void {
    this.congelado = p; this.time.paused = p; som.pausar(p);
    if (p) { this.tweens.pauseAll(); this.physics.world.pause(); this.anims.pauseAll(); this.fumaca.pause(); this.teclas.clear(); } else { this.tweens.resumeAll(); this.physics.world.resume(); this.anims.resumeAll(); this.fumaca.resume(); }
  }
  update(_t: number, dt: number): void {
    if (ui.pausado !== this.congelado) this.congelar(ui.pausado);
    if (this.congelado) return; this.aprendiz.atualizar(Math.min(0.1, dt / 1000), !ui.ocupado() && !this.encenando, this.jogador); Object.assign(this.zonaRafa, { x: this.aprendiz.im.x - 13, y: this.aprendiz.im.y - 44 }); Object.assign(this.alvos.find((a) => a.id === 'rafa')!, { x: this.aprendiz.im.x, y: this.aprendiz.im.y + 2 });
    this.cao.atualizar(Math.min(0.1, dt / 1000), !ui.ocupado() && !this.animando && !this.encenando); Object.assign(this.zonaCao, { x: this.cao.im.x - 17, y: this.cao.im.y - 26 }); const ac = this.alvos.find((a) => a.id === 'cao')!; ac.x = this.cao.im.x; ac.y = this.cao.im.y;
    for (const [im, k] of this.lojas) { const t = k === 'loja-pet' && estado.cao !== 'casa' ? 'loja-pet-breve' : this.lojaAberta ? k : `${k}-noite`; if (im.texture.key !== t) im.setTexture(t); }
    if (!this.taca && estado.progresso.taca && !ui.ocupado()) this.porTaca(_t - this.abriu > 1500);
    this.sinal.setVisible(this.visita.visible && !!estado.visita && !ui.ocupado()).setPosition(this.visita.x, this.visita.y - 52 * this.visita.scaleY + Math.sin(_t / 250) * 2);
    if (estado.progresso.historia === 'abrir' && !estado.trabalho && !this.animando && !ui.ocupado()) this.abrirOficina();
    const j = this.jogador, k = this.teclas, livre = !ui.ocupado() && !this.achatado && !this.arfa;
    ui.molhado = this.tempo.molhado > 0.35;
    vivo.passo(Math.min(0.1, dt / 1000), ui.noCarro());
    this.fazerCareta(dt / 1000); this.arfar(dt / 1000); this.rodarTransito(Math.min(0.1, dt / 1000)); this.tocar(Math.min(0.1, dt / 1000)); this.praca.atualizar(Math.min(0.1, dt / 1000)); this.praca.festa.atualizar(Math.min(0.1, dt / 1000), livre && !this.achatado && !this.encenando, (this.jogador.body as Phaser.Physics.Arcade.Body).velocity.length() < 1); this.chao.atualizar(Math.min(0.1, dt / 1000), livre && !this.encenando, this.dir); this.tempo.atualizar(Math.min(0.1, dt / 1000), !ui.ocupado());
    if (!this.animando) {
      const b = vivo.balanco();
      this.carro.setPosition(BOX.x + b.x * 0.6, BOX.y + b.y * 0.6 - this.erguido); this.bagagem.setPosition(this.carro.x + 82, this.carro.y - 56); this.fumaca.frequency = 190 - vivo.vivo.giro * 150;
    }
    this.desenharLuzes();
    let vx = 0, vy = 0;
    if (livre) {
      vx = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0) + ui.manche.x;
      vy = (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0) - (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) + ui.manche.y;
    } else k.clear();
    const carga = estado.carregando();
    const quer = livre && (k.has('ShiftLeft') || k.has('ShiftRight') || ui.correndo), corre = quer && !this.cansado;
    const agacha = livre && !corre && !carga && (k.has('ControlLeft') || k.has('ControlRight') || k.has('KeyC') || ui.agachado);
    let vel = (corre ? 210 : agacha ? 55 : 140) * (carga ? 0.7 : 1);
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
    if (livre && !this.animando) estado.olharChave();
    if (livre && !this.animando) { const q = estado.progresso.marcado?.quem, a = estado.olharAgenda(); if (a) { som.pista(); ui.aviso(a === 'chegou' ? `${q} chegou! Está esperando você na praça.` : `${q} ${FALTOU}`); } }
    this.praca.encontro();
    const anda = m > 0.15; this.correria.atualizar(Math.min(0.1, dt / 1000), agacha);
    this.respirar(dt / 1000, anda && corre, anda, !!carga); this.escorregar(dt / 1000, anda && corre && livre);
    // Um minuto de serviço a cada segundo andando: correndo se chega antes.
    if (anda && (this.andado += dt) >= 1000) { this.andado = 0; estado.andou(1); }
    if (anda) {
      this.dir = Math.abs(vx) > Math.abs(vy) * 1.1 ? 'lado' : vy < 0 ? 'cima' : 'baixo';
      if (this.dir === 'lado') j.setFlipX(vx > 0);
      const antes = Math.floor(this.relogioPasso);
      this.relogioPasso += (dt / 1000) * (vel / 14);
      if (Math.floor(this.relogioPasso) !== antes && Math.floor(this.relogioPasso) % 2 && !agacha) som.passo();
    } else this.relogioPasso = 0;
    // Quem fala abre e fecha a boca e balança um pouco.
    const fala = ui.falando, abre = Math.floor(this.time.now / 95) % 2 === 1;
    if (this.praca.falante) this.clienteFalou = false;
    else if (this.sentado()) { this.cliente.setFrame(fala === 'cliente' && abre && !this.praca.fila.falando ? 'sofa-fala' : 'sofa').setFlipX(false).setOrigin(0.5, NO_SOFA); this.clienteFalou = false; }
    else if (!this.praca.fila.falando && (fala === 'cliente' || this.clienteFalou)) { this.cliente.setFrame(fala === 'cliente' && abre ? 'baixo-fala' : 'baixo-0').setFlipX(false).setOrigin(0.5, fala === 'cliente' && abre ? 0.96 : 0.94); this.clienteFalou = fala === 'cliente'; }
    if (this.noFone && !this.achatado) { this.dir = 'baixo'; j.setFlipX(false).setFrame(fala === 'mecanico' && abre ? 'fone-fala' : 'fone'); }
    else if (fala === 'mecanico' && !carga) { this.dir = 'baixo'; j.setFlipX(false).setFrame(abre ? 'baixo-fala' : 'baixo-0'); }
    else if (!this.achatado && !this.encenando && !this.arfa && this.praca.festa.dancando && !anda && !carga) { this.dir = 'baixo'; j.setFrame(this.praca.festa.passo(0)).setFlipX(false); }
    else if (!this.achatado && !this.encenando && !this.arfa) j.setFrame(`${agacha ? 'agacha-' : ''}${this.dir}${carga ? '-carga' : ''}-${anda ? Math.floor(this.relogioPasso) % 4 : 0}`);
    this.sombra.setPosition(j.x, j.y);
    this.carga.setVisible(!!carga && !this.encenando);
    if (carga) this.carga.setTexture(carga === 'caixa' ? 'caixa' : 'peca').setPosition(j.x + (this.dir === 'lado' ? (j.flipX ? 11 : -11) : 0), j.y - 17).setDepth(j.y + (this.dir === 'cima' ? -1 : 1));

    const cel = this.alvos.find((a) => a.id === 'celular')!; cel.x = j.x; cel.y = j.y;
    const cli = this.alvos.find((a) => a.id === 'cliente')!;
    cli.x = this.cliente.x; cli.y = this.cliente.y;
    const perto = livre ? this.maisPerto() : null;
    this.alvos.forEach((a, i) => this.marcas[i].setPosition(a.x, a.y - (a.id === 'cliente' ? 54 : 0)).setVisible(livre && a !== perto && a.id !== 'celular' && !(a.id === 'cao' && this.cao.solto) && a.ativo() && Math.hypot(a.x - j.x, a.y - j.y) < 90));
    if (perto) {
      const c = this.cameras.main, topo = perto.id === 'cliente' ? 52 : 44;
      ui.placa(perto.rotulo(), (j.x - c.worldView.x) * c.zoom, (j.y - topo - c.worldView.y) * c.zoom);
    } else ui.placa(null);
  }
}
