import { Pincel } from '../art/pincel';
import { desenharFusca, FUSCA } from '../art/fusca';
import { som } from '../core/som';
import type { OrdemServico, Teste } from '../missions/types';

// Volta de teste na rua, vista de lado. Cada trecho mostra o que se confere de verdade.
interface Trecho { s: number; v: number; txt: string; freia?: true; vira?: true; pe?: true; quica?: true }
const W = 320, H = 180, RUA = 118; export const TILE = 640;

/** Serviço que só se aprova andando. */
export const temVolta = (os: OrdemServico): boolean => ['freios', 'cambio'].includes(os.sistema) || /\bvolta (de teste|curta|no)|\bdar uma volta|rodar|manobra|\bandar|ladeira|estrada|frenage|lombada|GPS|velocímetro|esterç/i.test(os.testeFinal);

const SAIDA: Trecho = { s: 2.4, v: 25, pe: true, txt: 'Saindo devagar: ouça o motor e sinta o volante.' }, RETORNO: Trecho = { s: 2.6, v: 10, vira: true, txt: 'Manobra de retorno: volante leve até o fim, sem raspar.' };
export function roteiro(os: OrdemServico): Trecho[] {
  if (os.sistema === 'freios') return [SAIDA, { s: 2, v: 0, freia: true, txt: 'Primeira freada, fraca. O pedal tem que ficar alto e firme.' }, { s: 2.2, v: 40, pe: true, txt: 'De novo até 40 km/h, com a rua livre atrás.' }, { s: 2, v: 0, freia: true, txt: 'Freada mais forte: tem que parar reto, sem puxar para o lado.' }, RETORNO, { s: 2, v: 20, txt: 'Voltando. Depois, confira se alguma roda esquentou mais que as outras.' }];
  if (os.sistema === 'cambio') return [{ ...SAIDA, v: 15, txt: 'Primeira: solte a embreagem devagar.' }, { s: 1.8, v: 30, pe: true, txt: 'Segunda: entra sem arranhar?' }, { s: 1.8, v: 45, pe: true, txt: 'Terceira: sem ruído e sem escapar.' }, { s: 1.8, v: 60, pe: true, txt: 'Quarta: firme, com o pé leve.' }, { s: 2, v: 20, freia: true, txt: 'Reduzindo para terceira e segunda, onde o defeito mais aparece.' }, RETORNO, { s: 1.6, v: 20, txt: 'Voltando. Todas as marchas passaram.' }];
  if (/GPS|velocímetro|ponteiro/i.test(os.testeFinal)) return [SAIDA, { s: 3, v: 40, pe: true, txt: 'Segure 40 km/h no painel e compare com o GPS.' }, { s: 2.4, v: 60, pe: true, txt: 'Repita a 60 km/h: o ponteiro tem que subir liso.' }, { s: 1.8, v: 10, freia: true, txt: 'Reduzindo: o ponteiro desce junto, sem pular.' }, RETORNO, { s: 1.6, v: 20, txt: 'Voltando. Na oficina, reaperte as porcas em cruz.' }];
  if (os.sistema === 'motor') return [SAIDA, { s: 2.4, v: 50, pe: true, txt: 'Pé embaixo: tem que subir liso, sem engasgo nem pipoco.' }, { s: 1.8, v: 0, freia: true, txt: 'Parou: a lenta segura sem apagar?' }, { s: 2, v: 35, pe: true, txt: 'Retomada com o motor já quente.' }, RETORNO, { s: 1.6, v: 20, txt: 'Voltando. Confira vazamento e cheiro antes de fechar o cofre.' }];
  return [SAIDA, { s: 2.4, v: 40, pe: true, txt: 'Em linha reta, segure o volante de leve: não pode puxar.' }, { s: 1.6, v: 12, freia: true, txt: 'Lombada à frente: devagar.' }, { s: 1.4, v: 12, quica: true, txt: 'Passou: sobe e desce uma vez só, sem raspar.' }, RETORNO, { s: 1.8, v: 20, txt: 'Voltando. Na oficina, confira o aperto das rodas.' }];
}

/** Teste de diagnóstico que só dá para fazer andando. */
export const naRua = (x: Teste): boolean => /volta de teste/i.test(x.ferramenta);
const sintoma = (x: Teste): Trecho[] => [SAIDA, x.estacao === 'cambio'
  ? { s: 2.8, v: 45, pe: true, txt: 'Terceira a 45 km/h. Agora reduza e engate de novo, primeiro devagar, depois rápido.' }
  : { s: 3, v: 60, pe: true, txt: 'Segure a velocidade e compare o painel com o GPS.' }, { s: 1.8, v: 15, freia: true, txt: 'Reduzindo. Preste atenção se o sintoma muda.' }, { s: 3.2, v: 20, txt: `Você percebeu: ${x.leituraTexto}.` }];
