// Copia o jogo compilado (dist/) para a raiz, que é o que o GitHub Pages serve (branch main).
// Uso: npm run publicar. Só mexe em index.html e assets/ da raiz, que são gerados.
import { cpSync, rmSync, writeFileSync } from 'node:fs';
const raiz = new URL('../', import.meta.url), em = (p) => new URL(p, raiz);
rmSync(em('assets/'), { recursive: true, force: true });
cpSync(em('dist/assets/'), em('assets/'), { recursive: true });
cpSync(em('dist/index.html'), em('index.html'));
writeFileSync(em('.nojekyll'), '');
console.log('Raiz atualizada. Falta commitar e subir para a main.');
