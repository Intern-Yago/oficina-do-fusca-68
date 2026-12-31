// Joga todas as missões pelas regras reais (src/core/estado.ts), sem navegador.
// Uso: npm test
import { build } from 'esbuild';
import assert from 'node:assert/strict';

const memoria = new Map();
globalThis.localStorage = { getItem: (k) => memoria.get(k) ?? null, setItem: (k, v) => memoria.set(k, v) };
const { outputFiles } = await build({
  stdin: { contents: `export * from './src/core/estado'; export * from './src/missions/gerador'; export * from './src/data'; export * from './src/data/provas'; export { reacoes } from './src/core/comandos'; export * from './src/core/multimetro'; export * from './src/data/falas';`, resolveDir: new URL('..', import.meta.url).pathname.replace(/^\/(\w:)/, '$1'), loader: 'ts' },
  bundle: true, write: false, format: 'esm', logLevel: 'error',
});
const { estado, gerarOS, osDaCampanha, DADOS, PECAS, item, FALAS_QUEIXA, FALAS_CAMPANHA, PROVAS, reacoes, escalas, medir, MODOS } = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].contents).toString('base64')}`);

const ligar = (r) => { if (r !== 'any') { const x = estado.girarChave(r); assert(x.ok, `chave ${r}: ${x.texto}`); } };
function jogar(os, nome) {
  try {
    estado.iniciar(os);
    const t = () => estado.trabalho;
    for (const p of [...os.testes, ...os.passos]) assert.equal(PECAS[p.peca]?.estacao, p.estacao, `peça ${p.peca} fora da estação ${p.estacao}`);
    assert.equal(new Set(os.testes.map((x) => x.id)).size, os.testes.length, 'teste repetido');
    assert.equal(os.hipoteses.filter((h) => h.certa).length, 1, 'uma hipótese certa');
    assert(os.hipoteses.length >= 2, 'hipóteses de menos');
    assert(!/undefined|NaN|\[object/.test(JSON.stringify(os)), 'texto quebrado');
    estado.fase('investigar');
    assert(!estado.diagnosticar(os.hipoteses.find((h) => h.certa).id).ok, 'diagnóstico sem prova deveria travar');
    assert(!estado.comprar(DADOS.catalog[0].id).ok, 'compra sem diagnóstico deveria travar');
    for (const x of os.testes) { ligar(x.requer); const rodas = estado.faltaMedir(x); if (rodas.length) assert(!estado.testar(x.id).ok, `mediu sem passar nas rodas: ${x.nome}`);
      for (const q of rodas) estado.medirPneu(q);
      const r = estado.testar(x.id); assert(r.ok, `teste ${x.nome}: ${r.texto}`); }
    const errada = os.hipoteses.find((h) => !h.certa);
    assert(!estado.diagnosticar(errada.id).ok);
    assert(estado.diagnosticar(os.hipoteses.find((h) => h.certa).id).ok);
    const pedidas = estado.pecasDaOS();
    if (pedidas.length) {
      const fora = DADOS.catalog.find((i) => !pedidas.some((p) => p.aceitos.includes(i.id)));
      estado.comprar(fora.id); estado.mover('caminho', 'porta'); estado.mover('porta', 'maosFechada'); estado.mover('maosFechada', 'bancada');
      const r = estado.conferir(t().pecas[0].uid);
      assert(!r.ok && r.texto.includes('não libera esta OS') && r.texto.includes(pedidas[0].nome), `aviso de peça errada: ${r.texto}`);
      assert.equal(estado.faltando().length, pedidas.length);
      for (const p of pedidas) assert(estado.comprar(p.itemId).ok);
      assert.equal(estado.faltando().length, 0, 'peça certa não reconhecida');
      for (let v = 0; v < 3 && t().pecas.some((p) => p.local !== 'testada'); v++) {
        estado.mover('caminho', 'porta'); estado.mover('porta', 'maosFechada'); estado.mover('maosFechada', 'bancada');
        for (const p of t().pecas.filter((x) => x.local === 'bancada').map((x) => x.uid)) {
          assert(!estado.conferir(p).ok, 'peça passou sem teste de bancada');
          const pc = t().pecas.find((x) => x.uid === p), es = PROVAS[pc.itemId];
          assert(es?.length, `sem teste de bancada: ${pc.itemId}`);
          for (let k = 0; k < es.length && estado.provar(p); k++);
          estado.conferir(p);
        }
      }
      estado.mover('testada', 'maos');
      assert(os.orcamento >= pedidas.reduce((s, p) => s + item(p.itemId).price, 0), 'orçamento não paga as peças');
    }
    // O defeito some do carro quando a peça está no lugar, antes do teste final e nunca antes da peça.
    const ruim = JSON.stringify(reacoes(os, false)) !== JSON.stringify(reacoes(os, true)), ultima = os.passos.reduce((u, p, i) => (p.pecas.length ? i : u), -1);
    os.passos.forEach((p, i) => {
      assert(estado.objetivo()); assert(!(p.pecas.length && p.requer !== 'off'), `instala com a chave ligada: ${p.nome}`);
      if (i <= ultima) assert(!estado.curado(), `curado antes da peça: ${p.nome}`);
      if (p.requer === 'contato' || p.requer === 'running') { if (i > ultima) assert(estado.curado(), `testa com defeito: ${p.nome}`); assert(!estado.semBateria()); }
      ligar(p.requer);
      const rodas = estado.faltaCalibrar(p); if (rodas.length) assert(!estado.executarPasso().ok, `calibrou sem passar nas rodas: ${p.nome}`);
      for (const q of rodas) assert(estado.calibrarPneu(q).ok);
      const r = estado.executarPasso(); assert(r.ok, `passo ${p.nome}: ${r.texto}`);
    });
    if (ruim) assert(estado.curado());
    assert.equal(t().fase, 'testeFinal');
    assert(estado.testeFinal().ok, 'teste final travado');
    const r = estado.entregar();
    assert(r.nota > 0 && r.nota <= 100 && r.xp > 0); assert(r.meta <= os.prazo && r.tempo <= r.meta + 60, 'meta de tempo impossível');
    estado.desistir();
  } catch (e) { throw new Error(`${nome}: ${e.message}`); }
}
// Falas: toda queixa e missão tem conversa própria, sem repetir o texto da ficha.
const fichas = new Set([...DADOS.complaints, ...DADOS.crafted].map((q) => q.symptom)), vistas = new Set();
const conferirFalas = (ids, falas) => {
  assert.deepEqual(Object.keys(falas).sort(), [...ids].sort(), 'falas faltando ou sobrando');
  for (const [id, f] of Object.entries(falas)) for (const x of [...f.conversa, f.espera, f.tchau]) {
    assert(!fichas.has(x), `${id}: cliente lendo a ficha`); assert(!vistas.has(x), `${id}: fala repetida "${x}"`); vistas.add(x);
    assert(x.length <= 180, `${id}: fala longa (${x.length}) "${x}"`); assert(!/\p{Extended_Pictographic}/u.test(x), `${id}: emoji`);
  }
};
conferirFalas(DADOS.complaints.map((q) => q.id), FALAS_QUEIXA);
conferirFalas(DADOS.campaign.map((m) => m.id), FALAS_CAMPANHA);
// Multímetro: cada teste tem escala que serve; as outras não aprovam e explicam o porquê.
for (const [id, es] of Object.entries(PROVAS)) for (const e of es.filter((x) => x.f === 'multimetro')) for (const m of MODOS) {
  const r = medir(e, true, m); assert.equal(r.ok, escalas(e).includes(m), `${id}: escala ${m}`); assert(r.ok || r.aviso, `${id}: escala ${m} sem aviso`);
}
let n = 0; const erros = [];
const tenta = (f, nome) => { n++; try { jogar(f(), nome); } catch (e) { erros.push(e.message); } };
for (const q of DADOS.complaints) for (const c of q.causes) for (const d of ['facil', 'media', 'dificil', 'especialista']) tenta(() => gerarOS({ queixaId: q.id, causaId: c.id, dificuldade: d }), `${q.id}/${c.id}/${d}`);
for (const m of DADOS.campaign) { if (estado.proximaCampanha()?.id !== m.id) erros.push(`ordem da campanha em ${m.id}`); tenta(() => osDaCampanha(m), m.id); }
assert.equal(estado.proximaCampanha(), undefined, 'campanha não terminou');
console.log(`${n - erros.length}/${n} missões jogadas até a entrega.`);
if (erros.length) { console.error([...new Set(erros)].slice(0, 25).join('\n')); process.exit(1); }