export function cenario(): { longe: HTMLCanvasElement; perto: HTMLCanvasElement } {
  const l = new Pincel(TILE, H), p = new Pincel(TILE, H), cores = ['#d9a07a', '#c9c2a8', '#8fae9b', '#d8b45a', '#b98a94', '#9fb0c4'];
  l.ret('#a9d3dc', 0, 0, TILE, H).ret('#c8e2e0', 0, 60, TILE, 60);
  for (let i = 0; i < 9; i++) { const x = i * 72 + 20; l.circ('#8bb39a', x, 104, 44, 26 + (i * 7) % 16); }
  for (let i = 0; i < 5; i++) l.circ('#eef5ee', 60 + i * 130, 22 + (i * 17) % 20, 24, 6).circ('#eef5ee', 76 + i * 130, 17 + (i * 17) % 20, 14, 6);
  for (let i = 0; i < 8; i++) {
    const x = i * 80, w = 66, h = 40 + (i * 13) % 20, y = 104 - h, cor = cores[i % 6];
    if (i % 4 === 3) { p.ret('#6b4a35', x + 30, 72, 6, 32).circ('#3f7a52', x + 33, 58, 24, 20).circ('#569a68', x + 27, 52, 13, 10); continue; }
    p.ret('#1d1519', x + 3, y - 1, w + 2, h + 2).ret(cor, x + 4, y, w, h).poli('#8f4a35', [x, y + 1], [x + 10, y - 13], [x + w - 2, y - 13], [x + w + 8, y + 1]);
    p.ret('#4a3226', x + 12, 104 - 26, 13, 26).ret('#c3c8cc', x + 35, y + 12, 22, 16).ret('#6fa3b3', x + 37, y + 14, 8, 12).ret('#6fa3b3', x + 47, y + 14, 8, 12);
  }
  p.ret('#b4aea2', 0, 104, TILE, 12).ret('#8b8679', 0, 114, TILE, 4).ret('#4b4850', 0, RUA, TILE, 52).ret('#b4aea2', 0, 170, TILE, 10).ret('#8b8679', 0, 169, TILE, 2);
  for (let x = 0; x < TILE; x += 40) p.ret('#ffd76a', x, 142, 22, 2).ret('#a29c90', x, 104, 1, 10);
  return { longe: l.pronto(), perto: p.pronto() };
}

/** Roda a volta dentro de `tela` e devolve como interromper. */
export function rodarVolta(tela: HTMLCanvasElement, os: OrdemServico, diz: (txt: string, kmh: number) => void, fim: () => void, teste?: Teste): () => void {
  const g = tela.getContext('2d')!, trechos = teste ? sintoma(teste) : roteiro(os), { longe, perto } = cenario(), carros = [0, 1, 2, 3].map((i) => desenharFusca({ cor: os.cliente.corCarro, angulo: (i * Math.PI) / 8 }));
  g.imageSmoothingEnabled = false;
  let i = 0, t = 0, v = 0, x = 0, lado = 1, antes = performance.now(), vivo = true, rodou = 0, pulo = 0;
  const comeca = () => { const k = trechos[i]; som.acelerar(!!k.pe); diz(k.txt, v); };
  const passo = (n: number) => {
    if (!vivo) return;
    if (!tela.isConnected) { vivo = false; som.motor(false); return; }
    const dt = Math.min(0.05, (n - antes) / 1000), k = trechos[i]; antes = n; t += dt;
    v += Math.sign(k.v - v) * Math.min(Math.abs(k.v - v), dt * (k.freia ? 34 : 20));
    const f = Math.min(1, t / k.s), vira = k.vira ? (1 - Math.cos(f * Math.PI)) / 2 : 0;
    // `lado` 1 anda para a esquerda; no retorno o carro atravessa a rua e muda de mão.
    const giro = k.vira ? Math.cos(f * Math.PI) : lado, faixa = k.vira ? vira : lado === 1 ? 0 : 1;
    const d = v * 3.4 * dt; x -= d * giro; rodou += d; pulo = k.quica ? Math.sin(Math.min(1, f * 1.6) * Math.PI) * -5 : 0;
    const mod = (a: number) => ((a % TILE) + TILE) % TILE;
    for (const [c, q] of [[longe, 0.25], [perto, 1]] as const) { const o = Math.round(mod(x * q)); g.drawImage(c, -o, 0); if (o > TILE - W) g.drawImage(c, TILE - o, 0); }
    if (k.quica && f < 0.75) { const lx = W / 2 - 70 + f * 220; g.fillStyle = '#ffc629'; g.fillRect(lx, 164, 22, 4); g.fillStyle = '#1d1519'; g.fillRect(lx + 7, 164, 7, 4); }
    const y = 164 - faixa * 24 + Math.sin(rodou / 9) * Math.min(0.7, v / 40), larg = Math.max(0.22, Math.abs(giro)), mergulho = k.freia && v > k.v + 1 ? 0.025 : k.pe && v < k.v - 1 ? -0.018 : 0;
    g.save(); g.translate(W / 2, Math.round(y + pulo)); g.globalAlpha = 0.3; g.fillStyle = '#1d1519'; g.beginPath(); g.ellipse(0, 1 - pulo, 78 * larg, 4, 0, 0, 7); g.fill(); g.globalAlpha = 1;
    g.scale(giro < 0 ? -larg : larg, 1); g.rotate(-mergulho); g.drawImage(carros[Math.floor(rodou / 5) % 4], -FUSCA.w / 2, -FUSCA.chao);
    if (k.freia) { g.globalAlpha = 0.35; g.fillStyle = '#ff5a4a'; g.beginPath(); g.arc(68, -23, 11, 0, 7); g.fill(); g.globalAlpha = 1; g.fillRect(66, -27, 4, 7); }
    g.restore();
    diz(k.txt, v);
    if (t >= k.s) { if (k.vira) lado = -1; t = 0; if (++i >= trechos.length) { vivo = false; som.acelerar(false); fim(); return; } comeca(); }
    requestAnimationFrame(passo);
  };
  som.motor(true); comeca(); requestAnimationFrame(passo);
  return () => { if (!vivo) return; vivo = false; som.acelerar(false); fim(); };
}
