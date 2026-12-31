// Baixa as gravações reais (licenças livres) e recorta os sons do jogo.
// Uso: npm run sons   — precisa do ffmpeg no PATH. Saída: public/assets/audio/.
// Fonte, autor e licença de cada uma: public/assets/audio/CREDITOS.md.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SAIDA = fileURLToPath(new URL('../public/assets/audio/', import.meta.url)), CACHE = join(tmpdir(), 'fusca-68-sons'), SR = 32000;
const FONTES = {
  motor: 'https://upload.wikimedia.org/wikipedia/commons/6/60/WWS_VolkswagenBeetle8211engine.ogg',
  arranque: 'https://cdn.freesound.org/previews/579/579213_485650-hq.mp3',
  buzina: 'https://upload.wikimedia.org/wikipedia/commons/8/8c/Car_Horn.wav',
  catraca: 'https://upload.wikimedia.org/wikipedia/commons/d/da/Tools_Ratchet.ogg',
  soquete: 'https://cdn.freesound.org/previews/616/616628_6810382-hq.mp3',
  seta: 'https://cdn.freesound.org/previews/446/446322_4986614-hq.mp3',
  limpador: 'https://cdn.freesound.org/previews/200/200975_3430035-hq.mp3',
};
mkdirSync(CACHE, { recursive: true }); mkdirSync(SAIDA, { recursive: true });
const onda = {};
await Promise.all(Object.entries(FONTES).map(async ([k, url]) => {
  const arq = join(CACHE, k + url.slice(url.lastIndexOf('.')));
  if (!existsSync(arq)) {
    const r = await fetch(url, { headers: { 'User-Agent': 'game-audio-prep/1.0' } });
    if (!r.ok) throw new Error(`${k}: ${r.status} em ${url}`);
    writeFileSync(arq, Buffer.from(await r.arrayBuffer()));
  }
  const b = execFileSync('ffmpeg', ['-v', 'error', '-i', arq, '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-'], { maxBuffer: 1 << 28 });
  onda[k] = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
}));

