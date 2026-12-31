import { CAFES } from '../data/celular';
import Phaser from 'phaser';
import type { Cliente } from '../missions/types';
import { usaVestido, type Visual } from '../art/personagens';
import * as arte from '../art/praca';
import { FOLGA_TETO, fuscaDoDono } from '../art/plotagem';
import { GARAGEM, PAINEL, painel } from '../art/garagem';
import { clima } from '../core/clima';
import { estado } from '../core/estado';
import { som } from '../core/som';
import { DADOS } from '../data';
import { ROUPAS } from '../data/roupas';
import { PAPO_PESSOA } from '../data/papo';
import { ADULTOS, BAZAR, CRIANCAS, POMBOS, SEM_BONE, encontro, NA_CHUVA, NOMES_ADULTOS, VIAJANTE, PEDIDO_SEC, SECUNDARIAS, type No, type SecId } from '../data/praca';
import { AMOR, NA_FESTA, RIVAIS, type Conhecido, type Rival } from '../data/prosas';
import { ui } from '../ui/ui';
import { Festa, PISTA } from './festa';
import { MUNDO } from '../art/oficina';
import { Fila } from './fila';
import { dobrar, FUSCA_NA_RUA, pelaRua } from './manobra';
import { texturaPessoa } from './BootScene';

type XY = [number, number];
interface Gente { /** A caminho: chegando no lugar dela ou indo embora. */ vai?: { espera: number; ate: XY; por?: XY[]; some: boolean }; id: string; nome: string; v: Visual; x: number; y: number; im: Phaser.GameObjects.Sprite; sombra: Phaser.GameObjects.Ellipse; rota: XY[]; vel: number; i: number; pausa: number; sec?: SecId; /** Está na pista. */ danca?: boolean; /** Do casal da praça. */ ama?: boolean; no?: () => No; marca?: Phaser.GameObjects.Image; /** Guarda-chuva, garrafa ou cigarro, com o deslocamento. */ leva?: { im: Phaser.GameObjects.Image; dx: number; dy: number; fumo?: boolean }; dorme?: boolean; /** Brinca na quadra; segundos sentado depois do tombo. */ brinca?: boolean; caiu?: number }
export interface AlvoPraca { id: string; x: number; y: number; raio: number; rotulo: () => string; ativo: () => boolean; faz: () => void; zona?: { x: number; y: number; w: number; h: number } }
interface Api { caminho: (de: XY, ate: XY) => XY[]; solido: (x: number, y: number, w: number, h: number) => void; vestir: () => void; livre: () => boolean; cair: () => void; guiar: () => void }

/** Portas e esquina por onde a gente chega e vai embora. */
const CASAS: XY[] = [[1222, 92], [1332, 92], [1438, 92], [1470, 226]];
const X0 = 960, ARVORE_GATO: XY = [X0 + 160, 190], ESCADA: XY = [632, 142], MIADO: XY = [470, 176];
const LUGAR_DOCE: XY[] = [[1000, 150], [1035, 330], [1105, 375], [1190, 160], [1170, 270], [1290, 180], [1325, 370], [1400, 190], [1440, 330], [1375, 372], [1030, 520], [1180, 500], [1310, 540], [820, 560], [800, 350], [905, 240]];
const GALHOS: XY[] = [[1010, 180], [1090, 330], [1230, 170], [1330, 250], [1420, 160], [1440, 350], [1160, 370], [1070, 460], [1390, 490]];
const MESAS: XY[] = [[X0 + 222, 158], [X0 + 284, 158]], QUADRA: XY = [X0 + 290, 530], PNEUS: XY = [34, 462], BANCO: XY = [X0 + 142, 296];
/** Área da quadra onde a criançada corre. */
const CAMPO = { x: X0 + 166, y: 470, w: 198, h: 78 };
const sorteia = <T,>(l: readonly T[]): T => l[Math.floor(Math.random() * l.length)];

/** Tudo o que vive na praça: gente andando, pedidos, bichos e objetos. */
export class Praca {
  /** Quem está conversando agora: é ele que mexe a boca. */
  falante: Gente | null = null;
  private gente: Gente[] = []; private pombos: { im: Phaser.GameObjects.Image; voa: number; x: number; y: number }[] = [];
  private doces: Phaser.GameObjects.Image[] = []; private gatoArvore: Phaser.GameObjects.Image; private escada: Phaser.GameObjects.Image; private gatinho: Phaser.GameObjects.Image; private bola: Phaser.GameObjects.Image;
  readonly fila: Fila; readonly guincho: Phaser.GameObjects.Image; private quadro!: Phaser.GameObjects.Image; private sombraMeu!: Phaser.GameObjects.Ellipse; private fora = false; private placas = '-';
  private mao: Phaser.GameObjects.Image; private carro: Phaser.GameObjects.Image; private corCarro = '';
  private passaro: { im: Phaser.GameObjects.Image; de: XY; para: XY; k: number; fugas: number } | null = null;
  private seta!: Phaser.GameObjects.Image; private guarda!: Phaser.GameObjects.Image; private coberta!: Phaser.GameObjects.Image; private coberto!: Phaser.GameObjects.Image; private cena = '';
  private brincadeira: 'bola' | 'pega' | '' = ''; private pega = 0; private trocou = 0; private tromba = 0; private redonda!: Phaser.GameObjects.Image; private chute = { x: 0, y: 0 };
  private relogio = 0; private derrete = 0; private barra: Phaser.GameObjects.Graphics; private naPraca = false; private corBone = '';

  constructor(private c: Phaser.Scene, private j: Phaser.Physics.Arcade.Sprite, private api: Api) {
    const tex: Record<string, () => HTMLCanvasElement> = { fonte: arte.fonte, escorregador: arte.escorregador, balanco: arte.balanco, carrinho: arte.carrinho, poste: arte.poste, 'casa-bazar': () => arte.casinha('#c9a24a', 'BAZAR'), 'casa-padaria': () => arte.casinha('#cf8f7c', 'PADARIA'), 'casa-1': () => arte.casinha('#8fb3a4'), 'casa-2': () => arte.casinha('#d3a86a'), 'casa-escola': () => arte.casinha('#b9c7cf', 'ESCOLA'), escada: arte.escada, mingau: () => arte.gato('#e0a04a'), parafuso: () => arte.gato('#8b8e96'), bola: arte.bola, coracao: arte.coracao, sorvete: arte.sorvete, tomada: arte.tomada, pedido: arte.pedido, 'alvo-seta': arte.seta, 'mesa-dama': () => arte.mesa('dama'), 'mesa-truco': () => arte.mesa('truco'), 'guarda-0': () => arte.guardaChuva('#c2272d'), 'guarda-1': () => arte.guardaChuva('#2c5f86'), 'guarda-2': () => arte.guardaChuva('#3d383f'), garrafa: arte.garrafa, cigarro: arte.cigarro, coberta: arte.coberta, pombo: () => arte.passaro(0, '#8b8e96'), 'pombo-1': () => arte.passaro(1, '#8b8e96'), 'pombo-2': () => arte.passaro(2, '#8b8e96'), ...Object.fromEntries(['#e2574d', '#6a4c8c', '#ffc629', '#5fbf80', '#e58fb0'].map((k, i) => [`doce-${i}`, () => arte.doce(k)])) };
    for (const [k, f] of Object.entries(tex)) if (!c.textures.exists(k)) c.textures.addCanvas(k, f());
    const im = (k: string, x: number, y: number, d = y) => c.add.image(x, y, k).setOrigin(0.5, 1).setDepth(d);
    im('casa-escola', X0 + 66, 84, -4); im('casa-2', X0 + 162, 84, -4);
    // Garagem: o Fusca do dono e o guincho da oficina
    const { fusca: gf, guincho: gg } = GARAGEM;
    this.sombraMeu = c.add.ellipse(gf.x + 83, gf.y, 158, 14, 0x1d1519, 0.4).setDepth(-2); this.quadro = c.add.image(PAINEL.x, PAINEL.y, 'fusca').setOrigin(0).setDepth(-3);
    for (const [x, w, y] of [[gg.x + 58, 112, gg.y]]) c.add.ellipse(x, y, w, 14, 0x1d1519, 0.4).setDepth(-2);
    this.carro = c.add.image(gf.x, gf.y, 'fusca').setOrigin(0, 0.97).setDepth(gf.y - 4); this.guincho = c.add.image(gg.x, gg.y, 'guincho').setOrigin(0, 0.97).setDepth(gg.y - 4);
    api.solido(gg.x + 4, gg.y - 26, 108, 26);
    for (const [k, x, y] of [['pneus', 10, 508], ['tambor', 160, 482], ['estante', 92, 478], ['ferramentas', 366, 480]] as [string, number, number][]) { const m = c.add.image(x, y, k).setOrigin(0, 1).setDepth(y); c.add.ellipse(x + m.width / 2, y - 1, m.width + 4, 8, 0x1d1519, 0.25).setDepth(-3); api.solido(x + 3, y - 12, m.width - 6, 11); }
    im('casa-bazar', X0 + 262, 84, -4); im('casa-padaria', X0 + 372, 84, -4);
    im('fonte', X0 + 98, 244); api.solido(X0 + 66, 226, 64, 18);
    im('escorregador', X0 + 432, 220); api.solido(X0 + 402, 210, 62, 9); im('balanco', X0 + 448, 312); api.solido(X0 + 418, 304, 60, 7);
    im('carrinho', X0 + 40, 180); api.solido(X0 + 18, 170, 44, 10); api.solido(X0 + 222, 278, 112, 54);
    for (const x of [X0 + 6, X0 + 206, X0 + 396]) { im('poste', x, 204); api.solido(x - 4, 199, 8, 5); }
    for (const [x, y] of [ARVORE_GATO, [X0 + 330, 172], [X0 + 26, 330], [X0 + 176, 378], [X0 + 370, 382], [X0 + 496, 384], [X0 + 60, 470], [X0 + 110, 566], [X0 + 430, 500], [X0 + 490, 570], [780, 470], [900, 540]] as XY[]) { im('arvore', x, y); api.solido(x - 7, y - 8, 14, 7); }
    for (const [x, y] of [[X0 + 60, 296], [X0 + 142, 296], [X0 + 300, 250], [X0 + 210, 440], [X0 + 330, 440], [840, 500]] as XY[]) { im('banco', x, y); api.solido(x - 21, y - 10, 42, 8); }
    this.gatoArvore = im('mingau', ARVORE_GATO[0] + 4, ARVORE_GATO[1] - 40, ARVORE_GATO[1] + 1); this.escada = im('escada', ESCADA[0], ESCADA[1]); this.gatinho = im('parafuso', MIADO[0], MIADO[1]); this.bola = im('bola', 682, 112); this.mao = im('bola', 0, 0).setVisible(false);
    this.barra = c.add.graphics().setDepth(901);
    for (let i = 0; i < 5; i++) { const x = X0 + 60 + i * 19 + (i % 2) * 6, y = 262 + (i % 3) * 9; this.pombos.push({ im: im('pombo', x, y).setScale(0.62), voa: 0, x, y }); }
    for (const [k, x] of [['mesa-dama', MESAS[0]], ['mesa-truco', MESAS[1]]] as [string, XY][]) { im(k, ...x); api.solido(x[0] - 17, x[1] - 10, 34, 9); }
    this.seta = c.add.image(0, 0, 'alvo-seta').setOrigin(0.5, 1).setDepth(904).setVisible(false);
    this.redonda = im('bola', CAMPO.x + CAMPO.w / 2, CAMPO.y + CAMPO.h / 2).setVisible(false);
    this.guarda = im('guarda-0', ...QUADRA); this.coberta = im('coberta', ...PNEUS, 509); this.coberto = im('coberta', BANCO[0] - 2, BANCO[1] - 8, BANCO[1] + 2).setVisible(false);
    // Recarregou no meio: o que dependia de relógio recomeça
    if (estado.sec('sorvete').passo) estado.passoSec('sorvete', 0);
    this.festa = new Festa(c, j); this.povoar(); if (estado.sec('doces').passo === 1) this.espalhar(); if (estado.sec('bone').passo) this.soltarPassaro();
    this.fila = new Fila(c, j, this.guincho); this.sincronizar();
  }

