import { sente } from '../art/defeitos';
import { alvos, angulo, clarao, descanso, desenharFerramenta, fundoMesa, pecaMesa, RODA, temDuas, type P } from '../art/mesa';
import { escalas, medir, MODOS, NOME_MODO, type Modo } from '../core/multimetro';
import type { Achado } from '../data/naMao';
import type { Etapa } from '../data/provas';

const dist = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const PEGA: Record<string, string> = { olho: 'Pegue a lupa e leve até a marca.', ar: 'Leve a mangueira de ar até a marca.', agua: 'Leve o pincel com sabão até a marca.', calibre: 'Leve a lâmina do calibre até a folga marcada.', ouvido: 'Encoste a haste do estetoscópio na marca.', pe: 'Leve o pé até o pedal, segure e bombeie para cima e para baixo.', chave: 'Encaixe a chave na marca, segure e gire.', faisca: 'Encoste o testador na marca de cima e a garra vermelha no terra.', caneta: 'Prenda a garra preta no terra (marca de baixo) e encoste a ponta na outra marca.' };
/** Teste feito no próprio carro: usa o desenho da tela em vez da mesa. */
export interface NoCarro { sob: () => HTMLCanvasElement[]; achado: Achado | null; brilho: 0 | 1 | 2 }
const DE_MEXER = ['mao', 'pe', 'chave'];

/** Um teste de bancada feito com a mão: arrastar a ferramenta, girar a escala, encostar as pontas. */
export class MesaViva {
  a: P; b: P; feito = false; boa = true;
  private pego: 'a' | 'b' | 'roda' | null = null;
  private dx = 0; private cede?: P; /** Leitura ao vivo no mostrador. */ txt?: string;
  private folga: P = [0, 0]; private ultimo: P = [0, 0]; private curso = 0; private quadro = 0;
  private el!: HTMLElement; private peca!: HTMLCanvasElement; private luz!: HTMLCanvasElement; private tela!: HTMLCanvasElement; private sob: HTMLCanvasElement[] = [];

  constructor(readonly id: string, readonly e: Etapa, public modo: Modo, private ev: { guia: (t: string, mau?: boolean) => void; pronto: () => boolean; giro: () => void }, /** Peça com defeito de fábrica, e se é neste teste que ele aparece. */ private mal: { peca: boolean; aqui: boolean } = { peca: false, aqui: false }, private carro?: NoCarro) {
    const d = descanso(e), t = alvos(e);
    // Alvo na direita do desenho: a ferramenta fica guardada na esquerda
    if (carro && Math.max(t.a[0], temDuas(e) ? t.b[0] : 0) > 236 && Math.min(t.a[0], temDuas(e) ? t.b[0] : 320) > 78) this.dx = -242;
    this.a = [d.a[0] + this.dx, d.a[1]]; this.b = [d.b[0] + this.dx, d.b[1]];
  }
  /** Repõe o desenho depois de a tela ser refeita, sem perder o que está na mão. */
  montar(el: HTMLElement): void {
    this.el = el; el.classList.add('mesa');
    if (this.carro) {
      this.peca = document.createElement('canvas'); this.luz = this.peca; this.tela = document.createElement('canvas'); this.tela.width = 320; this.tela.height = 180; this.tela.className = 'movel na-mao'; this.tela.setAttribute('aria-hidden', 'true'); el.append(this.tela);
      el.onpointerdown = (ev) => this.pegar(ev); this.pintar(); return;
    }
    const fundo = fundoMesa(); this.peca = pecaMesa(this.id, this.mal.peca); this.luz = clarao(this.id); this.sob = [fundo, this.peca];
    this.tela = document.createElement('canvas'); this.tela.width = 320; this.tela.height = 180;
    [fundo, this.luz, this.peca, this.tela].forEach((c, i) => { c.setAttribute('aria-hidden', 'true'); if (i) c.className = 'movel'; });
    el.prepend(fundo, this.luz, this.peca, this.tela);
    el.onpointerdown = (ev) => this.pegar(ev);
    this.pintar();
  }
  guia(): string {
    const { e } = this;
    if (e.f === 'multimetro') return this.modo === 'off' ? 'Gire a roda do multímetro até a escala certa.' : `Escala: ${NOME_MODO[this.modo]}. Agora encoste a ponta vermelha e a preta nas marcas.`;
    if (e.f === 'bateria') return 'Encoste o fio vermelho (positivo) e o preto (negativo) nas marcas.';
    if (e.f === 'regua') return e.b ? 'Arraste as duas pontas da medida até as marcas.' : 'Leve o aro da medida até a marca.';
    if (PEGA[e.f]) return PEGA[e.f];
    if (e.f === 'mao') return e.fx ? 'Leve a mão até a marca, segure e mexa.' : 'Leve a mão até a marca.';
    return PEGA[e.f];
  }

