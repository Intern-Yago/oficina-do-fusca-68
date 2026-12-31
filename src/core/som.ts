import type { SomMotor } from './comandos';
import { estado } from './estado';

// Motor, arranque, buzina, ferramentas, seta e limpador são gravações reais
// (public/assets/audio/CREDITOS.md). Só interface e avisos são sintetizados; o
// sintetizado também cobre a gravação que ainda não carregou.
let pausado = false;
let ctx: AudioContext | null = null, saida: GainNode | null = null;

function audio(): AudioContext | null {
  if (!estado.progresso.som || pausado) return null;
  try {
    if (!ctx) { ctx = new AudioContext(); saida = ctx.createGain(); saida.gain.value = 0.7; saida.connect(ctx.destination); void carregar(ctx); }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch { return null; }
}
function nota(f: number, dur: number, tipo: OscillatorType = 'square', atraso = 0, vol = 0.05, ate?: number): void {
  const a = audio(); if (!a) return;
  const t = a.currentTime + atraso, o = a.createOscillator(), g = a.createGain();
  o.type = tipo; o.frequency.setValueAtTime(f, t);
  if (ate) o.frequency.exponentialRampToValueAtTime(ate, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  o.connect(g).connect(saida!); o.start(t); o.stop(t + dur + 0.02);
}
function ruido(dur: number, f: number, tipo: BiquadFilterType = 'lowpass', atraso = 0, vol = 0.1): void {
  const a = audio(); if (!a) return;
  const t = a.currentTime + atraso, n = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = a.createBufferSource(), q = a.createBiquadFilter(), g = a.createGain();
  s.buffer = b; q.type = tipo; q.frequency.value = f; g.gain.value = vol;
  s.connect(q).connect(g).connect(saida!); s.start(t);
}

// ---------- gravações ----------
const ARQUIVOS = ['motor-lenta', 'motor-meio', 'motor-alta', 'partida', 'arranque', 'buzina', 'catraca-1', 'catraca-2', 'catraca-3', 'seta-liga', 'seta-desliga', 'alavanca', 'palheta', 'festa'] as const;
type Gravacao = (typeof ARQUIVOS)[number];
const gravacoes = new Map<Gravacao, AudioBuffer>();
async function carregar(a: AudioContext): Promise<void> {
  await Promise.all(ARQUIVOS.map(async (n) => {
    try {
      const r = await fetch(`${import.meta.env.BASE_URL}assets/audio/${n}.wav`);
      if (r.ok) gravacoes.set(n, await a.decodeAudioData(await r.arrayBuffer()));
    } catch { /* sem o arquivo fica o som sintetizado */ }
  }));
  if (ligado) ligarMotor();
}
/** Toca a gravação; devolve a duração, ou 0 se ela ainda não carregou. */
function toca(n: Gravacao, vol = 1, atraso = 0, tom = 1): number {
  const a = audio(), b = gravacoes.get(n); if (!a || !b) return 0;
  const s = a.createBufferSource(), g = a.createGain();
  s.buffer = b; s.playbackRate.value = tom; g.gain.value = vol; s.connect(g).connect(saida!); s.start(a.currentTime + atraso);
  return b.duration / tom;
}
export const som = {
  /** Com o jogo em pausa nada toca; ao voltar, o motor segue de onde estava. */
  pausar(p: boolean): void { pausado = p; if (ctx) void (p ? ctx.suspend() : ctx.resume()); },
  clique: () => nota(660, 0.05, 'square', 0, 0.025),
  /** Uma sílaba. `tom` é a voz de quem fala. */
  fala: (tom = 440) => nota(tom * (0.92 + Math.random() * 0.2), 0.045, 'triangle', 0, 0.045),
  borrifo: () => { ruido(0.16, 5200, 'highpass', 0, 0.16); ruido(0.05, 1400, 'bandpass', 0, 0.12); },
  tampa: (abre: boolean) => { if (abre) { ruido(0.04, 1500, 'bandpass', 0, 0.4); nota(310, 0.5, 'triangle', 0.06, 0.02, 420); } else { ruido(0.14, 260, 'lowpass', 0.5, 0.9); ruido(0.05, 1300, 'bandpass', 0.52, 0.3); } },
  tosse: () => { ruido(0.09, 800, 'bandpass', 0, 0.5); nota(170, 0.09, 'sawtooth', 0, 0.05, 110); ruido(0.12, 650, 'bandpass', 0.17, 0.4); nota(150, 0.1, 'sawtooth', 0.17, 0.04, 90); },
  choque: () => { for (let i = 0; i < 9; i++) ruido(0.04, 3800, 'highpass', i * 0.08, 0.28); nota(95, 0.72, 'sawtooth', 0, 0.07, 120); },
  ar: (dur: number) => ruido(dur, 4200, 'highpass', 0, 0.2),
  esfrega: () => ruido(0.16, 2400, 'bandpass', 0, 0.14),
  brilho: () => { nota(1568, 0.12, 'sine', 0, 0.05); nota(2093, 0.22, 'sine', 0.1, 0.05); },
  arfa: () => { ruido(0.2, 1500, 'bandpass', 0, 0.16); ruido(0.24, 750, 'bandpass', 0.24, 0.2); },
  passaCarro: () => { ruido(1.6, 240, 'lowpass', 0, 0.1); },
  buzinaRua: () => { nota(392, 0.16, 'square', 0, 0.03); nota(392, 0.3, 'square', 0.24, 0.03); },
  suspiro: () => { ruido(0.55, 900, 'bandpass', 0, 0.22); ruido(0.4, 500, 'lowpass', 0.12, 0.12); },
  /** Pneu cantando: chiado agudo com um apito que desce. */
  pneu: (dur = 0.7) => { ruido(dur, 2600, 'bandpass', 0, 0.35); nota(1150, dur, 'sawtooth', 0, 0.03, 760); nota(1320, dur * 0.8, 'triangle', 0.03, 0.03, 880); },
  vidro: () => { ruido(0.12, 5200, 'highpass', 0, 0.35); [2637, 3520, 2093, 3136].forEach((f, i) => nota(f, 0.14, 'triangle', 0.03 + i * 0.05, 0.05)); },
  amassou: () => { ruido(0.1, 500, 'lowpass', 0, 0.6); nota(240, 0.22, 'sine', 0.02, 0.16, 60); },
  desamassou: () => { nota(180, 0.28, 'triangle', 0, 0.14, 720); nota(720, 0.18, 'triangle', 0.26, 0.08, 430); },
  passo: () => ruido(0.05, 600, 'lowpass', 0, 0.05),
  miado: () => { nota(620, 0.16, 'sawtooth', 0, 0.035, 880); nota(880, 0.3, 'sawtooth', 0.16, 0.035, 480); },
  chamando: () => { nota(425, 0.7, 'sine', 0, 0.05); },
  desligou: () => { for (let i = 0; i < 3; i++) nota(425, 0.2, 'sine', i * 0.4, 0.05); },
  foto: () => { ruido(0.03, 3200, 'bandpass', 0, 0.35); ruido(0.05, 2100, 'bandpass', 0.09, 0.3); },
  folha: () => ruido(0.07, 4200, 'highpass', 0, 0.09),
  erro: () => nota(196, 0.25, 'sawtooth', 0, 0.05),
  certo: () => { nota(659, 0.12); nota(880, 0.12, 'square', 0.12); nota(1318, 0.22, 'square', 0.24); },
  pista: () => { nota(880, 0.12, 'square', 0, 0.04); nota(1174, 0.14, 'square', 0.13, 0.04); },
  chave: () => { if (toca('alavanca', 0.7)) return; ruido(0.03, 4000, 'highpass', 0, 0.12); nota(1200, 0.03, 'square', 0, 0.03); },
  ferramenta: () => { const n = sorteio(3); if (toca(`catraca-${n + 1}` as Gravacao, 0.9, 0, 0.94 + Math.random() * 0.12)) return; for (let i = 0; i < 5; i++) ruido(0.03, 3500, 'highpass', i * 0.07, 0.09); },
  telefone: () => { for (let i = 0; i < 12; i++) nota(i % 2 ? 1180 : 1420, 0.05, 'square', i * 0.05, 0.03); },
  campainha: () => { nota(1568, 0.16, 'sine', 0, 0.09); nota(1318, 0.3, 'sine', 0.2, 0.09); },
  papel: () => { ruido(0.09, 3200, 'bandpass', 0, 0.22); ruido(0.07, 2400, 'bandpass', 0.07, 0.16); },
  caixa: () => ruido(0.12, 420, 'lowpass', 0, 0.3),
  dinheiro: () => { nota(1318, 0.09, 'square', 0, 0.04); nota(1760, 0.16, 'square', 0.09, 0.04); },
  buzina: () => { if (toca('buzina', 0.8)) { toca('buzina', 0.8, 0.55); return; } nota(392, 0.22, 'square', 0, 0.05); nota(494, 0.22, 'square', 0, 0.04); nota(392, 0.3, 'square', 0.3, 0.05); nota(494, 0.3, 'square', 0.3, 0.04); },
  /** Vira a chave: com `pegou`, o motor acorda; sem, só o arranque girando à toa. */
  arranque: (pegou: boolean) => { if (pegou && toca('partida', 0.9)) { partindo = performance.now() + 1500; return; } if (!pegou && toca('arranque', 1)) return; for (let i = 0; i < 6; i++) nota(90, 0.14, 'sawtooth', i * 0.15, 0.09, 135); ruido(0.9, 1200, 'bandpass', 0, 0.05); },
  tec: () => { ruido(0.04, 1800, 'bandpass', 0, 0.4); nota(120, 0.06, 'square', 0, 0.08); },
  rele: (liga: boolean, vol = 1) => { if (toca(liga ? 'seta-liga' : 'seta-desliga', 0.9 * vol)) return; ruido(0.02, liga ? 2600 : 1900, 'bandpass', 0, 0.25); },
  palheta: (vol = 1) => { if (!toca('palheta', 0.8 * vol)) ruido(0.22, 900, 'bandpass', 0, 0.05); },
  pipoco: () => { ruido(0.16, 900, 'lowpass', 0, 0.7); nota(75, 0.14, 'sawtooth', 0, 0.12, 42); },
  motor(liga: boolean): void { if (liga) ligarMotor(); else desligarMotor(); },
  /** Pé no acelerador: o giro sobe e desce com inércia, como no carro. */
  acelerar(pisado: boolean): void { pe = pisado; },
  /** Como este motor soa: bom, engasgando, lenta caindo, correia chiando ou escape furado. */
  jeito(j: SomMotor): void { jeito = j; },
  giro: (): number => giro,
  /** Chuva contínua. `vol` 0 desliga; `dentro` abafa o som pelo telhado. */
  chuva(vol: number, dentro: boolean): void {
    if (!estado.progresso.som || (!vol && !gotas)) { if (gotas) gotas.g.gain.value = 0; return; }
    const a = audio(); if (!a) return;
    if (!gotas) {
      const n = a.sampleRate * 3, b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      const s = a.createBufferSource(), q = a.createBiquadFilter(), g = a.createGain(); s.buffer = b; s.loop = true; q.type = 'lowpass'; g.gain.value = 0; s.connect(q).connect(g).connect(saida!); s.start(); gotas = { q, g };
    }
    gotas.g.gain.setTargetAtTime(vol * (dentro ? 0.05 : 0.09), a.currentTime, 0.4); gotas.q.frequency.setTargetAtTime(dentro ? 700 : 3200, a.currentTime, 0.3);
  },
  /** Música da festa, em laço. `vol` cai com a distância; 0 desliga. */
  festa(vol: number): void {
    if (!vol || !estado.progresso.som) { if (baile) { const b = baile; baile = null; try { b.s.stop(); } catch { /* já parou */ } b.g.disconnect(); } return; }
    const a = audio(), b = gravacoes.get('festa'); if (!a || !b) return;
    if (!baile) { const s = a.createBufferSource(), g = a.createGain(), q = a.createBiquadFilter(); s.buffer = b; s.loop = true; g.gain.value = 0; q.type = 'lowpass'; s.connect(q).connect(g).connect(saida!); s.start(); baile = { s, g, q }; }
    baile.g.gain.setTargetAtTime(vol * 0.45, a.currentTime, 0.2); baile.q.frequency.setTargetAtTime(500 + vol * 9000, a.currentTime, 0.2);
  },
  trovao: () => { ruido(1.8, 160, 'lowpass', 0, 0.8); ruido(1.1, 90, 'lowpass', 0.4, 0.7); },
};
let baile: { s: AudioBufferSourceNode; g: GainNode; q: BiquadFilterNode } | null = null;
let gotas: { q: BiquadFilterNode; g: GainNode } | null = null;

const sorteio = (n: number) => Math.floor(Math.random() * n);

// ---------- motor ----------
// Três laços da mesma gravação, cada um num giro. Conforme o giro sobe, um cruza
// para o outro, e cada laço toca um pouco mais rápido ou devagar para acertar.
const LENTA = 850, MAXIMO = 4200;
const LACOS: { n: Gravacao; rpm: number }[] = [{ n: 'motor-lenta', rpm: 1200 }, { n: 'motor-meio', rpm: 2160 }, { n: 'motor-alta', rpm: 3360 }];
let motor: { vozes: { fonte: AudioBufferSourceNode; g: GainNode; rpm: number }[]; filtro: BiquadFilterNode; g: GainNode } | null = null;
let ligado = false, giro = 0, pe = false, jeito: SomMotor = 'bom', chiou = 0, relogio = 0, antes = 0, corte = 0, partindo = 0;

/** Quanto cada laço soa neste giro (soma de potência constante). */
function mistura(rpm: number): [number, number, number] {
  const sobe = (de: number, ate: number) => Math.min(1, Math.max(0, (rpm - de) / (ate - de))), a = (sobe(1350, 1950) * Math.PI) / 2, b = (sobe(2450, 3050) * Math.PI) / 2;
  return [Math.cos(a), Math.sin(a) * Math.cos(b), Math.sin(b)];
}
function ligarMotor(): void {
  if (!ligado) { ligado = true; giro = 1100; pe = false; antes = performance.now(); clearInterval(relogio); relogio = window.setInterval(girar, 33); }
  if (motor) return;
  const a = audio(); if (!a || !LACOS.every((l) => gravacoes.has(l.n))) return; // carregar() chama de novo quando chegar
  const filtro = a.createBiquadFilter(), g = a.createGain();
  filtro.type = 'lowpass'; filtro.frequency.value = 5000; g.gain.value = 0.0001; filtro.connect(g).connect(saida!);
  motor = { filtro, g, vozes: LACOS.map(({ n, rpm }) => {
    const fonte = a.createBufferSource(), v = a.createGain();
    fonte.buffer = gravacoes.get(n)!; fonte.loop = true; v.gain.value = 0; fonte.connect(v).connect(filtro); fonte.start(0, Math.random() * fonte.buffer.duration);
    return { fonte, g: v, rpm };
  }) };
}
function desligarMotor(): void {
  ligado = false; pe = false; giro = 0; partindo = 0; clearInterval(relogio);
  if (!motor || !ctx) return;
  const m = motor, t = ctx.currentTime; motor = null;
  m.g.gain.cancelScheduledValues(t); m.g.gain.setTargetAtTime(0.0001, t, 0.1);
  for (const v of m.vozes) { v.fonte.playbackRate.setTargetAtTime(0.35, t, 0.15); v.fonte.stop(t + 0.7); }
}
function girar(): void {
  const agora = performance.now(), dt = Math.min(0.1, (agora - antes) / 1000); antes = agora;
  const falha = jeito === 'falha', alvo = pe ? MAXIMO : jeito === 'lenta' ? 660 + Math.sin(agora / 260) * 150 : LENTA + Math.sin(agora / 420) * 18;
  // Correia frouxa grita enquanto o giro sobe.
  if (jeito === 'chiado' && pe && alvo - giro > 500 && agora - chiou > 70) { chiou = agora; nota(2300 + Math.random() * 260, 0.11, 'sawtooth', 0, 0.022, 2050); }
  if (falha && corte <= 0 && Math.random() < dt * (pe ? 2.6 : 0.9)) { corte = 0.12 + Math.random() * 0.12; if (giro > 1700) som.pipoco(); }
  corte -= dt;
  giro += (corte > 0 ? -2600 : 0) * dt + (alvo - giro) * (1 - Math.exp(-dt * (pe ? 2.4 : 1.7)));
  giro = Math.max(520, giro);
  if (!motor || !ctx) return;
  const k = Math.max(0, (giro - LENTA) / (MAXIMO - LENTA)), t = ctx.currentTime, m = mistura(giro);
  motor.vozes.forEach((v, i) => { v.fonte.playbackRate.setTargetAtTime(giro / v.rpm, t, 0.03); v.g.gain.setTargetAtTime(m[i], t, 0.03); });
  // Pé embaixo o escape abre; ao soltar, o som fecha e abafa.
  motor.filtro.frequency.setTargetAtTime(corte > 0 ? 500 : pe || jeito === 'escape' ? 9000 : 3200 + k * 2500, t, 0.06);
  // Na partida quem soa é a gravação do arranque; a marcha lenta entra no fim dela.
  motor.g.gain.setTargetAtTime(agora < partindo && !pe ? 0.0001 : corte > 0 ? 0.12 : (0.5 + k * 0.7 + (pe ? 0.15 : 0)) * (jeito === 'escape' ? 1.3 : 1), t, agora < partindo + 800 && !pe ? 0.25 : 0.05);
}