  // ---------- quem está na praça ----------
  readonly festa: Festa; private rival: Rival['id'] = 'valdir';
  /** Assunto da vez, com o convite para jogar junto. */
  private prosa(id: Conhecido, jogo: NonNullable<No['ops']>[number]): No { const n = estado.assunto(id); return { falas: n.falas, ops: [jogo, ...(n.ops ?? []), { t: 'Até mais!' }] }; }
  private bebidas(): void { const g = this.gente.find((x) => x.id === 'nt1'); if (!g) return; this.falante = g; this.dizer(g, { falas: ['O bar é por conta da turma! O que vai ser?'], ops: [{ t: 'Um guaraná', faz: 'guarana' }, { t: 'Uma cerveja', faz: 'cerveja' }, { t: 'Água', faz: 'agua' }] }); }
  private indo: Gente[] = []; private feitos = 0; private horaAntes = clima.hora; private salto = true;
  private apagar(g: Gente): void { const k = g.im.texture.key; g.im.destroy(); g.sombra.destroy(); g.marca?.destroy(); g.leva?.im.destroy(); this.c.textures.remove(k); }
  private nova(id: string, nome: string, v: Visual, rota: XY[], extra: Partial<Gente> = {}, crianca = false): void {
    const tex = `gente-${id}-${this.feitos++}`; texturaPessoa(this.c, tex, v); const [x, y] = rota[0], e = crianca ? 0.72 : 1;
    this.gente.push({ id, nome, v, x, y, rota, vel: crianca ? 62 : 26 + Math.random() * 12, i: 0, pausa: Math.random() * 2, im: this.c.add.sprite(x, y, tex, 'baixo-0').setOrigin(0.5, 0.94).setScale(e), sombra: this.c.add.ellipse(x, y, 20 * e, 7 * e, 0x1d1519, 0.3).setDepth(-1), ...extra,
      ...(extra.sec ? { marca: this.c.add.image(x, y - 52 * e, 'pedido').setOrigin(0.5, 1).setDepth(902) } : {}) });
  }
  /** Troca a gente da praça sem ninguém sumir: quem sobra vai embora andando, quem falta chega andando. */
  private trocar(): void {
    const antes = this.gente, mesma = this.cena === this.cenario(), brinca = this.brincadeira, rival = this.rival, bola = [this.redonda.x, this.redonda.y] as const; this.gente = []; this.povoar(false);
    const solto = (g: Gente) => /^(cli|ad|fs|cr|qd)\d/.test(g.id) || (mesma && g.id === 'valdir'), fica: Gente[] = [], novos = this.gente;
    // Mesmo tempo, mesma turma: só entra quem veio pedir ajuda
    if (mesma) { this.brincadeira = brinca; this.rival = rival; this.redonda.setVisible(brinca === 'bola').setPosition(...bola); fica.push(...antes.filter(solto)); }
    if (estado.progresso.marcado?.pronto) fica.push(...antes.filter((g) => g.id === 'encontro'));
    const sai = antes.filter((g) => !fica.includes(g)); let n = 0; this.gente = fica;
    for (const g of novos) {
      if (fica.some((x) => x.nome === g.nome) || (mesma && solto(g))) { this.apagar(g); continue; }
      const era = sai.find((x) => x.id === g.id && x.nome === g.nome && !solto(x)); this.gente.push(g);
      if (era) { sai.splice(sai.indexOf(era), 1); const longe = Math.hypot(era.x - g.x, era.y - g.y) > 6; if (longe && !era.dorme) { g.vai = { espera: era.vai?.espera ?? 0.5, ate: [g.x, g.y], some: false }; [g.x, g.y] = [era.x, era.y]; g.im.setAlpha(era.im.alpha); g.sombra.setAlpha(era.sombra.alpha); } this.apagar(era); continue; }
      g.vai = { espera: 2.5 + n++ * 0.7, ate: [g.x, g.y], some: false }; [g.x, g.y] = sorteia(CASAS); g.im.setAlpha(0); g.sombra.setAlpha(0); g.leva?.im.setAlpha(0); g.marca?.setVisible(false);
    }
    sai.forEach((g, i) => { g.marca?.destroy(); g.marca = undefined; if (g.dorme) { g.dorme = false; g.im.setAngle(0); g.sombra.setVisible(true); g.y = BANCO[1] + 10; } g.danca = g.brinca = false; g.vai = { espera: 0.3 + i * 0.4 + Math.random() * 0.4, ate: g.brinca || g.im.scaleY < 1 ? CASAS[2] : sorteia(CASAS), some: true }; this.indo.push(g); });
  }
  /** Um passo de quem está chegando ou indo embora. */
  private caminhar(g: Gente, dt: number): void {
    const v = g.vai!, some = (a: number) => { g.im.setAlpha(a); g.sombra.setAlpha(a); g.leva?.im.setAlpha(a); };
    if (v.espera > 0) { v.espera -= dt; g.im.setFrame('baixo-0'); }
    else {
      v.por ??= [...this.api.caminho([g.x, g.y], v.ate), v.ate]; const p = v.por[0];
      if (!v.some && g.im.alpha < 1) some(Math.min(1, g.im.alpha + dt * 2.5));
      if (!p) { if (!v.some) { some(1); g.vai = undefined; } else { some(Math.max(0, g.im.alpha - dt * 2.5)); if (!g.im.alpha) { this.apagar(g); this.indo = this.indo.filter((x) => x !== g); return; } } }
      else { const dx = p[0] - g.x, dy = p[1] - g.y, d = Math.hypot(dx, dy), q = (v.some && clima.chove ? 105 : 66) * dt; if (d <= q) { [g.x, g.y] = p; v.por.shift(); } else { g.x += (dx / d) * q; g.y += (dy / d) * q; const l = Math.abs(dx) > Math.abs(dy) ? 'lado' : dy < 0 ? 'cima' : 'baixo'; g.im.setFrame(`${l}-${Math.floor(this.relogio * 8 + g.vel) % 4}`).setFlipX(l === 'lado' && dx > 0); } }
    }
    g.im.setPosition(g.x, g.y).setDepth(g.y); g.sombra.setPosition(g.x, g.y); g.leva?.im.setPosition(g.x + g.leva.dx, g.y + g.leva.dy).setDepth(g.y + 0.5); g.marca?.setPosition(g.x, g.y - 48 * g.im.scaleY - 2).setVisible(g.im.alpha === 1);
  }
  /** Renova a gente de uma vez: ao abrir o jogo, ao voltar para a praça e depois do cochilo. */
  private povoar(ja = true): void {
    if (ja) for (const g of [...this.gente, ...this.indo.splice(0)]) this.apagar(g); this.salto = false; this.gente = []; this.coberto?.setVisible(false); this.cena = this.cenario();
    const noite = clima.periodo === 'noite', chove = clima.chove, sol = !noite && !chove; if (!noite || chove) this.festa.sortear(ja);
    const v = (camisa: string, calca: string, pele: string, cabelo: string, vestido = false): Visual => ({ camisa, calca, pele, cabelo, vestido });
    const quer = (id: SecId) => estado.sec(id).passo > 0 || estado.progresso.oferta === id;
    if (quer('doces')) this.nova('duda', 'Duda', v('#e58fb0', '#38405a', '#c98a5a', '#17110c', true), [[X0 + 200, 236]], { sec: 'doces' }, true);
    if (quer('gato')) this.nova('zuleide', 'Dona Zuleide', v('#6a4c8c', '#38405a', '#f0c297', '#e8e8e8', true), [[ARVORE_GATO[0] - 30, ARVORE_GATO[1] + 12]], { sec: 'gato' });
    if (quer('gatinho')) this.nova('olavo', 'Seu Olavo', v('#7d8a99', '#4a3226', '#a96b43', '#c9c9c9'), [[X0 + 60, 310]], { sec: 'gatinho' });
    if (quer('te')) this.nova('nelson', 'Nelson', v('#3f6b45', '#38323a', '#7c4a2d', '#17110c'), [[X0 + 300, 266]], { sec: 'te' });
    if (quer('cupom')) this.nova('tico', 'Tico', v('#5fbf80', '#38405a', '#a96b43', '#17110c'), [[X0 + 190, 232]], { sec: 'cupom' }, true);
    if (quer('bola')) this.nova('pedrinho', 'Pedrinho', v('#ffc629', '#2456a6', '#e8a87c', '#7a4a2c'), [[742, 150]], { sec: 'bola' }, true);
    if (quer('guarda')) this.nova('alzira', 'Vovó Alzira', v('#2f7d74', '#38405a', '#f0c297', '#e8e8e8', true), [[X0 + 330, 186]], { sec: 'guarda' });
    if (quer('taxi')) { this.nova('marcao', 'Marcão', v('#8e2f35', '#3d383f', '#e8a87c', '#17110c'), [[X0 + 30, 222]], { sec: 'taxi' }); this.levar('garrafa', 11, -14); }
    if (quer('coberta')) this.nova('bene', 'Seu Benê', v('#5c5a63', '#4a3226', '#a96b43', '#8b8e96'), [[BANCO[0] + 16, BANCO[1] - 9]], { sec: 'coberta', dorme: true });
    // As mesas de jogo: de dia os dois, de noite só o baralho, debaixo do poste
    if (sol) this.nova('nono', 'Seu Nonô', v('#c98f3d', '#38405a', '#f0c297', '#e8e8e8'), [[MESAS[0][0], MESAS[0][1] - 9]], { no: () => this.prosa('nono', { t: 'Uma partida de dama!', faz: 'dama' }) });
    if (!chove) {
      // Quem está na mesa decide se é por diversão ou apostado
      const q = this.rival = noite ? 'chicao' : sorteia(['valdir', 'valdir', 'nete'] as const), R = RIVAIS[q], jeito: Record<Rival['id'], Visual> = { valdir: { ...v('#3f6b45', '#4a3226', '#7c4a2d', '#c9c9c9'), bone: '#4a3226' }, nete: v('#5c5a63', '#38323a', '#f0c297', '#8b8e96', true), chicao: v('#e8821e', '#2b252b', '#a96b43', '#17110c') };
      this.nova('valdir', R.nome, jeito[q], [[MESAS[1][0], MESAS[1][1] - 9]], { no: () => this.prosa(q, { t: R.aposta ? `Truco valendo R$ ${R.aposta}` : 'Pode embaralhar', vai: { falas: [R.convite], ops: [{ t: R.aposta ? `Apostar R$ ${R.aposta}` : 'Vamos lá!', faz: 'truco' }, { t: 'Hoje não' }] } }) });
    }
    if (sol || estado.sec('sorvete').passo) this.nova('tiao', 'Tião do sorvete', { ...v('#f2f1e6', '#8e2f35', '#553220', '#17110c'), bone: '#f2f1e6' }, [[X0 + 74, 184]], quer('sorvete') ? { sec: 'sorvete' } : { no: () => ({ falas: estado.assunto('tiao').falas, ops: [{ t: 'Um de uva, por favor (R$ 4)', faz: 'sorvete' }, { t: 'Só estou olhando', vai: { falas: ['Olhar não derrete. Fique à vontade.'] } }] }) });
    if (sol || estado.sec('sorvete').passo) this.nova('alzira', 'Vovó Alzira', v('#2f7d74', '#38405a', '#f0c297', '#e8e8e8', true), [[X0 + 404, 246]], { no: () => estado.assunto('alzira') });
    // Romance da praça: um capítulo por vez, no banco da fonte
    if (sol && !quer('gatinho') && estado.progresso.concluidas > 2 && estado.trabalho?.os.cliente.nome !== 'Dona Marta' && estado.visita !== 'Dona Marta') {
      const cap = AMOR[estado.capituloAmor()], no = () => { const n = estado.ouvirAmor(); this.coracao(); return n; };
      if (cap.quem.includes('marta')) { const e = DADOS.clientStyles['Dona Marta']; this.nova('marta', 'Dona Marta', v(e?.shirt ?? '#8e44ad', '#38405a', e?.skin ?? '#f0c297', e?.hair ?? '#e8e8e8', true), [[BANCO[0] - 12, BANCO[1] + 8]], { no, ama: true }); }
      if (cap.quem.includes('olavo')) this.nova('olavo', 'Seu Olavo', v('#7d8a99', '#4a3226', '#a96b43', '#c9c9c9'), [[BANCO[0] + 14, BANCO[1] + 8]], { no, ama: true });
    }
    // Clientes que já passaram pela oficina
    const vistos = [...new Map((estado.progresso.avaliacoes ?? []).map((a) => [a.nome, a])).values()].filter((a) => a.nome !== estado.trabalho?.os.cliente.nome && a.nome !== estado.visita && !this.gente.some((g) => g.nome === a.nome)).sort(() => Math.random() - 0.5).slice(0, noite || chove ? 1 : 2);
    const voltas: XY[][] = [[[X0 + 20, 219], [X0 + 340, 219], [X0 + 372, 340], [X0 + 372, 130]], [[X0 + 98, 120], [X0 + 98, 190], [X0 + 30, 222], [X0 + 98, 270], [X0 + 98, 370]], [[770, 200], [850, 190], [851, 350], [760, 380]], [[X0 + 380, 219], [X0 + 480, 226], [X0 + 480, 340]], [[X0 + 140, 120], [X0 + 340, 116], [X0 + 200, 214]]];
    vistos.forEach((a, i) => { const e = DADOS.clientStyles[a.nome], n = a.nome.length, r = a.rosto ?? { camisa: e?.shirt ?? DADOS.shirts[n % DADOS.shirts.length], pele: e?.skin ?? DADOS.skins[n % DADOS.skins.length], cabelo: e?.hair ?? '#2b2118' }; this.nova(`cli${i}`, a.nome, v(r.camisa, '#38405a', r.pele, r.cabelo, usaVestido(a.nome)), voltas[i], { no: () => encontro(a.nome, a.servico, a.estrelas, sorteia(PAPO_PESSOA[a.nome] ?? [['Vim tomar um ar.']]), !!a.conversado) }); });
    // Quem tem assunto do passado aparece antes dos outros, com o sinal em cima da cabeça
    const quer1 = noite || chove ? undefined : estado.comMemoria.find((q) => DADOS.clientNames.includes(q) && q !== estado.trabalho?.os.cliente.nome && q !== estado.visita && !this.gente.some((g) => g.nome === q));
    if (quer1) { const c = ui.rosto(quer1); this.nova('cli9', quer1, v(c.camisa, '#38405a', c.pele, c.cabelo, !!c.vestido || usaVestido(quer1)), voltas[1], { no: () => ({ falas: sorteia(PAPO_PESSOA[quer1] ?? [['Vim tomar um ar.']]) }) }, quer1 === 'Tico'); }
    for (const g of this.gente) if (!g.sec && !g.marca && estado.memoria(g.nome)) g.marca = this.c.add.image(g.x, g.y - 52 * g.im.scaleY, 'pedido').setOrigin(0.5, 1).setDepth(902);
    const papos = [...(chove ? NA_CHUVA : ADULTOS)].sort(() => Math.random() - 0.5), nomes = [...NOMES_ADULTOS].sort(() => Math.random() - 0.5);
    if (!noite) for (let i = 0; i < (chove ? 2 : 3); i++) { const nome = nomes[i]; this.nova(`ad${i}`, nome, { ...v(sorteia(DADOS.shirts), sorteia(['#38405a', '#4a3226', '#3d383f']), sorteia(DADOS.skins), nome.startsWith('Senh') ? '#c9c9c9' : sorteia(DADOS.hairs), /Moradora|Senhora|Moça/.test(nome)), bone: nome.includes('boné') ? '#e8821e' : undefined }, voltas[i + 2], { no: () => (!chove && nome.includes('boné') ? POMBOS : papos[i]) }); if (chove) this.levar(`guarda-${i + 1}`, 0, -34); }
    if (chove) this.gente.filter((g) => g.id.startsWith('cli')).forEach((g) => this.levar('guarda-1', 0, -34, g));
    if (noite && !chove) {
      // Vida noturna: a turma em volta da fonte e do poste
      const turma: [string, string, Visual, XY, string][] = [['nt0', 'Gui, da turma da noite', v('#2b252b', '#38405a', '#e8a87c', '#8e44ad'), [X0 + 58, 262], 'garrafa'], ['nt1', 'Bia, da turma da noite', v('#8e44ad', '#17110c', '#7c4a2d', '#17110c'), [X0 + 98, 284], 'garrafa'], ['nt2', 'Rafa do violão', v('#b03a2e', '#2456a6', '#f0c297', '#7a4a2c'), [X0 + 216, 212], 'cigarro']];
      const festa = this.festa.sortear(ja), quem: Conhecido[] = ['gui', 'bia', 'rafa'], lugar: XY[] = [[-60, -22], [0, -30], [62, -18]];
      turma.forEach(([id, nome, vis, p, o], i) => { this.nova(id, nome, vis, festa ? [[PISTA.cx + lugar[i][0], PISTA.cy + lugar[i][1]]] : [p], { no: () => (this.festa.ativa && Math.random() < 0.5 ? sorteia(NA_FESTA) : estado.assunto(quem[i])), danca: festa }); if (!festa || o === 'garrafa') this.levar(o, o === 'cigarro' ? -8 : 11, o === 'cigarro' ? -26 : -14); });
      if (festa) {
        for (const [i, g] of this.gente.filter((g) => g.id.startsWith('cli')).entries()) { g.rota = [[PISTA.cx - 88 + i * 176, PISTA.cy + 22]]; [g.x, g.y] = g.rota[0]; g.i = 0; g.danca = true; }
        const mais: [string, Visual, XY][] = [['Moça de brinco', v('#ffc629', '#38323a', '#7c4a2d', '#17110c', true), [-34, 14]], ['Rapaz de camisa florida', v('#5fbf80', '#4a3226', '#e8a87c', '#7a4a2c'), [38, 16]], ['Senhora animada', v('#e58fb0', '#38405a', '#f0c297', '#e8e8e8', true), [-6, 40]], ['Vizinho', v('#5b9bb5', '#3d383f', '#a96b43', '#2b2118'), [92, -20]], ['Tio do pavê', v('#8e2f35', '#4a3226', '#f0c297', '#c9c9c9'), [-94, -14]]];
        const fala = [...NA_FESTA].sort(() => Math.random() - 0.5); mais.forEach(([nome, vis, [x, y]], i) => this.nova(`fs${i}`, nome, vis, [[PISTA.cx + x, PISTA.cy + y]], { no: () => fala[i], danca: true })); this.levar('garrafa', 11, -14);
      }
    }
    this.brincadeira = sol && Math.random() < 0.75 ? sorteia(['bola', 'pega'] as const) : ''; this.redonda?.setVisible(this.brincadeira === 'bola'); this.pega = 0;
    if (this.brincadeira) {
      const jeitos: [string, string, boolean][] = [['#e8821e', '#2b2118', false], ['#5b9bb5', '#7a4a2c', true], ['#c2272d', '#17110c', false]], q = this.brincadeira;
      jeitos.forEach(([camisa, cabelo, vest], i) => this.nova(`qd${i}`, ['Léo', 'Nina', 'Juca'][i], v(camisa, '#38405a', sorteia(DADOS.skins), cabelo, vest), [[CAMPO.x + 30 + i * 66, CAMPO.y + 18 + (i % 2) * 40]], { brinca: true, vel: 78 + i * 7, no: () => (q === 'bola' ? { falas: ['Tio, quer ser o juiz?'], ops: [{ t: 'Pênalti!', vai: { falas: ['Mas nem começou o jogo!'] } }, { t: 'Só vim olhar', vai: { falas: ['Então olha o meu gol!'] } }] } : { falas: ['Tá com você! ...Brincadeira, adulto não vale.'], ops: [{ t: 'Eu corro muito', vai: { falas: ['Corre nada. Eu vi você cansar atravessando a rua.'] } }, { t: 'Cuidado para não cair' }] }) }, true));
    }
    if (!sol) return;
    const cs = [...CRIANCAS].sort(() => Math.random() - 0.5), roda: XY[] = [[X0 + 46, 222], [X0 + 98, 196], [X0 + 150, 222], [X0 + 98, 258]];
    this.nova('cr0', 'Menina', v('#5fbf80', '#38405a', sorteia(DADOS.skins), '#7a4a2c', true), roda, { no: () => cs[0] }, true); this.nova('cr1', 'Menino', v('#e2574d', '#2456a6', sorteia(DADOS.skins), '#17110c'), [roda[2], roda[3], roda[0], roda[1]], { no: () => cs[1] }, true);
    this.nova('cr2', 'Criança do balanço', v('#5b9bb5', '#8e2f35', sorteia(DADOS.skins), '#2b2118'), [[X0 + 448, 322]], { no: () => cs[2] }, true);
  }

