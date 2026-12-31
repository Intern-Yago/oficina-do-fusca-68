import { dobrar, NA_RUA, pelaRua, REBOQUE } from './manobra';
import { MUNDO } from '../art/oficina';
import Phaser from 'phaser';
import { desenharFusca, FUSCA } from '../art/fusca';
import { GARAGEM, obra, relogioHumor, VAGAS } from '../art/garagem';
import { usaVestido } from '../art/personagens';
import type { Ret } from '../core/caminho';
import { falaEspera } from '../core/espera';
import { estado, reais } from '../core/estado';
import { som } from '../core/som';
import type { OrdemServico } from '../missions/types';
import { ui } from '../ui/ui';
import { texturaPessoa } from './BootScene';
import type { AlvoPraca } from './praca';

type XY = { x: number; y: number };
/** Dois assentos no sofá e, depois deles, gente em pé. */
export const LUGARES: XY[] = [{ x: 41, y: 356 }, { x: 79, y: 356 }, { x: 128, y: 378 }, { x: 166, y: 380 }, { x: 204, y: 378 }];
/** Origem do desenho de quem está sentado: sobe o corpo do chão para a almofada. */
export const NO_SOFA = 1.15;
const PORTA = GARAGEM.porta.x + GARAGEM.porta.w / 2;
interface Espera { os: OrdemServico; vaga: number; carro: Phaser.GameObjects.Image; sombra: Phaser.GameObjects.Ellipse; corpo: Phaser.GameObjects.Rectangle; gente: Phaser.GameObjects.Sprite; pe: Phaser.GameObjects.Ellipse; marca: Phaser.GameObjects.Image; lugar: number; andando: boolean; fala: boolean }

/** Carros esperando na garagem, os donos deles na sala de espera e o guincho entrando e saindo. */
export class Fila {
  private l: Espera[] = []; private corpos: Phaser.Physics.Arcade.StaticGroup; private obras: Phaser.GameObjects.Image[] = []; private relogio = 0;
  /** Onde estava quem acabou de ser chamado: a cena continua dali. */
  saiu: XY | null = null;
  /** Mudou quando algum carro entra ou sai, para refazer o caminho. */
  get chave(): string { return `${this.l.map((e) => e.vaga).join()}/${estado.vagas}`; }
  constructor(private c: Phaser.Scene, private j: Phaser.Physics.Arcade.Sprite, private guincho: Phaser.GameObjects.Image) {
    this.corpos = c.physics.add.staticGroup(); c.physics.add.collider(j, this.corpos);
    c.textures.addCanvas('obra', obra(false)); c.textures.addCanvas('obra-placa', obra(true)); c.textures.addCanvas('humor-1', relogioHumor(false)); c.textures.addCanvas('humor-2', relogioHumor(true));
    this.obras = VAGAS.slice(1).map((v) => c.add.image(v.x - 8, v.y + 14, 'obra').setOrigin(0, 1).setDepth(-2.5));
    this.sincronizar(false);
  }
  /** Com cliente no box, ele usa o primeiro assento. */
  private lugarDe(i: number): number { return Math.min(LUGARES.length - 1, i + (estado.trabalho ? 1 : 0)); }
  private obstaculo(v: number): Ret { return { x: VAGAS[v].x + 5, y: VAGAS[v].y - 28, w: FUSCA.w - 10, h: 28 }; }
  obstaculos(): Ret[] { return this.l.map((e) => this.obstaculo(e.vaga)); }

