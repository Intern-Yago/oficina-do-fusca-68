import type Phaser from 'phaser';
import { FUSCA } from '../art/fusca';
import type { Cena } from '../core/cenas';
import { som } from '../core/som';

type J = Phaser.Physics.Arcade.Sprite; type G = Phaser.GameObjects.Graphics;
export interface Palco { j: J; g: G; box: { x: number; y: number }; cor: number; erguer: (px: number) => void; sujar: () => void }
/** `dur` em segundos; `quadro` desenha o instante t; `careta`: termina piscando e suspirando. */
interface Roteiro { dur: number; careta?: number; quadro: (t: number, antes: number, p: Palco) => void }
const entre = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));
/** Verdadeiro uma vez a cada `cada` segundos dentro do intervalo. */
const bate = (t: number, antes: number, cada: number, de = 0, ate = 99) => t >= de && t < ate && Math.floor(t / cada) !== Math.floor(antes / cada);
const passou = (t: number, antes: number, q: number) => antes < q && t >= q;
const nuvem = (g: G, x: number, y: number, r: number, a: number, cor = 0xb9b4ac) => { g.fillStyle(cor, a).fillCircle(Math.round(x), Math.round(y), r); };

const embaixo = (oleo: boolean): Roteiro => ({
  dur: 4.6,
  quadro(t, antes, { j, g, box, erguer, sujar }) {
    const ergue = entre(t, 0, 0.4) - entre(t, 4.2, 4.6), dentro = entre(t, 0.5, 1.1) - entre(t, 3.4, 3.9), y = box.y;
    erguer(ergue * 7);
    g.setDepth(y - 5);
    if (ergue > 0.9) for (const x of [box.x + 52, box.x + 112]) g.fillStyle(0x1d1519, 1).fillTriangle(x - 7, y + 1, x + 7, y + 1, x, y - 12).fillStyle(0xc2272d, 1).fillTriangle(x - 5, y, x + 5, y, x, y - 9);
    const deitado = t > 0.45 && t < 3.95;
    if (deitado) {
      const trabalha = t > 1.1 && t < 3.4;
      j.setAngle(90).setFrame(trabalha ? `baixo-${[1, 0, 3, 0][Math.floor(t * 7) % 4]}` : 'baixo-0').setPosition(box.x - 48 + dentro * 40, y - 7).setDepth(y - 6);
      if (oleo && t > 1.7) { const k = entre(t, 1.7, 3.2); g.fillStyle(0x17100d, 1).fillEllipse(box.x + 44, y + 1, 10 + 30 * k, 2 + 5 * k); if (t < 3) g.fillRect(box.x + 43, y - 8 + ((t * 30) % 8), 2, 3); }
    } else j.setAngle(0).setFrame('baixo-0').setPosition(box.x - 34, y + 4).setDepth(y + 4);
    if (bate(t, antes, 0.7, 1.2, 3.3)) som.ferramenta();
    if (oleo && passou(t, antes, 1.7)) som.borrifo();
    if (oleo && passou(t, antes, 2.4)) sujar();
  },
});