  private levar(k: string, dx: number, dy: number, g = this.gente.at(-1)!): void { g.leva?.im.destroy(); g.leva = { im: this.c.add.image(g.x + dx, g.y + dy, k).setOrigin(0.5, 1), dx, dy, fumo: k === 'cigarro' }; }
  private serve(k: SecId): boolean { const noite = clima.periodo === 'noite', chove = clima.chove, cabe = { sol: !noite && !chove, chuva: chove && !noite, noite: noite && !chove, dia: !noite && !chove }; return k !== 'bone' && (k !== 'cupom' || !estado.progresso.cupom) && (k !== 'taxi' || !estado.temChave) && cabe[SECUNDARIAS[k].quando ?? 'dia']; }
  /** Um pedido por vez, com um respiro entre eles. */
  private ofertar(dt: number): void {
    if (estado.correria) return;
    const P = estado.progresso, ids = Object.keys(SECUNDARIAS) as SecId[]; if (ids.some((k) => k !== 'bone' && estado.sec(k).passo)) return;
    const serve = (k: SecId) => this.serve(k);
    if (P.oferta) { if (!serve(P.oferta)) { P.oferta = undefined; P.folga = 25; } return; }
    if ((P.folga = (P.folga ?? 15) - dt) > 0) return;
    const l = ids.filter((k) => serve(k) && k !== P.ultimaSec && (SECUNDARIAS[k].repete || !estado.sec(k).vezes)); if (!l.length) { P.folga = 40; return; }
    const menos = Math.min(...l.map((k) => estado.sec(k).vezes)); P.oferta = sorteia(l.filter((k) => estado.sec(k).vezes <= menos + (Math.random() < 0.3 ? 9 : 0)));
    estado.mudou(); this.trocar(); ui.aviso('Alguém na praça está precisando de ajuda.');
  }
  /** Para onde ir no passo atual do pedido aberto. */
  private destino(): XY | null {
    const s = (k: SecId) => estado.sec(k).passo, dono = (id: string): XY | null => { const g = this.gente.find((x) => x.id === id); return g ? [g.x, g.y - 50] : null; };
    if (s('gato') === 1) return [ESCADA[0], ESCADA[1] - 62]; if (s('gato') === 2) return [ARVORE_GATO[0], ARVORE_GATO[1] - 68]; if (s('gatinho') === 2) return [MIADO[0], MIADO[1] - 24]; if (s('te') === 1) return [X0 + 262, 34]; if (s('bola') === 1) return [682, 94];
    if (s('guarda') === 1) return [QUADRA[0], QUADRA[1] - 36]; if (s('coberta') === 1) return [PNEUS[0], PNEUS[1] - 20]; if (s('taxi') === 1) return [744, 176]; if (s('sorvete') === 1) return dono('alzira');
    return null;
  }
  /** Sol, chuva e noite têm gente diferente. */
  private cenario(): string { return `${clima.periodo}${clima.chove}`; }
  usarOrelhao(): boolean { if (estado.sec('taxi').passo !== 1) return false; estado.passoSec('taxi', 2); som.telefone(); ui.aviso('"Táxi na praça? Cinco minutinhos!" Avise o Marcão.'); return true; }
  // ---------- conversa ----------
  private pessoa(g: Gente): Cliente { return { nome: g.nome, camisa: g.v.camisa, calca: g.v.calca, pele: g.v.pele, cabelo: g.v.cabelo, vestido: !!g.v.vestido, corCarro: '', falas: [], despedida: '' }; }
  /** Corações subindo de quem está de namoro. */
  private coracao(): void { for (const g of this.gente.filter((x) => x.ama)) for (let i = 0; i < 3; i++) { const h = this.c.add.image(g.x + (i - 1) * 9, g.y - 48, 'coracao').setDepth(903).setScale(0.8); this.c.tweens.add({ targets: h, y: h.y - 26 - i * 6, alpha: 0, delay: i * 220, duration: 1300, onComplete: () => h.destroy() }); } }
  /** Quem marcou encontro aparece ao lado da fonte e vai embora quando ele acaba. */
  encontro(): void {
    const m = estado.progresso.marcado, tem = this.gente.find((g) => g.id === 'encontro');
    if (!!tem === !!m?.pronto) return; if (tem) { tem.im.destroy(); tem.sombra.destroy(); tem.marca?.destroy(); this.gente = this.gente.filter((g) => g !== tem); return; }
    for (const g of this.gente.filter((x) => x.nome === m!.quem)) { g.im.destroy(); g.sombra.destroy(); g.marca?.destroy(); g.leva?.im.destroy(); } this.gente = this.gente.filter((g) => g.nome !== m!.quem);
    const r = ui.rosto(m!.quem), em: XY = [X0 + 152, 262]; this.nova('encontro', m!.quem, { camisa: r.camisa, calca: '#38405a', pele: r.pele, cabelo: r.cabelo, vestido: !!r.vestido }, [em], { ama: m!.tipo === 'passeio', marca: this.c.add.image(em[0], em[1] - 52, m!.tipo === 'passeio' ? 'coracao' : 'pedido').setOrigin(0.5, 1).setDepth(902) });
  }
  private encontrar(g: Gente): void {
    const m = estado.progresso.marcado; if (!m?.pronto) return; this.falante = g; g.im.setFrame('baixo-0').setFlipX(false); const fim = () => { this.falante = null; };
    if (m.tipo === 'passeio') { ui.conversa(this.pessoa(g), ['Oi! Você veio.', 'Vamos no seu Fusca?'], fim, [{ t: 'Vamos!', f: () => { fim(); ui.passear(); } }, { t: 'Só mais um minuto', f: fim }]); return; }
    const n = CAFES[(estado.progresso.ligacoes ?? 0) % CAFES.length]; estado.contar('prosas'); const diz = (x: No): void => ui.conversa(this.pessoa(g), x.falas, () => { fim(); estado.tomarCafe(); som.certo(); ui.aviso(`Café tomado. A amizade com ${g.nome} cresceu.`); }, x.ops?.map((o) => ({ t: o.t, f: () => { if (o.vai) diz(o.vai); } }))); diz(n);
  }
  private falar(g: Gente): void {
    if (this.furto?.g === g) { ui.aviso(`${g.nome}: "Agora não! Meu boné está voando!"`); return; }
    if (g.id === 'encontro') { this.encontrar(g); return; }
    if (g.sec === 'coberta') { this.cobrir(g); return; }
    this.falante = g; estado.contar('prosas'); g.im.setFrame('baixo-0').setFlipX(false); const fixo = !NOMES_ADULTOS.includes(g.nome) && !g.id.startsWith('fs') && !g.brinca; if (fixo) estado.prosear(g.nome);
    const vira = !g.sec && fixo ? estado.amolecer(g.nome) : null; if (vira) { som.certo(); this.dizer(g, vira); return; }
    const m = g.sec || this.festa.ativa ? undefined : estado.memoria(g.nome); if (m) { g.marca?.destroy(); g.marca = undefined; this.dizer(g, estado.lembrar(m)); return; }
    if (!g.sec) { if (g.id === 'alzira' && estado.sec('sorvete').passo) { this.entregar(g, 'sorvete'); return; } this.dizer(g, g.no!()); return; }
    const id = g.sec as Exclude<SecId, 'bone' | 'coberta'>, p = estado.sec(id).passo, fim = SECUNDARIAS[id].passos.length;
    if (!p) this.dizer(g, PEDIDO_SEC[id].pede); else if (p === fim && id !== 'sorvete') this.entregar(g, id); else this.dizer(g, { falas: PEDIDO_SEC[id].espera });
  }
  private cobrir(g: Gente): void {
    const p = estado.sec('coberta').passo; if (p === 2) { this.coberto.setVisible(true); g.sec = undefined; g.no = () => VIAJANTE; g.marca?.destroy(); g.marca = undefined; estado.terminarSec('coberta'); som.certo(); ui.aviso('Ele se ajeitou, sorriu e continuou dormindo. Boa ação não precisa de plateia.'); return; }
    if (p) { ui.aviso(SECUNDARIAS.coberta.passos[0]); return; }
    this.falante = g; ui.conversa(this.pessoa(g), [...VIAJANTE.falas, '> Coitado, está tremendo de frio. Tem uma coberta na garagem.'], () => { this.falante = null; estado.passoSec('coberta', 1); ui.aviso(SECUNDARIAS.coberta.passos[0]); });
  }
  private dizer(g: Gente, n: No): void {
    const fim = () => { this.falante = null; g.pausa = 1.5; if (this.mira === g) { this.mira = null; this.furtar(g); } };
    ui.conversa(this.pessoa(g), n.falas, fim, n.ops?.filter((o) => o.faz !== 'passarinho' || (!!g.v.bone && !this.passaro && !this.furto)).map((o) => ({ t: o.t, f: () => { if (o.fato) estado.fato(o.fato); if (o.faz) this.fazer(g, o.faz); if (o.vai) this.dizer(g, o.vai); else fim(); } })));
  }
  private fazer(g: Gente, a: string): void {
    if (a === 'passarinho') { this.mira = g; return; }
    if (a === 'desculpa') { estado.desculpar(g.nome); return; }
    if (a === 'cerveja' || a === 'guarana' || a === 'agua') { this.festa.beber(a); return; }
    if (a === 'dama') { setTimeout(() => ui.partida(a, (ganhou) => { if (ganhou) { estado.contar('damas'); estado.receber(10); ui.aviso('Valendo um café: R$ 10 para o vencedor.'); } })); return; }
    if (a === 'truco') {
      const R = RIVAIS[this.rival]; if (R.aposta && !estado.gastar(R.aposta)) { ui.aviso(`Você não tem R$ ${R.aposta} para pôr na mesa.`); return; }
      setTimeout(() => ui.partida(a, (ganhou) => { if (ganhou) { estado.contar('trucos'); if (R.aposta) { estado.receber(R.aposta * 2); som.dinheiro(); } } ui.aviso(!R.aposta ? (ganhou ? 'Vitória na amizade.' : 'Perdeu, mas ganhou uma história.') : ganhou ? `Você levou os R$ ${R.aposta * 2} da mesa.` : `Lá se foram R$ ${R.aposta}.`); }, R)); return;
    }
    if (a === 'sorvete') { if (estado.gastar(4)) { som.certo(); ui.aviso('Sorvete de uva. Valeu cada centavo.'); } else ui.aviso('Nem R$ 4 no caixa. O Tião fez que não viu.'); return; }
    if (a !== 'aceita' || !g.sec) return;
    estado.passoSec(g.sec, 1); som.pista(); ui.aviso(SECUNDARIAS[g.sec].passos[0]);
    if (g.sec === 'doces') this.espalhar(); if (g.sec === 'sorvete') this.derrete = 25;
  }
  private entregar(g: Gente, id: Exclude<SecId, 'bone' | 'coberta'>): void {
    this.derrete = 0;
    ui.conversa(this.pessoa(g), PEDIDO_SEC[id].obrigado, () => { this.falante = null; const v = estado.terminarSec(id); som.dinheiro(); ui.aviso(id === 'cupom' ? `Cupom de ${estado.progresso.cupom}% na Peças do Zé! Use no carrinho, no PC da oficina.` : `${SECUNDARIAS[id].nome}: feito! Você ganhou R$ ${v}.`); const q = id === 'sorvete' ? this.gente.find((x) => x.sec === 'sorvete') : g; if (q) { q.marca?.destroy(); q.marca = undefined; q.sec = undefined; q.no ??= () => ({ falas: ['Obrigado de novo pela ajuda!'] }); } });
  }