  sincronizar(anima = true): void {
    this.saiu = null; const ids = estado.espera.map((o) => o.id);
    for (const e of this.l.filter((x) => !ids.includes(x.os.id))) {
      this.l = this.l.filter((x) => x !== e); this.c.tweens.killTweensOf(e.gente); if (estado.trabalho?.os.id === e.os.id) this.saiu = { x: e.gente.x, y: e.gente.y };
      e.gente.destroy(); e.pe.destroy(); e.marca.destroy(); e.corpo.destroy(); e.sombra.destroy(); this.c.tweens.add({ targets: e.carro, alpha: 0, duration: 450, onComplete: () => { e.carro.destroy(); this.c.textures.remove(`fila-${e.os.id}`); } });
    }
    estado.espera.forEach((os, i) => { if (!this.l.some((e) => e.os.id === os.id)) this.criar(os, i, anima); });
    this.l.forEach((e, i) => { const n = this.lugarDe(i); if (n !== e.lugar) { e.lugar = n; if (e.gente.visible) this.andar(e, [LUGARES[n]]); } });
    this.obras.forEach((o, i) => { const feita = estado.vagas > i + 1; if (feita && o.visible && anima) { som.caixa(); for (let k = 0; k < 9; k++) { const p = this.c.add.ellipse(o.x + 20 + k * 17, o.y - 20 - (k % 3) * 14, 14, 9, 0xcfc6ae, 0.8).setDepth(o.y); this.c.tweens.add({ targets: p, y: p.y - 26, scale: 2, alpha: 0, duration: 700 + k * 60, onComplete: () => p.destroy() }); } } o.setVisible(!feita).setTexture(estado.vagas === i + 1 ? 'obra-placa' : 'obra'); });
  }
  private criar(os: OrdemServico, i: number, anima: boolean): void {
    const c = this.c, vaga = os.vaga ?? 0, v = VAGAS[vaga], k = `fila-${os.id}`, g = os.cliente, o = this.obstaculo(vaga), n = this.lugarDe(i), p = LUGARES[n];
    if (!c.textures.exists(k)) c.textures.addCanvas(k, desenharFusca({ cor: g.corCarro })); texturaPessoa(c, `dono-${vaga}`, { camisa: g.camisa, calca: g.calca, pele: g.pele, cabelo: g.cabelo, vestido: usaVestido(g.nome) });
    const e: Espera = { os, vaga, lugar: n, andando: false, fala: false, carro: c.add.image(v.x, v.y, k).setOrigin(0, 0.97).setDepth(v.y - 4), sombra: c.add.ellipse(v.x + FUSCA.w / 2, v.y, FUSCA.w - 8, 14, 0x1d1519, 0.4).setDepth(-2), corpo: c.add.rectangle(o.x + o.w / 2, o.y + o.h / 2, o.w, o.h).setVisible(false),
      gente: c.add.sprite(p.x, p.y, `dono-${vaga}`, 'baixo-0').setOrigin(0.5, 0.94), pe: c.add.ellipse(p.x, p.y, 20, 7, 0x1d1519, 0.35).setDepth(-1), marca: c.add.image(p.x, p.y, 'humor-1').setOrigin(0.5, 1).setDepth(900).setVisible(false) };
    this.l.push(e); this.corpos.add(e.corpo); if (anima) this.trazer(e);
  }
  /** O guincho entra pelo portão com o carro na lança, solta na vaga e volta para o lugar dele. */
  private trazer(e: Espera): void {
    const c = this.c, g = this.guincho, v = VAGAS[e.vaga], y = v.y + 14, dirige = !this.j.visible;
    e.gente.setVisible(false); e.pe.setVisible(false); e.sombra.setVisible(false); e.andando = true; c.tweens.killTweensOf(g); som.motor(true);
    e.carro.setPosition(REBOQUE, y).setVisible(false).setDepth(y); g.setPosition(NA_RUA, y).setScale(1).setAlpha(1).setVisible(false).setDepth(y); if (dirige) this.j.setPosition(NA_RUA, y);
    pelaRua(c, MUNDO.h + 60, y, e.os.cliente.corCarro, () => dobrar(c, [e.carro, g], true, () => c.tweens.add({ targets: e.carro, x: v.x, duration: 2400, ease: 'Sine.easeInOut', onUpdate: () => { g.setX(e.carro.x + 154); if (dirige) this.j.setPosition(g.x + 20, y); }, onComplete: () => {
      som.ferramenta(); e.carro.setY(v.y).setDepth(v.y - 4); e.sombra.setVisible(true);
      e.gente.setPosition(v.x + 90, y).setVisible(true); e.pe.setVisible(true); this.andar(e, [{ x: 220, y }, { x: 220, y: 492 }, { x: PORTA, y: 492 }, { x: PORTA, y: 390 }, LUGARES[e.lugar]]);
      this.estacionar(() => { if (!estado.trabalho || estado.trabalho.chave !== 'running') som.motor(false); });
    } })));
  }
  private estacionar(fim: () => void): void {
    const g = this.guincho, { x, y } = GARAGEM.guincho, dirige = !this.j.visible, vai = (de: number) => { g.setPosition(de, y).setDepth(y - 4); this.c.tweens.add({ targets: g, x, duration: 900, ease: 'Sine.easeOut', onUpdate: () => { if (dirige) this.j.setPosition(g.x + 20, y + 14); }, onComplete: () => { fim(); this.voltou?.(); this.voltou = null; } }); };
    this.c.time.delayedCall(400, () => { if (g.y === y + 14) { vai(g.x); return; } this.c.tweens.add({ targets: g, x: NA_RUA, duration: 1300, ease: 'Sine.easeIn', onUpdate: () => { if (dirige) this.j.setPosition(Math.min(700, g.x + 20), y + 14); }, onComplete: () => dobrar(this.c, [g], false, () => { g.setPosition(NA_RUA, y); dobrar(this.c, [g], true, () => vai(NA_RUA)); }) }); });
  }
  /** Quem dirigiu desce quando o guincho para. */
  voltou: (() => void) | null = null;
  /** O carro foi direto para o box: o guincho só volta para o lugar. */
  guardar(): void { this.c.tweens.killTweensOf(this.guincho); this.guincho.setScale(1).setPosition(GARAGEM.guincho.x, GARAGEM.guincho.y).setDepth(GARAGEM.guincho.y - 4); }
  get falando(): boolean { return this.l.some((e) => e.fala); }
  /** O guincho sai pelo portão. */
  partir(fim: () => void): void {
    const g = this.guincho, { x, y } = GARAGEM.guincho; som.motor(true); g.setPosition(x, y).setDepth(y + 14);
    this.c.tweens.add({ targets: g, x: NA_RUA, duration: 1500, ease: 'Sine.easeIn', onUpdate: () => this.j.setPosition(Math.min(700, g.x + 20), y + 14), onComplete: () => dobrar(this.c, [g], false, () => pelaRua(this.c, y, MUNDO.h + 60, null, fim)) });
  }
  private andar(e: Espera, pontos: XY[]): void {
    const [p, ...resto] = pontos, s = e.gente; this.c.tweens.killTweensOf(s); if (!p) { e.andando = false; return; } e.andando = true;
    const dx = p.x - s.x, dy = p.y - s.y, d = Math.abs(dx) > Math.abs(dy) ? 'lado' : dy < 0 ? 'cima' : 'baixo'; s.setFlipX(d === 'lado' && dx > 0);
    this.c.tweens.add({ targets: s, x: p.x, y: p.y, duration: Math.max(1, (Math.hypot(dx, dy) / 85) * 1000), onUpdate: () => s.setFrame(`${d}-${Math.floor(this.c.time.now / 130) % 4}`), onComplete: () => { s.setFlipX(false); this.andar(e, resto); } });
  }
  private falar(e: Espera): void {
    if (!estado.trabalho) { estado.chamarFila(e.os.id); return; }
    e.fala = true; ui.conversa(e.os.cliente, falaEspera(estado.humor(e.os), estado.emPe(e.os.id)), () => { e.fala = false; });
  }
  private ampliar(): void {
    const v = estado.proximaVaga(); if (v === undefined) return;
    const placa = { nome: 'Placa da obra', camisa: '#e0a81c', calca: '#4b4850', pele: '#c98a5a', cabelo: '#ffc629', corCarro: '', falas: [], despedida: '' };
    ui.conversa(placa, [`Mais uma vaga na garagem: piso, faixa e mão de obra por ${reais(v)}. Seu caixa tem ${reais(estado.dinheiro)}.`], undefined, [{ t: `Fazer a obra (${reais(v)})`, f: () => { const r = estado.ampliar(); if (!r.ok) som.erro(); else som.certo(); ui.aviso(r.texto); } }, { t: 'Agora não', f: () => undefined }]);
  }
  alvos(): AlvoPraca[] {
    const nome = (e: Espera) => e.os.cliente.nome, livre = () => !estado.trabalho, eles = VAGAS.map((_, i) => () => this.l.find((e) => e.vaga === i));
    return [
      ...eles.map((g, i): AlvoPraca => ({ id: `espera${i}`, get x() { return g()?.gente.x ?? -999; }, get y() { return g()?.gente.y ?? -999; }, raio: 38, rotulo: () => (livre() ? `Chamar ${nome(g()!)} para o box` : `Falar com ${nome(g()!)}`), ativo: () => !!g()?.gente.visible && !g()!.andando, faz: () => this.falar(g()!), get zona() { const e = g()?.gente; return { x: (e?.x ?? -999) - 13, y: (e?.y ?? -999) - 44, w: 26, h: 48 }; } })),
      ...eles.map((g, i): AlvoPraca => ({ id: `fila${i || ''}`, x: VAGAS[i].x + 84, y: VAGAS[i].y + 12, raio: 60, rotulo: () => (livre() ? `Levar o carro de ${nome(g()!)} para o box` : `Na fila: ${nome(g()!)}`), ativo: () => !!g() && !g()!.andando, faz: () => { const e = g()!; if (livre()) estado.chamarFila(e.os.id); else ui.aviso(`${nome(e)} espera a vez. Termine o carro do box primeiro.`); }, zona: { x: VAGAS[i].x, y: VAGAS[i].y - 62, w: 166, h: 66 } })),
      ...VAGAS.slice(1).map((v, i): AlvoPraca => ({ id: `obra${i}`, x: v.x + 83, y: v.y, raio: 56, rotulo: () => `Ampliar a garagem: ${reais(estado.proximaVaga() ?? 0)}`, ativo: () => estado.vagas === i + 1, faz: () => this.ampliar(), zona: { x: v.x, y: v.y - 60, w: 166, h: 66 } })),
    ];
  }
  atualizar(dt: number): void {
    this.relogio += dt; const abre = Math.floor(this.relogio * 10) % 2 === 1;
    for (const e of this.l) {
      const g = e.gente, senta = e.lugar < 2 && !e.andando, h = estado.humor(e.os), fala = e.fala && ui.falando === 'cliente' && abre;
      if (e.fala && !ui.ocupado()) e.fala = false;
      if (!e.andando) g.setOrigin(0.5, senta ? NO_SOFA : 0.94).setFrame(senta ? (fala ? 'sofa-fala' : 'sofa') : fala ? 'baixo-fala' : 'baixo-0').setAngle(!senta && h && !e.fala ? Math.sin(this.relogio * (h + 1) * 2 + e.vaga) * 1.6 : 0);
      g.setDepth(g.y); if (e.andando) g.setOrigin(0.5, 0.94); e.pe.setPosition(g.x, g.y).setVisible(g.visible && !senta);
      e.marca.setTexture(h === 2 ? 'humor-2' : 'humor-1').setPosition(g.x, g.y - (senta ? 54 : 45) + Math.sin(this.relogio * 4 + e.vaga) * 1.5).setVisible(!!h && g.visible);
    }
  }
}
