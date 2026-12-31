import { desenharFusca, FUSCA } from '../art/fusca';
import { Pincel } from '../art/pincel';
import { pessoa, type Visual as Roupa } from '../art/personagens';
import { som } from '../core/som';
import { PANES, type Escolha, type Pane, type Papel, type Prova } from '../data/corrida';
// Corrida vista de lado. O Fusca olha para a esquerda, então a pista anda para a esquerda também.
export interface Largada { prova: Prova; papel: Papel; carro: HTMLCanvasElement; box: Roupa; /** Quem está no volante, se não for o jogador. */ piloto: string; /** Outra pessoa conserta por você. */ ajudante?: string; alivio: number; calmo?: boolean }
export interface Bandeirada { lugar: number; erros: number; panes: string[]; desistiu: boolean }
const W = 480, H = 180, KM = 3, VOLTA = 6400, EU_X = 262, TILE = 960, FAIXAS = 3, CAR = FUSCA.w;
const CORES = ['#c2272d', '#2c5f86', '#e0a838', '#5c7f5a', '#8e44ad'];
export const HTML_CORRIDA = `<div class="volta viagem"><canvas width="${W}" height="${H}" role="img" aria-label="Corrida de Fuscas"></canvas><div class="legenda"><b class="kmh"></b><p role="status"></p><b class="trancos"></b></div><div class="comandos-g"></div></div>`;

function pista(p: Prova): { longe: HTMLCanvasElement; perto: HTMLCanvasElement } {
  const l = new Pincel(TILE, H), n = new Pincel(TILE, H), esc = (c: string): string => c;
  for (let i = 0; i < 6; i++) l.ret(i < 3 ? p.ceu[0] : p.ceu[1], 0, i * 17, TILE, 18); if (p.escuro > 0.3) for (let i = 0; i < 70; i++) l.ret('#c9d2f0', (i * 137) % TILE, (i * 41) % 60, 1, 1);
  for (let i = 0; i < 12; i++) l.circ(p.mata, i * 84 + 10, 104, 60, 22 + (i * 11) % 24);
  // Arquibancada com torcida, faixas e muro de pneus
  for (let k = 0; k < 3; k++) { const x = k * 320 + 14; n.ret('#6e4a35', x, 42, 190, 4).ret('#c2272d', x - 6, 34, 202, 8).ret('#f2f1e6', x + 20, 34, 24, 8).ret('#f2f1e6', x + 84, 34, 24, 8).ret('#f2f1e6', x + 148, 34, 24, 8).ret('#5c5a63', x, 42, 3, 58).ret('#5c5a63', x + 187, 42, 3, 58);
    for (let f = 0; f < 4; f++) { n.ret(f % 2 ? '#8a5f42' : '#9b6f50', x, 58 + f * 11, 190, 11); for (let i = 0; i < 17; i++) { const c = ['#c2272d', '#ffc629', '#5b9bb5', '#f2f1e6', '#5fbf80', '#e58fb0'][(i * 7 + f * 3 + k) % 6]; if ((i * 5 + f) % 7) n.ret(c, x + 5 + i * 11, 61 + f * 11, 7, 8).circ(['#f0c297', '#a96b43', '#7c4a2d'][(i + f) % 3], x + 8.5 + i * 11, 59 + f * 11, 2.6); } }
    n.ret('#1d1519', x + 206, 60, 96, 26).ret('#ffc629', x + 208, 62, 92, 22).texto('#1d1519', ['COPA BESOURO', 'PEÇAS DO ZÉ', 'PASTEL DO TIÃO'][k], x + 254, 73, 8).ret('#5c5a63', x + 222, 86, 3, 14).ret('#5c5a63', x + 284, 86, 3, 14); }
  n.ret('#b4aea2', 0, 98, TILE, 4); for (let x = 0; x < TILE; x += 12) n.ret((x / 12) % 2 ? '#f2f1e6' : '#c2272d', x, 102, 12, 5); n.ret(esc('#4b4850'), 0, 107, TILE, 66); for (let f = 1; f < FAIXAS; f++) for (let x = 0; x < TILE; x += 48) n.ret('#8b8679', x, 107 + f * 22, 20, 1); for (let x = 0; x < TILE; x += 12) n.ret((x / 12) % 2 ? '#c2272d' : '#f2f1e6', x, 173, 12, 7);
  return { longe: l.pronto(), perto: n.pronto() };
}
export const ORDEM = ['Primeiro', 'Segundo', 'Terceiro', 'Quarto', 'Quinto', 'Sexto'];
const toque = (): boolean => matchMedia('(pointer: coarse), (max-width: 700px)').matches;
interface Rival { p: number; f: number; alvo: number; v: number; base: number; im: HTMLCanvasElement; paradas: number[]; espera: number }