  // ---------- objetos ----------
  private espalhar(): void { this.doces.forEach((d) => d.destroy()); this.doces = [...LUGAR_DOCE].sort(() => Math.random() - 0.5).slice(0, 5).map(([x, y], i) => this.c.add.image(x, y, `doce-${i}`).setOrigin(0.5, 1).setDepth(y)); }
  private bazar(): void {
    const c: Cliente = { nome: 'Dona do bazar', camisa: '#c98f3d', calca: '#38405a', pele: '#a96b43', cabelo: '#17110c', vestido: true, corCarro: '', falas: [], despedida: '' };
    if (estado.sec('cupom').passo === 1) { ui.conversa(c, ['Bala de morango? Saquinho cheio, R$ 6.', '> É para um sócio meu. Ele tem uns oito anos.'], undefined, [{ t: 'Levar o saquinho', f: () => { if (!estado.gastar(6)) ui.aviso('A dona do bazar anotou no caderninho: fiado.'); som.certo(); estado.passoSec('cupom', 2); ui.aviso(SECUNDARIAS.cupom.passos[1]); } }, { t: 'Volto depois', f: () => undefined }]); return; }
    if (estado.sec('te').passo !== 1) { ui.conversa(c, ['Aqui tem de tudo: agulha, balde e a pilha do controle.', 'Se precisar de alguma coisa miúda, já sabe.']); return; }
    const pergunta = (falas: string[]): void => ui.conversa(c, falas, undefined, [...BAZAR.map((b) => ({ t: b.t, f: () => { if (!b.certo) { som.erro(); pergunta([b.retorno, 'Qual vai ser?']); return; } if (!estado.gastar(12)) { ui.conversa(c, ['Custa R$ 12, e o seu caixa está vazio. Leva fiado, o Nelson é meu vizinho.'], () => estado.passoSec('te', 2)); return; } som.certo(); ui.conversa(c, [b.retorno], () => { estado.passoSec('te', 2); ui.aviso(SECUNDARIAS.te.passos[1]); }); } })), { t: 'Volto depois', f: () => undefined }]);
    pergunta(['Um T? Tenho três: de tomada, de mangueira e de cano.', 'É para ligar o quê?']);
  }
  private subir(): void {
    const g = this.gatoArvore, e = this.escada; e.setPosition(ARVORE_GATO[0] - 9, ARVORE_GATO[1] + 3).setDepth(ARVORE_GATO[1] + 2).setVisible(true); this.mao.setVisible(false); ui.travado = true; this.j.setVelocity(0, 0);
    this.c.tweens.add({ targets: g, x: ARVORE_GATO[0] - 9, y: ARVORE_GATO[1] + 8, duration: 1500, ease: 'Bounce.easeOut', delay: 500, onComplete: () => { ui.travado = false; estado.passoSec('gato', 3); som.certo(); ui.aviso('O Mingau desceu, com arranhão incluso. Fale com a Dona Zuleide.'); } });
  }
  alvos(): AlvoPraca[] {
    const pessoas = Array.from({ length: 24 }, (_, i): AlvoPraca => { const z = { x: 0, y: 0, w: 26, h: 46 }, g = () => this.gente[i]; return { id: `gente${i}`, get x() { return g()?.x ?? -999; }, get y() { return g()?.y ?? -999; }, raio: 30, rotulo: () => `Falar com ${g().nome}`, ativo: () => !!g() && g().im.alpha === 1, faz: () => this.falar(g()), get zona() { z.x = (g()?.x ?? -999) - 13; z.y = (g()?.y ?? -999) - 44; return z; } }; });
    const s = (id: SecId) => estado.sec(id).passo, zona = (x: number, y: number, w: number, h: number) => ({ x: x - w / 2, y: y - h, w, h });
    return [...pessoas,
      { id: 'garagem', x: GARAGEM.fusca.x + 84, y: GARAGEM.fusca.y + 10, raio: 74, rotulo: () => (estado.progresso.passeio ? 'Meu Fusca está passeando' : 'Ver o meu Fusca'), ativo: () => true, faz: () => ui.garagem(), zona: { x: GARAGEM.fusca.x, y: GARAGEM.fusca.y - 62, w: 166, h: 66 } },
      ...this.fila.alvos(),
      { id: 'placas', x: PAINEL.x + 35, y: GARAGEM.chao + 6, raio: 34, rotulo: () => 'Ver as placas', ativo: () => true, faz: () => ui.verPlacas(), zona: { ...PAINEL } },
      { id: 'guincho', x: GARAGEM.guincho.x + 58, y: GARAGEM.guincho.y + 10, raio: 52, rotulo: () => (estado.buscar ? `Dirigir o guincho até ${estado.buscar.cliente.nome}` : 'Ver o guincho'), ativo: () => this.guincho.visible && this.guincho.x === GARAGEM.guincho.x, faz: () => { if (estado.buscar) { this.api.guiar(); return; } som.clique(); ui.aviso(estado.progresso.resgates ? `Guincho pronto. Já atendeu ${estado.progresso.resgates === 1 ? '1 chamado' : `${estado.progresso.resgates} chamados`}.` : 'Guincho pronto. Quando o telefone tocar, pode ser um socorro.'); }, zona: { x: GARAGEM.guincho.x, y: GARAGEM.guincho.y - 62, w: 116, h: 66 } },
      { id: 'bebidas', x: PISTA.cx - 142, y: PISTA.cy - 10, raio: 34, rotulo: () => 'Pegar uma bebida', ativo: () => this.festa.ativa, faz: () => this.bebidas(), zona: zona(PISTA.cx - 142, PISTA.cy - 20, 48, 34) },
      { id: 'bazar', x: X0 + 262, y: 94, raio: 28, rotulo: () => 'Entrar no Bazar', ativo: () => true, faz: () => this.bazar(), zona: zona(X0 + 262, 84, 104, 84) },
      { id: 'padaria', x: X0 + 372, y: 94, raio: 28, rotulo: () => 'Padaria', ativo: () => true, faz: () => ui.aviso('O pão sai às cinco. O cheiro, o dia inteiro.'), zona: zona(X0 + 372, 84, 104, 84) },
      { id: 'escada', x: ESCADA[0], y: ESCADA[1] + 8, raio: 38, rotulo: () => 'Pegar a escada', ativo: () => s('gato') < 2 && !estado.sec('gato').vezes, faz: () => { estado.passoSec('gato', 2); som.caixa(); ui.aviso(SECUNDARIAS.gato.passos[1]); }, zona: zona(...ESCADA, 18, 60) },
      { id: 'mingau', x: ARVORE_GATO[0], y: ARVORE_GATO[1] + 10, raio: 32, rotulo: () => (s('gato') === 2 ? 'Apoiar a escada e salvar o Mingau' : 'Miau?'), ativo: () => this.gatoArvore.visible && s('gato') < 3, faz: () => (s('gato') === 2 ? this.subir() : ui.aviso('Um gato olha para baixo e desiste. Precisa de uma escada.')), zona: zona(...ARVORE_GATO, 48, 66) },
      { id: 'parafuso', x: MIADO[0], y: MIADO[1] + 6, raio: 30, rotulo: () => 'Pegar o gatinho', ativo: () => s('gatinho') === 2, faz: () => { estado.passoSec('gatinho', 3); som.pista(); ui.aviso('É o Parafuso! Leve para o Seu Olavo, na praça.'); }, zona: zona(...MIADO, 26, 24) },
      { id: 'guarda', x: QUADRA[0], y: QUADRA[1] + 6, raio: 28, rotulo: () => 'Pegar o guarda-chuva', ativo: () => s('guarda') === 1, faz: () => { estado.passoSec('guarda', 2); som.pista(); ui.aviso(SECUNDARIAS.guarda.passos[1]); }, zona: zona(...QUADRA, 38, 34) },
      { id: 'coberta', x: PNEUS[0] + 30, y: 516, raio: 34, rotulo: () => 'Pegar a coberta', ativo: () => s('coberta') === 1, faz: () => { estado.passoSec('coberta', 2); som.pista(); ui.aviso(SECUNDARIAS.coberta.passos[1]); }, zona: zona(PNEUS[0], PNEUS[1], 36, 18) },
      { id: 'bola', x: 682, y: 114, raio: 22, rotulo: () => 'Pegar a bola', ativo: () => s('bola') === 1, faz: () => { estado.passoSec('bola', 2); som.pista(); ui.aviso(SECUNDARIAS.bola.passos[1]); }, zona: zona(682, 112, 22, 22) },
    ];
  }

