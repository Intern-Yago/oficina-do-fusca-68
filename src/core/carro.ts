import { estado, type Comandos } from './estado';
import { reacoes, type Reacoes } from './comandos';
import { som } from './som';
import { agua } from './agua';

// O Fusca "vivo": um lugar só guarda luzes, palhetas e giro. A oficina e todas
// as telas de inspeção leem daqui, então o que está ligado aparece ligado em todas.

/** 0 apagada, 1 fraca, 2 forte. */
export type Brilho = 0 | 1 | 2;
export interface Vivo {
  setaFE: Brilho; setaFD: Brilho; setaTE: Brilho; setaTD: Brilho; // frente/trás, esquerda/direita do motorista
  farolE: Brilho; farolD: Brilho; lanterna: boolean; carga: boolean; oleo: boolean; buzina: boolean;
  /** Palheta: 0 deitada, 1 no fim do curso. */
  palheta: number;
  /** Ângulo da polia do virabrequim e da polia do dínamo, em radianos. */
  virabrequim: number; dinamo: number;
  /** 0 desligado; marcha lenta perto de 0,2; pé no fundo 1. */
  giro: number;
}
const PARADO: Comandos = { seta: 'off', alerta: false, limpador: 0, farol: 0 };
const calmo = matchMedia('(prefers-reduced-motion: reduce)');

class Carro {
  vivo: Vivo = { setaFE: 0, setaFD: 0, setaTE: 0, setaTD: 0, farolE: 0, farolD: 0, lanterna: false, carga: false, oleo: false, buzina: false, palheta: 0, virabrequim: 0, dinamo: 0, giro: 0 };
  private curso = 0; private buzinaAte = 0; private acesa = false; private os = ''; private relogio = 0; private fase = 0; private pisca = '';

  /** Tampa dianteira: `tampa` é o que o jogador quer, `tampaK` é onde ela está (0 a 1). */
  tampa = false; tampaK = 0;
  get comandos(): Comandos { const t = estado.trabalho; return t ? (t.comandos ??= { ...PARADO }) : PARADO; }
  get energia(): boolean { return !!estado.trabalho && estado.trabalho.chave !== 'off' && !estado.semBateria(); }
  reacoes(): Reacoes { const t = estado.trabalho!; return reacoes(t.os, estado.curado()); }
  mexer(c: Partial<Comandos>): void { Object.assign(this.comandos, c); estado.mudou(); }
  buzinar(): boolean { this.buzinaAte = this.relogio + 450; const toca = this.energia && this.reacoes().buzina; if (toca) som.buzina(); return toca; }

  /** Um quadro. `perto`: o jogador está mexendo no carro e ouve relé e palhetas de perto. */
  passo(dt: number, perto: boolean): void {
    const v = this.vivo, t = estado.trabalho, agora = (this.relogio += dt * 1000);
    if (this.os !== (t?.os.id ?? '')) { this.os = t?.os.id ?? ''; this.curso = 0; this.buzinaAte = 0; agua.secar(); this.tampa = false; this.tampaK = 0; }
    this.tampaK = calmo.matches ? Number(this.tampa) : Math.max(0, Math.min(1, this.tampaK + (this.tampa ? dt / 0.9 : -dt / 0.6)));
    agua.passar(dt);
    v.giro = Math.min(1, som.giro() / 4200);
    if (!t) { Object.assign(v, { setaFE: 0, setaFD: 0, setaTE: 0, setaTD: 0, farolE: 0, farolD: 0, lanterna: false, carga: false, oleo: false, palheta: 0 }); return; }
    const c = this.comandos, r = this.reacoes(), on = this.energia, bat = !estado.semBateria(), vol = perto ? 1 : 0.3;

    // Limpador: ao desligar, a palheta termina o curso e volta ao repouso.
    if (on && ['normal', 'falha'].includes(r.limpador) && (c.limpador > 0 || this.curso > 0)) {
      const meia = Math.floor(this.curso * 2); this.curso += dt * (c.limpador === 2 ? 1.1 : 0.7);
      if (Math.floor(this.curso * 2) !== meia) { som.palheta(vol); agua.passadas++; }
      if (this.curso >= 1) this.curso = c.limpador ? this.curso % 1 : 0;
    }
    const treme = on && r.limpador === 'preso' && c.limpador > 0 && !calmo.matches ? 0.03 * (Math.floor(agora / 60) % 2) : 0;
    const antes = v.palheta; v.palheta = (1 - Math.cos(this.curso * Math.PI * 2)) / 2 + treme;
    if (!treme) agua.limpar(antes, v.palheta, r.limpador === 'falha');

    // Setas e alerta. O alerta não depende da chave nem da alavanca, só do relé.
    const esq = c.alerta ? (bat ? r.alerta : 'morta') : on && c.seta === 'esq' ? r.esq : 'morta', dir = c.alerta ? (bat ? r.alerta : 'morta') : on && c.seta === 'dir' ? r.dir : 'morta';
    const periodo = !c.alerta && (esq === 'rapida' || dir === 'rapida') ? 300 : 700, qual = `${esq}${dir}${c.alerta}`;
    if (qual !== this.pisca) { this.pisca = qual; this.fase = agora; } // toda seta começa com um pisca inteiro
    const luz = (esq !== 'morta' || dir !== 'morta') && (agora - this.fase) % periodo < periodo / 2;
    if (luz !== this.acesa) { this.acesa = luz; som.rele(luz, vol); }
    const b = (x: string): Brilho => (!luz || x === 'morta' ? 0 : x === 'fraca' ? 1 : 2);
    v.setaTE = b(esq); v.setaTD = v.setaFD = b(dir); v.setaFE = r.dianteiraQueimada ? 0 : b(esq);

    // Farol passa pela chave de ignição; a lanterna acende até com o carro desligado.
    const chaveLuz = r.farol !== 'morto';
    v.lanterna = bat && c.farol > 0 && chaveLuz;
    v.farolE = c.farol === 2 && on && chaveLuz ? (r.farol === 'normal' ? 2 : 1) : 0; v.farolD = c.farol === 2 && on && chaveLuz ? (r.farol === 'fraco' ? 1 : 2) : 0;
    const roda = t.chave === 'running', baixa = som.giro() < 1500;
    v.carga = on && r.carga !== 'apagada' && (!roda || r.carga === 'acesa' || (r.carga === 'lenta' && baixa));
    v.oleo = on && (!roda || (r.oleo !== 'normal' && baixa && (r.oleo === 'lenta' || agora % 420 < 210))); v.buzina = agora < this.buzinaAte;

    // Giro desacelerado para o olho acompanhar; correia frouxa patina no dínamo.
    const anda = calmo.matches ? 0 : dt * som.giro() * 0.0105;
    v.virabrequim = (v.virabrequim + anda) % (Math.PI * 2); v.dinamo = (v.dinamo + anda * (r.correiaFrouxa ? 0.45 : 1.3)) % (Math.PI * 2);
  }
  /** Balanço da carroceria em pixels de arte: treme na lenta, sacode quando acelera. */
  balanco(): { x: number; y: number } {
    const g = this.vivo.giro; if (!g || calmo.matches) return { x: 0, y: 0 };
    const f = (0.35 + 1.5 * Math.max(0, g - 0.2)) * (estado.trabalho && this.reacoes().coxim ? 2.2 : 1), t = this.relogio;
    return { x: Math.sin(t / 19) * f, y: Math.sin(t / 27 + 1) * f * 0.7 };
  }
}
export const carro = new Carro();