  private escala(): number { return this.el.getBoundingClientRect().width / 320; }
  private ponto(ev: PointerEvent): P { const r = this.el.getBoundingClientRect(), k = 320 / r.width; return [(ev.clientX - r.left) * k, (ev.clientY - r.top) * k]; }
  private perto(): number { return Math.max(16, 20 / this.escala()); }
  private roda(): P { return [RODA[0] + this.dx, RODA[1]]; }
  /** Atualiza o número do mostrador com a peça já ligada. */
  mostrar(txt: string): void { if (txt !== this.txt) { this.txt = txt; this.pintar(); } }
  private pegar(ev: PointerEvent): void {
    if (ev.button || (this.carro && this.feito)) return;
    ev.preventDefault();
    const q = this.ponto(ev);
    // O corpo da ferramenta fica ao lado da ponta: pegar por ele deixa a ponta à vista.
    const sonda = this.e.f === 'multimetro' || this.e.f === 'bateria', corpo = (p: P): P => (sonda ? [p[0] + 9, p[1] - 12] : this.e.f === 'olho' ? [p[0] + 12, p[1] + 12] : this.e.f === 'mao' ? [p[0] + 18, p[1] + 26] : p);
    const da = dist(q, corpo(this.a)), db = temDuas(this.e) ? dist(q, corpo(this.b)) : Infinity, menor = Math.min(da, db);
    if (this.e.f === 'multimetro' && dist(q, this.roda()) < 38 && (menor > 14 || dist(q, this.roda()) < 17)) { this.pego = 'roda'; this.girar(q); return; }
    this.pego = da <= db ? 'a' : 'b'; const t = this[this.pego];
    this.folga = menor < 46 ? [t[0] - q[0], t[1] - q[1]] : [0, 0]; this.ultimo = q; this.el.classList.add('segura');
    this.mover(ev);
  }
  mover(ev: PointerEvent): void {
    if (!this.pego || !this.el.isConnected) return;
    const q = this.ponto(ev);
    if (this.pego === 'roda') { this.girar(q); return; }
    this[this.pego] = [Math.min(316, Math.max(4, q[0] + this.folga[0])), Math.min(176, Math.max(4, q[1] + this.folga[1]))];
    if (DE_MEXER.includes(this.e.f) && this.e.fx) this.mexer(q);
    this.ultimo = q; this.pintar();
  }
  soltar(): void {
    if (!this.pego) return;
    const roda = this.pego === 'roda'; this.pego = null; this.el.classList.remove('segura'); this.peca.style.transform = ''; this.cede = undefined;
    if (!roda) {
      const t = alvos(this.e), alvo = temDuas(this.e) ? [t.a, t.b] : [t.a];
      // Encosta certinho quando chega perto.
      for (const k of (temDuas(this.e) ? ['a', 'b'] : ['a']) as ('a' | 'b')[]) { const m = alvo.slice().sort((x, y) => dist(this[k], x) - dist(this[k], y))[0]; if (dist(this[k], m) <= this.perto()) this[k] = m; }
    }
    this.pintar(); this.avaliar();
  }
  private girar(q: P): void {
    const n = Math.atan2(q[1] - RODA[1], q[0] - this.roda()[0]), m = MODOS.slice().sort((x, y) => Math.cos(angulo(y) - n) - Math.cos(angulo(x) - n))[0];
    if (m === this.modo) return;
    this.modo = m; this.ev.giro(); this.pintar(); if (!this.feito) this.ev.guia(this.guia());
  }
  private mexer(q: P): void {
    const t = alvos(this.e).a;
    if (dist(this.a, t) > 46) { this.peca.style.transform = ''; return; }
    if (!this.curso && dist(this.a, t) > this.perto()) return;
    this.curso += Math.max(0.01, dist(q, this.ultimo));
    const x = Math.max(-1, Math.min(1, (this.a[0] - t[0]) / 24)), y = Math.max(-1, Math.min(1, (this.a[1] - t[1]) / 24));
    if (this.carro) {
      const s = sente(this.e.ruim), n = s === 'preso' ? 1.2 : s === 'solto' ? 9 : 4; this.cede = this.e.f === 'pe' ? [0, Math.max(0, y) * n] : [x * n, y * n];
      if (this.curso > 150) { this.cede = undefined; this.concluir(); } return;
    }
    const s = this.mal.aqui ? sente(this.e.ruim) : '';
    if (s) {
      // Presa: mal sai do lugar e treme. Solta: vai longe e cai para o lado.
      const w = s === 'preso' ? [Math.sign(x) * Math.min(0.12, Math.abs(x)) + Math.sin(this.curso) * 0.12, y * 0.1] : [x * 2.6, y * 2.6];
      this.peca.style.transform = this.e.fx === 'gira' ? `rotate(${(w[0] + w[1]) * 5}deg)` : `translate(${w[0] * 2}%, ${w[1] * 2}%) rotate(${s === 'solto' ? w[0] * 2 : 0}deg)`;
      if (this.curso > 130) this.concluir(); return;
    }
    this.peca.style.transform = this.e.fx === 'gira' ? `rotate(${(x + y) * 5}deg)` : `translate(${x * 2}%, ${y * 2}%)`;
    if (this.curso > 130) this.concluir();
  }
  private contato(): { toca: boolean; trocado: boolean } {
    const t = alvos(this.e), em = (p: P, q: P) => dist(p, q) < 2;
    if (!temDuas(this.e)) return { toca: em(this.a, t.a), trocado: false };
    const certo = em(this.a, t.a) && em(this.b, t.b), trocado = em(this.a, t.b) && em(this.b, t.a);
    return { toca: certo || trocado, trocado };
  }
  private avaliar(): void {
    if (this.feito) return;
    const { toca, trocado } = this.contato(), { e } = this;
    if (DE_MEXER.includes(e.f) && e.fx) { this.ev.guia(this.curso ? 'Segure e mexa mais um pouco, para um lado e para o outro.' : this.guia()); return; }
    if (!toca) { this.ev.guia(this.guia()); return; }
    if (e.f === 'multimetro') { const m = medir(e, true, this.modo, trocado); if (!m.ok) { this.ev.guia(m.aviso, true); return; } }
    if (e.f === 'bateria' && trocado) { this.ev.guia('Fios invertidos. O vermelho é o positivo: troque um pelo outro, como no passo.'); return; }
    this.concluir();
  }
  private concluir(): void { if (this.feito) return; this.feito = true; this.pego = null; this.boa = this.ev.pronto(); this.pintar(); }
  /** Faz o teste sozinho, para ver como é (ou para quem usa só o teclado). */
  demonstrar(): void {
    const t = alvos(this.e), de = { a: this.a, b: this.b }, t0 = performance.now(), dura = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 900;
    if (this.e.f === 'multimetro' && !escalas(this.e).includes(this.modo)) { this.modo = escalas(this.e)[0]; this.ev.giro(); this.ev.guia(`Escala: ${NOME_MODO[this.modo]}.`); }
    const vai = (p: P, q: P, k: number): P => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
    const passo = (n: number) => {
      if (!this.el.isConnected || this.pego || this.feito) return;
      const k = Math.min(1, (n - t0) / dura), s = k * k * (3 - 2 * k);
      this.a = vai(de.a, t.a, s); if (temDuas(this.e)) this.b = vai(de.b, t.b, s);
      this.pintar(); if (k < 1) requestAnimationFrame(passo); else this.concluir();
    };
    requestAnimationFrame(passo);
  }
  private pintar(): void {
    cancelAnimationFrame(this.quadro);
    this.quadro = requestAnimationFrame(() => {
      const c = this.contato(), mao = DE_MEXER.includes(this.e.f) && !!this.e.fx;
      this.luz.style.opacity = c.toca && this.feito && this.boa && this.e.fx === 'luz' ? '1' : '0';
      desenharFerramenta(this.tela, this.id, this.e, { a: this.a, b: this.b, modo: this.modo, ...c, toca: c.toca && (this.feito || this.e.f === 'multimetro'), boa: this.carro ? this.carro.brilho > 0 : this.boa, brilho: this.carro?.brilho, dx: this.dx, txt: this.txt, cede: this.cede, ...(this.carro && this.e.f === 'olho' ? { achado: this.carro.achado } : {}), marcas: !this.feito && !(mao && this.curso > 0), sob: this.carro ? this.carro.sob() : this.sob });
    });
  }
}
