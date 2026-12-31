import { TEM_FUNDO, TEM_VIDA, desenharEstacao, desenharVivo } from '../art/estacoes';
import { fotoPeca } from '../art/pecas';
import { agua, noVidro, TEM_VIDRO } from '../core/agua';
import { desenharVareta, FIM_VARETA, oleoDa } from '../art/vareta';
import { cenaDoPasso, cenaDoTeste, type Cena } from '../core/cenas';
import { natural } from '../core/natural';
import { desenharTampa, naTampa } from '../art/tampa';
import { alvoPsi, estadoRoda, NOME_RODA, RODAS, rodasDoPasso, rodasDoTeste, TEXTO_RODA, type Qual } from '../data/rodas';
import { rodarVolta, temVolta } from './volta';
import { MesaViva } from './mesaViva';
import type { Modo } from '../core/multimetro';
import { NOME_FERRAMENTA, ondePega, provasDe, type Etapa } from '../data/provas';
import { desenharFusca } from '../art/fusca';
import { MECANICO, pessoa, usaVestido } from '../art/personagens';
import { DADOS, PECAS, TOTAL_CAUSAS, item, type ItemLoja, type Peca } from '../data';
import { NOME_CHAVE, estado, nivel, reais, type Resultado, meta } from '../core/estado';
import { carro } from '../core/carro';
import { OBS_FAROL, OBS_LIMPADOR, OBS_SETA, type Seta } from '../core/comandos';
import { som } from '../core/som';
import type { Cliente, Estacao, EstadoChave, Leitura, Teste } from '../missions/types';

// Interface em DOM por cima do Phaser: texto nítido, rolagem, foco e leitor de
// tela de graça. Uma única <dialog> modal troca de tela; a conversa é à parte.

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const num = (v: number, l: Leitura) => !isFinite(v) ? 'OL' : v.toLocaleString('pt-BR', { minimumFractionDigits: l.decimals, maximumFractionDigits: l.decimals });
const estrelas = (n: number) => `<span class="estrelas" role="img" aria-label="${n} de 3 estrelas">${[1, 2, 3].map((i) => `<svg viewBox="0 0 12 12" class="${i <= n ? 'cheia' : ''}"><path d="M5 0h2v3h5v2h-2v2h1v3h1v2H9v-1H7V9H5v2H3v1H0v-2h1V7h1V5H0V3h5z"/></svg>`).join('')}</span>`;
const tecla = (t: string) => `<kbd class="atalho" aria-hidden="true">${t}</kbd>`;
const ESTRELA = '<svg viewBox="0 0 12 12" class="meta" role="img" aria-label="Tempo para 3 estrelas"><path d="M5 0h2v3h5v2h-2v2h1v3h1v2H9v-1H7V9H5v2H3v1H0v-2h1V7h1V5H0V3h5z"/></svg>';
const $ = <T extends HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s)!;

type Tela = 'titulo' | 'estacao' | 'loja' | 'caderno' | 'quadro' | 'resultado' | 'menu' | 'controles' | 'volta';
const ESTACOES_CARRO = DADOS.stations.filter((s) => s.id !== 'bancada');

