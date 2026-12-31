// Dama brasileira: captura obrigatória, vale a que come mais, pedra come para trás e dama voa.
export type Casa = 0 | 1 | 2 | -1 | -2; // positivo: jogador (sobe); negativo: adversário (desce); 2 é dama
export type Mesa = Casa[];
export interface Lance { /** Casas por onde passa, da saída à chegada. */ cam: number[]; come: number[] }
const DIAG = [[-1, -1], [-1, 1], [1, -1], [1, 1]] as const;
const dentro = (l: number, c: number) => l >= 0 && l < 8 && c >= 0 && c < 8;
export const inicio = (): Mesa => Array.from({ length: 64 }, (_, i) => { const l = i >> 3, c = i & 7; return (l + c) % 2 === 0 ? 0 : l < 3 ? -1 : l > 4 ? 1 : 0; });

function capturas(m: Mesa, de: number, lado: number, dama: boolean, comidas: number[], cam: number[]): Lance[] {
  const r: Lance[] = [], l0 = de >> 3, c0 = de & 7;
  for (const [dl, dc] of DIAG) {
    let l = l0 + dl, c = c0 + dc; if (dama) while (dentro(l, c) && !m[l * 8 + c]) { l += dl; c += dc; }
    if (!dentro(l, c)) continue; const alvo = l * 8 + c; if (Math.sign(m[alvo]) !== -lado || comidas.includes(alvo)) continue;
    for (let k = 1; ; k++) {
      const a = l + dl * k, b = c + dc * k, pouso = a * 8 + b; if (!dentro(a, b) || m[pouso]) break;
      const seg = capturas(m, pouso, lado, dama, [...comidas, alvo], [...cam, pouso]);
      r.push(...(seg.length ? seg : [{ cam: [...cam, pouso], come: [...comidas, alvo] }])); if (!dama) break;
    }
  }
  return r;
}
export function lances(m: Mesa, lado: 1 | -1): Lance[] {
  const comer: Lance[] = [], andar: Lance[] = [];
  m.forEach((p, i) => {
    if (Math.sign(p) !== lado) return; const dama = Math.abs(p) === 2, sem = [...m]; sem[i] = 0; // a casa de saída fica livre durante a captura
    comer.push(...capturas(sem, i, lado, dama, [], [i]));
    for (const [dl, dc] of DIAG) { if (!dama && dl !== -lado) continue; for (let k = 1; k < 8; k++) { const l = (i >> 3) + dl * k, c = (i & 7) + dc * k; if (!dentro(l, c) || m[l * 8 + c]) break; andar.push({ cam: [i, l * 8 + c], come: [] }); if (!dama) break; } }
  });
  if (!comer.length) return andar; const mais = Math.max(...comer.map((x) => x.come.length)); return comer.filter((x) => x.come.length === mais);
}
export function aplicar(m: Mesa, x: Lance): Mesa {
  const n = [...m], de = x.cam[0], para = x.cam.at(-1)!, p = n[de]; n[de] = 0; x.come.forEach((i) => { n[i] = 0; });
  n[para] = p === 1 && para < 8 ? 2 : p === -1 && para >= 56 ? -2 : p; return n;
}
const valor = (m: Mesa) => m.reduce<number>((s, p, i) => s + (p === 1 ? 10 + (7 - (i >> 3)) * 0.4 : p === -1 ? -10 - (i >> 3) * 0.4 : p * 14), 0);
function busca(m: Mesa, lado: 1 | -1, fundo: number, a: number, b: number): number {
  const ls = lances(m, lado); if (!ls.length) return -lado * (900 + fundo); if (fundo <= 0 && !ls[0].come.length) return valor(m);
  let v = lado > 0 ? -Infinity : Infinity;
  for (const x of ls) { const k = busca(aplicar(m, x), -lado as 1 | -1, fundo - 1, a, b); if (lado > 0) { v = Math.max(v, k); a = Math.max(a, v); } else { v = Math.min(v, k); b = Math.min(b, v); } if (b <= a) break; }
  return v;
}
/** O velhinho pensa `fundo` lances à frente e às vezes se distrai. */
export function pensar(m: Mesa, lado: 1 | -1, fundo = 3, distrai = 0.12): Lance | null {
  const ls = lances(m, lado); if (!ls.length) return null; if (Math.random() < distrai) return ls[Math.floor(Math.random() * ls.length)];
  const notas = ls.map((x) => ({ x, v: busca(aplicar(m, x), -lado as 1 | -1, fundo - 1, -Infinity, Infinity) * lado + Math.random() * 0.5 }));
  return notas.reduce((p, q) => (q.v > p.v ? q : p)).x;
}