  // ---------- quadra ----------
  private correr(g: Gente, tx: number, ty: number, dt: number, foge = false): void {
    let dx = tx - g.x, dy = ty - g.y; const d = Math.hypot(dx, dy) || 1; if (!foge && d < 3) { g.im.setFrame('baixo-0'); return; }
    // Fugindo, desvia da beirada em vez de ficar preso no canto
    if (foge) { dx = -dx / d + (CAMPO.x + CAMPO.w / 2 - g.x) / 90; dy = -dy / d + (CAMPO.y + CAMPO.h / 2 - g.y) / 45; const n = Math.hypot(dx, dy) || 1; dx /= n; dy /= n; } else { dx /= d; dy /= d; }
    g.x = Phaser.Math.Clamp(g.x + dx * g.vel * dt, CAMPO.x, CAMPO.x + CAMPO.w); g.y = Phaser.Math.Clamp(g.y + dy * g.vel * dt, CAMPO.y, CAMPO.y + CAMPO.h);
    const l = Math.abs(dx) > Math.abs(dy) ? 'lado' : dy < 0 ? 'cima' : 'baixo'; g.im.setFrame(`${l}-${Math.floor(this.relogio * 9 + g.vel) % 4}`).setFlipX(l === 'lado' && dx > 0);
  }
  private estalo(x: number, y: number, t: string): void { const m = this.c.add.text(x, y, t, { fontFamily: '"Jersey 10"', fontSize: '20px', color: '#ffc629', stroke: '#1d1519', strokeThickness: 3 }).setOrigin(0.5).setResolution(3).setDepth(905); this.c.tweens.add({ targets: m, y: y - 26, alpha: 0, delay: 500, duration: 700, onComplete: () => m.destroy() }); }
  private brincar(dt: number): void {
    const t = this.gente.filter((g) => g.brinca && !g.vai), b = this.redonda, j = this.j; b.setVisible(this.brincadeira === 'bola' && t.length > 0); if (!t.length) return; this.tromba -= dt; this.trocou -= dt;
    for (const g of t) if (g.caiu) { g.caiu = Math.max(0, g.caiu - dt); g.im.setFrame(g.caiu ? 'sentado' : 'baixo-0').setFlipX(false); }
    const ativos = t.filter((g) => !g.caiu && g !== this.falante);
    if (this.brincadeira === 'bola') {
      b.x += this.chute.x * dt; b.y += this.chute.y * dt; this.chute.x *= 1 - 1.1 * dt; this.chute.y *= 1 - 1.1 * dt; b.setAngle(b.angle + this.chute.x * dt * 4).setDepth(b.y);
      if (b.x < CAMPO.x - 6 || b.x > CAMPO.x + CAMPO.w + 6) { const gol = Math.abs(b.y - 505) < 21; if (gol) { this.estalo(b.x, b.y - 24, 'GOL!'); if (this.naPraca) som.certo(); b.setPosition(CAMPO.x + CAMPO.w / 2, 505); this.chute = { x: 0, y: 0 }; } else { this.chute.x *= -0.8; b.x = Phaser.Math.Clamp(b.x, CAMPO.x - 6, CAMPO.x + CAMPO.w + 6); } }
      if (b.y < CAMPO.y - 4 || b.y > CAMPO.y + CAMPO.h + 4) { this.chute.y *= -0.8; b.y = Phaser.Math.Clamp(b.y, CAMPO.y - 4, CAMPO.y + CAMPO.h + 4); }
      const perto = [...ativos].sort((p, q) => Math.hypot(p.x - b.x, p.y - b.y) - Math.hypot(q.x - b.x, q.y - b.y))[0];
      ativos.forEach((g, i) => (g === perto ? this.correr(g, b.x, b.y, dt) : this.correr(g, b.x + (i ? 46 : -46), b.y + (i ? 18 : -18), dt)));
      if (perto && this.trocou <= 0 && Math.hypot(perto.x - b.x, perto.y - b.y) < 7) { this.trocou = 0.5; const lado = Math.random() < 0.5 ? 1 : -1; this.chute = { x: lado * (90 + Math.random() * 110), y: (Math.random() - 0.5) * 90 }; if (Math.abs(j.x - b.x) < 320 && this.naPraca) som.passo(); }
      if (this.api.livre() && Math.hypot(j.x - b.x, j.y - b.y) < 12) { const d = Math.hypot(b.x - j.x, b.y - j.y) || 1; this.chute = { x: ((b.x - j.x) / d) * 170, y: ((b.y - j.y) / d) * 100 }; }
    } else {
      const com = t[this.pega % t.length], alvo = ativos.filter((g) => g !== com).sort((p, q) => Math.hypot(p.x - com.x, p.y - com.y) - Math.hypot(q.x - com.x, q.y - com.y))[0];
      for (const g of ativos) if (g === com) { if (alvo && this.trocou <= 0) this.correr(g, alvo.x, alvo.y, dt); else g.im.setFrame('baixo-0'); } else if (Math.hypot(g.x - com.x, g.y - com.y) < 85) this.correr(g, com.x, com.y, dt * 0.86, true); else g.im.setFrame('baixo-0');
      if (alvo && !com.caiu && this.trocou <= 0 && Math.hypot(alvo.x - com.x, alvo.y - com.y) < 11) { this.pega = t.indexOf(alvo); this.trocou = 1.1; this.estalo(alvo.x, alvo.y - 40, 'Pegou!'); if (this.naPraca) som.clique(); }
    }
    // Trombada: às vezes a criança desvia, às vezes não dá tempo
    if (this.tromba > 0 || !this.api.livre() || estado.carregando()) return;
    const g = ativos.find((x) => Math.hypot(x.x - j.x, x.y - j.y) < 13); if (!g) return; if (Math.random() < 0.4) { this.tromba = 1.5; return; }
    this.tromba = 14; g.caiu = 2; const l = g.x < j.x ? -1 : 1; g.x = Phaser.Math.Clamp(g.x + l * 15, CAMPO.x, CAMPO.x + CAMPO.w); this.c.tweens.add({ targets: g.im, scaleY: { from: 0.5, to: 0.72 }, duration: 320, ease: 'Back.easeOut' });
    this.api.cair(); som.amassou(); this.estalo((g.x + j.x) / 2, j.y - 44, 'POF!'); estado.contar('tombos'); ui.aviso(sorteia([`${g.nome}: "Foi mal, tio!"`, `${g.nome}: "De novo! De novo!"`, `${g.nome}: "O chão que veio!"`]));
  }