const calmo = matchMedia('(prefers-reduced-motion: reduce)');
class Interface {
  aoInteragir: () => void = () => undefined;
  /** A oficina tira o carro do box, chama `volta` e traz de volta. */
  aoTestarNaRua: (fim: () => void) => void = (fim) => fim();
  /** Cena curta na oficina depois de um serviço. Cada tipo aparece uma vez por OS, para não cansar. */
  aoCena: (c: Cena, fim: () => void) => void = (_c, fim) => fim();
  private vistas = new Set<string>();
  private encena(c: Cena | null): boolean {
    const k = `${estado.trabalho?.os.id}:${c}`;
    if (!c || this.vistas.has(k) || matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    this.vistas.add(k);
    const { est, visor, peca, obs, roda, puxou } = this; this.fechar();
    this.aoCena(c, () => { Object.assign(this, { est, visor, peca, obs, roda, puxou, prova: null, recado: '' }); if (estado.trabalho) this.abrir('estacao'); });
    return true;
  }
  /** Quando a vareta foi puxada (ms), ou 0. */
  private puxou = 0; private leuOleo = false;
  /** Carro em movimento: nada de menu nem de andar. */
  travado = false;
  private pular: () => void = () => undefined;
  volta(fim: () => void): void {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { fim(); return; }
    this.abrir('volta');
    const txt = $('.legenda p', this.dlg), kmh = $('.kmh', this.dlg); let dito = '';
    this.pular = rodarVolta($('.volta canvas', this.dlg), estado.trabalho!.os, (t, v) => { if (t !== dito) txt.textContent = dito = t; kmh.textContent = `${Math.round(v)} km/h`; }, () => { this.fechar(); fim(); });
  }
  manche = { x: 0, y: 0 };
  private raiz = $('#ui');
  private dlg!: HTMLDialogElement;
  private tela: Tela | null = null;
  private est: Estacao = 'frente';
  private peca = '';
  private visor: { titulo: string; texto: string; leitura?: Leitura; de?: number; pontas?: [string, string]; esperado?: string; ok: boolean } | null = null;
  /** Peça sendo testada na bancada: etapa na tela, se já foi feita e se passou. */
  private prova: { uid: number; i: number; feito: boolean; boa: boolean; mesa: MesaViva } | null = null;
  private modo: Modo = 'off';
  /** Borrifador na mão, nas telas com para-brisa. */
  private roda: Qual = 'DE';
  private borrifador = false; private molhou = false;
  private busca = ''; private categoria = ''; private sub = ''; private ordem = ''; private ficha = '';
  private carrinho: string[] = []; private verCarrinho = false;
  private abaCaderno: 'os' | 'notas' = 'os';
  private recado = ''; private recadoBom = false;
  private res: Resultado | null = null;
  private fala: { c: Cliente; falas: string[]; i: number; fim?: () => void } | null = null;
  /** Botão de correr do celular. */
  correndo = false;
  private avisoT = 0;
  private obs = '';

  constructor() {
    this.raiz.innerHTML = `
      <header id="hud" hidden>
        <button id="objetivo" data-a="caderno" aria-label="Objetivo atual. Abrir a ordem de serviço"><span id="obj-txt"></span></button>
        <div id="conta" aria-live="off"></div>
        <button id="b-menu" data-a="menu" aria-label="Menu e pausa"><i></i><i></i><i></i></button>
      </header>
      <div id="placa" hidden aria-hidden="true"></div>
      <div id="aviso" role="status" hidden></div>
      <section id="conversa" hidden aria-live="polite"><canvas width="26" height="26"></canvas><div><b></b><p></p></div><button data-a="falar">Continuar</button></section>
      <div id="toque"><div id="manche" aria-hidden="true"><i></i></div><button id="b-correr">Correr</button><button id="b-acao" data-a="agir">Agir</button></div>
      <dialog id="tela"></dialog>`;
    this.dlg = $('#tela') as HTMLDialogElement;
    this.raiz.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('[data-a]');
      if (b && !(b as HTMLButtonElement).disabled) { const [a, ...r] = b.dataset.a!.split(':'); this.acao(a, r.join(':')); }
    });
    this.dlg.addEventListener('cancel', (e) => { e.preventDefault(); this.voltar(); });
    this.dlg.addEventListener('input', (e) => {
      const i = e.target as HTMLInputElement;
      if (i.id === 'busca') { this.busca = i.value; this.listaLoja(); }
      if (i.id === 'ordem') { this.ordem = i.value; this.listaLoja(); }
      if (i.dataset.check) { estado.progresso.checklist[i.dataset.check] = i.checked; estado.mudou(); }
    });
    window.addEventListener('keydown', (e) => this.tecla(e));
    window.addEventListener('keydown', (e) => { if (e.code === 'Tab' && this.tela) document.documentElement.classList.add('com-tab'); });
    window.addEventListener('pointerdown', () => document.documentElement.classList.remove('com-tab'), true);
    estado.addEventListener('mudou', () => this.hud());
    // Acelerador: vale enquanto o botão ou a tecla V estiver pressionado.
    const solta = () => som.acelerar(false);
    this.dlg.addEventListener('pointerdown', (e) => { if ((e.target as HTMLElement).closest('.pedal:not(:disabled)')) som.acelerar(true); });
    this.dlg.addEventListener('contextmenu', (e) => { if ((e.target as HTMLElement).closest('.pedal')) e.preventDefault(); });
    for (const ev of ['pointerup', 'pointercancel', 'blur']) window.addEventListener(ev, solta);
    window.addEventListener('keyup', (e) => { if (e.code === 'Space' && this.noCarro() && estado.trabalho?.chave === 'running') e.preventDefault(); if (['KeyV', 'Space', 'Enter'].includes(e.code)) solta(); });
    window.addEventListener('pointermove', (e) => this.prova?.mesa.mover(e));
    for (const ev of ['pointerup', 'pointercancel', 'blur']) window.addEventListener(ev, () => this.prova?.mesa.soltar());
    const cor = $('#b-correr');
    cor.addEventListener('pointerdown', (e) => { cor.setPointerCapture(e.pointerId); this.correndo = true; });
    for (const ev of ['pointerup', 'pointercancel']) cor.addEventListener(ev, () => { this.correndo = false; });
    this.montarManche();
    this.hud();
  }

  private toque(): void { $('#toque').hidden = this.ocupado(); this.manche = { x: 0, y: 0 }; this.correndo = false; }
  ocupado(): boolean { return this.travado || !!this.tela || !!this.fala; }

  // ---------- teclado e toque ----------
  private tecla(e: KeyboardEvent): void {
    const a = e.target as HTMLElement;
    if (a.matches('input:not([type=checkbox]), select, textarea')) return; // regra 5: nunca roubar tecla de campo de texto
    if (e.code === 'KeyV' && !e.ctrlKey && !e.metaKey && !e.altKey && estado.trabalho?.chave === 'running') { som.acelerar(true); return; }
    if (a.matches('.pedal') && ['Space', 'Enter'].includes(e.code)) { e.preventDefault(); som.acelerar(true); return; }
    if (this.fala) {
      if (['Space', 'Enter', 'KeyE'].includes(e.code)) { e.preventDefault(); if (!e.repeat) this.avancarFala(); }
      return;
    }
    if (this.tela) {
      if (e.code === 'KeyF' && this.tela === 'loja' && !e.ctrlKey && !e.metaKey) { const b = this.dlg.querySelector<HTMLElement>('#busca'); if (b) { e.preventDefault(); b.focus(); } }
      if (/^Digit[1-9]$/.test(e.code)) { const b = this.dlg.querySelectorAll<HTMLButtonElement>('[data-n]')[Number(e.code[5]) - 1]; if (b) { e.preventDefault(); b.click(); } }
      if (this.noCarro() && estado.trabalho && !e.ctrlKey && !e.metaKey && !e.altKey && this.atalho(e)) return;
      if ((e.code === 'KeyQ' && this.tela === 'caderno') || (e.code === 'KeyM' && this.tela === 'quadro')) this.voltar();
      return;
    }
    if (this.travado || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    const m: Record<string, () => void> = { KeyE: () => this.aoInteragir(), Space: () => this.aoInteragir(), Enter: () => this.aoInteragir(), KeyQ: () => this.caderno(), KeyM: () => this.quadro(), Escape: () => this.abrir('menu'), Tab: () => $('#objetivo').classList.toggle('aberto') };
    if (m[e.code]) { e.preventDefault(); m[e.code](); }
  }
  /** Atalhos dos comandos, com a cara no carro. As setas do teclado andam uma posição por vez, como a alavanca. */
  private atalho(e: KeyboardEvent): boolean {
    const c = carro.comandos, t = estado.trabalho!, vai = (a: string) => { e.preventDefault(); if (!e.repeat) this.dlg.querySelector<HTMLElement>(`[data-a="${a}"]`)?.click(); return true; };
    if (e.code === 'Space' && t.chave === 'running') { e.preventDefault(); som.acelerar(true); return true; }
    if (e.code === 'KeyC') return vai(`chave:${t.chave === 'off' ? 'contato' : t.chave === 'contato' ? 'running' : 'off'}`);
    if (!this.dlg.querySelector('[data-a^="cmd:"]')) return false;
    const seta = ['esq', 'off', 'dir'], i = seta.indexOf(c.seta), passo = (n: number, m: number) => Math.max(0, Math.min(m, n));
    switch (e.code) {
      case 'ArrowLeft': return vai(`cmd:seta:${seta[passo(i - 1, 2)]}`);
      case 'ArrowRight': return vai(`cmd:seta:${seta[passo(i + 1, 2)]}`);
      case 'ArrowUp': return vai(`cmd:farol:${passo(c.farol + 1, 2)}`);
      case 'ArrowDown': return vai(`cmd:farol:${passo(c.farol - 1, 2)}`);
      case 'KeyL': return vai(`cmd:limpador:${(c.limpador + 1) % 3}`);
      case 'KeyX': return vai(`cmd:alerta:${c.alerta ? 0 : 1}`);
      case 'KeyB': return vai('cmd:buzina:');
      case 'KeyG': return vai('borrifador:');
      case 'KeyT': return vai('tampa:');
    }
    return false;
  }
  private montarManche(): void {
    const b = $('#manche'), p = $('#manche i');
    const move = (e: PointerEvent) => {
      const r = b.getBoundingClientRect(), R = r.width / 2;
      let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R;
      const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; }
      this.manche = m < 0.18 ? { x: 0, y: 0 } : { x, y };
      p.style.transform = `translate(${x * R * 0.6}px, ${y * R * 0.6}px)`;
    };
    const solta = () => { this.manche = { x: 0, y: 0 }; p.style.transform = ''; };
    b.addEventListener('pointerdown', (e) => { b.setPointerCapture(e.pointerId); move(e); });
    b.addEventListener('pointermove', (e) => { if (b.hasPointerCapture(e.pointerId)) move(e); });
    b.addEventListener('pointerup', solta); b.addEventListener('pointercancel', solta);
  }

  // ---------- HUD ----------
  private hud(): void {
    const t = estado.trabalho;
    $('#obj-txt').textContent = estado.objetivo();
    $('#conta').innerHTML = t ? `<span>Caixa <b>${reais(t.os.orcamento - t.gasto)}</b></span><span class="${t.tempo > t.os.prazo ? 'estourou' : ''}" title="${t.tempo <= meta(t.os) ? 'Entregando até aqui, dá para ganhar 3 estrelas' : 'Prazo do cliente'}">${t.tempo <= meta(t.os) ? `${ESTRELA} ` : 'Prazo '}<b>${t.tempo}/${t.tempo <= meta(t.os) ? meta(t.os) : t.os.prazo} min</b></span>` : `<span>Nível <b>${nivel(estado.progresso.xp).n}</b></span><span>XP <b>${estado.progresso.xp}</b></span>`;
  }
  placa(txt: string | null, x = 0, y = 0): void {
    const p = $('#placa');
    p.hidden = !txt;
    $('#b-acao').classList.toggle('pronto', !!txt);
    if (!txt) return;
    if (p.dataset.t !== txt) { p.dataset.t = txt; p.innerHTML = `<kbd>E</kbd>${esc(txt)}`; }
    p.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(-50%, -100%)`;
  }
  aviso(txt: string): void {
    const a = $('#aviso'); a.textContent = txt; a.hidden = false;
    clearTimeout(this.avisoT); this.avisoT = window.setTimeout(() => { a.hidden = true; }, 4500);
  }

  // ---------- conversa ----------
  conversa(c: Cliente, falas: string[], fim?: () => void): void {
    this.fala = { c, falas, i: 0, fim }; this.toque();
    this.mostrarFala();
  }
  private mostrarFala(): void {
    const f = this.fala!, s = $('#conversa');
    s.hidden = false;
    const minha = f.falas[f.i].startsWith('> '), c = f.c, g = ($('canvas', s) as HTMLCanvasElement).getContext('2d')!;
    s.classList.toggle('minha', minha);
    g.clearRect(0, 0, 26, 26);
    g.drawImage(pessoa(minha ? MECANICO : { camisa: c.camisa, calca: c.calca, pele: c.pele, cabelo: c.cabelo, vestido: usaVestido(c.nome) }, 'baixo', 0), 0, 0);
    $('b', s).textContent = minha ? 'Você' : c.nome; $('p', s).textContent = f.falas[f.i].replace(/^> /, '');
    $('button', s).textContent = f.i < f.falas.length - 1 ? 'Continuar' : 'Certo';
    $('button', s).focus(); som.fala();
  }
  private avancarFala(): void {
    const f = this.fala; if (!f) return;
    if (++f.i < f.falas.length) { this.mostrarFala(); return; }
    this.fala = null; this.toque(); $('#conversa').hidden = true; (document.activeElement as HTMLElement)?.blur();
    f.fim?.();
  }

  // ---------- telas ----------
  titulo(): void { this.abrir('titulo'); }
  /** Entra direto na oficina, sem tela inicial. */
  retomar(): void { $('#hud').hidden = false; this.toque(); }
  quadro(): void { this.troca = ''; this.abrir('quadro'); }
  caderno(): void { this.abaCaderno = estado.trabalho && !['chegando', 'relato'].includes(estado.trabalho.fase) ? 'os' : 'notas'; this.recado = ''; this.abrir('caderno'); }
  loja(): void { this.recado = ''; this.ficha = ''; this.verCarrinho = false; this.abrir('loja'); }
  resultado(r: Resultado): void { this.res = r; som.certo(); this.abrir('resultado'); }
  /** O jogador está com a cara no carro (e não na oficina ou na loja). */
  noCarro(): boolean { return this.tela === 'estacao' && this.est !== 'bancada'; }
  estacao(e: Estacao): void {
    this.est = e; this.obs = ''; this.visor = null; this.peca = ''; this.prova = null; this.roda = 'DE'; if (!TEM_VIDRO.includes(e)) this.borrifador = false;
    const p = estado.passoAtual();
    if (p?.estacao === e) this.peca = p.peca;
    this.puxou = 0; this.abrir('estacao');
    // Abrir a tampa de um motor que roda mal: vem fumaça na cara.
    if (e === 'motor' && estado.trabalho?.fase === 'investigar' && ['falha', 'lenta', 'escape'].includes(carro.reacoes().motor)) this.encena('fumaca');
  }
  bancada(): void { this.recado = ''; this.estacao('bancada'); }

  private abrir(t: Tela): void {
    this.tela = t; this.dlg.className = t; this.toque();
    $('#hud').hidden = t === 'titulo';
    this.placa(null); this.pintar(true);
    if (!this.dlg.open) this.dlg.showModal();
    ($('[autofocus]', this.dlg) ?? $('.abas [aria-current]', this.dlg) ?? $('button', this.dlg))?.focus();
  }
  private fechar(): void { this.borrifador = this.molhou = false; if (this.tela === 'resultado') estado.lido(); som.acelerar(false); this.tela = null; this.toque(); this.dlg.close(); $('#hud').hidden = false; (document.activeElement as HTMLElement)?.blur(); }
  private voltar(): void { if (this.tela === 'titulo') return; if (this.tela === 'volta') { this.pular(); return; } if (this.tela === 'loja' && this.ficha) { this.acao('ficha', ''); return; } if (this.tela === 'controles') this.abrir('menu'); else this.fechar(); }

  private pintar(novo = false): void {
    const foco = novo ? null : (document.activeElement as HTMLElement)?.dataset?.a;
    const rolagem = novo ? [] : [...this.dlg.querySelectorAll('[data-rola]')].map((x) => x.scrollTop);
    const html: Record<Tela, () => string> = { titulo: () => this.hTitulo(), estacao: () => this.hEstacao(), loja: () => this.hLoja(), caderno: () => this.hCaderno(), quadro: () => this.hQuadro(), resultado: () => this.hResultado(), menu: () => this.hMenu(), controles: () => this.hControles(), volta: () => '<div class="volta"><canvas width="320" height="180" role="img" aria-label="Fusca em volta de teste na rua"></canvas><div class="legenda"><b class="kmh"></b><p role="status"></p><button autofocus data-n data-a="pular">Pular a volta</button></div></div>' };
    this.dlg.innerHTML = html[this.tela!]();
    [...this.dlg.querySelectorAll('[data-rola]')].forEach((x, i) => { x.scrollTop = rolagem[i] ?? 0; });
    if (this.tela === 'titulo') $('.carro', this.dlg).append(desenharFusca({ cor: '#2e7d6b', escala: 2, farol: true }));
    if (this.tela === 'estacao') { this.desenho(); this.animar(); const aba = this.dlg.querySelector<HTMLElement>('.abas [aria-current]'), n = aba?.parentElement; if (aba && n) n.scrollLeft += aba.getBoundingClientRect().left - n.getBoundingClientRect().left - (n.clientWidth - aba.offsetWidth) / 2; }
    if (this.tela === 'loja') this.listaLoja();
    if (foco) this.dlg.querySelector<HTMLElement>(`[data-a="${CSS.escape(foco)}"]`)?.focus();
  }
  private topo(t: string, extra = ''): string { return `<header class="topo"><h2>${t}</h2>${extra}<button class="fecha" data-a="fechar">Fechar</button></header>`; }

  private hTitulo(): string {
    const p = estado.progresso, m = estado.proximaCampanha(), n = nivel(p.xp), t = estado.trabalho;
    return `<div class="letreiro"><h1>Oficina do <b>Fusca 68</b></h1><p>O cliente conta o defeito. Você prova a causa antes de trocar a peça.</p></div>
      <div class="carro" aria-hidden="true"></div>
      <div class="acoes">
        ${t ? `<button class="forte" autofocus data-a="fechar">Continuar: ${esc(t.os.titulo)}</button>` : m ? `<button class="forte" autofocus data-a="campanha:${m.id}">${p.campanha.length ? 'Próxima missão' : 'Começar a campanha'}: ${esc(m.title)}</button>` : ''}
        <div class="linha">${t ? '' : '<button data-a="avulsa">Missão aleatória</button>'}<button data-a="quadro">Quadro de missões</button><button data-a="controles">Controles</button><button data-a="som">Som: ${p.som ? 'ligado' : 'desligado'}</button></div>
        <p class="ficha">Nível ${n.n}, ${n.nome} · ${p.xp} XP · campanha ${p.campanha.length}/${DADOS.campaign.length} · ${DADOS.complaints.length} queixas e ${TOTAL_CAUSAS} causas reais</p>
      </div>`;
  }

  // ---------- inspeção do carro e bancada ----------
  private estadoDaRoda(): ReturnType<typeof estadoRoda> { const t = estado.trabalho; if (!t || estado.curado()) return 'boa'; const e = estadoRoda(this.causa(), this.roda); return ['murcha', 'baixa', 'dura'].includes(e) && estado.pneus().psi[this.roda] === alvoPsi(this.roda) ? 'boa' : e; }
  private pecasDaTela(): Peca[] { if (this.est === 'rodas' && this.roda !== 'DE') { const p = PECAS.pneu; return [this.roda === 'ES' ? { ...p, x: 50, y: 84 } : { ...p, x: this.roda[1] === 'D' ? 100 - p.x : p.x }]; } return Object.values(PECAS).filter((p) => p.estacao === this.est); }
  private desenho(): void {
    const cor = estado.trabalho?.os.cliente.corCarro ?? '#2e7d6b';
    const dois = TEM_FUNDO.includes(this.est) && estado.trabalho, camadas = dois ? [desenharEstacao(this.est, cor, 'fundo'), desenharEstacao(this.est, cor, 'carro')] : [desenharEstacao(this.est, cor, 'tudo', this.roda, this.estadoDaRoda())];
    camadas.forEach((c, i) => { c.setAttribute('aria-hidden', 'true'); if (i) c.className = 'movel'; if (i === camadas.length - 1 && this.est !== 'bancada') c.classList.add('treme'); });
    if (this.prova) this.prova.mesa.montar($('.desenho', this.dlg)); else $('.desenho', this.dlg).prepend(...camadas);
    const v = this.visor?.leitura, lcd = this.dlg.querySelector('.lcd b');
    if (v && lcd) {
      const de = this.visor!.de ?? 0, t0 = performance.now(), calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!isFinite(v.value)) { lcd.textContent = 'OL'; }
      const passo = (t: number) => {
        const k = calmo ? 1 : Math.min(1, (t - t0) / 700), s = 1 - (1 - k) ** 3;
        lcd.textContent = num(de + (v.value - de) * s, v);
        if (k < 1 && lcd.isConnected) requestAnimationFrame(passo);
      };
      if (isFinite(v.value) && isFinite(de)) requestAnimationFrame(passo); else lcd.textContent = num(v.value, v);
    }
    if (this.visor) this.visor.de = this.visor.leitura?.value; // não reanima ao repintar
  }
  private hEstacao(): string {
    const t = estado.trabalho, banc = this.est === 'bancada', passo = estado.passoAtual(), sel = this.peca ? PECAS[this.peca] : null, s = DADOS.stations.find((x) => x.id === this.est)!;
    const abas = banc ? '' : `<nav class="abas" aria-label="Partes do Fusca">${ESTACOES_CARRO.map((x) => `<button data-a="ir:${x.id}" ${x.id === this.est ? 'aria-current="true"' : ''} class="${passo?.estacao === x.id ? 'agora' : ''}">${x.short}</button>`).join('')}</nav>`;
    const pinos = t && !this.prova ? this.pecasDaTela().map((p) => {
      const feito = t.os.testes.some((x) => x.peca === p.id && t.feitos.includes(x.id));
      return `<button class="pino ${p.id === this.peca ? 'sel' : ''} ${feito ? 'feito' : ''} ${passo?.peca === p.id ? 'agora' : ''}" style="left:${p.x}%;top:${p.y}%" data-a="peca:${p.id}" aria-label="${esc(p.nome)}"><span>${esc(p.nome)}</span></button>`;
    }).join('') : '';
    const v = this.visor;
    const visor = v ? `<div class="visor ${v.ok ? '' : 'mau'}">${v.leitura ? `<div class="lcd"><b>${num(v.de ?? 0, v.leitura)}</b><i>${esc(v.leitura.unit)}</i></div>` : ''}<div><strong>${esc(v.titulo)}</strong>${v.esperado ? `<small>${esc(v.esperado)}</small>` : ''}</div></div>` : '';
    // Na bateria e no terra as pontas encostam nos bornes desenhados.
    const [pv, pp] = !sel ? [[0, 0], [0, 0]] : ['bateria', 'terminais'].includes(sel.id) ? [[29, 21], [51, 21]] : sel.id === 'terra' ? [[51, 21], [78, 67]] : [[sel.x - 2.5, sel.y], [sel.x + 2.5, sel.y]];
    const pontas = v?.pontas && sel ? `<i class="ponta verm" style="left:${pv[0]}%;top:${pv[1]}%"></i><i class="ponta preta" style="left:${pp[0]}%;top:${pp[1]}%"></i>` : '';
    const console = t && !banc ? this.hConsole() : '';
    return `${this.topo(banc ? 'Bancada de testes' : esc(s.label), abas)}
      <div class="inspecao ${console ? 'com-console' : ''} ${v ? 'com-visor' : ''}"><div class="quadro-desenho"><div class="desenho">${pinos}${pontas}</div>${visor}${console}</div>
      <aside data-rola>${t?.fase === 'testeFinal' && !banc ? `<div class="cartao destaque"><h3>Teste final</h3><p>${esc(t.os.testeFinal)}</p>${this.recado ? `<p class="recado" role="alert">${esc(this.recado)}</p>` : ''}<button class="forte" data-a="final">Fazer o teste final</button></div>` : ''}
        ${banc ? this.hPecasBancada() : ''}${this.prova ? '' : t ? this.hPneus() + this.hPeca(sel) : '<div class="cartao"><p>Sem carro no box. A bancada fica pronta para a próxima OS.</p></div>'}</aside></div>`;
  }
  private hChave(): string {
    const c = estado.trabalho!.chave;
    return `<fieldset class="chave"><legend>Chave${tecla('C')}</legend>${(['off', 'contato', 'running'] as EstadoChave[]).map((k) => `<button data-a="chave:${k}" aria-pressed="${k === c}">${k === 'running' ? 'Partida' : NOME_CHAVE[k]}</button>`).join('')}</fieldset>`;
  }
  private hPedal(): string {
    return `<div class="acelera"><button class="pedal" ${estado.trabalho!.chave === 'running' ? '' : 'disabled'}>Segure para acelerar${tecla('Espaço')}</button><div class="giro"><i></i></div><small>${estado.trabalho!.chave === 'running' ? '<b class="rpm">850</b> rpm' : 'Dê a partida para acelerar'}</small></div>`;
  }
  // ---------- comandos do painel ----------
  /** Faixa embaixo do desenho: chave e acelerador sempre; alavancas onde elas aparecem funcionando. */
  private hConsole(): string {
    const tudo = ['painel', 'frente', 'pintura'].includes(this.est);
    return `<section class="console" aria-label="Comandos do carro"><div>${this.hChave()}${this.hPedal()}<p class="obs" role="status">${esc(this.obs || (tudo ? 'Mexa num comando e veja o que o carro faz.' : ''))}</p></div>${tudo ? `<div>${this.hComandos()}</div>` : ''}${this.est === 'rodas' ? `<div><fieldset class="chave" style="--n:5"><legend>Qual roda</legend>${(Object.keys(NOME_RODA) as Qual[]).map((q) => `<button data-a="roda:${q}" aria-pressed="${q === this.roda}" aria-label="${NOME_RODA[q][1]}">${NOME_RODA[q][0]}</button>`).join('')}</fieldset></div>` : ''}</section>`;
  }
  private comando(qual: string, v: string): void {
    const r = carro.reacoes(), energia = carro.energia, sem = 'sem contato não chega energia. Gire a chave.';
    if (qual !== 'buzina') som.chave();
    if (qual === 'seta') {
      carro.mexer({ seta: v as Seta });
      const lado = this.est === 'frente' ? ` De frente, ela aparece à sua ${v === 'esq' ? 'direita' : 'esquerda'}.` : '';
      this.obs = v === 'off' ? '' : `Seta ${v === 'esq' ? 'esquerda' : 'direita'}: ${energia ? OBS_SETA[r[v as 'esq' | 'dir']] + lado : sem}`;
    }
    if (qual === 'alerta') { const liga = v === '1'; carro.mexer({ alerta: liga }); this.obs = liga ? `Pisca-alerta: ${r.alerta === 'morta' ? OBS_SETA.morta : r.dianteiraQueimada ? 'três piscam, a dianteira esquerda fica apagada.' : 'as quatro piscam juntas.'}` : ''; }
    if (qual === 'limpador') { carro.mexer({ limpador: Number(v) as 0 | 1 | 2 }); this.obs = v === '0' ? '' : `Limpador: ${energia ? OBS_LIMPADOR[r.limpador] : sem}`; }
    if (qual === 'farol') { carro.mexer({ farol: Number(v) as 0 | 1 | 2 }); this.obs = v === '0' ? '' : v === '1' ? 'Lanternas acesas.' : `Farol: ${energia ? OBS_FAROL[r.farol] : 'só a lanterna acende. Para o farol, gire a chave.'}`; }
    if (qual === 'buzina') { const toca = carro.buzinar(); this.obs = `Buzina: ${toca ? 'tocou alto e claro.' : energia ? 'nenhum som.' : sem}`; }
    this.pintar();
  }
  private hComandos(): string {
    const c = carro.comandos, seta = (d: string) => `<svg viewBox="0 0 12 12" aria-hidden="true"><path d="${d}"/></svg>`;
    const g = (nome: string, id: string, atual: string, ops: [string, string, string?][]) => `<fieldset class="chave" style="--n:${ops.length}"><legend>${nome}${tecla({ seta: '← →', limpador: 'L', farol: '↑ ↓' }[id]!)}</legend>${ops.map(([v, l, diz]) => `<button data-a="cmd:${id}:${v}" aria-pressed="${v === atual}" ${diz ? `aria-label="${diz}" title="${diz}"` : ''}>${l}</button>`).join('')}</fieldset>`;
    return g('Seta', 'seta', c.seta, [['esq', seta('M7 1v3h5v4H7v3L1 6z'), 'Esquerda'], ['off', '0', 'Desligada'], ['dir', seta('M5 1v3H0v4h5v3l6-5z'), 'Direita']])
      + g('Limpador', 'limpador', String(c.limpador), [['0', '0', 'Desligado'], ['1', 'Lento'], ['2', 'Rápido']])
      + g('Luzes', 'farol', String(c.farol), [['0', '0', 'Apagadas'], ['1', 'Lanterna'], ['2', 'Farol']])
      + `<button class="solto alerta" data-a="cmd:alerta:${c.alerta ? 0 : 1}" aria-pressed="${c.alerta}">${seta('M6 0l6 11H0zM6 4L3.4 9h5.2z')}Alerta${tecla('X')}</button><button class="solto" data-a="cmd:buzina:">Buzina${tecla('B')}</button>${TEM_VIDRO.includes(this.est) ? `<button class="solto spray" data-a="borrifador:" aria-pressed="${this.borrifador}">Borrifador${tecla('G')}</button>` : ''}${this.est === 'frente' ? `<button class="solto spray" data-a="tampa:" aria-pressed="${carro.tampa}">Tampa${tecla('T')}</button>` : ''}`;
  }
  /** Repinta só o que se mexe: luzes, palhetas, polias, conta-giros e o balanço do carro. */
  // ---------- borrifador ----------
  private armarBorrifador(area: HTMLElement): void {
    if (!this.borrifador) return;
    const f = document.createElement('i'); f.className = 'borrifador'; f.innerHTML = '<svg viewBox="0 0 22 30" shape-rendering="crispEdges" aria-hidden="true"><path fill="#1d1519" d="M1 1h15v3h4v7h-5v3h3v15H5V14h3V9H4V7H1z"/><path fill="#c2272d" d="M3 3h11v3h4v3h-5v3H10V8H6V5H3z"/><path fill="#7fc4dc" d="M7 16h9v11H7z"/><path fill="#d8eef0" d="M8 17h2v9H8z"/></svg>';
    area.classList.add('borrifa'); area.append(f);
    const ponto = (e: PointerEvent): [number, number] => { const r = area.getBoundingClientRect(); f.style.left = `${e.clientX - r.left}px`; f.style.top = `${e.clientY - r.top}px`; f.style.opacity = '1'; return [((e.clientX - r.left) * 320) / r.width, ((e.clientY - r.top) * 320) / r.width]; };
    area.onpointermove = (e) => { ponto(e); };
    area.onpointerdown = (e) => {
      e.preventDefault(); const [x, y] = ponto(e); som.borrifo(); f.classList.remove('aperta'); void f.offsetWidth; f.classList.add('aperta');
      if (this.est === 'frente' && carro.tampa) { this.dizer('A tampa aberta cobre o para-brisa. Feche antes.'); return; }
      if (!noVidro(this.est, x, y)) { this.dizer('A água caiu fora. Mire no para-brisa.'); return; }
      agua.borrifar(this.est, x, y); this.molhou = true;
      this.dizer(carro.comandos.limpador && carro.energia ? 'Vidro molhado. Olhe o que a palheta deixa para trás.' : 'Vidro molhado. Agora ligue o limpador, com a chave em contato.');
    };
  }
  private dizer(t: string): void { this.obs = t; const o = this.dlg.querySelector('.console .obs'); if (o) o.textContent = t; }
  /** Depois de algumas passadas dá para julgar as palhetas, como no carro de verdade. */
  private leuVidro(): void {
    this.molhou = false; const falha = carro.reacoes().limpador === 'falha', t = estado.trabalho;
    this.dizer(falha ? 'Ficaram faixas de água. Pode ser borracha, braço sem força, folga ou gordura no vidro.' : 'Limpou por igual, sem deixar faixa: palhetas e braços bons.');
    const x = t?.fase === 'investigar' ? t.os.testes.find((q) => /borrifar/i.test(q.nome) && !t.feitos.includes(q.id)) : undefined;
    if (x) this.anotar(x);
  }
  /** O jogador fez o teste mexendo no carro: vale igual ao botão. */
  private anotar(x: Teste): void {
    if (!estado.testar(x.id).ok) return;
    this.peca = x.peca; this.recado = ''; this.visor = this.visorTeste(x, 0); x.chave ? som.pista() : som.ferramenta(); this.pintar();
  }
  private causa(): string { return estado.trabalho?.os.hipoteses.find((h) => h.certa)?.id ?? ''; }
  private puxarVareta(): void {
    if (estado.trabalho!.chave === 'running') { this.puxou = 0; this.obs = 'Desligue o motor e espere o óleo descer antes de puxar a vareta.'; return; }
    this.puxou = performance.now(); this.leuOleo = false; this.obs = 'Puxe, limpe no pano, mergulhe até o fim e puxe de novo para ler.'; som.chave();
  }
  private leuVareta(): void {
    this.leuOleo = true; const t = estado.trabalho!; this.dizer(oleoDa(estado.curado() ? '' : this.causa()).diz);
    const x = t.fase === 'investigar' ? t.os.testes.find((q) => q.peca === 'varetaOleo' && /^(Medir o óleo|Medir o nível|Conferir nível, cor)/i.test(q.nome) && !t.feitos.includes(q.id)) : undefined;
    if (x) this.anotar(x);
  }
  private animar(): void {
    if (!estado.trabalho || this.est === 'bancada') return;
    const area = $('.desenho', this.dlg), agulha = this.dlg.querySelector<HTMLElement>('.giro i'), rpm = this.dlg.querySelector('.rpm'), vive = TEM_VIDA.includes(this.est);
    this.armarBorrifador(area);
    let camada: HTMLCanvasElement | null = null, desenho = '';
    const tampa = this.est === 'frente' ? document.createElement('canvas') : null; let ultima = -1;
    if (tampa) {
      tampa.width = 320; tampa.height = 180; tampa.className = 'movel treme'; tampa.setAttribute('aria-hidden', 'true'); [...area.querySelectorAll('canvas')].at(-1)!.after(tampa);
      area.onclick = (e) => { const r = area.getBoundingClientRect(); if (!this.borrifador && !(e.target as HTMLElement).closest('.pino') && naTampa(((e.clientX - r.left) * 320) / r.width, ((e.clientY - r.top) * 320) / r.width)) this.acao('tampa', ''); };
    }
    const vareta = this.est === 'motor' && this.puxou ? document.createElement('canvas') : null;
    if (vareta) { vareta.width = 320; vareta.height = 180; vareta.className = 'movel vareta'; vareta.setAttribute('aria-hidden', 'true'); area.append(vareta); }
    let relogio = performance.now(), guia = '';
    const quadro = () => {
      if (!area.isConnected || this.tela !== 'estacao') return;
      if (agulha) agulha.style.left = `${Math.min(100, som.giro() / 45)}%`;
      if (rpm) rpm.textContent = String(Math.round(som.giro() / 50) * 50);
      if (vive) {
        const v = { ...carro.vivo, palheta: Math.round(carro.vivo.palheta * 60) / 60 }, k = JSON.stringify([v, carro.comandos, agua.versao]);
        if (k !== desenho) {
          desenho = k; const n = desenharVivo(this.est, v, carro.comandos); n.className = 'movel treme'; n.setAttribute('aria-hidden', 'true');
          if (camada) camada.replaceWith(n); else if (tampa) tampa.before(n); else [...area.querySelectorAll('canvas')].at(-1)!.after(n);
          camada = n;
        }
      }
      if (tampa && ultima !== carro.tampaK) { ultima = carro.tampaK; const s = ultima * ultima * (3 - 2 * ultima); desenharTampa(tampa, estado.trabalho!.os.cliente.corCarro, s); }
      const agora = performance.now(), dt = Math.min(0.1, (agora - relogio) / 1000); relogio = agora;
      if (vareta) {
        const s = calmo.matches ? FIM_VARETA : Math.min(FIM_VARETA, (agora - this.puxou) / 1000);
        desenharVareta(vareta, oleoDa(estado.curado() ? '' : this.causa()), s);
        if (s >= FIM_VARETA && !this.leuOleo) { this.leuVareta(); if (!area.isConnected) return; }
      }
      const n = natural.ver(this.est, dt);
      if (n?.pronto) { this.anotar(n.teste); if (!area.isConnected) return; }
      else if (n && n.guia !== guia) { guia = n.guia; const el = this.dlg.querySelector('.guia-teste'); if (el) el.textContent = guia; }
      if (this.molhou && agua.passadas >= 4) this.leuVidro();
      const b = carro.balanco(), px = area.clientWidth / 320, perto = TEM_FUNDO.includes(this.est) ? 1 : 0.6;
      for (const c of area.querySelectorAll<HTMLElement>('.treme')) c.style.transform = b.x || b.y ? `translate(${(b.x * px * perto).toFixed(2)}px, ${(b.y * px * perto).toFixed(2)}px)` : '';
      requestAnimationFrame(quadro);
    };
    quadro();
  }
  private hTeste(x: Teste): string {
    const feito = estado.trabalho!.feitos.includes(x.id);
    return `<div class="teste ${feito ? 'feito' : ''}"><h4>${esc(x.nome)}</h4>${feito
      ? `<p>${esc(x.resultado)}</p><p class="licao">${esc(x.licao)}</p>${x.pontas ? `<small>Ponta vermelha: ${esc(x.pontas[0])}. Ponta preta: ${esc(x.pontas[1])}.</small>` : ''}`
      : `<small>${esc(x.ferramenta)} · ${x.minutos} min</small>${x === natural.pendente(this.est) ? '<p class="guia-teste" role="status">Faça no carro.</p>' : ''}${rodasDoTeste(x).length ? '<p class="guia-teste">Meça as quatro rodas e o estepe com o calibrador.</p>' : `<button class="forte" data-n data-a="testar:${x.id}">Fazer o teste</button>`}`}</div>`;
  }
  /** Calibrador: mede ou calibra a roda que está na tela e mostra o que falta. */
  private hPneus(): string {
    const t = estado.trabalho!, p = estado.pneus(), passo = estado.passoAtual(), doPasso = passo ? rodasDoPasso(passo) : [], falta = passo ? estado.faltaCalibrar(passo) : [];
    if (this.est !== 'rodas' || !(doPasso.length || t.fase === 'investigar')) return '';
    const calibra = falta.includes(this.roda), alvo = alvoPsi(this.roda);
    const linhas = RODAS.map((q) => { const m = p.medidos.includes(q), ok = doPasso.length ? doPasso.includes(q) && !falta.includes(q) : m; return `<li class="${ok ? 'ok' : ''} ${q === this.roda ? 'vez' : ''}"><div><b>${NOME_RODA[q][1]}</b><small>${m ? `${p.psi[q]} psi` : 'não medido'} · alvo ${alvoPsi(q)} psi</small></div>${q === this.roda ? '' : `<button data-a="roda:${q}">Ver</button>`}</li>`; }).join('');
    const botao = calibra ? `<button class="forte" data-n data-a="calibrar">Calibrar este pneu em ${alvo} psi</button>` : `<button class="${doPasso.length ? '' : 'forte'}" data-n data-a="medir">Medir este pneu</button>`;
    return `<div class="cartao pneus"><h3>Calibrador: ${NOME_RODA[this.roda][1].toLowerCase()}</h3>${botao}<ul class="lista">${linhas}</ul><small>Alvo típico do Fusca, com pneu frio. No seu, confirme no manual ou na plaqueta.</small></div>`;
  }
  /** Os testes que faltam nesta tela, com o jeito de fazer cada um. */
  private hTestesDaqui(): string {
    const t = estado.trabalho!, vivo = natural.pendente(this.est), xs = t.os.testes.filter((x) => !t.feitos.includes(x.id) && (x.estacao === this.est || x === vivo));
    if (!xs.length) return '<p>Nenhum teste pendente aqui. Clique numa peça para examinar.</p>';
    return `<h3>Testes nesta parte</h3><ul class="lista">${xs.map((x) => `<li><div><b>${esc(x.nome)}</b><small${x === vivo ? ' class="guia-teste"' : ''}>${x === vivo ? 'Faça no carro.' : esc(x.ferramenta)}</small></div>${x.estacao === this.est ? `<button data-a="peca:${x.peca}">Ver</button>` : ''}</li>`).join('')}</ul>`;
  }
  private hPeca(p: Peca | null): string {
    const t = estado.trabalho!, passo = estado.passoAtual();
    const recado = this.recado && this.est !== 'bancada' ? `<p class="recado ${this.recadoBom ? 'bom' : ''}" role="alert">${esc(this.recado)}</p>` : '';
    if (!p) return `<div class="cartao">${t.fase === 'investigar' ? '' : '<p>'}${t.fase === 'investigar' ? this.hTestesDaqui() : passo ? `Próximo passo: ${esc(passo.nome)}${passo.estacao !== this.est ? ` (${DADOS.stations.find((s) => s.id === passo.estacao)!.short})` : ''}.` : 'Tudo no lugar.'}${t.fase === 'investigar' ? '' : '</p>'}${recado}<button data-a="caderno">Abrir o caderno</button></div>`;
    const testes = t.os.testes.filter((x) => x.peca === p.id);
    let corpo: string;
    if (passo && passo.peca === p.id) {
      corpo = `<div class="teste"><h4>${esc(passo.nome)}</h4><p>${esc(passo.detalhe)}</p>${passo.pecas.length ? `<small>Usa: ${passo.pecas.map((d) => esc(d.nome)).join(', ')}</small>` : ''}${rodasDoPasso(passo).length ? '<p class="guia-teste">Passe em cada roda com o calibrador.</p>' : '<button class="forte" data-n data-a="passo">Fazer o serviço</button>'}</div>`;
    } else if (t.fase === 'investigar') corpo = testes.map((x) => this.hTeste(x)).join('') || '<p>Olhada rápida: nada fora do normal aqui.</p>';
    else corpo = `${passo ? `<p>Agora não é a vez desta peça. Próximo: ${esc(passo.nome)}.</p>` : ''}${testes.filter((x) => t.feitos.includes(x.id)).map((x) => this.hTeste(x)).join('')}`;
    const pronto = t.fase === 'investigar' && estado.podeDiagnosticar().ok ? '<button class="forte" data-a="caderno">Fechar o diagnóstico</button>' : '';
    return `<div class="cartao"><h3>${esc(p.nome)}</h3>${recado}${corpo}${pronto}</div>`;
  }
  // ---------- teste das peças na bancada ----------
  private novaMesa(uid: number, i: number): MesaViva {
    const p = estado.trabalho!.pecas.find((x) => x.uid === uid)!, e: Etapa = provasDe(p.itemId)[i];
    const mesa: MesaViva = new MesaViva(p.itemId, e, this.modo, {
      guia: (t) => { const g = this.dlg.querySelector('.guia'); if (g) g.textContent = t; },
      giro: () => { this.modo = mesa.modo; som.chave(); },
      pronto: () => this.testou(),
    });
    return mesa;
  }
  /** A ferramenta chegou no lugar: agora sim o teste vale. */
  private testou(): boolean {
    const pr = this.prova!, p = estado.trabalho!.pecas.find((x) => x.uid === pr.uid)!, e = provasDe(p.itemId)[pr.i];
    pr.boa = p.local === 'testada' || estado.provar(pr.uid); pr.feito = true; this.leituraDaProva();
    if (!pr.boa) som.erro(); else if (e.fx === 'buzina') som.buzina(); else if (e.f === 'bateria' || e.f === 'multimetro') som.pista(); else som.ferramenta();
    this.pintar(); if (pr.boa && (e.fx === 'buzina' || (e.fx && e.f === 'bateria' && e.fx !== 'luz'))) $('.desenho', this.dlg).classList.add('sacode');
    $('.prova .forte', this.dlg)?.focus();
    return pr.boa;
  }
  private hPecasBancada(): string {
    const ps = estado.trabalho?.pecas ?? [], na = ps.filter((p) => p.local === 'bancada'), ok = ps.filter((p) => p.local === 'testada');
    if (this.prova) return this.hProva();
    if (!na.length && !ok.length) return '';
    const linha = (p: (typeof ps)[number], corpo: string) => `<div class="teste entrega">${this.foto(p.itemId)}<h4>${esc(item(p.itemId)!.name)}</h4>${corpo}</div>`;
    return `<div class="cartao destaque"><h3>Entrega</h3>${this.recado ? `<p class="recado ${this.recadoBom ? 'bom' : ''}" role="alert">${esc(this.recado)}</p>` : ''}
      ${na.map((p) => linha(p, `<button class="forte" data-n data-a="prova:${p.uid}">${p.etapa ? 'Continuar o teste' : 'Abrir a caixa e testar'}</button>`)).join('')}
      ${ok.map((p) => linha(p, `<p class="conferida">Testada, pode ir para o carro</p><button data-a="prova:${p.uid}">Ver de novo como se testa</button>`)).join('')}
      ${ok.length && !na.length ? '<button class="forte" data-a="pegar">Levar para o carro</button>' : ''}</div>`;
  }
  private hProva(): string {
    const pr = this.prova!, p = estado.trabalho!.pecas.find((x) => x.uid === pr.uid)!, es = provasDe(p.itemId), e = es[pr.i], rever = p.local === 'testada', fim = pr.i >= es.length - 1;
    const botao = !pr.feito ? '<button data-n data-a="provar">Mostrar como se faz</button>'
      : !pr.boa ? '<button class="forte" autofocus data-n data-a="guardar">Devolver na garantia</button>'
      : !fim ? '<button class="forte" autofocus data-n data-a="proxima">Próximo teste</button>'
      : rever ? '<button class="forte" autofocus data-n data-a="prova:">Voltar à bancada</button>' : '<button class="forte" autofocus data-n data-a="guardar">Peça aprovada</button>';
    return `<div class="cartao destaque prova"><h3>${esc(item(p.itemId)!.name)}</h3><small>Teste ${pr.i + 1} de ${es.length} · ${NOME_FERRAMENTA[e.f]}</small>
      <p>${esc(e.faz)}</p>
      ${pr.feito ? '' : `<p class="guia" role="status">${esc(pr.mesa.guia())}</p>`}
      ${pr.feito ? `<p class="recado ${pr.boa ? 'bom' : ''}" role="status"><b>${pr.boa ? 'Peça boa.' : 'Peça ruim.'}</b> ${esc(pr.boa ? e.bom : e.ruim)}</p><p class="licao"><b>${pr.boa ? 'Se estivesse ruim:' : 'O certo seria:'}</b> ${esc(pr.boa ? e.ruim : e.bom)}</p>` : ''}
      ${botao}${rever && fim && pr.feito ? '' : '<button data-a="prova:">Parar por agora</button>'}</div>`;
  }
  private leituraDaProva(): void {
    const pr = this.prova!, p = estado.trabalho!.pecas.find((x) => x.uid === pr.uid)!, e = provasDe(p.itemId)[pr.i];
    this.visor = !e.v ? null : { titulo: pr.boa ? 'Leitura de peça boa' : 'Leitura de peça ruim', texto: '', esperado: `Boa: ${num(e.v.bom, { value: 0, unit: '', decimals: e.v.casas })}${isFinite(e.v.bom) ? ` ${e.v.un}` : ' (sem passagem)'} · Ruim: ${num(e.v.ruim, { value: 0, unit: '', decimals: e.v.casas })}${isFinite(e.v.ruim) ? ` ${e.v.un}` : ' (sem passagem)'}`, leitura: { value: pr.boa ? e.v.bom : e.v.ruim, unit: e.v.un, decimals: e.v.casas }, de: 0, ok: pr.boa };
  }

  // ---------- loja ----------
  private foto(id: string): string { return `<span class="foto"><img src="${fotoPeca(id)}" alt="" width="56" height="40"></span>`; }
  private hLoja(): string {
    const t = estado.trabalho, orc = t?.os.orcamento ?? 0, resta = orc - (t?.gasto ?? 0), f = this.ficha ? item(this.ficha) : undefined;
    const total = this.carrinho.reduce((n, id) => n + item(id)!.price, 0), falta = t?.fase === 'reparo' ? estado.faltando() : [], semPeca = t?.fase === 'reparo' && !estado.pecasDaOS().length;
    const vindo = t?.pecas.some((p) => p.local === 'caminho');
    return `<header class="navegador"><span class="bolas" aria-hidden="true"><i></i><i></i><i></i></span><span class="endereco"><svg viewBox="0 0 10 12" aria-hidden="true"><path d="M2 5V3a3 3 0 0 1 6 0v2h1v7H1V5zm1.5 0h3V3a1.5 1.5 0 0 0-3 0z"/></svg>pecasdoze.exemplo/loja, loja fictícia do jogo</span><button class="levanta" data-a="fechar">Levantar do PC <kbd>Esc</kbd></button></header>
      <div class="site" data-rola>
        <div class="faixa"><h2>PEÇAS DO ZÉ <b>autopeças</b></h2><p>Confira aplicação, voltagem e medida na ficha antes de fechar. Peça errada volta com taxa de 20%. Defeito de fábrica é raro, e a troca é grátis se você achar na bancada.</p>
          <div class="bolso">${t ? `<span>Orçamento da OS: ${reais(orc)}</span><span>Já gasto: ${reais(t.gasto)}</span><span class="${resta < 0 ? 'mau' : 'bom'}">Restam: ${reais(resta)}</span>` : '<span>Só olhando, sem OS aberta</span>'}<button data-a="carrinho" aria-expanded="${this.verCarrinho}"><svg viewBox="0 0 16 14" aria-hidden="true"><path d="M0 0h3l1 2h12l-2 7H5L2.5 2H0zM5 10h9v1.5H5zM5 12h2.5v2H5zM11 12h2.5v2H11z"/></svg>Carrinho (${this.carrinho.length})${total ? ` · ${reais(total)}` : ''}</button></div></div>
        ${this.recado ? `<p class="recado ${this.recadoBom ? 'bom' : ''}" role="status">${esc(this.recado)}</p>` : ''}
        ${falta.length ? `<p class="tira">A OS pede: <b>${falta.map((d) => esc(d.nome)).join(', ')}</b>. Tem peça parecida que não serve: confira a ficha.</p>` : semPeca ? '<p class="tira ok">Este serviço se resolve com o que já tem na oficina. Não precisa comprar nada.</p>' : ''}
        ${vindo ? '<p class="tira">Pedido a caminho. O motoboy deixa a caixa na porta da oficina.</p>' : ''}
        ${this.verCarrinho ? this.hCarrinho(total, resta) : ''}
        ${f ? this.hFicha(f) : this.hCatalogo()}
        <p class="rodape-loja">Peças do Zé é uma loja fictícia do jogo. Os preços são de brincadeira, mas conferir a ficha é de verdade.</p></div>`;
  }
  private hCarrinho(total: number, resta: number): string {
    const t = estado.trabalho, onde: Record<string, string> = { caminho: 'a caminho', porta: 'na porta', maosFechada: 'nas suas mãos', bancada: 'na bancada, falta conferir', testada: 'na bancada, conferida', maos: 'nas suas mãos', instalada: 'instalada' };
    return `<section class="carrinho" aria-label="Carrinho de compras"><h3>Seu carrinho</h3>${this.carrinho.length
      ? `<ul>${this.carrinho.map((id, i) => { const x = item(id)!; return `<li>${this.foto(id)}<span>${esc(x.name)}</span><b>${reais(x.price)}</b><button data-a="tirar:${i}" aria-label="Tirar ${esc(x.name)} do carrinho">Tirar</button></li>`; }).join('')}</ul><p>Total: <b>${reais(total)}</b>${t && total > resta ? ' <strong class="passou">Passa do que resta no orçamento da OS.</strong>' : ''}</p><button class="fechar-pedido" data-a="pedido">Fechar pedido</button>`
      : '<p>Vazio por enquanto. Procure a peça, leia a ficha e só então adicione.</p>'}${t?.pecas.length ? `<h3>Já compradas</h3><ul>${t.pecas.map((p) => `<li>${this.foto(p.itemId)}<span>${esc(item(p.itemId)!.name)}<small>${onde[p.local]}</small></span></li>`).join('')}</ul>` : ''}</section>`;
  }
  private hCatalogo(): string {
    const cats = [...new Set(DADOS.catalog.map((i) => i.category))], subs = [...new Set(DADOS.catalog.filter((i) => !this.categoria || i.category === this.categoria).map((i) => i.sub))];
    const pilulas = (a: string, atual: string, l: string[]) => ['', ...l].map((x) => `<button data-a="${a}:${esc(x)}" aria-pressed="${x === atual}">${esc(x || 'todas')}</button>`).join('');
    return `<div class="procura"><label class="so-leitor" for="busca">Buscar peça</label><input id="busca" type="search" autocomplete="off" placeholder="Buscar: buzina, alternador, roda 5x205…" value="${esc(this.busca)}">
      <div class="pilulas" role="group" aria-label="Categoria">${pilulas('cat', this.categoria, cats)}</div>
      <div class="pilulas menores" role="group" aria-label="Tipo de peça">${pilulas('sub', this.sub, subs)}</div>
      <label class="ordenar">Ordenar<select id="ordem">${[['', 'relevância'], ['asc', 'menor preço'], ['desc', 'maior preço']].map(([v, l]) => `<option value="${v}" ${v === this.ordem ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>
      <section class="vitrine" aria-label="Catálogo de peças"></section>`;
  }
  private hFicha(i: ItemLoja): string {
    const d = (t: string, x: string) => `<div><dt>${t}</dt><dd>${esc(x)}</dd></div>`;
    return `<article class="produto" aria-label="Ficha: ${esc(i.name)}"><button data-a="ficha:">Voltar ao catálogo</button><div class="cabeca">${this.foto(i.id)}<div><small>${esc(i.category)} · ${esc(i.sub)}</small><h3>${esc(i.name)}</h3><b class="preco">${reais(i.price)}</b></div></div>
      <p>${esc(i.desc)}</p><h4>Especificações</h4><ul>${i.specs.map((x) => `<li>${esc(x)}</li>`).join('')}</ul><h4>Compatibilidade: confira antes de comprar</h4><dl>${d('Aplicação', i.compat.aplicacao)}${d('Motor', i.compat.motor)}${d('Voltagem', i.compat.voltagem)}${d('Detalhe', i.compat.detalhe)}</dl>
      <p class="lembrete">Seu carro: Fusca 1968, motor 1300 a ar, 12 V, rodas 5x205. A ficha acima combina com ele?</p><button class="comprar" data-a="por:${i.id}">Adicionar ao carrinho · ${reais(i.price)}</button></article>`;
  }
  private listaLoja(): void {
    const v = this.dlg.querySelector('.vitrine'); if (!v) return;
    const n = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), q = n(this.busca).split(/\s+/).filter(Boolean);
    const l = DADOS.catalog.filter((i) => (!this.categoria || i.category === this.categoria) && (!this.sub || i.sub === this.sub) && q.every((w) => n([i.name, i.category, i.sub, i.desc, ...i.specs, ...Object.values(i.compat)].join(' ')).includes(w)));
    if (this.ordem) l.sort((a, b) => (this.ordem === 'asc' ? a.price - b.price : b.price - a.price));
    v.innerHTML = l.map((i) => `<article>${this.foto(i.id)}<small>${esc(i.category)} · ${esc(i.sub)}</small><h3>${esc(i.name)}</h3><b class="preco">${reais(i.price)}</b><div><button class="ver" data-a="ficha:${i.id}" aria-label="Ver ficha de ${esc(i.name)}">Ver ficha</button><button class="por" data-a="por:${i.id}" aria-label="Adicionar ${esc(i.name)} ao carrinho">+ Carrinho</button></div></article>`).join('') || '<p class="vazio">Nada encontrado. Tente outra palavra ou limpe os filtros. Peça de Fusca tem nome próprio: platinado, dínamo, bucha do varão.</p>';
  }

  // ---------- caderno / ordem de serviço ----------
  private hCaderno(): string {
    const t = estado.trabalho, os = this.abaCaderno === 'os' && t;
    const abas = `<nav class="abas"><button data-a="aba:os" ${os ? 'aria-current="true"' : ''} ${t ? '' : 'disabled'}>Ordem de serviço</button><button data-a="aba:notas" ${os ? '' : 'aria-current="true"'}>Aprendizados</button></nav>`;
    return `${this.topo('Caderno', abas)}<div class="folha" data-rola>${os ? this.hOS() : this.hNotas()}</div>`;
  }
  private hOS(): string {
    const t = estado.trabalho!, o = t.os, nomeE = (e: Estacao) => DADOS.stations.find((s) => s.id === e)!.short;
    const investiga = t.fase === 'investigar', pode = investiga && estado.podeDiagnosticar();
    const cab = `<table class="cab"><tr><th>Cliente</th><td>${esc(o.cliente.nome)}</td><th>Serviço</th><td>${esc(o.titulo)}</td></tr><tr><th>Queixa</th><td colspan="3">${esc(o.sintoma)}</td></tr></table>`;
    if (['chegando', 'relato'].includes(t.fase)) return `${cab}<p>Ouça o cliente antes de abrir o carro.</p>`;
    const testes = `<h3>Testes <small>${t.feitos.length} feitos, mínimo ${o.minTestes}</small></h3><ul class="lista">${o.testes.map((x) => { const f = t.feitos.includes(x.id); return `<li class="${f ? 'ok' : ''}"><div><b>${esc(x.nome)}</b>${f ? `<p>${esc(x.resultado)}</p>` : `<small>${nomeE(x.estacao)} · ${esc(x.ferramenta)}</small>`}</div>${investiga && !f ? `<button data-a="ver:${x.id}">Ir</button>` : ''}</li>`; }).join('')}</ul>`;
    const diag = investiga
      ? `<h3>Qual é a causa?</h3>${this.recado ? `<p class="recado" role="alert">${esc(this.recado)}</p>` : ''}${pode && !pode.ok ? `<p>${esc(pode.texto)}</p>` : `<div class="hipoteses">${o.hipoteses.map((h) => { const d = t.descartadas.includes(h.id); return `<button data-n data-a="diag:${h.id}" ${d ? 'disabled' : ''}>${esc(h.nome)}${d ? '<em>Descartada</em>' : ''}</button>`; }).join('')}</div>`}<button class="discreto" data-a="dica">Pedir uma dica (−3 pontos)</button>`
      : `<h3>Diagnóstico</h3>${this.recado ? `<p class="recado bom">${esc(this.recado)}</p>` : ''}<p class="causa">${esc(o.hipoteses.find((h) => h.certa)!.nome)}</p><h3>Reparo</h3><ol class="lista">${o.passos.map((p, i) => `<li class="${i < t.passo ? 'ok' : i === t.passo && t.fase === 'reparo' ? 'vez' : ''}"><div><b>${esc(p.nome)}</b><small>${nomeE(p.estacao)}${p.pecas.length ? ` · peça: ${p.pecas.map((d) => esc(d.nome)).join(', ')}` : ''}</small></div>${i === t.passo && t.fase === 'reparo' ? `<button data-a="ir:${p.estacao}">Ir</button>` : ''}</li>`).join('')}</ol>`;
    return `${cab}${investiga ? testes + diag : diag + testes}<p class="seguranca"><b>Segurança</b> ${esc(o.seguranca)}</p>`;
  }
  private hNotas(): string {
    const P = estado.progresso, ps = (P.provadas ?? []).filter((id) => item(id));
    if (!P.caderno.length && !ps.length) return '<p>Cada serviço entregue vira uma página aqui, com o que conferir no seu Fusca de verdade.</p>';
    // Serviços do mesmo assunto viram uma página só, e o que se repete em todos fica num cartão à parte.
    const paginas = new Map<string, { area: string; titulo: string; pontos: Set<string>; fazer: Set<string>; seguranca: Set<string> }>(), vezes = new Map<string, number>();
    for (const n of P.caderno) {
      const k = n.titulo.indexOf(': '), area = k > 0 ? n.titulo.slice(0, k) : 'Oficina', bruto = (k > 0 ? n.titulo.slice(k + 2) : n.titulo).replace(/^Primeiros cuidados: /, ''), titulo = bruto[0].toUpperCase() + bruto.slice(1);
      const g = paginas.get(n.titulo) ?? { area, titulo, pontos: new Set<string>(), fazer: new Set<string>(), seguranca: new Set<string>() };
      n.pontos.forEach((x) => g.pontos.add(x)); n.checklist.forEach((x) => g.fazer.add(x)); g.seguranca.add(n.seguranca); paginas.set(n.titulo, g);
    }
    for (const g of paginas.values()) for (const x of g.fazer) vezes.set(x, (vezes.get(x) ?? 0) + 1);
    const geral = [...vezes].filter(([, n]) => n > 1).map(([x]) => x), marca = (x: string) => `<label class="check"><input type="checkbox" data-check="${esc(x)}" ${P.checklist[x] ? 'checked' : ''}><span>${esc(x)}</span></label>`;
    const areas = [...new Set([...paginas.values()].map((g) => g.area))];
    const sempre = geral.length ? `<section class="cartao sempre"><h3>Antes de qualquer serviço no seu Fusca</h3>${geral.map(marca).join('')}</section>` : '';
    const notas = areas.map((a) => `<section class="area"><h3>${esc(a)}</h3>${[...paginas.values()].filter((g) => g.area === a).map((g) => {
      const f = [...g.fazer].filter((x) => !geral.includes(x));
      return `<details class="pagina"><summary>${esc(g.titulo)}</summary><div><h4>O que lembrar</h4><ul>${[...g.pontos].map((x) => `<li>${esc(x)}</li>`).join('')}</ul>${f.length ? `<h4>Para fazer no seu Fusca</h4>${f.map(marca).join('')}` : ''}<p class="seguranca"><b>Segurança</b> ${[...g.seguranca].map(esc).join(' ')}</p></div></details>`;
    }).join('')}</section>`).join('');
    const testes = ps.length ? `<section class="area"><h3>Como testar cada peça</h3>${ps.map((id) => `<details class="pagina"><summary>${esc(item(id)!.name)}</summary><div><ol class="provas">${provasDe(id).map((e) => `<li><p><b>${NOME_FERRAMENTA[e.f]}.</b> ${esc(e.faz)}</p><p class="bom"><b>Boa</b> ${esc(e.bom)}</p><p class="ruim"><b>Ruim</b> ${esc(e.ruim)}</p></li>`).join('')}</ol></div></details>`).join('')}</section>` : '';
    return `<p>${P.caderno.length} ${P.caderno.length === 1 ? 'serviço anotado' : 'serviços anotados'} e ${ps.length} ${ps.length === 1 ? 'peça testada' : 'peças testadas'} na bancada. Toque num título para abrir.</p>${sempre}${notas}${testes}`;
  }

  // ---------- quadro, resultado, menu ----------
  /** Missão escolhida para rejogar com outro cliente no box: espera a confirmação. */
  private troca = '';
  private hQuadro(): string {
    const p = estado.progresso, t = estado.trabalho, prox = estado.proximaCampanha(), atos = [...new Set(DADOS.campaign.map((m) => m.act))], pode = !!t && !['chegando', 'saindo'].includes(t.fase);
    return `${this.topo('Quadro de missões')}<div class="folha" data-rola>
      ${t ? `<div class="cartao destaque"><h3>${esc(t.os.titulo)}</h3><p>Cliente: ${esc(t.os.cliente.nome)}. ${esc(t.os.sintoma)}</p><p>Termine esta OS para chamar outro cliente, ou rejogue um serviço já feito na lista.</p>${pode ? (this.troca === 'atual' ? '<p><b>Recomeçar do zero? O que já foi feito neste carro se perde.</b></p><button class="forte" data-a="recomecar:sim">Sim, recomeçar</button><button data-a="trocar:">Não</button>' : '<button data-a="trocar:atual">Recomeçar este serviço</button>') : ''}</div>` : `<div class="cartao destaque">${prox ? `<h3>${esc(prox.title)}</h3><p>${esc(prox.clientName)}. ${esc(prox.concept)}.</p><button class="forte" autofocus data-a="campanha:${prox.id}">Chamar cliente</button>` : '<h3>Campanha completa</h3><p>Os 48 serviços foram entregues.</p>'}<button data-a="avulsa">Missão aleatória</button></div>`}
      ${atos.map((a) => { const ms = DADOS.campaign.filter((m) => m.act === a), f = ms.filter((m) => p.campanha.includes(m.id)).length; return `<details ${ms.includes(prox!) ? 'open' : ''}><summary>${esc(a)} <small>${f}/${ms.length}</small></summary><ul class="lista">${ms.map((m) => { const lib = estado.liberada(m), ok = p.campanha.includes(m.id); return `<li class="${ok ? 'ok' : lib ? 'vez' : 'trancada'}"><div><b>${esc(m.title)}</b><small>${this.troca === m.id ? `Dispensar ${esc(t?.os.cliente.nome ?? '')} e perder o serviço em andamento?` : esc(m.concept)}</small></div>${ok ? estrelas(p.estrelas[m.id] ?? 1) : ''}${lib && !t ? `<button data-a="campanha:${m.id}">${ok ? 'Rejogar' : 'Chamar'}</button>` : ok && pode ? (this.troca === m.id ? `<button class="forte" data-a="campanha:${m.id}">Sim</button><button data-a="trocar:">Não</button>` : `<button data-a="trocar:${m.id}">Rejogar</button>`) : lib ? '' : '<small>Trancada</small>'}</li>`; }).join('')}</ul></details>`; }).join('')}</div>`;
  }
  private hResultado(): string {
    const r = this.res!, o = r.os, n = nivel(estado.progresso.xp), camp = DADOS.campaign.find((m) => m.id === o.campanhaId);
    const prox = estado.proximaCampanha(), falta = r.estrelas === 3 ? `Nota ${r.nota} e serviço em ${r.tempo} min (meta: ${r.meta} min): 3 estrelas.` : r.nota >= 90 ? `A nota foi ótima, ${r.nota}. Ficou em 2 estrelas pelo tempo: levou ${r.tempo} min e a terceira pedia até ${r.meta} min. Vá direto aos testes ligados ao sintoma e corra entre os lugares.` : r.estrelas === 2 ? `Foram 2 estrelas porque a nota ficou em ${r.nota}. Com 90 ou mais, dentro do tempo, são 3.` : `Foi 1 estrela porque a nota ficou em ${r.nota}. Com 70 são 2 e com 90 são 3.`;
    return `<div class="folha resultado" data-rola><div class="carimbo">Entregue</div><p class="concluida">Missão concluída</p><h2>${esc(o.titulo)}</h2>${estrelas(r.estrelas)}
      <section class="analise"><h3>Como saiu a nota</h3><p>${falta}</p><table><tr><td>Serviço completo</td><td>100</td></tr>${r.descontos.map((d) => `<tr><td>${esc(d.motivo)}<small>${esc(d.dica)}</small></td><td>−${d.pontos}</td></tr>`).join('')}<tr class="soma"><td>${r.descontos.length ? 'Nota final' : 'Nenhum ponto perdido'}</td><td>${r.nota}</td></tr></table></section>
      <p>${esc(o.sucesso)}</p>
      <dl class="contas"><dt>XP</dt><dd>+${r.xp}</dd><dt>Peças</dt><dd>${reais(r.gasto)}</dd><dt>Sobrou no caixa</dt><dd>${reais(r.lucro)}</dd><dt>Tempo</dt><dd>${r.tempo} de ${o.prazo} min</dd></dl>
      ${r.subiuNivel ? `<p class="recado bom">Você subiu para o nível ${n.n}: ${n.nome}.</p>` : ''}${camp?.boss ? `<p class="recado bom">${esc(camp.boss.title)}. ${esc(camp.boss.rewardText)}</p>` : ''}
      <h3>O que fica deste serviço</h3><ul>${o.caderno.pontos.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div>
      <footer class="rodape">${prox ? '<button class="forte" autofocus data-n data-a="avancar">Próxima missão</button>' : ''}<button data-n data-a="refazer">Reiniciar missão</button><button data-n data-a="avulsa">Modo livre</button><button data-n data-a="titulo">Menu inicial</button></footer>`;
  }
  private hMenu(): string {
    return `${this.topo('Pausa')}<div class="menu"><button class="forte" autofocus data-a="fechar">Voltar ao jogo</button><button data-a="caderno">Caderno</button><button data-a="quadro">Quadro de missões</button><button data-a="controles">Controles</button><button data-a="som">Som: ${estado.progresso.som ? 'ligado' : 'desligado'}</button>${estado.trabalho ? '<button data-a="desistir">Dispensar este cliente</button>' : ''}<button data-a="titulo">Tela inicial</button></div>`;
  }
  private hControles(): string {
    const grupos: [string, [string[], string][]][] = [
      ['Na oficina', [[['W', 'A', 'S', 'D'], 'Andar (ou as setas)'], [['Shift'], 'Correr. Gasta fôlego'], [['Ctrl'], 'Andar devagar'], [['E'], 'Usar o que está perto'], [['Q'], 'Caderno'], [['M'], 'Quadro de missões'], [['Tab'], 'Ver o objetivo inteiro'], [['Esc'], 'Pausar ou voltar']]],
      ['Olhando o Fusca', [[['C'], 'Girar a chave'], [['Espaço'], 'Acelerar (segure)'], [['←', '→'], 'Seta'], [['↑', '↓'], 'Lanterna e farol'], [['L'], 'Limpador'], [['X'], 'Pisca-alerta'], [['B'], 'Buzina'], [['G'], 'Borrifador'], [['T'], 'Tampa da frente']]],
      ['Conversas e escolhas', [[['Espaço'], 'Continuar'], [['1', '9'], 'Escolher uma opção']]],
      ['Mouse ou toque', [[[], 'Clique no chão para andar até lá.'], [[], 'Clique numa peça para examinar.'], [[], 'Na bancada, arraste a ferramenta até a peça.'], [[], 'No celular, use o direcional e o botão de ação.']]],
    ];
    return `<header class="topo"><h2>Controles</h2><button class="fecha" autofocus data-a="menu">Voltar</button></header><div class="controles-corpo" data-rola>${grupos.map(([nome, l]) => `<section><h3>${nome}</h3><ul>${l.map(([ks, v]) => `<li>${ks.length ? `<span class="tecs">${ks.map((k) => `<kbd>${k}</kbd>`).join(ks[0] === '1' ? ' a ' : '')}</span>` : ''}<span>${v}</span></li>`).join('')}</ul></section>`).join('')}
      <details class="creditos"><summary>Créditos dos sons</summary><p>Som do motor: gravação de um Fusca 1984 por Dušan Oblak, Museu Técnico da Eslovênia, projeto Work With Sounds (CC BY 4.0), cortada e nivelada para o jogo. Os outros sons gravados são de domínio público (CC0).</p></details></div>`;
  }

  // ---------- ações ----------
  private acao(a: string, v: string): void {
    if (this.travado && !this.tela) return;
    const T = estado.trabalho;
    this.recadoBom = false;
    switch (a) {
      case 'tampa': carro.tampa = !carro.tampa; som.tampa(carro.tampa); this.dizer(carro.tampa ? 'Tampa aberta: estepe na frente, tanque com o bocal atrás e o fluido de freio ao lado. O motor fica lá na traseira.' : 'Tampa fechada.'); $('[data-a="tampa:"]', this.dlg)?.setAttribute('aria-pressed', String(carro.tampa)); return;
      case 'roda': { const de = Object.keys(NOME_RODA).indexOf(this.roda), para = Object.keys(NOME_RODA).indexOf(v); if (de === para) return; this.roda = v as Qual; this.peca = ''; this.visor = null; som.clique(); this.obs = `${NOME_RODA[this.roda][1]}: ${TEXTO_RODA[this.estadoDaRoda()]}`; this.pintar(); $('.desenho', this.dlg).classList.add(para > de ? 'vem-dir' : 'vem-esq'); return; }
      case 'medir': {
        const psi = estado.medirPneu(this.roda), alvo = alvoPsi(this.roda); som.ar(0.35); this.recado = '';
        const x = T!.fase === 'investigar' ? T!.os.testes.find((k) => rodasDoTeste(k).length && !T!.feitos.includes(k.id) && !estado.faltaMedir(k).length) : undefined;
        this.obs = `${NOME_RODA[this.roda][1]}: ${psi} psi. ${psi < alvo - 1 ? 'Abaixo do alvo.' : psi > alvo + 1 ? 'Acima do alvo.' : 'No alvo.'}`;
        this.visor = { titulo: NOME_RODA[this.roda][1], texto: '', leitura: { value: psi, unit: 'psi', decimals: 0 }, de: 0, esperado: `Alvo com pneu frio: ${alvo} psi`, ok: Math.abs(psi - alvo) <= 1 };
        if (x && estado.testar(x.id).ok) { this.peca = 'pneu'; x.chave ? som.pista() : som.ferramenta(); }
        this.pintar(); return;
      }
      case 'calibrar': {
        const de = estado.pneus().psi[this.roda], r = estado.calibrarPneu(this.roda), alvo = alvoPsi(this.roda);
        if (!r.ok) { this.recado = r.texto; som.erro(); this.pintar(); return; }
        som.ar(0.8); this.recado = ''; this.obs = r.texto; this.peca = 'pneu';
        if (!estado.faltaCalibrar(estado.passoAtual()!).length) { this.acao('passo', ''); return; }
        this.visor = { titulo: NOME_RODA[this.roda][1], texto: '', leitura: { value: alvo, unit: 'psi', decimals: 0 }, de, esperado: `Alvo com pneu frio: ${alvo} psi`, ok: true };
        this.pintar(); return;
      }
      case 'borrifador': som.clique(); this.borrifador = !this.borrifador; this.obs = this.borrifador ? 'Borrifador na mão. Clique no para-brisa para molhar.' : ''; this.pintar(); return;
      case 'pular': this.pular(); return;
      case 'agir': this.aoInteragir(); return;
      case 'falar': this.avancarFala(); return;
      case 'fechar': som.clique(); this.fechar(); return;
      case 'menu': this.abrir('menu'); return;
      case 'titulo': estado.lido(); this.titulo(); return;
      case 'controles': this.abrir('controles'); return;
      case 'quadro': this.quadro(); return;
      case 'caderno': this.caderno(); return;
      case 'som': estado.progresso.som = !estado.progresso.som; if (!estado.progresso.som) som.motor(false); estado.mudou(); som.clique(); this.pintar(); return;
      case 'campanha': { const m = DADOS.campaign.find((x) => x.id === v)!; this.fechar(); if (T) estado.desistir(); estado.iniciarCampanha(m); return; }
      case 'trocar': this.troca = v; som.clique(); this.pintar(); return;
      case 'recomecar': { const o = T!.os; this.fechar(); estado.desistir(); estado.iniciar({ ...o }); return; }
      case 'avulsa': this.fechar(); estado.iniciarAvulsa(); return;
      case 'desistir': this.fechar(); estado.desistir(); this.aviso('Cliente dispensado. O box está livre.'); return;
      case 'aba': this.abaCaderno = v as 'os' | 'notas'; this.pintar(); return;
      case 'ficha': { const volta = this.ficha; this.ficha = v; this.recado = ''; som.clique(); this.pintar(); if (v) $('.site', this.dlg).scrollTop = 0; ($(v ? '.produto button' : `[data-a="ficha:${volta}"]`, this.dlg) as HTMLElement | null)?.focus(); return; }
      case 'cat': this.recado = ''; this.categoria = v; this.sub = ''; som.clique(); this.pintar(); return;
      case 'sub': this.recado = ''; this.sub = v; som.clique(); this.pintar(); return;
      case 'carrinho': this.recado = ''; this.verCarrinho = !this.verCarrinho; som.clique(); this.pintar(); if (this.verCarrinho) $('.site', this.dlg).scrollTop = 0; return;
      case 'por': this.carrinho.push(v); this.recado = `${item(v)!.name} no carrinho.`; this.recadoBom = true; som.clique(); this.pintar(); return;
      case 'tirar': this.carrinho.splice(Number(v), 1); this.recado = ''; som.clique(); this.pintar(); return;
      case 'pedido': {
        const n = this.carrinho.length; let r = { ok: false, texto: '' };
        for (const id of this.carrinho) { r = estado.comprar(id); if (!r.ok) break; }
        this.recadoBom = r.ok; this.recado = r.ok && n > 1 ? `Pedido fechado: ${n} peças a caminho. A caixa chega na porta.` : r.texto;
        if (r.ok) { som.dinheiro(); this.carrinho = []; this.verCarrinho = false; this.ficha = ''; } else som.erro();
        this.pintar(); $('.site', this.dlg).scrollTop = 0; return;
      }
      case 'ver': { const x = T!.os.testes.find((k) => k.id === v)!; som.clique(); this.recado = ''; this.estacao(x.estacao); if (this.tela === 'estacao') { this.peca = x.peca; this.pintar(); } return; }
      case 'ir': som.clique(); this.recado = ''; if (T) this.estacao(v as Estacao); return;
      case 'cmd': { const [q, x] = v.split(':'); this.comando(q, x); return; }
      case 'peca': som.clique();
        // Clicar de novo na alavanca ou no botão já mexe nele.
        if (this.peca === v) {
          const c = carro.comandos;
          if (v === 'chaveSeta') this.comando('seta', c.seta === 'off' ? 'esq' : c.seta === 'esq' ? 'dir' : 'off');
          if (v === 'chaveLimpador') this.comando('limpador', String((c.limpador + 1) % 3));
          if (v === 'alertaBtn') this.comando('alerta', c.alerta ? '0' : '1');
        }
        if (v === 'tanque' && !carro.tampa) { carro.tampa = true; som.tampa(true); }
        this.peca = v; this.recado = ''; this.visor = this.visorDe(v); this.puxou = 0; if (v === 'varetaOleo') this.puxarVareta(); this.pintar(); return;
      case 'chave': {
        const antes = T!.chave, r = estado.girarChave(v as EstadoChave);
        this.recado = r.ok ? '' : r.texto; som.chave();
        if (v === 'running') natural.girou(this.est);
        if (v === 'running' && antes !== 'running') { if (r.ok) som.arranque(true); else if (r.texto.startsWith('Tec')) som.tec(); else som.arranque(false); }
        this.pintar(); return;
      }
      case 'testar': {
        const x = T!.os.testes.find((k) => k.id === v)!, r = estado.testar(v);
        if (!r.ok) { this.recado = r.texto; som.erro(); } else { this.recado = ''; this.visor = this.visorTeste(x, 0); x.chave ? som.pista() : som.ferramenta(); if (this.encena(cenaDoTeste(x))) return; }
        this.pintar(); return;
      }
      case 'passo': {
        const p = estado.passoAtual()!, r = estado.executarPasso();
        if (!r.ok) { this.recado = r.texto; this.visor = null; som.erro(); this.pintar(); return; }
        som.ferramenta(); this.recado = '';
        this.visor = { titulo: p.leituraTexto ?? `Feito: ${p.nome}`, texto: '', leitura: p.leitura, de: p.leituraDe ?? 0, esperado: p.esperado, ok: true };
        const n = estado.passoAtual();
        this.peca = n?.estacao === this.est ? n.peca : ''; this.puxou = 0;
        if (this.encena(cenaDoPasso(p))) return;
        this.pintar(); return;
      }
      case 'final': {
        const trava = estado.travaDoTeste(), pronto = () => { const r = estado.testeFinal(); som.certo(); this.aviso(r.texto); };
        if (trava) { this.recado = trava.texto; som.erro(); this.pintar(); return; }
        this.fechar(); if (temVolta(T!.os)) this.aoTestarNaRua(pronto); else pronto();
        return;
      }
      case 'prova': {
        som.clique(); this.recado = ''; this.visor = null;
        if (!v) { this.prova = null; this.pintar(); return; }
        const uid = Number(v), p = T!.pecas.find((x) => x.uid === uid)!;
        // Peça que não serve nem chega ao teste: a etiqueta já entrega.
        if (!estado.serve(uid)) { this.recado = estado.conferir(uid).texto; som.erro(); this.pintar(); return; }
        const es = provasDe(p.itemId), acabou = p.local !== 'testada' && (p.reprovada || (p.etapa ?? 0) >= es.length), i = p.local === 'testada' ? 0 : p.reprovada ? ondePega(es) : Math.min(p.etapa ?? 0, es.length - 1);
        som.caixa(); this.modo = 'off'; this.prova = { uid, i, feito: acabou, boa: !p.reprovada, mesa: this.novaMesa(uid, i) };
        if (acabou) { this.prova.mesa.feito = true; this.prova.mesa.boa = this.prova.boa; this.leituraDaProva(); }
        this.pintar(); $('.prova .forte', this.dlg)?.focus(); return;
      }
      case 'provar': this.prova!.mesa.demonstrar(); return;
      case 'proxima': { const pr = this.prova!; pr.i++; pr.feito = false; pr.boa = true; pr.mesa = this.novaMesa(pr.uid, pr.i); this.visor = null; som.clique(); this.pintar(); $('.prova .forte', this.dlg)?.focus(); return; }
      case 'guardar': { const r = estado.conferir(this.prova!.uid); this.prova = null; this.visor = null; this.recado = r.texto; this.recadoBom = r.ok; r.ok ? som.certo() : som.erro(); this.pintar(); return; }
      case 'avancar': { const m = estado.proximaCampanha(); this.fechar(); if (m) estado.iniciarCampanha(m); return; }
      case 'refazer': { const o = this.res!.os; this.fechar(); estado.refazer(o); return; }
      case 'pegar': estado.mover('testada', 'maos'); som.caixa(); this.fechar(); this.aviso('Peça nas mãos. Leve até o Fusca.'); return;
      case 'diag': { const r = estado.diagnosticar(v); this.recado = r.texto; r.ok ? som.certo() : som.erro(); this.pintar(); $('[data-rola]', this.dlg).scrollTop = r.ok ? 0 : $('[data-rola]', this.dlg).scrollTop; return; }
      case 'dica': this.recado = estado.dica(); this.pintar(); return;
    }
  }
  private visorTeste(x: Teste, de?: number) { return { titulo: x.leituraTexto, texto: '', leitura: x.leitura, de, pontas: x.pontas, esperado: x.esperado, ok: !x.chave }; }
  private visorDe(peca: string) {
    const t = estado.trabalho, x = t?.os.testes.find((k) => k.peca === peca && t.feitos.includes(k.id));
    return x ? this.visorTeste(x, x.leitura?.value) : null;
  }
}
export const ui = new Interface();
