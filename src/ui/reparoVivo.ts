import { abertura, desenharReparo } from '../art/reparo';
import { NOME_FERR, REPAROS, type Ferr, type Gesto, type IdReparo, type Ponto } from '../data/reparos';

const dist = (a: Ponto, b: Ponto) => Math.hypot(a[0] - b[0], a[1] - b[1]), PI2 = Math.PI * 2;
interface Avisos { guia: (t: string, mau?: boolean) => void; passou: () => void; errou: () => void; tique: () => void }

/** Um reparo feito com a mão, gesto por gesto. */
export class ReparoVivo {
  i = 0; ferr: Ferr = 'mao'; private k = 0; private ang = 0.6; private pos: Ponto | null = null; private cursor: Ponto | null = null; private mm = 0; private came = 0.45; private lamina: '' | 'solta' | 'presa' | 'justa' = '';
  /** O dedo ainda está na tela: refazer a tela agora faria o celular engolir o próximo toque. */
  private dedo = false; private pendente = false;
  private pego = false; private folga: Ponto = [0, 0]; private antes = 0; private dentes = 0; private el!: HTMLElement; private tela!: HTMLCanvasElement; private quadro = 0; private demo = false;
  constructor(readonly id: IdReparo, private ev: Avisos) { this.preparar(); }
  get gestos(): Gesto[] { return REPAROS[this.id].gestos; }
  get g(): Gesto | undefined { return this.gestos[this.i]; }
  get fim(): boolean { return this.i >= this.gestos.length; }
  private preparar(): void { const g = this.g; this.k = 0; this.pos = null; this.lamina = ''; if (g?.t === 'folga') this.mm = g.inicio; }
  montar(el: HTMLElement): void {
    this.el = el; el.classList.add('mesa'); this.tela = document.createElement('canvas'); this.tela.width = 320; this.tela.height = 180; this.tela.setAttribute('aria-hidden', 'true'); el.prepend(this.tela);
    el.onpointerdown = (e) => this.pegar(e); el.onpointerleave = () => { if (!this.pego) { this.cursor = null; this.pintar(); } }; this.pintar();
  }
  guia(): string {
    const g = this.g; if (!g) return '';
    if (g.t === 'folga') return this.ferr === 'lamina' ? 'Toque no desenho para passar a lâmina.' : this.ferr === g.f ? `Gire em volta da marca: horário fecha, anti-horário abre. Depois confira com a ${NOME_FERR.lamina.toLowerCase()}.` : `Escolha a ferramenta: ${NOME_FERR[g.f].toLowerCase()} para regular, lâmina para conferir.`;
    if (this.ferr !== g.f) return 'Escolha a ferramenta para este passo.';
    return g.t === 'leva' ? 'Segure a peça na marca e arraste até o lugar dela.' : g.t === 'came' ? 'Segure e gire em volta do eixo. Solte quando o platinado estiver no ponto mais aberto.' : `Segure e gire em volta da marca, no sentido ${g.sentido > 0 ? 'horário' : 'anti-horário'}.`;
  }
  usar(f: Ferr): void { this.ferr = f; this.lamina = ''; const g = this.g; if (g && f !== g.f && !(g.t === 'folga' && f === 'lamina')) this.ev.guia(g.nao?.[f] ?? 'Esta ferramenta não serve para este passo.', true); else this.ev.guia(this.guia()); this.pintar(); }
  private ponto(e: PointerEvent): Ponto { const r = this.el.getBoundingClientRect(), k = 320 / r.width; return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]; }
  private pegar(e: PointerEvent): void {
    const g = this.g; if (e.button || !g || this.demo) return;
    e.preventDefault(); const q = this.ponto(e); this.cursor = q;
    if (g.t === 'folga' && this.ferr === 'lamina') { this.medir(g); return; }
    if (this.ferr !== g.f) { this.ev.guia(g.nao?.[this.ferr] ?? 'Esta ferramenta não serve para este passo.', true); this.pintar(); return; }
    if (g.t === 'leva') { if (dist(q, g.de) > 38) { this.ev.guia('Pegue a peça onde está a marca.'); return; } this.folga = [g.de[0] - q[0], g.de[1] - q[1]]; this.pos = g.de; }
    else { if (dist(q, g.em) > 78) { this.ev.guia('Chegue mais perto da marca.'); return; } this.antes = Math.atan2(q[1] - g.em[1], q[0] - g.em[0]); }
    this.lamina = ''; this.pego = this.dedo = true; this.el.classList.add('segura'); this.pintar();
  }
  /** O navegador junta movimentos rápidos num evento só: lê todos, para não perder parte da volta. */
  mover(e: PointerEvent): void { const xs = this.pego ? e.getCoalescedEvents?.() : undefined; for (const x of xs?.length ? xs : [e]) this.passar(x); }
  private passar(e: PointerEvent): void {
    if (!this.el?.isConnected || this.demo) return;
    const q = this.ponto(e), g = this.g; if (!this.pego) { if (e.pointerType === 'mouse' && q[0] >= 0 && q[0] <= 320 && q[1] >= 0 && q[1] <= 180) { this.cursor = q; this.pintar(); } return; }
    this.cursor = q; if (!g) return;
    if (g.t === 'leva') this.pos = [q[0] + this.folga[0], q[1] + this.folga[1]];
    else if (dist(q, g.em) > 5) { const a = Math.atan2(q[1] - g.em[1], q[0] - g.em[0]); let d = a - this.antes; if (d > Math.PI) d -= PI2; if (d < -Math.PI) d += PI2; this.antes = a; this.girar(g, d); }
    this.pintar();
  }
  private girar(g: Gesto, d: number): void {
    this.ang += d; const n = Math.floor(this.ang / 0.7); if (n !== this.dentes) { this.dentes = n; this.ev.tique(); }
    if (g.t === 'came') this.came += d * 0.5;
    else if (g.t === 'folga') this.mm = Math.min(1.2, Math.max(0.05, this.mm - d * 0.055));
    else if (g.t === 'gira') {
      this.k = Math.max(0, this.k + (d * g.sentido) / (PI2 * g.voltas));
      if (d * g.sentido < -0.05 && this.k < 0.05) this.ev.guia(`Ao contrário. Aqui é no sentido ${g.sentido > 0 ? 'horário, para apertar' : 'anti-horário, para soltar'}.`, true);
      if (g.zona && this.k >= 1) { this.largar(); this.k = 0; this.ev.errou(); this.ev.guia(g.estourou!, true); }
      else if (!g.zona && this.k >= 1) { this.largar(); this.avancar(); }
    }
  }
  private largar(): void { this.pego = false; this.el.classList.remove('segura'); }
  soltar(e?: Event): void {
    if (this.pego && e instanceof PointerEvent && e.type === 'pointerup') this.passar(e);
    this.dedo = false; if (this.pendente) { this.pendente = false; setTimeout(() => this.ev.passou()); return; }
    if (!this.pego) return; this.largar(); const g = this.g; if (!g) return;
    if (g.t === 'leva') { if (this.pos && dist(this.pos, g.para) < 32) { this.avancar(); return; } this.pos = null; this.ev.guia(this.guia()); }
    if (g.t === 'came') { if (abertura(this.came) > 0.93) { this.came = Math.round((this.came * 4) / PI2) * (PI2 / 4); this.avancar(); return; } this.ev.guia('Ainda não é o ponto mais aberto. Gire mais um pouco e olhe a distância entre os contatos.', true); }
    if (g.t === 'gira' && g.zona) { if (this.k >= g.zona[0] && this.k <= g.zona[1]) { this.avancar(); return; } this.ev.guia(this.k < g.zona[0] ? 'Ainda está frouxo. Continue apertando.' : 'Passou da faixa verde. Volte um pouco no anti-horário.', true); }
    this.pintar();
  }
  private medir(g: Gesto & { t: 'folga' }): void {
    this.lamina = this.mm > g.max ? 'solta' : this.mm < g.min ? 'presa' : 'justa'; this.ev.tique(); this.pintar();
    if (this.lamina === 'justa') { this.demo = true; this.ev.guia('Raspou de leve: folga certa.'); setTimeout(() => { this.demo = false; if (this.g === g) this.avancar(); }, 700); }
    else this.ev.guia(this.lamina === 'solta' ? 'A lâmina passa folgada: está aberta demais. Feche um pouco.' : 'A lâmina não entra: está fechada demais. Abra um pouco.', true);
  }
  private avancar(): void { this.i++; this.preparar(); this.pintar(); if (this.dedo) this.pendente = true; else setTimeout(() => this.ev.passou()); }
  /** Faz o gesto sozinho: para aprender olhando ou para quem usa só o teclado. */
  demonstrar(): void {
    const g = this.g; if (!g || this.demo) return;
    this.demo = true; this.ferr = g.f; const t0 = performance.now(), dura = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 1500, c0 = this.came, alvoC = Math.round((c0 * 4) / PI2 + 0.5) * (PI2 / 4), m0 = this.mm, a0 = this.ang;
    const passo = (n: number) => {
      if (!this.el.isConnected || this.g !== g) { this.demo = false; return; }
      const k = Math.min(1, (n - t0) / dura), s = k * k * (3 - 2 * k);
      if (g.t === 'leva') this.cursor = this.pos = [g.de[0] + (g.para[0] - g.de[0]) * s, g.de[1] + (g.para[1] - g.de[1]) * s];
      else {
        this.cursor = g.em;
        if (g.t === 'gira') { this.k = s * (g.zona ? (g.zona[0] + g.zona[1]) / 2 : 1); this.ang = a0 + this.k * g.sentido * g.voltas * PI2; }
        if (g.t === 'came') this.came = c0 + (alvoC - c0) * s;
        if (g.t === 'folga') { this.mm = m0 + ((g.min + g.max) / 2 - m0) * Math.min(1, s * 1.4); this.ang = a0 + s * 3; if (s > 0.75) { this.ferr = 'lamina'; this.lamina = 'justa'; } }
      }
      this.pintar(); if (k < 1) requestAnimationFrame(passo); else { this.demo = false; this.ferr = g.f; this.avancar(); }
    };
    requestAnimationFrame(passo);
  }
  private pintar(): void {
    cancelAnimationFrame(this.quadro);
    this.quadro = requestAnimationFrame(() => desenharReparo(this.tela, this.id, { i: this.i, k: this.k, ang: this.ang, pos: this.pos, mm: this.mm, came: this.came, ferr: this.ferr, cursor: this.cursor, lamina: this.lamina, marca: !this.fim }));
  }
}