  // ---------- passarinho ----------
  /** Quem acabou de ouvir "cuidado com o boné", e o furto em andamento. */
  private mira: Gente | null = null;
  private furto: { g: Gente; im: Phaser.GameObjects.Image; tex: string; de: XY; para: XY; k: number; voos: number; rota: XY[]; fase: 'vem' | 'foge' | 'solta' } | null = null;
  /** O passarinho leva o boné de quem duvidou, e a pessoa sai correndo atrás. */
  private furtar(g: Gente): void {
    const cor = g.v.bone!; for (const a of [0, 1, 2] as const) for (const [k, b] of [['gatuno', cor], ['gatuno-vazio', '']]) { const n = `${k}-${a}`; if (this.c.textures.exists(n)) this.c.textures.remove(n); this.c.textures.addCanvas(n, arte.passaro(a, '#5b9bb5', b)); }
    texturaPessoa(this.c, 'sem-bone', { ...g.v, bone: undefined }); g.pausa = 0;
    const de: XY = [g.x + 150, g.y - 190]; this.furto = { g, im: this.c.add.image(...de, 'gatuno-vazio-1').setDepth(901), tex: g.im.texture.key, de, para: [g.x, g.y - 44], k: 0, voos: 0, rota: [], fase: 'vem' };
  }
  private perseguir(dt: number): void {
    const f = this.furto; if (!f) return; const { g, im } = f;
    if (!this.gente.includes(g) || g.vai) { im.destroy(); if (g.im.active) g.im.setTexture(f.tex, 'baixo-0'); this.furto = null; return; }
    // O voo: desce na cabeça, depois pula de galho em galho
    const antes = f.k; f.k = Math.min(1, f.k + dt / (f.fase === 'vem' ? 0.8 : 1.5)); const s = f.k * f.k * (3 - 2 * f.k), arco = f.fase === 'foge' ? Math.sin(f.k * Math.PI) * 40 : 0;
    const vazio = f.fase === 'foge' ? '' : '-vazio'; im.setPosition(f.de[0] + (f.para[0] - f.de[0]) * s, f.de[1] + (f.para[1] - f.de[1]) * s - arco).setFlipX(f.para[0] > f.de[0]).setTexture(`gatuno${vazio}-${f.k < 1 ? 1 + (Math.floor(this.relogio * 11) % 2) : 0}`);
    const voa = (para: XY): void => { f.de = [im.x, im.y]; f.para = para; f.k = 0; const chao: XY = [para[0], Math.min(MUNDO.h - 60, para[1] + 44)]; f.rota = this.api.caminho([g.x, g.y], chao); };
    const galho = (): XY => sorteia(GALHOS.filter(([x, y]) => Math.hypot(x - im.x, y - im.y) > 60 && Math.hypot(x - g.x, y - g.y) < 330));
    if (f.fase === 'vem') {
      g.im.setFrame('baixo-0').setFlipX(false); if (f.k < 1) return;
      f.fase = 'foge'; g.im.setTexture('sem-bone', 'baixo-0'); som.pista(); this.estalo(g.x, g.y - 52, 'MEU BONÉ!'); ui.aviso(`${g.nome}: "Ei! Volta aqui! Você sabia!"`); voa(galho()); return;
    }
    if (f.fase === 'solta') { if (f.k < 1) return; im.destroy(); this.furto = null; return; }
    // A corrida atrás dele
    const p = f.rota[0]; let anda = false;
    if (p) { const dx = p[0] - g.x, dy = p[1] - g.y, d = Math.hypot(dx, dy); if (d < 4) f.rota.shift(); else { anda = true; const v = Math.min(d, 125 * dt); g.x += (dx / d) * v; g.y += (dy / d) * v; const l = Math.abs(dx) > Math.abs(dy) ? 'lado' : dy < 0 ? 'cima' : 'baixo'; g.im.setFrame(`${l}-${Math.floor(this.relogio * 13) % 4}`).setFlipX(l === 'lado' && dx > 0); } }
    if (!anda) g.im.setFrame('cima-0');
    if (f.k < 1 || antes < 1 || f.rota.length) return;
    if (++f.voos < 4) { this.estalo(g.x, g.y - 52, ['QUASE!', 'DESCE DAÍ!', 'ME DÁ!'][f.voos - 1]); voa(galho()); return; }
    // Cansou da brincadeira: larga o boné na cabeça do dono
    const b = this.c.add.ellipse(im.x, im.y + 6, 12, 5, Phaser.Display.Color.HexStringToColor(g.v.bone!).color).setDepth(902); f.fase = 'solta'; voa([im.x + 170, -60]);
    this.c.tweens.add({ targets: b, x: g.x, y: g.y - 40, duration: 420, ease: 'Quad.easeIn', onComplete: () => { b.destroy(); if (!g.im.active) return; g.im.setTexture(f.tex, 'baixo-0'); som.certo(); this.estalo(g.x, g.y - 52, 'UFA!'); } });
    g.i = 0; g.pausa = 3; g.no = () => SEM_BONE;
  }
  semBone(): boolean { return estado.sec('bone').passo > 0 && estado.roubo !== 'chave'; }
  /** Um presente que cai do céu. Fica no ombro por um tempo. */
  private presente(): void {
    const j = this.j, m = this.c.add.ellipse(j.x, j.y - 90, 5, 6, 0xf6f4ea).setDepth(900);
    this.c.tweens.add({ targets: m, y: j.y - 33, duration: 380, ease: 'Quad.easeIn', onUpdate: () => m.setX(j.x + 5), onComplete: () => {
      m.setSize(9, 4); som.passo(); ui.aviso(sorteia(['Um passarinho acertou você em cheio. Dizem que dá sorte!', 'Ploft! Presente de passarinho no ombro.', 'O passarinho não gostou da sua roupa.'])); this.carimbo = { im: m, t: 16 };
    } });
  }
  private carimbo: { im: Phaser.GameObjects.Ellipse; t: number } | null = null; private proximoPresente = 70 + Math.random() * 120;
  private soltarPassaro(): void {
    this.corBone = estado.roubo === 'gorro' ? ROUPAS.gorro.cor : estado.perfil.bone; const de: XY = this.j.x > X0 ? [this.j.x, this.j.y - 40] : GALHOS[0], para = sorteia(GALHOS);
    for (const a of [0, 1, 2] as const) { const k = `ladrao-${a}`; if (this.c.textures.exists(k)) this.c.textures.remove(k); this.c.textures.addCanvas(k, arte.passaro(a, '#5b9bb5', this.corBone || '#c2272d', estado.roubo === 'chave')); }
    this.passaro = { im: this.c.add.image(...de, 'ladrao-1').setDepth(800), de, para, k: 0, fugas: 0 };
  }
  private voar(dt: number): void {
    const p = this.passaro, j = this.j;
    if (this.carimbo) { const c = this.carimbo; c.t -= dt; c.im.setPosition(j.x + 5, j.y - 33).setDepth(j.y + 2).setAlpha(Math.min(1, c.t / 3)).setVisible(j.visible); if (c.t <= 0) { c.im.destroy(); this.carimbo = null; } }
    else if (this.naPraca && !clima.chove && clima.periodo === 'dia' && this.api.livre() && (this.proximoPresente -= dt) <= 0) { this.proximoPresente = 240 + Math.random() * 300; this.presente(); }
    if (!p) { if (!estado.espanta && this.naPraca && !clima.chove && clima.periodo === 'dia' && this.api.livre() && j.x > X0 + 20 && !estado.carregando() && Math.random() < dt * (estado.sec('bone').vezes ? 0.002 : 0.008)) { const q = estado.roubar(); this.soltarPassaro(); this.api.vestir(); som.pista(); ui.aviso(q !== 'chave' ? `Ei! Um passarinho levou seu ${q === 'gorro' ? 'gorro' : 'boné'}! Corra atrás dele!` : 'Ei! Um passarinho levou a chave de fenda do seu bolso! Corra atrás dele!'); } return; }
    if (p.k < 1) {
      p.k = Math.min(1, p.k + dt / 1.3); const s = p.k * p.k * (3 - 2 * p.k), x = p.de[0] + (p.para[0] - p.de[0]) * s, y = p.de[1] + (p.para[1] - p.de[1]) * s - Math.sin(p.k * Math.PI) * 46;
      p.im.setTexture(p.k < 1 ? `ladrao-${1 + (Math.floor(this.relogio * 11) % 2)}` : 'ladrao-0').setPosition(x, y).setFlipX(p.para[0] > p.de[0]); return;
    }
    if (!this.api.livre() || Math.hypot(j.x - p.para[0], j.y - p.para[1]) > 44) return;
    if (++p.fugas < 4) { p.de = p.para; p.para = sorteia(GALHOS.filter((g) => g !== p.para)); p.k = 0; ui.aviso(['Quase!', 'Ele está se divertindo com isso.', 'Está cansando... ele também!'][p.fugas - 1]); return; }
    const im = p.im; this.passaro = null; this.c.textures.exists('pombo-1') && this.c.tweens.add({ targets: im, x: im.x + 120, y: -60, duration: 1100, onStart: () => im.setTexture('pombo-1'), onComplete: () => im.destroy() });
    estado.terminarSec('bone'); this.api.vestir(); som.certo(); ui.aviso(estado.roubo !== 'chave' ? `Ele largou o ${estado.roubo === 'gorro' ? 'gorro' : 'boné'}! Um pouco bicado, mas é seu.` : 'Ele largou a chave de fenda! Pesada demais para fazer ninho.');
  }