const ROTEIROS: Record<Exclude<Cena, 'choqueMolhado'>, Roteiro> = {
  curto: {
    dur: 2.2, careta: 0.001,
    quadro(t, antes, { j, g, box }) {
      const y = box.y + 11, bx = box.x + 111, by = box.y - 26, x = bx + 6, foge = entre(t, 0.55, 0.85);
      j.setFlipX(false).setFrame(t < 0.55 ? 'cima-0' : t < 0.95 ? 'baixo-0' : 'sentado').setPosition(x + foge * 16, y + foge * 10 - Math.sin(foge * Math.PI) * 9).setDepth(y + 20); g.setDepth(y + 21);
      if (t > 0.4 && t < 1.1) { const k = entre(t, 0.4, 1.1); g.fillStyle(0xfff3c0, 0.75 * (1 - k)).fillCircle(bx, by, 6 + k * 9); for (let i = 0; i < 14; i++) { const a = i * 2.4, r = k * (16 + (i * 7) % 18); g.fillStyle(i % 3 ? 0xffc629 : 0xffffff, 1 - k * 0.6).fillRect(Math.round(bx + Math.cos(a) * r), Math.round(by + Math.sin(a) * r * 0.7 + k * k * 22), 2, 2); } }
      if (t > 0.8) for (let i = 0; i < 3; i++) nuvem(g, bx + Math.sin(i * 2 + t * 3) * 4, by - 4 - ((t * 15 + i * 7) % 22), 3 + i, 0.45);
      if (passou(t, antes, 0.4)) som.pipoco(); if (passou(t, antes, 0.95)) som.amassou();
    },
  },
  oleo: embaixo(true), embaixo: embaixo(false),
  fumaca: {
    dur: 2.7, careta: 1.15,
    quadro(t, antes, { j, g, box, cor }) {
      const x = box.x + FUSCA.w + 14, y = box.y + 3, tosse = t > 0.9 ? Math.round(Math.sin(t * 26) * 1.6) * (Math.floor(t * 2.4) % 2) : 0;
      j.setFlipX(false).setFrame('lado-0').setPosition(x + tosse, y).setDepth(y);
      g.setDepth(y + 1);
      // Tampa do motor levantando, com a dobradiça em cima
      const a = 1.05 - entre(t, 0.1, 0.45) * 1.35, px = box.x + 141, py = box.y - 40, l = 22;
      g.lineStyle(5, 0x1d1519, 1).lineBetween(px, py, px + Math.cos(a) * l, py + Math.sin(a) * l).lineStyle(3, cor, 1).lineBetween(px, py, px + Math.cos(a) * l, py + Math.sin(a) * l);
      for (let i = 0; i < 16; i++) { const k = (t - 0.35 - i * 0.12) / 0.95; if (k > 0 && k < 1) nuvem(g, px + 12 + k * (x - px - 4), py + 14 - k * 10 + Math.sin(i * 2.1 + k * 4) * 4, 3 + k * 8, 0.75 * (1 - k * 0.8), i % 3 ? 0x8d8880 : 0x5f5a55); }
      if (passou(t, antes, 0.12)) som.tampa(true);
      if (bate(t, antes, 0.55, 0.9)) som.tosse();
    },
  },
  choque: {
    dur: 2.1, careta: 0.001,
    quadro(t, antes, { j, g, box }) {
      const x = box.x + FUSCA.w + 12, y = box.y + 3, leva = t > 0.6 && t < 1.35, pisca = Math.floor(t * 18) % 2;
      j.setFlipX(false).setPosition(x + (leva ? (pisca ? 1 : -1) : 0), y - (leva ? 3 : 0)).setDepth(y).setFrame(t < 1.35 ? 'lado-0' : 'baixo-0');
      if (leva) j.setTintFill(pisca ? 0xfff3a0 : 0x1d1519); else j.clearTint();
      g.setDepth(y + 1);
      if (leva) for (let i = 0; i < 4; i++) { const s = i % 2 ? 1 : -1, y1 = y - 12 - i * 8, d = pisca ? 3 : -2; g.lineStyle(2, 0xffe23a, 1).beginPath(); g.moveTo(x + s * 11, y1); g.lineTo(x + s * 16, y1 - 5 + d); g.lineTo(x + s * 19, y1 + d); g.lineTo(x + s * 25, y1 - 6); g.strokePath(); }
      if (t >= 1.35) for (let i = 0; i < 3; i++) nuvem(g, x - 5 + i * 5, y - 46 - ((t * 14 + i * 5) % 14), 2.5, 0.5);
      // O boné pula e o cabelo fica em pé
      if (t > 0.6) { const v = t - 0.6, sobe = Math.max(0, 24 * Math.sin(Math.min(1, v / 1.4) * Math.PI)); if (sobe > 1) { const h = y - 43; g.fillStyle(0x2b2118, 1).fillRect(x - 8, h + 1, 16, 7); for (let i = 0; i < 5; i++) g.fillTriangle(x - 8 + i * 3.4, h + 2, x - 4.6 + i * 3.4, h + 2, x - 9 + i * 4.4, h - 8); g.fillStyle(0x1d1519, 1).fillRect(x - 9, h - sobe - 5, 18, 8).fillStyle(0xc2272d, 1).fillRect(x - 8, h - sobe - 4, 16, 6); } }
      if (passou(t, antes, 0.6)) som.choque();
    },
  },
  calibrar: {
    dur: 2.8,
    quadro(t, antes, { j, g, box }) {
      const x = box.x + 58, y = box.y + 11, rx = box.x + FUSCA.rodaFrente + 8, ry = box.y - 8, foge = t > 1.3 && t < 2;
      j.setFlipX(false).setFrame(foge ? `lado-${Math.floor(t * 12) % 4}` : 'lado-0').setPosition(x + (foge ? Math.sin(t * 20) * 3 : 0), y - (foge ? Math.abs(Math.sin(t * 14)) * 5 : 0)).setDepth(y);
      g.setDepth(y + 1).lineStyle(3, 0x1d1519, 1).beginPath();
      // Mangueira: escapa da válvula e dança, depois volta para o lugar
      const px = foge ? x - 16 + Math.sin(t * 23) * 14 : rx, py = foge ? y - 34 + Math.cos(t * 17) * 12 : ry;
      for (let i = 0; i <= 14; i++) { const k = i / 14, qx = px + (x + 40 - px) * k, qy = py + (y - 2 - py) * k + Math.sin(k * 9 + t * (foge ? 26 : 4)) * (foge ? 7 : 2) * Math.sin(k * 3.1); if (i) g.lineTo(qx, qy); else g.moveTo(qx, qy); }
      g.strokePath().fillStyle(0xffc629, 1).fillRect(px - 2, py - 2, 4, 4);
      if (foge) for (let i = 0; i < 4; i++) nuvem(g, px - 5 - ((t * 40 + i * 6) % 22), py - 3 + i * 2, 2 + i * 0.6, 0.6, 0xf4f7f5);
      if (passou(t, antes, 0.2) || passou(t, antes, 2.1)) som.ar(0.5); if (passou(t, antes, 1.3)) som.ar(0.7);
    },
  },
  apertar: {
    dur: 2.6,
    quadro(t, antes, { j, g, box }) {
      const x = box.x + 60, y = box.y + 11, rx = box.x + FUSCA.rodaFrente, ry = box.y - 12, forca = Math.max(0, Math.sin(t * 5.2));
      j.setFlipX(false).setFrame(forca > 0.5 ? 'lado-1' : 'lado-0').setPosition(x - forca * 4, y).setAngle(-forca * 9).setDepth(y);
      if (forca > 0.6) j.setTint(0xffb3a4); else j.clearTint();
      const mx = x - 11 - forca * 5, my = y - 22 + forca * 9;
      g.setDepth(y + 1).lineStyle(5, 0x1d1519, 1).lineBetween(rx, ry, mx, my).lineStyle(3, 0xc3c8cc, 1).lineBetween(rx, ry, mx, my).fillStyle(0x1d1519, 1).fillCircle(rx, ry, 4).fillStyle(0xc3c8cc, 1).fillCircle(rx, ry, 2.5);
      if (forca > 0.2) for (let i = 0; i < 3; i++) g.fillStyle(0x7fc4dc, 1).fillRect(x + 5 + i * 4 + forca * 4, y - 44 - forca * 4 + i * 5, 2, 3);
      if (bate(t, antes, 1.21, 0.1)) som.ferramenta(); if (passou(t, antes, 2.4)) som.chave();
    },
  },
  polir: {
    dur: 3,
    quadro(t, antes, { j, g, box }) {
      const k = 0.5 - 0.5 * Math.cos(t * 2.1), x = box.x + 40 + k * 92, y = box.y + 11, mao = Math.sin(t * 15) * 5;
      j.setFrame(`cima-${Math.floor(t * 7) % 4}`).setPosition(x, y).setDepth(y);
      g.setDepth(y + 1).fillStyle(0x1d1519, 1).fillRect(x + 7 + mao, y - 33 + mao * 0.4, 10, 8).fillStyle(0xf2f1e6, 1).fillRect(x + 8 + mao, y - 32 + mao * 0.4, 8, 6);
      for (let i = 0; i < 6; i++) { const f = (t * 1.3 + i * 0.37) % 1, r = Math.round(Math.sin(f * Math.PI) * 4), sx = box.x + 24 + ((i * 47) % 124), sy = box.y - 24 - ((i * 13) % 22); if (t > 0.5 && r > 0) g.fillStyle(0xffffff, 1).fillRect(sx - r, sy, r * 2 + 1, 1).fillRect(sx, sy - r, 1, r * 2 + 1); }
      if (bate(t, antes, 0.42, 0.1)) som.esfrega(); if (passou(t, antes, 2.6)) som.brilho();
    },
  },
  sangrar: {
    dur: 1.7, careta: 0.001,
    quadro(t, antes, { j, g, box }) {
      const x = box.x + 62, y = box.y + 11, rx = box.x + FUSCA.rodaFrente + 6, ry = box.y - 14;
      j.setFlipX(false).setFrame('lado-0').setPosition(x + (t > 0.7 && t < 1.2 ? 2 : 0), y).setDepth(y); g.setDepth(y + 1);
      if (t > 0.45 && t < 1.2) for (let i = 0; i < 12; i++) { const k = (t * 2.6 + i / 12) % 1; g.fillStyle(i % 3 ? 0xd8b45a : 0xf4e2a8, 1).fillRect(rx + k * (x - 4 - rx), ry - k * 20 - Math.sin(k * 3.1) * 7, 2, 2); }
      if (t > 0.8) for (let i = 0; i < 5; i++) g.fillStyle(0xd8b45a, 1).fillRect(x - 6 + i * 2.6, y - 34 + ((t * 9 + i * 4) % 13), 2, 2);
      if (passou(t, antes, 0.45)) { som.borrifo(); som.ar(0.5); }
    },
  },
};
export const roteiroDa = (c: Cena): Roteiro => ROTEIROS[c === 'choqueMolhado' ? 'choque' : c];
