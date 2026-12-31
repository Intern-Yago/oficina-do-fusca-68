// Extrai o conteúdo do protótipo (prototipo/index.html) para src/data/jogo.json.
// Uso: npm run extrair   — rode de novo sempre que o protótipo mudar.
// O protótipo é um bundle compilado; a âncora abaixo fica logo depois de todos
// os dados e antes de montar a interface. Se ela sumir, o script avisa e para.
import { readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';

const raiz = new URL('../', import.meta.url);
const html = readFileSync(new URL('prototipo/index.html', raiz), 'utf8');
const js = html.match(/src="data:application\/javascript;base64,([^"]+)"/);
if (!js) throw new Error('Script embutido não encontrado no prototipo/index.html.');
const codigo = Buffer.from(js[1], 'base64').toString('utf8');

const ANCORA = 'var p=ya(de()),Oa=';
if (codigo.split(ANCORA).length !== 2) throw new Error('Âncora não encontrada: o bundle mudou. Atualize os nomes abaixo.');
const captura = `globalThis.__dados={complaints:pi,campaign:ze,spots:Ln,systems:Oo,catalog:se,accepted:zf,craftParts:i1,craftTests:Od,craftSteps:Rd,craftHints:Zx,stations:Qo,crafted:dt,clientStyles:Mf,clientNames:m4,skins:p4,hairs:f4,shirts:b4,carColors:g4,difficulties:d1,shopTips:n1};throw "PARE";`;

const falso = () => new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => '' : k === 'prototype' ? {} : falso()), apply: () => falso(), construct: () => ({}), set: () => true });
const ctx = { console, setTimeout, clearTimeout, MessageChannel, performance, navigator: { userAgent: '', platform: '' }, document: falso(), localStorage: { getItem: () => null, setItem() {} }, URL, TextEncoder, queueMicrotask };
ctx.window = ctx.self = ctx;
vm.createContext(ctx);
try { vm.runInContext(codigo.replace(ANCORA, () => captura + ANCORA), ctx, { timeout: 20000 }); } catch (e) { if (e !== 'PARE') throw e; }

const d = ctx.__dados;
d.clientNames = d.clientNames.map(([nome]) => nome);
// Regra 7 do CLAUDE.md: sem emojis na interface.
const limpo = JSON.parse(JSON.stringify(d, (k, v) => (k === 'icon' || k === 'emoji' ? undefined : typeof v === 'string' ? v.replace(/\p{Extended_Pictographic}\uFE0F?/gu, '').trimEnd() : v)));

const causas = limpo.complaints.flatMap((c) => c.causes);
const ids = new Set(limpo.catalog.map((i) => i.id));
for (const c of causas) for (const p of [c.part, ...(c.parts ?? [])]) if (p && !ids.has(p.itemId)) throw new Error(`Peça ${p.itemId} (causa ${c.id}) não existe na loja.`);
writeFileSync(new URL('src/data/jogo.json', raiz), JSON.stringify(limpo));
console.log(`${limpo.complaints.length} queixas, ${causas.length} causas, ${limpo.campaign.length} missões, ${limpo.catalog.length} peças.`);
// O React do bundle deixa um MessageChannel aberto, que prenderia o processo.
process.exit(0);