  /** O carro do dono sai de ré pelo portão e volta de frente. */
  private levarMeu(anima: boolean): void {
    const fora = !!estado.progresso.passeio || !!estado.trabalho?.os.meu; if (fora === this.fora) return; this.fora = fora; const m = this.carro, { x, y } = GARAGEM.fusca; this.c.tweens.killTweensOf(m); this.sombraMeu.setVisible(false);
    const fim = () => { m.setPosition(x, y).setAlpha(1).setVisible(!fora).setDepth(y - 4); this.sombraMeu.setVisible(!fora); }; if (!anima) { fim(); return; }
    som.motor(true); this.c.time.delayedCall(2600, () => { if (!estado.trabalho) som.motor(false); });
    const cor = estado.visual.cor, ainda = (f: () => void) => () => { if (this.fora === fora) f(); }, anda = (ate: number, f: () => void) => this.c.tweens.add({ targets: m, x: ate, duration: 1800, ease: fora ? 'Sine.easeIn' : 'Sine.easeOut', onComplete: ainda(f) });
    m.setScale(1).setAlpha(1).setDepth(y + 16).setPosition(fora ? x : FUSCA_NA_RUA, y + 14).setVisible(fora);
    if (fora) anda(FUSCA_NA_RUA, () => dobrar(this.c, [m], false, ainda(() => pelaRua(this.c, y + 14, MUNDO.h + 60, cor, ainda(fim), undefined, true))));
    else pelaRua(this.c, MUNDO.h + 60, y + 14, cor, ainda(() => dobrar(this.c, [m], true, ainda(() => anda(x, fim)))), undefined, true);
  }
  sincronizar(): void {
    this.fila.sincronizar(this.relogio > 0); this.levarMeu(this.relogio > 1);
    const pl = (estado.progresso.placas ?? []).join(); if (pl !== this.placas) { this.placas = pl; const k = `placas-${Phaser.Math.RND.uuid()}`, v = this.quadro.texture.key; this.c.textures.addCanvas(k, painel(estado.progresso.placas ?? [])); this.quadro.setTexture(k); if (v.startsWith('placas-')) this.c.textures.remove(v); }
    const s = (id: SecId) => estado.sec(id), vis = estado.visual, of = { nome: estado.perfil.oficina, cor: estado.perfil.cor }, cor = JSON.stringify([vis, of]);
    if (cor !== this.corCarro) { this.corCarro = cor; const alto = vis.teto === 'nada' ? 66 : 66 + FOLGA_TETO; if (this.c.textures.exists('meu-carro')) this.c.textures.remove('meu-carro'); this.c.textures.addCanvas('meu-carro', fuscaDoDono({}, vis, of, true)); this.carro.setTexture('meu-carro').setOrigin(0, (alto - 2) / alto); }
    this.gatoArvore.setVisible(!s('gato').vezes); this.escada.setVisible(s('gato').passo !== 2); this.gatinho.setVisible(s('gatinho').passo === 2); this.bola.setVisible(s('bola').passo === 1); this.guarda.setVisible(s('guarda').passo === 1); this.coberta.setVisible(s('coberta').passo === 1);
    const leva = s('gato').passo === 2 ? 'escada' : s('gatinho').passo === 3 ? 'parafuso' : s('bola').passo === 2 ? 'bola' : s('guarda').passo === 2 ? 'guarda-0' : s('coberta').passo === 2 ? 'coberta' : s('cupom').passo === 2 ? 'doce-0' : s('te').passo === 2 ? 'tomada' : s('sorvete').passo === 1 ? 'sorvete' : '';
    this.mao.setVisible(!!leva); if (leva) this.mao.setTexture(leva);
  }
  atualizar(dt: number): void {
    this.relogio += dt; this.fila.atualizar(dt); estado.andarPasseio(dt); const j = this.j, dentro = j.x > 730;
    if (dentro !== this.naPraca) { this.naPraca = dentro; if (dentro && !this.falante && !this.indo.length && !this.gente.some((g) => g.vai) && !(Object.keys(SECUNDARIAS) as SecId[]).some((k) => estado.sec(k).passo)) this.povoar(); }
    const h = clima.hora; if ((h - this.horaAntes + 24) % 24 > 0.3) this.salto = true; this.horaAntes = h;
    if (this.cena !== this.cenario() && !this.falante && !ui.ocupado()) { const P = estado.progresso; if (P.oferta && !this.serve(P.oferta)) { P.oferta = undefined; P.folga = 25; } if (this.salto) this.povoar(); else this.trocar(); } else if (this.cena === this.cenario()) this.salto = false;
    for (const g of [...this.indo]) this.caminhar(g, dt);
    if (!this.falante && !ui.ocupado()) this.ofertar(dt);
    const d = this.destino(); this.seta.setVisible(!!d); if (d) this.seta.setPosition(d[0], d[1] + Math.sin(this.relogio * 5) * 3);
    const abre = Math.floor(this.relogio * 10) % 2 === 1;
    this.brincar(dt); this.perseguir(dt);
    for (const g of this.gente) {
      let anda = false;
      if (this.furto?.g === g && this.furto.fase !== 'solta') { /* quem move é perseguir() */ }
      else if (g === this.falante) g.im.setFrame(ui.falando === 'cliente' && abre ? 'baixo-fala' : 'baixo-0').setFlipX(false);
      else if (g.vai) { this.caminhar(g, dt); continue; }
      else if (g.brinca) { /* quem move é brincar() */ }
      else if (g.pausa > 0) { g.pausa -= dt; g.im.setFrame('baixo-0'); }
      else if (g.rota.length > 1) {
        const [tx, ty] = g.rota[(g.i + 1) % g.rota.length], dx = tx - g.x, dy = ty - g.y, d = Math.hypot(dx, dy);
        if (d < 2) { g.i = (g.i + 1) % g.rota.length; if (Math.random() < 0.3) g.pausa = 1 + Math.random() * 3; }
        else if (Math.hypot(g.x + (dx / d) * 14 - j.x, g.y + (dy / d) * 14 - j.y) > 13) { anda = true; g.x += (dx / d) * g.vel * dt; g.y += (dy / d) * g.vel * dt; const l = Math.abs(dx) > Math.abs(dy) ? 'lado' : dy < 0 ? 'cima' : 'baixo'; g.im.setFrame(`${l}-${Math.floor(this.relogio * g.vel / 9) % 4}`).setFlipX(l === 'lado' && dx > 0); }
      }
      if (g.leva) {
        const { im, dx, dy, fumo } = g.leva; im.setPosition(g.x + dx, g.y + dy).setDepth(g.y + 0.5);
        if (fumo && Math.random() < dt * 0.9) { const f = this.c.add.rectangle(im.x - 4, im.y - 3, 3, 3, 0xd8d4cc, 0.6).setDepth(g.y + 1); this.c.tweens.add({ targets: f, y: f.y - 22, x: f.x + 5, alpha: 0, scale: 2.2, duration: 1700, onComplete: () => f.destroy() }); }
      }
      if (g.dorme) {
        g.im.setFrame('tonto').setAngle(-90).setPosition(g.x, g.y).setDepth(BANCO[1] + 1); g.sombra.setVisible(false); g.marca?.setPosition(BANCO[0], BANCO[1] - 34 + Math.sin(this.relogio * 4) * 2).setVisible(!estado.sec('coberta').passo);
        if (Math.floor(this.relogio / 1.6) !== Math.floor((this.relogio - dt) / 1.6)) { const z = this.c.add.text(BANCO[0] - 20, BANCO[1] - 24, 'z', { fontFamily: '"Jersey 10"', fontSize: '10px', color: '#f2f1e6', stroke: '#1d1519', strokeThickness: 2 }).setResolution(3).setDepth(903); this.c.tweens.add({ targets: z, x: z.x - 8, y: z.y - 20, alpha: 0, duration: 1500, onComplete: () => z.destroy() }); }
        continue;
      }
      if (g.danca && g !== this.falante) this.festa.dancar(g, Number(g.id.slice(-1)) + (g.id[0] === 'f' ? 3 : 0)); else if (g.id === 'cr2' && !anda) g.im.y = g.y - Math.abs(Math.sin(this.relogio * 2.4)) * 5; else g.im.y = g.y;
      g.im.x = g.x; g.im.setDepth(g.y); g.sombra.setPosition(g.x, g.y);
      if (g.marca) g.marca.setPosition(g.x, g.y - 48 * g.im.scaleY - 2 + Math.sin(this.relogio * 4) * 2).setVisible(!estado.sec(g.sec!).passo || estado.sec(g.sec!).passo === SECUNDARIAS[g.sec!].passos.length && g.sec !== 'sorvete');
    }
    // Doces: basta passar por cima
    if (this.doces.length) { this.doces = this.doces.filter((d) => { if (Math.hypot(d.x - j.x, d.y - j.y) > 16) return true; d.destroy(); som.certo(); return false; }); const n = this.doces.length; if (!n) { estado.passoSec('doces', 2); ui.aviso(SECUNDARIAS.doces.passos[1]); } else if (n !== this.restam) ui.aviso(`Doce! ${n === 1 ? 'Falta 1.' : `Faltam ${n}.`}`); this.restam = n; } else this.restam = 5;
    for (const p of this.pombos) {
      // Escureceu ou choveu: levantam voo e só voltam com o sol
      const sol = clima.periodo === 'dia' && !clima.chove; if (!sol) { if (this.relogio < 0.5) p.voa = 2; else if (!p.voa) p.voa = 0.001; if (p.voa >= 1.6) { p.voa = 2 + (p.x % 7) / 3; p.im.setVisible(false); continue; } } p.im.setVisible(true);
      if (!p.voa && Math.hypot(p.x - j.x, p.y - j.y) < 30) p.voa = 0.001;
      if (!p.voa) { p.im.setTexture('pombo').setPosition(p.x, p.y + (Math.sin(this.relogio * 5 + p.x) > 0.8 ? 1 : 0)).setDepth(p.y).setAlpha(1); continue; }
      p.voa += dt; const k = p.voa < 1.6 ? p.voa / 1.6 : p.voa < 7 ? 1 : Math.max(0, 1 - (p.voa - 7) / 1.6);
      p.im.setTexture(k > 0 ? `pombo-${1 + (Math.floor(this.relogio * 12) % 2)}` : 'pombo').setPosition(p.x + k * 90, p.y - k * 170).setDepth(850).setAlpha(k >= 1 ? 0 : 1); if (p.voa > 8.6) p.voa = 0;
    }
    if (this.mao.visible) this.mao.setPosition(j.x + (j.flipX ? 13 : -13), j.y - 9).setDepth(j.y + 1);
    this.barra.clear();
    if (this.derrete > 0 && this.api.livre()) { this.derrete -= dt; const k = Math.max(0, this.derrete / 25); this.barra.fillStyle(0x1d1519).fillRect(j.x - 15, j.y - 56, 30, 5).fillStyle(k > 0.35 ? 0xf4d9df : 0xe2574d).fillRect(j.x - 14, j.y - 55, 28 * k, 3); if (this.derrete <= 0) { estado.passoSec('sorvete', 0); som.erro(); ui.aviso('Derreteu tudo na mão. O Tião faz outro, é só pedir.'); } }
    this.voar(dt);
  }
  private restam = 5;
}
