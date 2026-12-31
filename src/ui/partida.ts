import { aplicar, inicio, lances, pensar, type Lance, type Mesa } from '../core/damas';
import { som } from '../core/som';
import { APOSTAS, baralho, confia, daMao, escolher, forca, GRITO, manilha, NAIPES, VALORES, type Carta } from '../core/truco';
import { RIVAIS, type Rival } from '../data/prosas';
export type Jogo = 'dama' | 'truco';
const sorteia = (l: string[]) => l[Math.floor(Math.random() * l.length)];
const NAIPE = ['M6 0l5 7-5 7-5-7z', 'M6 0c2 4 6 5 6 8 0 3-4 3-5 1 0 2 1 3 2 5H3c1-2 2-3 2-5-1 2-5 2-5-1 0-3 4-4 6-8z', 'M6 13C2 9 0 7 0 4c0-4 5-4 6-1 1-3 6-3 6 1 0 3-2 5-6 9z', 'M6 0a3 3 0 012 5 3 3 0 11-1 5l2 4H3l2-4a3 3 0 11-1-5 3 3 0 012-5z'];
/** Partida na mesa da praça, dentro da tela aberta. `fim(true)` quando o jogador vence. */
export class Partida {
  private el!: HTMLElement; private viva = true; private recado: string;
  // dama
  private m: Mesa = inicio(); private vez: 1 | -1 = 1; private sel: number[] = []; private ultimo: number[] = []; private parada = 0;
  // truco
  private pts = [0, 0]; private vale = 1; private eu: Carta[] = []; private ele: Carta[] = []; private vira: Carta = { v: 0, n: 0 }; private mesa: (Carta | null)[] = [null, null]; private rod: number[] = []; private mao: 1 | -1 = -1; private pede = 0; private podeEu = true; private podeEle = true; private trava = true;
  acabou: boolean | null = null;
  constructor(readonly jogo: Jogo, private fim: (ganhou: boolean) => void, readonly r: Rival = RIVAIS.valdir) { this.recado = jogo === 'dama' ? 'Você joga com as claras e começa. Comer é obrigatório.' : ''; if (jogo === 'truco') this.dar(); }
  montar(el: HTMLElement): void { this.el = el; el.onclick = (e) => { const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-j]'); if (b && !b.disabled) this.toque(b.dataset.j!); }; this.pintar(); }
  private get quem(): string { return `${this.r.artigo} ${this.r.nome}`; }
  sair(): void { this.viva = false; }
  private depois(ms: number, f: () => void): void { setTimeout(() => { if (this.viva) { f(); this.pintar(); } }, ms); }
  private encerrar(g: boolean, txt: string): void { this.acabou = g; this.recado = txt; g ? som.certo() : som.erro(); this.fim(g); }
  private toque(j: string): void { const [k, v] = j.split(':'); if (this.acabou === null) this.jogo === 'dama' ? this.casa(Number(v)) : this.truco(k, Number(v)); this.pintar(); }
  private pintar(): void {
    if (!this.el) return; const f = (document.activeElement as HTMLElement)?.dataset?.j;
    this.el.innerHTML = `<p class="recado bom" role="status">${this.recado}</p>${this.jogo === 'dama' ? this.hDama() : this.hTruco()}`;
    if (f) this.el.querySelector<HTMLElement>(`[data-j="${f}"]`)?.focus();
  }

  // ---------- dama ----------
  private meus(): Lance[] { return this.vez === 1 && this.acabou === null ? lances(this.m, 1) : []; }
  private casa(i: number): void {
    const ls = this.meus(), seg = ls.filter((x) => this.sel.length && this.sel.every((c, k) => x.cam[k] === c) && x.cam[this.sel.length] === i);
    if (!seg.length) { if (this.m[i] > 0 && this.sel.length < 2) { const pode = ls.some((x) => x.cam[0] === i); this.sel = pode ? [i] : []; som.clique(); if (!pode) this.recado = ls[0]?.come.length ? 'Tem captura na mesa, e comer é obrigatório.' : 'Essa pedra está presa.'; } return; }
    this.sel.push(i); som.passo(); const x = seg.find((q) => q.cam.length === this.sel.length); if (!x) { this.recado = 'Continue comendo com a mesma pedra.'; return; }
    this.jogar(x); this.sel = []; if (this.acabou !== null) return;
    this.recado = 'Seu Nonô coça o queixo...'; this.depois(850, () => { const y = pensar(this.m, -1); if (y) { this.jogar(y); if (this.acabou === null) this.recado = y.come.length ? sorteia(['Comi! Desculpa, foi sem dó.', 'Essa eu vi desde ontem.', 'Obrigado pela gentileza.']) : sorteia(['Sua vez.', 'Pensa com calma, eu tenho a tarde toda.', 'Humm... pode jogar.']); } });
  }
  private jogar(x: Lance): void {
    const pedra = Math.abs(this.m[x.cam[0]]) === 1; this.m = aplicar(this.m, x); this.ultimo = x.cam; this.parada = x.come.length || pedra ? 0 : this.parada + 1; som.passo(); this.vez = -this.vez as 1 | -1;
    if (!lances(this.m, this.vez).length) this.encerrar(this.vez === -1, this.vez === -1 ? 'Você venceu! O Seu Nonô pediu para ninguém contar.' : 'O Seu Nonô venceu. Ele já está arrumando as pedras de novo.');
    else if (this.parada >= 30) this.encerrar(false, 'Empate: muitas damas passeando e ninguém come ninguém.');
  }
  private hDama(): string {
    const ls = this.meus(), n = this.sel.length, saem = new Set(ls.map((x) => x.cam[0])), vao = new Set(ls.filter((x) => n && this.sel.every((c, k) => x.cam[k] === c)).map((x) => x.cam[n])), aqui = this.sel.at(-1), de = this.sel[0];
    return `<div class="tabuleiro">${this.m.map((p0, i) => { const escura = ((i >> 3) + (i & 7)) % 2, p = i === aqui ? this.m[de] : i === de ? 0 : p0, nome = p ? `${p > 0 ? 'sua' : 'dele'} ${Math.abs(p) === 2 ? 'dama' : 'pedra'}` : 'vazia'; return escura ? `<button data-j="c:${i}" class="${this.ultimo.includes(i) ? 'ult ' : ''}${i === aqui ? 'sel ' : ''}${vao.has(i) ? 'vai ' : ''}${!n && saem.has(i) ? 'pode' : ''}" aria-label="Linha ${(i >> 3) + 1}, coluna ${(i & 7) + 1}: ${nome}">${p ? `<i class="pedra ${p > 0 ? 'clara' : 'preta'} ${Math.abs(p) === 2 ? 'dama' : ''}"></i>` : ''}</button>` : '<span></span>'; }).join('')}</div>`;
  }

  // ---------- truco ----------
  private dar(): void {
    const b = baralho(); this.eu = b.splice(0, 3); this.ele = b.splice(0, 3); this.vira = b[0]; this.rod = []; this.mesa = [null, null]; this.vale = 1; this.pede = 0; this.podeEu = this.podeEle = true; this.mao = -this.mao as 1 | -1; this.trava = this.mao === -1;
    this.recado = this.mao === 1 ? 'Você começa a mão.' : `${this.quem} começa.`; if (this.mao === -1) this.depois(900, () => this.eleJoga());
  }
  private proxima(): number { return APOSTAS[APOSTAS.indexOf(this.vale) + 1] ?? 0; }
  private eleJoga(): void {
    this.trava = true; const c = confia(this.ele, this.vira, this.rod), sobe = this.proxima();
    if (this.podeEle && sobe && Math.max(...this.pts) < 11 && (c > this.r.pede || Math.random() < this.r.blefe * (this.vale > 1 ? 0.4 : 1))) { this.pede = sobe; this.podeEle = false; this.podeEu = true; this.recado = `${this.r.nome}: "${GRITO[sobe]}"`; som.erro(); return; }
    const k = escolher(this.ele, this.vira, this.mesa[0], this.rod); this.ele.splice(this.ele.indexOf(k), 1); this.mesa[1] = k; som.passo(); if (this.mesa[0]) this.fecharRodada(); else { this.trava = false; this.recado = 'Sua vez.'; }
  }
  private fecharRodada(): void {
    this.trava = true; const d = Math.sign(forca(this.mesa[0]!, this.vira) - forca(this.mesa[1]!, this.vira)); this.rod.push(d); this.recado = d > 0 ? 'Rodada sua.' : d < 0 ? `Rodada ${this.r.artigo === 'A' ? 'dela' : 'dele'}.` : 'Cangou! Rodada empatada.';
    const r = daMao(this.rod); this.depois(1300, () => { this.mesa = [null, null]; if (r !== null) { this.pontos(r, this.vale); return; } const vez = d || this.mao; if (vez > 0) { this.trava = false; this.recado = 'Você abre a rodada.'; } else this.eleJoga(); });
  }
  private pontos(quem: number, n: number, txt = ''): void {
    if (quem) this.pts[quem > 0 ? 0 : 1] += n; this.trava = true; this.pede = 0;
    if (Math.max(...this.pts) >= 12) { this.encerrar(this.pts[0] >= 12, this.pts[0] >= 12 ? this.r.falas.perde : this.r.falas.vence); return; }
    this.recado = txt || (quem ? `${quem > 0 ? 'Mão sua' : `Mão ${this.r.artigo === 'A' ? 'da' : 'do'} ${this.r.nome}`}: ${n} ${n === 1 ? 'ponto' : 'pontos'}. "${sorteia(quem > 0 ? this.r.falas.perdeMao : this.r.falas.ganhaMao)}"` : 'Mão empatada, ninguém pontua.'); this.depois(1500, () => this.dar());
  }
  private truco(k: string, v: number): void {
    if (this.pede) {
      if (k === 'corre') { this.pontos(-1, this.vale, 'Você correu. Às vezes é o certo.'); return; }
      if (k !== 'aceita') return; this.vale = this.pede; this.pede = 0; this.recado = `Valendo ${this.vale}!`; this.depois(700, () => this.eleJoga()); return;
    }
    if (this.trava) return;
    if (k === 'truco' && this.podeEu && this.proxima()) {
      const n = this.proxima(), c = confia(this.ele, this.vira, this.rod) + Math.random() * 0.3; this.podeEu = false; this.trava = true; som.erro(); this.recado = `Você: "${GRITO[n]}" ${sorteia(this.r.falas.pensa)}`;
      this.depois(1100, () => { if (c > this.r.aceita) { this.vale = n; this.podeEle = true; this.trava = false; this.recado = `"${sorteia(this.r.falas.desce)}" Valendo ${n}.`; } else this.pontos(1, this.vale, `"${sorteia(this.r.falas.corre)}" Ponto seu.`); }); return;
    }
    if (k === 'joga' && this.eu[v]) { this.mesa[0] = this.eu.splice(v, 1)[0]; som.passo(); this.trava = true; if (this.mesa[1]) this.fecharRodada(); else { this.recado = sorteia(this.r.falas.pensa); this.depois(800, () => this.eleJoga()); } }
  }
  private carta(c: Carta | null, a = ''): string { const nome = c ? `${VALORES[c.v]} de ${NAIPES[c.n]}` : ''; const d = c ? `<b>${VALORES[c.v]}</b><svg viewBox="0 0 12 14" aria-hidden="true"><path fill="currentColor" d="${NAIPE[c.n]}"/></svg>` : ''; const cl = `carta ${c ? (c.n % 2 ? '' : 'verm') : 'vaga'} ${c && c.v === manilha(this.vira) ? 'manilha' : ''}`; return a ? `<button class="${cl}" ${a} aria-label="Jogar ${nome}">${d}</button>` : `<span class="${cl}" ${nome ? `role="img" aria-label="${nome}"` : ''}>${d}</span>`; }
  private hTruco(): string {
    const p = this.proxima(), fora = this.trava || this.acabou !== null;
    return `<div class="truco"><p class="placar-t"><span>Você <b>${Math.min(12, this.pts[0])}</b></span><span>Vale ${this.vale}</span><span>${this.r.nome} <b>${Math.min(12, this.pts[1])}</b></span></p>
      <div class="cartas" aria-label="Cartas do rival">${this.ele.map(() => '<span class="carta verso"></span>').join('')}</div>
      <div class="pano"><div><small>Vira</small>${this.carta(this.vira)}</div><div><small>${this.r.artigo === 'A' ? 'Dela' : 'Dele'}</small>${this.carta(this.mesa[1])}</div><div><small>Sua</small>${this.carta(this.mesa[0])}</div><p>Manilha: <b>${VALORES[manilha(this.vira)]}</b><br>Rodadas: ${this.rod.map((x) => (x > 0 ? 'sua' : x < 0 ? 'rival' : 'empate')).join(', ') || 'nenhuma'}</p></div>
      <div class="cartas">${this.eu.map((c, i) => this.carta(c, `data-j="joga:${i}" ${fora || this.pede ? 'disabled' : ''}`)).join('')}</div>
      <div class="linha">${this.pede ? `<button class="forte" data-j="aceita:0">Aceitar, vale ${this.pede}</button><button data-j="corre:0">Correr</button>` : `<button data-j="truco:0" ${fora || !this.podeEu || !p || Math.max(...this.pts) >= 11 ? 'disabled' : ''}>${p ? `Pedir ${GRITO[p].replace('!', '').toLowerCase()}` : 'Já vale doze'}</button>`}</div>
      ${this.r.aposta ? `<p class="aposta">Na mesa: <b>R$ ${this.r.aposta * 2}</b>. Quem levanta no meio perde a parte dele.</p>` : ''}
      <details><summary>Como se joga</summary><p>Ganha a mão quem leva duas das três rodadas. Da mais fraca para a mais forte: 4, 5, 6, 7, Q, J, K, A, 2, 3. A carta seguinte à vira é a manilha e ganha de todas; entre manilhas, ouros perde de espadas, que perde de copas, que perde de paus. A partida vai a 12 pontos.</p></details></div>`;
  }
}