export function rodarCorrida(dlg: HTMLElement, o: Largada, fim: (b: Bandeirada) => void): () => void {
  const tela = dlg.querySelector('canvas')!, g = tela.getContext('2d')!, [kmh, lugarEl] = ['.kmh', '.trancos'].map((s) => dlg.querySelector<HTMLElement>(s)!), txt = dlg.querySelector<HTMLElement>('.legenda p')!, botoes = dlg.querySelector<HTMLElement>('.comandos-g')!;
  const { longe, perto } = pista(o.prova), auto = o.papel === 'mecanico', total = VOLTA * o.prova.voltas, meca = pessoa(o.box, 'lado', 0), [vmin, vmax] = o.prova.rivais; g.imageSmoothingEnabled = false;
  const curvas = Array.from({ length: o.prova.voltas * 3 }, (_, i) => 1500 + i * (VOLTA / 3)), oleos = Array.from({ length: o.prova.voltas * o.prova.oleos }, (_, i) => ({ p: 2450 + Math.floor((i * 3) / o.prova.oleos) * (VOLTA / 3) + Math.random() * 500, f: Math.floor(Math.random() * 3), bateu: false })), CURVA = 520, LIM = 68;
  const rivais: Rival[] = CORES.map((cor, i) => ({ p: 120 + (4 - i) * 96, f: i % 3, alvo: i % 3, v: 0, base: vmin + ((vmax - vmin) * (i * 3 % 5)) / 4, im: desenharFusca({ cor, farol: o.prova.escuro > 0.3 }), paradas: [], espera: 0 }));
  // As panes vêm espalhadas. No box do convidado, é pane atrás de pane.
  const nPanes = o.prova.panes + (auto ? 1 : 0), fila = [...PANES].sort(() => Math.random() - 0.5).slice(0, nPanes), quando = fila.map((_, i) => total * ((i + 0.55 + Math.random() * 0.3) / (nPanes + 0.6)));
  // Todo mundo tem pane: os rivais param tantas vezes quanto você, com mecânico mediano.
  for (const r of rivais) r.paradas = quando.map((q) => Math.max(900, q + (Math.random() - 0.4) * 1800));
  let fase: 'sinal' | 'corre' | 'box' | 'fim' = 'sinal', p = 0, v = 0, f = 2, alvo = 2, t = 0, pane: Pane | null = null, usadas = 0, erros = 0, vivo = true, antes = performance.now(), castigo = 0, desliza = 0, dito = '', relogio = 0, chegou = 0, agulha = 0, apertando = false, aviso = 0; const pe = { acelera: false, freia: false }, feitas: string[] = [];
  const diz = (s: string): void => { if (s !== dito) txt.textContent = dito = s; }, lugar = (): number => chegou || 1 + rivais.filter((r) => r.p > p).length, mostraLugar = (): void => { lugarEl.textContent = `Posição ${lugar()} de 6`; };
  const acaba = (desistiu: boolean): void => { if (!vivo) return; vivo = false; window.removeEventListener('keydown', tecla, true); window.removeEventListener('keyup', solta, true); window.removeEventListener('blur', larga); som.acelerar(false); som.motor(false); fim({ lugar: lugar(), erros, panes: feitas, desistiu }); };
  const larga = (): void => { pe.acelera = pe.freia = false; }, muda = (d: number): void => { if (fase === 'corre' && !auto) alvo = Math.max(0, Math.min(FAIXAS - 1, alvo + d)); };
  const dirigir = (): void => { botoes.innerHTML = auto ? '<button class="pula" data-g="sair">Abandonar a prova</button>' : `<button data-g="acelera">Acelerar</button><button data-g="freia">Frear</button><button data-g="sobe">Faixa de cima</button><button data-g="desce">Faixa de baixo</button>${pane ? '<button class="forte" data-g="box">Entrar no box</button>' : ''}<button class="pula" data-g="sair">Abandonar</button>`; };
  // ---------- box: o relógio só anda pelas escolhas, então dá para ler com calma ----------
  let passoBox: 'olhar' | 'fazer' | 'aperto' | 'sai' = 'olhar', opcoes: Escolha[] = [];
  const perguntar = (): void => { opcoes = [...pane![passoBox as 'olhar' | 'fazer']].sort(() => Math.random() - 0.5); botoes.innerHTML = opcoes.map((x, i) => `<button data-n data-g="op${i}">${x.t}</button>`).join(''); botoes.querySelector('button')!.focus(); };
  const entrar = (): void => {
    if (!pane || fase !== 'corre') return; fase = 'box'; v = 0; larga(); som.acelerar(false); som.motor(false); relogio = 0; passoBox = 'olhar'; kmh.textContent = 'Box';
    if (o.ajudante) { relogio = 9; diz(`${o.ajudante} olhou, testou e resolveu. ${pane.ensina}`); som.ferramenta(); sairBox(); return; }
    diz(`${auto ? `${o.piloto}: "${pane.sente}"` : pane.sente} O que você olha primeiro?`); perguntar();
  };
  const sairBox = (): void => { passoBox = 'sai'; relogio = Math.max(4, relogio - o.alivio); botoes.innerHTML = `<button class="forte" data-g="volta">Voltar para a pista (parada de ${Math.round(relogio)} s)</button>`; botoes.querySelector('button')!.focus(); };
  const responder = (i: number): void => {
    const x = opcoes[i], b = botoes.querySelector<HTMLButtonElement>(`[data-g="op${i}"]`)!; if (!x) return;
    if (!x.ok) { erros++; relogio += o.prova.erro; som.erro(); b.disabled = true; diz(`${x.diz} Mais ${o.prova.erro} segundos.`); botoes.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus(); return; }
    relogio += 3; som.ferramenta(); if (passoBox === 'olhar') { passoBox = 'fazer'; diz(`${x.diz} E agora, o que você faz?`); perguntar(); return; }
    passoBox = 'aperto'; agulha = 0; apertando = true; diz(`${x.diz} ${pane!.aperto}: pare a agulha no verde.`); botoes.innerHTML = '<button class="forte" data-g="aperta">Parar a agulha</button>'; botoes.querySelector('button')!.focus();
  };
  const onde = (): number => (Math.sin(agulha * 2.6 - Math.PI / 2) + 1) / 2;
  const apertar = (): void => { if (!apertando) return; apertando = false; const a = onde(), [v0, v1] = o.prova.verde, bom = a > v0 && a < v1; relogio += bom ? 2 : 5; bom ? som.certo() : som.erro(); if (!bom) erros++; diz(`${bom ? 'Aperto no ponto!' : a <= v0 ? 'Ficou frouxo, teve que refazer.' : 'Forçou demais, teve que aliviar e refazer.'} ${pane!.ensina}`); sairBox(); };
  const voltar = (): void => { for (const r of rivais) { let s = relogio - 2; if (r.espera > 0) { const d = Math.min(s, r.espera); r.espera -= d; s -= d; } if (r.paradas.length && r.p + r.base * KM * 0.88 * s > r.paradas[0]) { r.paradas.shift(); s = Math.max(0, s - o.prova.parada - 4); } r.p += r.base * KM * 0.88 * s; } feitas.push(pane!.id); pane = null; usadas++; fase = 'corre'; castigo = 1.5; som.motor(true); diz('De volta à pista!'); dirigir(); };
  botoes.addEventListener('click', (e) => { const a = (e.target as HTMLElement).closest<HTMLElement>('[data-g]')?.dataset.g; if (!a) return; if (a.startsWith('op')) responder(Number(a.slice(2))); else ({ sobe: () => muda(-1), desce: () => muda(1), box: entrar, sair: () => acaba(true), aperta: apertar, volta: voltar, fim: () => acaba(false) } as Record<string, () => void>)[a]?.(); });
  botoes.addEventListener('pointerdown', (e) => { const a = (e.target as HTMLElement).closest<HTMLElement>('[data-g]')?.dataset.g; if (a !== 'acelera' && a !== 'freia') return; pe[a] = true; const s = (): void => { pe[a] = false; window.removeEventListener('pointerup', s); window.removeEventListener('pointercancel', s); }; window.addEventListener('pointerup', s); window.addEventListener('pointercancel', s); });
  const tecla = (e: KeyboardEvent): void => {
    if (e.ctrlKey || e.metaKey || e.altKey || auto || fase !== 'corre') return;
    const m: Record<string, () => void> = { ArrowUp: () => !e.repeat && muda(-1), KeyW: () => !e.repeat && muda(-1), ArrowDown: () => !e.repeat && muda(1), KeyS: () => !e.repeat && muda(1), ArrowLeft: () => { pe.acelera = true; }, KeyA: () => { pe.acelera = true; }, ArrowRight: () => { pe.freia = true; }, KeyD: () => { pe.freia = true; }, KeyE: entrar };
    if (m[e.code]) { e.preventDefault(); m[e.code](); }
  };
  const solta = (e: KeyboardEvent): void => { if (['ArrowLeft', 'KeyA'].includes(e.code)) pe.acelera = false; if (['ArrowRight', 'KeyD'].includes(e.code)) pe.freia = false; };
  window.addEventListener('keydown', tecla, true); window.addEventListener('keyup', solta, true); window.addEventListener('blur', larga);

  // ---------- pista ----------
  const naCurva = (x: number): boolean => curvas.some((c) => x > c && x < c + CURVA), yDe = (k: number): number => 127 + k * 22;
  const correr = (dt: number): void => {
    const curva = naCurva(p), perto = curvas.find((c) => c - p > 0 && c - p < 620), cabe = pane ? pane.v : 104;
    if (auto) { pe.acelera = !(perto && v > LIM && perto - p < 170) && !curva; pe.freia = !pe.acelera && v > LIM - 4; const na = rivais.find((r) => Math.round(r.f) === alvo && r.p > p && r.p - p < CAR + 70); if (na) { const livre = [0, 1, 2].filter((k) => Math.abs(k - alvo) === 1 && !rivais.some((r) => Math.round(r.f) === k && Math.abs(r.p - p) < CAR + 60)); if (livre.length) alvo = livre[0]; } }
    const ate = pe.freia ? 20 : pe.acelera ? (auto ? Math.min(cabe, vmax + 1) : cabe) : Math.min(cabe, 52); v += Math.sign(ate - v) * Math.min(Math.abs(ate - v), dt * (v > ate ? (pe.freia ? 74 : 20) : 30 - v * 0.12)); som.acelerar(pe.acelera);
    if (curva && v > LIM + o.prova.folga && desliza <= 0) { desliza = 1.1; v *= 0.52; som.pneu(0.6); diz('Entrou rápido demais na curva e escorregou! Freie antes, na reta.'); castigo = 2; }
    f += Math.sign(alvo - f) * Math.min(Math.abs(alvo - f), dt * 3.4); p += v * KM * dt; desliza = Math.max(0, desliza - dt);
    for (const k of oleos) if (!k.bateu && Math.abs(f - k.f) < 0.5 && Math.abs(k.p - p - CAR * 0.8) < 24) { k.bateu = true; if (!auto) { desliza = 0.8; v *= 0.7; som.pneu(0.4); diz('Óleo na pista! Troque de faixa quando vir a mancha.'); castigo = 2; } }
    for (const r of rivais) {
      if (r.espera > 0) { r.espera -= dt; r.v = 0; continue; } if (r.paradas.length && r.p > r.paradas[0]) { r.paradas.shift(); r.espera = o.prova.parada + Math.random() * 8; continue; }
      const c = naCurva(r.p), meta = c ? 60 : r.base, na = Math.abs(r.f - f) < 0.6 && p > r.p && p - r.p < CAR + 8; r.v += Math.sign(meta - r.v) * Math.min(Math.abs(meta - r.v), dt * 26); if (na) { r.v = Math.min(r.v, v); if (Math.random() < dt) r.alvo = (r.alvo + 1) % 3; } r.f += Math.sign(r.alvo - r.f) * Math.min(Math.abs(r.alvo - r.f), dt * 2); r.p += r.v * KM * dt;
      if (Math.abs(r.f - f) < 0.6 && r.p > p && r.p - p < CAR - 6) { if (v > r.v + 6) { som.amassou(); if (!auto) { diz('Encostou no da frente! Passe pela faixa do lado.'); castigo = 1.6; } } v = Math.min(v, r.v * 0.94); p = Math.min(p, r.p - CAR + 6); }
    }
    if (!pane && usadas < fila.length && p > quando[usadas] && !naCurva(p)) { pane = fila[usadas]; som.erro(); dirigir(); aviso = auto ? 2.4 : 0; diz(auto ? `Rádio do ${o.piloto}: "${pane.sente}"` : `${pane.sente} Entre no box${toque() ? '' : ' (E)'}!`); }
    if (pane && auto && (aviso -= dt) <= 0) { entrar(); return; }
    if (!pane && (castigo -= dt) <= 0) diz(perto && !curva ? 'Curva chegando: alivie e freie na reta.' : curva ? 'Na curva, pé leve.' : `Volta ${Math.min(o.prova.voltas, 1 + Math.floor(p / VOLTA))} de ${o.prova.voltas}.${auto ? ` ${o.piloto} está no volante. Fique pronto no box.` : ''}`);
    kmh.textContent = `${Math.round(v)} km/h`; mostraLugar();
    if (p >= total) { chegou = 1 + rivais.filter((r) => r.p > p).length; fase = 'fim'; t = 0; mostraLugar(); som.acelerar(false); chegou <= 3 ? som.certo() : som.pista(); diz(`Bandeirada! ${ORDEM[chegou - 1]} lugar.`); botoes.innerHTML = '<button class="forte" data-g="fim">Ir para a chegada</button>'; botoes.querySelector('button')!.focus(); }
  };
  // ---------- desenho ----------
  const sx = (x: number): number => Math.round(EU_X - (x - p)), sombra = (x: number, y: number): void => { g.globalAlpha = 0.3; g.fillStyle = '#1d1519'; g.beginPath(); g.ellipse(x, y, 74, 4, 0, 0, 7); g.fill(); g.globalAlpha = 1; };
  const desenhar = (): void => {
    for (const [k, q] of [[longe, 0.2], [perto, 1]] as const) { const d = ((Math.round(-p * q) % TILE) + TILE) % TILE; g.drawImage(k, -d, 0); if (d > TILE - W) g.drawImage(k, TILE - d, 0); }
    if (fase === 'box') { g.fillStyle = '#8b8881'; g.fillRect(0, 98, W, 82); g.fillStyle = '#dcd8c6'; g.fillRect(0, 0, W, 98); g.fillStyle = '#c2272d'; g.fillRect(0, 26, W, 5); g.fillRect(0, 92, W, 6); g.fillStyle = '#8a6a48'; g.fillRect(28, 42, 96, 38); g.fillStyle = '#c3c8cc'; for (let i = 0; i < 8; i++) g.fillRect(36 + i * 10, 47, 3, 27 - i * 2); for (let i = 0; i < 4; i++) { g.fillStyle = '#2b252b'; g.beginPath(); g.ellipse(424, 142 - i * 11, 22, 8, 0, 0, 7); g.fill(); g.fillStyle = '#4a4650'; g.beginPath(); g.ellipse(424, 140 - i * 11, 12, 4, 0, 0, 7); g.fill(); } g.fillStyle = '#1d1519'; g.font = '20px "Jersey 10", monospace'; g.textAlign = 'center'; g.fillText('BOX', 240, 66);
      sombra(238, 158); g.drawImage(o.carro, 155, 160 - o.carro.height); g.drawImage(meca, 334, 164 - meca.height + (passoBox !== 'sai' ? Math.round(Math.sin(t * 9)) : 0)); g.textAlign = 'left'; g.fillText(`${Math.round(relogio)} s`, 330, 66);
      if (passoBox === 'aperto') { g.fillStyle = '#1d1519'; g.fillRect(138, 6, 204, 16); g.fillStyle = '#c2272d'; g.fillRect(140, 8, 200, 12); g.fillStyle = '#5fbf80'; g.fillRect(140 + 200 * o.prova.verde[0], 8, 200 * (o.prova.verde[1] - o.prova.verde[0]), 12); g.fillStyle = '#f2f1e6'; g.fillRect(138 + 200 * onde(), 4, 4, 20); } return; }
    for (const c of curvas) { for (let i = 0; i < 6; i++) { const x = sx(c + i * 90); if (x > -30 && x < W + 30) { g.fillStyle = '#1d1519'; g.fillRect(x, 82, 24, 18); g.fillStyle = '#ffc629'; for (let j = 0; j < 7; j++) g.fillRect(x + 6 + Math.abs(j - 3), 84 + j * 2, 7, 2); } } const x = sx(c - 330); if (x > -40 && x < W + 40) { g.fillStyle = '#f2f1e6'; g.fillRect(x, 78, 32, 18); g.fillStyle = '#c2272d'; g.font = '20px "Jersey 10", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('70', x + 16, 88); g.textBaseline = 'alphabetic'; } }
    for (const k of oleos) { const x = sx(k.p); if (x > -40 && x < W + 40) { g.fillStyle = '#1d1519'; g.beginPath(); g.ellipse(x, yDe(k.f) - 1, 20, 4, 0, 0, 7); g.fill(); g.fillStyle = '#6d6a90'; g.fillRect(x - 8, yDe(k.f) - 3, 9, 1); } }
    for (const m of [0, total]) { const x = sx(m === 0 ? -CAR / 2 - 20 : m); if (x > -30 && x < W + 30) for (let i = 0; i < 11; i++) for (let j = 0; j < 3; j++) { g.fillStyle = (i + j) % 2 ? '#1d1519' : '#f2f1e6'; g.fillRect(x + j * 6, 107 + i * 6, 6, 6); } }
    const l: { y: number; f: () => void }[] = rivais.filter((r) => r.espera <= 0).map((r) => ({ y: yDe(r.f), f: () => { const x = sx(r.p); if (x < -CAR || x > W + CAR) return; sombra(x + CAR / 2, yDe(r.f)); g.drawImage(r.im, x, Math.round(yDe(r.f) + 2 - r.im.height + Math.sin(r.p / 14) * 0.7)); } }));
    l.push({ y: yDe(f) + 0.1, f: () => { const y = yDe(f), a = desliza > 0 ? Math.sin(desliza * 11) * 0.09 : pe.freia && v > 25 ? -0.02 : pe.acelera && v < 70 ? 0.018 : 0; sombra(EU_X + CAR / 2, y); g.save(); g.translate(EU_X + CAR / 2, y); g.rotate(a); g.drawImage(o.carro, -CAR / 2, 2 - o.carro.height + Math.round(Math.sin(p / 14) * 0.7)); g.restore(); if (pane) for (let i = 0; i < 5; i++) { const k = (t * 1.2 + i / 5) % 1; g.fillStyle = `rgba(230,226,216,${0.8 * (1 - k)})`; g.fillRect(EU_X + 148 + k * 34, y - 34 - k * 26, 4 + k * 9, 4 + k * 9); } if (desliza > 0) { g.fillStyle = '#d8d4ccaa'; for (let i = 0; i < 4; i++) g.fillRect(EU_X + 120 + i * 14, y - 5 - i * 2, 9, 6); } } });
    l.sort((a, b) => a.y - b.y).forEach((k) => k.f()); if (o.prova.escuro) { g.fillStyle = `rgba(16,22,52,${o.prova.escuro})`; g.fillRect(0, 0, W, H); if (o.prova.escuro > 0.3) for (let i = 0; i < 130; i += 4) { g.fillStyle = `rgba(255,240,190,${0.22 * (1 - i / 130)})`; g.fillRect(EU_X + 6 - i, yDe(f) - 32 + i * 0.1, 4, 7 + i * 0.22); } }
    if (fase === 'sinal') for (let i = 0; i < 3; i++) { g.fillStyle = '#1d1519'; g.fillRect(196 + i * 32, 8, 26, 26); g.fillStyle = t > 3 ? '#5fbf80' : t > i + 0.4 ? '#c2272d' : '#4a4650'; g.beginPath(); g.arc(209 + i * 32, 21, 9, 0, 7); g.fill(); }
    // Mapa da prova: quem está onde
    g.fillStyle = '#1d1519cc'; g.fillRect(8, 6, 150, 9); for (const r of rivais) { g.fillStyle = '#c3c8cc'; g.fillRect(8 + 146 * (1 - Math.min(1, r.p / total)), 8, 4, 5); } g.fillStyle = '#ffc629'; g.fillRect(7 + 146 * (1 - Math.min(1, p / total)), 5, 6, 11);
  };
  const quadro = (n: number): void => {
    if (!vivo) return; if (!tela.isConnected) { acaba(true); return; } const dt = Math.min(0.05, Math.max(0.001, (n - antes) / 1000)); antes = n; t += dt;
    if (fase === 'sinal') { if (t > 3) { fase = 'corre'; som.certo(); diz('Largou!'); castigo = 1.2; } } else if (fase === 'corre') correr(dt); else if (fase === 'box' && apertando) agulha += dt; else if (fase === 'fim') { v = Math.max(0, v - dt * 30); p += v * KM * dt; for (const r of rivais) r.p += r.v * KM * dt; }
    if (vivo) { desenhar(); requestAnimationFrame(quadro); }
  };
  som.motor(true); dirigir(); mostraLugar(); kmh.textContent = '0 km/h'; diz(auto ? `${o.piloto} vai largar. Quando der pane, o carro vem para você.` : toque() ? 'Segure Acelerar e solte antes das curvas. Troque de faixa para passar e fugir do óleo.' : 'Acelere com a seta da esquerda ou A. Freie com a da direita ou D. Troque de faixa com W e S.'); if (o.calmo) t = 2.5; requestAnimationFrame(quadro); return () => acaba(true);
}