const corta = (k, de, ate) => onda[k].slice(Math.round(de * SR), Math.round(ate * SR));
const rms = (x) => Math.sqrt(x.reduce((s, v) => s + v * v, 0) / x.length);
const pico = (x) => x.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
const ganho = (x, g) => x.map((v) => v * g);
const pontas = (x, ent, sai) => x.map((v, i) => v * Math.min(1, i / (ent * SR), (x.length - 1 - i) / (sai * SR)));
/** Emenda b no fim de a, procurando o encaixe em que as explosões batem. */
function emenda(a, b, cruz = 0.04, folga = 0.03) {
  const n = Math.round(cruz * SR), F = Math.round(folga * SR), ini = a.length - n;
  let melhor = 0, maior = -Infinity;
  for (let d = 0; d < F; d += 2) { let s = 0; for (let i = 0; i < n; i += 4) s += a[ini + i] * b[d + i]; if (s > maior) { maior = s; melhor = d; } }
  const r = new Float32Array(ini + b.length - melhor); r.set(a.subarray(0, ini)); r.set(b.subarray(melhor), ini);
  for (let i = 0; i < n; i++) { const k = i / n; r[ini + i] = a[ini + i] * (1 - k) + b[melhor + i] * k; }
  return r;
}
/** Fecha o laço: o fim cruza para o começo, sem estalo. */
function laco(x, cruz = 0.06) {
  const n = Math.round(cruz * SR), F = Math.round(0.03 * SR);
  let melhor = 0, maior = -Infinity; // recua o fim até casar com o começo
  for (let d = 0; d < F; d += 2) { let s = 0; const ini = x.length - n - d; for (let i = 0; i < n; i += 4) s += x[ini + i] * x[i]; if (s > maior) { maior = s; melhor = d; } }
  const r = x.slice(0, x.length - n - melhor), ini = r.length;
  for (let i = 0; i < n; i++) { const k = i / n; r[i] = x[ini + i] * (1 - k) + x[i] * k; }
  return r;
}
/** Leva um trecho em que o giro muda para um giro constante. `curva` = [tempo, explosões por segundo]. */
function aplaina(curva, alvo) {
  const fonte = onda.motor, sai = [], fim = curva.at(-1)[0];
  for (let t = curva[0][0], j = 0; t < fim;) {
    while (t > curva[j + 1][0]) j++;
    const [t0, f0] = curva[j], [t1, f1] = curva[j + 1], f = f0 + ((f1 - f0) * (t - t0)) / (t1 - t0), p = t * SR, i = Math.floor(p);
    sai.push(fonte[i] + (fonte[i + 1] - fonte[i]) * (p - i)); t += alvo / f / SR;
  }
  return nivela(Float32Array.from(sai));
}
/** Tira o sobe e desce de volume do trecho, sem mexer nas explosões. */
function nivela(x, alvo = 0.16) {
  const J = Math.round(0.12 * SR), ac = new Float64Array(x.length + 1);
  for (let i = 0; i < x.length; i++) ac[i + 1] = ac[i] + x[i] * x[i];
  return x.map((v, i) => { const a = Math.max(0, i - J), b = Math.min(x.length, i + J); return (v * alvo) / Math.sqrt((ac[b] - ac[a]) / (b - a) + 1e-9); });
}
function grava(nome, x) {
  const p = pico(x); if (p > 0.98) x = ganho(x, 0.98 / p);
  const b = Buffer.alloc(44 + x.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(x.length * 2, 40);
  x.forEach((v, i) => b.writeInt16LE(Math.round(v * 32767), 44 + i * 2));
  writeFileSync(join(SAIDA, nome + '.wav'), b);
  console.log(`${nome.padEnd(16)} ${(x.length / SR).toFixed(2)} s  ${(b.length / 1024).toFixed(0)} KB  rms ${rms(x).toFixed(3)}`);
}
const forte = (x, p = 0.8) => ganho(x, p / pico(x));

// Giro medido por autocorrelação na gravação (explosões/s × 30 = rpm no motor de 4 cilindros).
// Laços: lenta 1200 rpm, meio 2160 rpm, alta 3360 rpm — os mesmos números estão em src/core/som.ts.
grava('motor-lenta', laco(nivela(corta('motor', 19.2, 23.5))));
grava('motor-meio', laco([
  aplaina([[31.6, 66], [31.75, 66], [32.05, 78], [32.2, 82]], 72),
  aplaina([[33.1, 89], [33.25, 80], [33.4, 77], [33.55, 69], [33.7, 63], [33.85, 57]], 72),
  aplaina([[29.35, 85], [29.5, 75], [29.65, 67], [29.8, 63], [29.95, 58]], 72),
  aplaina([[36.85, 87], [37, 83], [37.15, 74], [37.3, 68], [37.45, 61]], 72),
].reduce((a, b) => emenda(a, b))));
grava('motor-alta', laco([
  aplaina([[34.45, 98], [34.75, 100], [34.9, 103], [35.05, 114], [35.35, 129], [35.65, 135], [35.95, 154], [36.1, 158], [36.25, 135], [36.55, 114], [36.7, 100]], 112),
  aplaina([[28.65, 97], [28.9, 100], [29.05, 98], [29.2, 91]], 112),
  aplaina([[32.45, 98], [32.65, 105], [32.8, 108], [32.95, 105]], 112),
].reduce((a, b) => emenda(a, b))));
grava('partida', pontas(forte(corta('motor', 0.27, 2.7), 0.9), 0.01, 0.5));
const gira = corta('arranque', 0.62, 1.08);
grava('arranque', pontas(forte([gira, gira, gira, corta('arranque', 0.62, 1.7)].reduce((a, b) => emenda(a, b, 0.05, 0.1), corta('arranque', 0.27, 1.08)), 0.85), 0.01, 0.25));
grava('buzina', pontas(forte(corta('buzina', 1.88, 2.35), 0.7), 0.004, 0.08));
grava('catraca-1', pontas(forte(corta('soquete', 0.08, 0.62), 0.6), 0.004, 0.08));
grava('catraca-2', pontas(forte(corta('catraca', 3.22, 3.62), 0.6), 0.004, 0.08));
grava('catraca-3', pontas(forte(corta('catraca', 2.25, 2.72), 0.6), 0.004, 0.08));
grava('seta-liga', pontas(forte(corta('seta', 0.43, 0.49), 0.5), 0.001, 0.01));
grava('seta-desliga', pontas(forte(corta('seta', 0.78, 0.845), 0.4), 0.001, 0.01));
grava('alavanca', pontas(forte(corta('seta', 0.15, 0.29), 0.6), 0.001, 0.04));
grava('palheta', pontas(forte(corta('limpador', 1.05, 1.75), 0.5), 0.12, 0.2));
