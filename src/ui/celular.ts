import { icone, type Icone } from '../art/icones';
import { clima } from '../core/clima';
import { estado } from '../core/estado';
import { som } from '../core/som';
import { GRAUS } from '../data/afinidade';
import { DE_NOVO, DORMINDO, LIGACOES, NAO_ATENDEU, OCUPADO } from '../data/celular';
import { MENSAGENS } from '../data/golpes';
import { PASSEIOS } from '../data/passeios';
import type { No } from '../data/praca';
import { FIM_NAMORO, JUNTOS, ROMANCE } from '../data/romance';
import type { Lente } from '../scenes/fotografar';
// O aparelho do jogador: tela de início, ligações, agenda e câmera. Foto68, Copa e conquistas vêm prontas do `ui`.
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const sorteia = <T>(l: readonly T[]): T => l[Math.floor(Math.random() * l.length)];
export type App = 'inicio' | 'mensagens' | 'ligar' | 'chamada' | 'agenda' | 'foto' | 'copa' | 'conquistas' | 'revelar' | 'casa' | 'ferramentas' | 'roupas' | 'pet';
type Marca = 'foto' | 'copa' | 'casa' | 'ferramentas' | 'roupas' | 'pet';
export interface Base { dlg: HTMLDialogElement; raiz: HTMLElement; pintar(): void; abrir(): void; fechar(): void; aviso(t: string): void; rosto(nome: string): string; /** Último retorno de uma ação, para mostrar na conversa. */ recado(): string; logo(k: Marca): string; /** Prepara o aplicativo antes de abrir. */ entrar(a: App): void; telas: { casa(): string; ferramentas(): string; roupas(): string; pet(): string; foto(): string; copa(): string; conquistas(): string } }
interface Retrato { url: string; tela: HTMLCanvasElement; /** Volta para onde a foto foi tirada. */ volta?: () => void }
interface Chamada { nome: string; toca: boolean; falas: string[]; i: number; ops: { t: string; f: () => void }[]; fim: boolean; /** O que já foi dito nesta ligação. */ log?: string[]; /** Alguém ligou para cá: o que fazer se ouvir tudo ou se desligar antes. */ veio?: { fim(): void; corta(): void } }
export class Celular {
  app: App = 'inicio'; private ch: Chamada | null = null; private foto: Retrato | null = null; private salvou = false; private recado = ''; private bom = false; private toque = 0;
  constructor(private b: Base) { b.raiz.insertAdjacentHTML('beforeend', HTML_CAMERA); this.ligarCamera(); }
  inicio(): void { this.app = 'inicio'; this.recado = ''; }
  html(): string {
    const h = Math.floor(clima.hora), m = Math.floor((clima.hora % 1) * 6) * 10, corpo = { inicio: () => this.hInicio(), ligar: () => this.hLigar(), mensagens: () => this.hMensagens(), chamada: () => this.hChamada(), agenda: () => this.hAgenda(), revelar: () => this.hRevelar(), ...this.b.telas }[this.app]();
    return `<div class="aparelho"><header class="barra-fone"><b>${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}</b><span>${clima.chove ? 'Chuva' : clima.periodo === 'noite' ? 'Noite limpa' : 'Tempo bom'}</span></header><div class="tela-fone app-${this.app}">${corpo}</div><nav class="base-fone">${this.app === 'inicio' ? '' : '<button data-a="fone:voltar">Voltar</button>'}<button data-a="fechar">Guardar o celular</button></nav></div>`;
  }
  /** Depois de pintar: ícones e a foto revelada. */
  pronto(): void {
    this.b.dlg.querySelectorAll<HTMLElement>('.aparelho [data-ic]').forEach((x) => { const c = icone(x.dataset.ic as Icone, estado.perfil); c.setAttribute('aria-hidden', 'true'); x.prepend(c); });
    const q = this.b.dlg.querySelector('.conversa-fone'); if (q) q.scrollTop = q.scrollHeight;
  }
  private hInicio(): string {
    const a = (k: string, ic: string, n: string, marca = '') => `<button data-a="fone:${k}">${ic}<span>${n}</span>${marca ? `<em>${marca}</em>` : ''}</button>`, i = (k: Icone) => `<i class="app-ic" data-ic="${k}"></i>`, l = (k: Marca) => `<i class="app-ic">${this.b.logo(k)}</i>`, P = estado.progresso;
    return `<div class="inicio-fone"><p class="hora-fone">${esc(clima.nome)}</p><div class="apps">${a('ligar', i('ligar'), 'Ligações')}${a('mensagens', i('mensagem'), 'Mensagens', P.msgs?.some((m) => !m.fim) ? '1' : '')}${a('camera', i('camera'), 'Câmera')}${a('foto', l('foto'), 'Foto68')}${a('copa', l('copa'), 'Copa Besouro', P.convidado && !estado.copaInscrito ? '1' : '')}${a('agenda', i('agenda'), 'Agenda', P.marcado ? '1' : '')}${a('conquistas', i('trofeu'), 'Conquistas')}${a('casa', l('casa'), 'Casas Baianas')}${a('ferramentas', l('ferramentas'), 'Athena Soluções')}${a('roupas', l('roupas'), 'Chein')}${estado.cao === 'casa' ? a('pet', l('pet'), 'Pedigree') : ''}</div></div>`;
  }
  private hLigar(): string {
    const P = estado.progresso, r = P.romance;
    return `<div class="lista-fone" data-rola><h2>Ligações</h2><p>Quem gosta mais de você atende mais. A primeira conversa depois de cada carro entregue aproxima vocês.</p><ul>${estado.contatos().map((n) => `<li>${this.b.rosto(n)}<div><b>${esc(n)}</b><small>${r?.com === n && r.namoro ? 'Seu amor' : esc(GRAUS[estado.grau(n)].nome)}</small></div><button data-a="fone:discar:${esc(n)}">Ligar</button></li>`).join('')}</ul></div>`;
  }
  private hChamada(): string {
    const c = this.ch!, ditas = c.falas.slice(0, c.i + 1), ultima = c.i >= c.falas.length - 1, bolha = (t: string) => { const eu = t.startsWith('> '); return `<p class="balao ${eu ? 'meu' : t.startsWith('(') ? 'narra' : ''}">${esc(eu ? t.slice(2) : t)}</p>`; };
    return `<div class="chamada"><div class="quem-liga ${c.toca ? 'tocando' : ''}">${this.b.rosto(c.nome)}<h2>${esc(c.nome)}</h2><p role="status">${c.toca ? 'Chamando...' : c.fim && !c.ops.length ? 'Chamada encerrada' : 'Na linha'}</p></div><div class="conversa-fone" aria-live="polite">${[...(c.log ?? []), ...ditas].map(bolha).join('')}</div><div class="ops-fone">${c.toca ? '' : !ultima ? '<button class="forte" autofocus data-n data-a="fone:fala">Continuar</button>' : c.ops.map((o, i) => `<button data-a="fone:op:${i}">${esc(o.t)}</button>`).join('')}<button class="desliga" data-a="fone:desligar">${c.fim && ultima && !c.ops.length ? 'Fechar' : 'Desligar'}</button></div></div>`;
  }
  /** Conversas do aparelho. A mais nova fica embaixo, como num celular de verdade. */
  private hMensagens(): string {
    const l = estado.progresso.msgs ?? [], nova = l.find((m) => !m.fim), aviso = this.b.recado();
    return `<div class="chamada conversas"><h2>Mensagens</h2><div class="conversa-fone">${l.length ? l.map((x) => { const m = MENSAGENS[x.id]; return m ? `<div class="de-quem">${this.b.rosto(m.de)}<b>@${esc(m.de)}</b></div><p class="balao">${esc(m.texto)}<br><span class="link-falso">${esc(m.link)}</span></p>${x.fim ? `<p class="balao meu">${x.fim === 'clicou' ? 'Você abriu o link.' : 'Você ignorou e bloqueou.'}</p>` : ''}` : ''; }).join('') : '<p class="balao narra">Nenhuma mensagem ainda.</p>'}${aviso ? `<p class="balao narra" role="status">${esc(aviso)}</p>` : ''}</div>${nova ? '<div class="ops-fone"><button data-a="golpe:clicar">Abrir o link</button><button data-a="golpe:ignorar">Ignorar e bloquear</button></div>' : ''}</div>`;
  }
  private hAgenda(): string {
    const P = estado.progresso, m = P.marcado, v = P.passeio, quando = m ? (m.pronto ? 'Está esperando você na praça, agora.' : m.armado ? `Vai aparecer na praça ${m.periodo === 'noite' ? 'à noite' : 'de dia'}, com tempo seco.` : `Vai aparecer na praça ${m.periodo === 'noite' ? 'na próxima noite' : 'no próximo dia'}, com tempo seco.`) : '';
    return `<div class="lista-fone" data-rola><h2>Agenda</h2><ul><li><div><b>Agora</b><small>${esc(estado.objetivo())}</small></div></li>${m ? `<li>${this.b.rosto(m.quem)}<div><b>${m.tipo === 'cafe' ? 'Café' : 'Passeio'} com ${esc(m.quem)}</b><small>${quando}</small></div><button data-a="fone:desmarcar">Desmarcar</button></li>` : '<li><div><b>Nenhum encontro marcado</b><small>Ligue para alguém e combine um café.</small></div></li>'}${v ? `<li><div><b>Seu Fusca está fora</b><small>${esc(PASSEIOS[v.id].nome)}. Volta em ${Math.max(1, Math.ceil(v.resta / 60))} min.</small></div></li>` : ''}</ul><p>A noite demora? Cochile no sofá da oficina.</p></div>`;
  }
  private hRevelar(): string {
    const f = this.foto!; return `<div class="lista-fone" data-rola><h2>Ficou boa?</h2><img class="retrato" src="${f.url}" alt="A foto que você tirou">${this.recado ? `<p class="recado ${this.bom ? 'bom' : ''}" role="status">${esc(this.recado)}</p>` : ''}<button class="forte" data-a="fone:salvar">${this.salvou ? 'Salvar de novo' : matchMedia('(pointer: coarse)').matches ? 'Salvar no meu aparelho' : 'Salvar no meu computador'}</button>${f.volta ? '<button data-a="fone:retomar">Voltar ao passeio</button>' : `<label>Legenda<input id="legenda-fone" maxlength="140" autocomplete="off" placeholder="Escreva a legenda"></label><button data-a="fone:postar">Publicar no Foto68</button><button data-a="fone:camera">Tirar outra</button>`}</div>`;
  }
  acao(v: string): void {
    const [a, ...r] = v.split(':'), x = r.join(':');
    if (a === 'voltar') { this.voltar(); return; }
    if (a === 'camera') { this.camera(); return; }
    if (a === 'discar') { this.discar(x); return; }
    if (a === 'fala') { const c = this.ch!; if (c.i < c.falas.length - 1) c.i++; som.fala(this.tom(c)); this.b.pintar(); return; }
    if (a === 'op') { const o = this.ch?.ops[Number(x)]; som.clique(); if (this.ch?.veio) { this.largar(); this.app = 'inicio'; this.b.fechar(); } o?.f(); return; }
    if (a === 'desligar') { if (this.ch?.veio) { this.encerrar(); return; } this.largar(); this.app = 'ligar'; som.clique(); this.b.pintar(); return; }
    if (a === 'desmarcar') { estado.desmarcar(); som.clique(); this.b.pintar(); return; }
    if (a === 'salvar') { this.salvar(); return; }
    if (a === 'postar') { const g = this.foto!.tela, k = Math.min(1, 360 / g.width), t = document.createElement('canvas'); t.width = Math.round(g.width * k); t.height = Math.round(g.height * k); t.getContext('2d')!.drawImage(g, 0, 0, t.width, t.height); const q = estado.postarFoto(t.toDataURL('image/jpeg', 0.8), (this.b.dlg.querySelector('#legenda-fone') as HTMLInputElement).value); som.certo(); this.b.aviso(q.texto); this.app = 'foto'; this.b.pintar(); return; }
    if (a === 'retomar') { this.foto?.volta?.(); return; }
    som.clique(); this.app = a as App; this.recado = ''; this.b.entrar(this.app); this.b.pintar();
  }
  /** Esc: volta uma tela; da primeira, guarda o aparelho. */
  voltar(): void {
    if (this.ch?.veio) { this.encerrar(); return; }
    if (this.app === 'inicio') { this.b.fechar(); return; } if (this.app === 'revelar' && this.foto?.volta) { this.foto.volta(); return; }
    this.largar(); this.app = this.app === 'chamada' ? 'ligar' : 'inicio'; this.recado = ''; this.b.pintar();
  }
  /** Ligação que chegou: o aparelho abre na conversa com quem ligou. */
  receber(nome: string, falas: string[], fim: () => void, corta: () => void, ops: Chamada['ops'] = []): void {
    this.largar(); this.ch = { nome, toca: false, falas, i: 0, ops, fim: true, veio: { fim, corta } }; this.app = 'chamada'; som.fala(this.tom(this.ch)); this.b.abrir();
  }
  private encerrar(): void { const c = this.ch!; this.largar(); this.app = 'inicio'; som.clique(); this.b.fechar(); if (c.i >= c.falas.length - 1 && !c.ops.length) c.veio!.fim(); else c.veio!.corta(); }
  /** O aparelho foi guardado por outro caminho: a ligação não pode ficar presa. */
  guardou(): void { const v = this.ch?.veio; this.largar(); v?.corta(); }
  largar(): void { window.clearTimeout(this.toque); this.ch = null; }
  // ---------- ligação ----------
  private tom(c: Chamada): number { return c.falas[c.i]?.startsWith('> ') ? 330 : c.falas[c.i]?.startsWith('(') ? 0 : 420; }
  private diz(falas: string[], ops: Chamada['ops'] = [], fim = false): void { const c = this.ch!; Object.assign(c, { log: [...(c.log ?? []), ...c.falas], falas, i: 0, ops, fim, toca: false }); if (this.tom(c)) som.fala(this.tom(c)); this.b.pintar(); }
  private discar(nome: string): void {
    this.largar(); this.ch = { nome, toca: true, falas: [], i: 0, ops: [], fim: false }; this.app = 'chamada'; this.b.pintar();
    let n = 0; const total = 1 + Math.floor(Math.random() * 2), bipe = () => { if (!this.ch?.toca || !this.b.dlg.open) return; if (n++ <= total) { som.chamando(); this.toque = window.setTimeout(bipe, 1500); return; } this.atendeu(nome); }; bipe();
  }
  private atendeu(nome: string): void {
    const r = estado.ligar(nome); if (r.como === 'nao') { som.desligou(); this.diz([`(${sorteia(NAO_ATENDEU)})`], [], true); return; }
    if (r.como !== 'atende') { this.diz(sorteia(r.como === 'dormindo' ? DORMINDO : OCUPADO), [], true); return; }
    if (!r.primeira) { this.diz([sorteia(DE_NOVO)], this.menu(nome)); return; }
    const vai = (n: No): void => this.diz(n.falas, n.ops ? n.ops.map((o) => ({ t: o.t, f: () => (o.vai ? vai(o.vai) : this.diz(['Até mais!'], [], true)) })) : this.menu(nome)); vai(LIGACOES[r.assunto]);
  }
  /** O que dá para combinar. O passeio a dois só aparece como convite: quem não quiser, não convida. */
  private menu(nome: string): Chamada['ops'] {
    const l: Chamada['ops'] = [], P = estado.progresso, r = P.romance, meu = r?.com === nome, cap = meu ? r!.cap : 0, quando = (p: string, ja?: boolean) => (ja ? 'Já estou indo para a praça!' : p === 'noite' ? 'Combinado. Te encontro na praça à noite.' : 'Combinado. Te encontro na praça de dia.');
    if (estado.podeMarcar(nome, 'cafe').ok) l.push({ t: 'Marcar um café na praça', f: () => { const m = estado.marcar(nome, 'cafe'); som.certo(); this.diz(['Um café? Só se for agora. Quer dizer, só se for na praça!', quando(m.periodo, m.armado && clima.periodo === m.periodo)], [], true); } });
    if (estado.podeMarcar(nome, 'passeio').ok) {
      const marca = (junto?: number) => () => { const m = estado.marcar(nome, 'passeio', junto); som.certo(); this.diz([junto === undefined ? ROMANCE[nome][Math.min(cap, 2)].aceita : `${JUNTOS[junto].nome}? Com você, sempre.`, quando(m.periodo, m.armado && clima.periodo === m.periodo)], [], true); };
      if (meu && r!.namoro) JUNTOS.forEach((j, i) => l.push({ t: `Passear: ${j.nome.toLowerCase()}`, f: marca(i) })); else l.push({ t: `Chamar para sair a dois: ${ROMANCE[nome][Math.min(cap, 2)].nome.toLowerCase()}`, f: marca() });
    }
    if (meu && r!.namoro) l.push({ t: 'Precisamos conversar sobre a gente', f: () => this.diz(['...Esse tom de voz. Fala.'], [{ t: 'Quero terminar o namoro', f: () => { estado.terminarNamoro(); this.diz(FIM_NAMORO, [], true); } }, { t: 'Era só saudade', f: () => this.diz(['Que susto! Não faz mais isso.'], this.menu(nome)) }]) });
    return l;
  }
  // ---------- câmera ----------
  aoAbrir: () => Lente | null = () => null; private lente: Lente | null = null; private forma = 0;
  get fotografando(): boolean { return !!this.lente; }
  private el(): HTMLElement { return this.b.raiz.querySelector<HTMLElement>('#camera')!; }
  private camera(): void { this.b.fechar(); this.lente = this.aoAbrir(); if (!this.lente) return; this.el().hidden = false; this.enquadrar(); this.el().querySelector<HTMLElement>('.dispara')!.focus(); }
  private enquadrar(): void {
    const [n, rz] = FORMAS[this.forma], q = this.el().querySelector<HTMLElement>('.quadro-cam')!, W = innerWidth - 24, H = innerHeight - 176, w = Math.floor(Math.min(W, H * rz, 1200)); q.style.width = `${w}px`; q.style.height = `${Math.floor(w / rz)}px`; this.el().querySelector('.forma')!.textContent = n;
  }
  private sair(): void { this.lente?.fim(); this.lente = null; this.el().hidden = true; }
  private ligarCamera(): void {
    const e = this.el(), dedos = new Map<number, [number, number]>(), dist = () => { const [a, b] = [...dedos.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
    e.addEventListener('pointerdown', (p) => { if ((p.target as HTMLElement).closest('button')) return; dedos.set(p.pointerId, [p.clientX, p.clientY]); e.setPointerCapture(p.pointerId); });
    e.addEventListener('pointermove', (p) => {
      const a = dedos.get(p.pointerId); if (!a || !this.lente) return; const antes = dedos.size === 2 ? dist() : 0; dedos.set(p.pointerId, [p.clientX, p.clientY]);
      if (dedos.size === 1) this.lente.mover(p.clientX - a[0], p.clientY - a[1]); else if (antes) this.lente.aproximar(dist() / antes);
    });
    for (const ev of ['pointerup', 'pointercancel'] as const) e.addEventListener(ev, (p) => dedos.delete(p.pointerId));
    e.addEventListener('wheel', (w) => { w.preventDefault(); this.lente?.aproximar(w.deltaY < 0 ? 1.12 : 1 / 1.12); }, { passive: false });
    e.addEventListener('click', (c) => { const a = (c.target as HTMLElement).closest<HTMLElement>('[data-cam]')?.dataset.cam; if (a) this.botao(a); });
    window.addEventListener('resize', () => { if (this.lente) this.enquadrar(); });
  }
  private botao(a: string): void {
    if (a === 'sair') { this.sair(); this.app = 'inicio'; this.b.abrir(); } else if (a === 'mais') this.lente?.aproximar(1.25); else if (a === 'menos') this.lente?.aproximar(0.8);
    else if (a === 'forma') { this.forma = (this.forma + 1) % FORMAS.length; this.enquadrar(); } else if (a === 'bate') void this.bater();
  }
  tecla(e: KeyboardEvent): void {
    const m: Record<string, [number, number]> = { KeyW: [0, 1], ArrowUp: [0, 1], KeyS: [0, -1], ArrowDown: [0, -1], KeyA: [1, 0], ArrowLeft: [1, 0], KeyD: [-1, 0], ArrowRight: [-1, 0] }, d = m[e.code];
    if (d) { e.preventDefault(); this.lente?.mover(d[0] * 28, d[1] * 28); return; }
    const b: Record<string, string> = { Escape: 'sair', Equal: 'mais', NumpadAdd: 'mais', Minus: 'menos', NumpadSubtract: 'menos', KeyF: 'forma' };
    if (b[e.code]) { e.preventDefault(); this.botao(b[e.code]); } else if (['Space', 'Enter'].includes(e.code) && !e.repeat && !(e.target as HTMLElement).closest?.('#camera button')) { e.preventDefault(); this.botao('bate'); }
  }
  private batendo = false;
  private async bater(): Promise<void> {
    if (!this.lente || this.batendo) return; this.batendo = true; const q = this.el().querySelector('.quadro-cam')!.getBoundingClientRect();
    try { const t = await this.lente.bater(Math.round(q.left), Math.round(q.top), Math.round(q.width), Math.round(q.height)); this.sair(); this.revelar(t); } catch { this.sair(); this.b.aviso('A foto não saiu. Tente de novo.'); } finally { this.batendo = false; }
  }
  /** Mostra a foto pronta. Serve para a câmera e para o passeio a dois. */
  revelar(tela: HTMLCanvasElement, volta?: () => void): void { som.foto(); estado.tirouFoto(); this.foto = { tela, url: tela.toDataURL('image/png'), volta }; this.salvou = false; this.recado = ''; this.app = 'revelar'; this.b.abrir(); }
  private salvar(): void {
    const d = new Date(), n = (x: number) => String(x).padStart(2, '0'), a = document.createElement('a'); a.href = this.foto!.url; a.download = `oficina-do-fusca-${d.getFullYear()}-${n(d.getMonth() + 1)}-${n(d.getDate())}-${n(d.getHours())}${n(d.getMinutes())}${n(d.getSeconds())}.png`; a.click();
    this.salvou = true; this.bom = true; this.recado = 'A foto foi para a pasta de downloads.'; som.certo(); const l = this.b.dlg.querySelector<HTMLInputElement>('#legenda-fone')?.value ?? ''; this.b.pintar(); const i = this.b.dlg.querySelector<HTMLInputElement>('#legenda-fone'); if (i) i.value = l;
  }
}
const FORMAS: [string, number][] = [['Deitada', 4 / 3], ['Quadrada', 1], ['Em pé', 3 / 4], ['Larga', 16 / 9]];
const HTML_CAMERA = `<section id="camera" hidden aria-label="Câmera do celular"><p>Arraste para escolher o lugar</p><div class="quadro-cam"><i></i><i></i></div><div class="botoes-cam"><button data-cam="sair">Voltar</button><button data-cam="menos" aria-label="Afastar">Afastar</button><button class="dispara" data-cam="bate" aria-label="Tirar a foto"></button><button data-cam="mais" aria-label="Aproximar">Aproximar</button><button class="forma" data-cam="forma" aria-label="Formato da foto">Deitada</button></div></section>`;
