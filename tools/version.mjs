/* Prepara una publicación: node tools/version.mjs 1.0.1
   Actualiza la versión visible y la lista de archivos del Service Worker. Sin dependencias. */
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const R = join(dirname(fileURLToPath(import.meta.url)), '..'), lee = f => readFileSync(join(R, f), 'utf8');
let v = process.argv[2]; const ins = lee('js/instalar.js');
if (v && !/^\d+\.\d+\.\d+$/.test(v)) { console.error('Usa el formato 1.2.3'); process.exit(1); }
if (v) writeFileSync(join(R, 'js/instalar.js'), ins.replace(/VERSION = '[^']+'/, `VERSION = '${v}'`)); else v = ins.match(/VERSION = '([^']+)'/)[1];
const anda = d => readdirSync(join(R, d)).flatMap(n => { const p = d ? `${d}/${n}` : n; return statSync(join(R, p)).isDirectory() ? anda(p) : [p]; });
const arch = ['index.html', 'manifest.webmanifest', ...['css', 'js', 'fonts', 'icons'].flatMap(anda)].filter(f => !/LICENSE|captura-|fuente/.test(f)).sort();
const h = createHash('sha256'); arch.forEach(f => h.update(f).update(readFileSync(join(R, f))));
const id = `${v}-${h.digest('hex').slice(0, 8)}`;
writeFileSync(join(R, 'sw.js'), lee('sw.js').replace(/const VERSION = '[^']*';/, `const VERSION = '${id}';`).replace(/const ARCHIVOS = \[[\s\S]*?\];/, `const ARCHIVOS = [\n  './',\n${arch.filter(f => f !== 'index.html').map(f => `  '${f}',`).join('\n')}\n];`));
console.log(`Versión ${id}: ${arch.length} archivos en caché`);
