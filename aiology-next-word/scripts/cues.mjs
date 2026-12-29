// The sounds a series film asks for, read from its drawing code: node scripts/cues.mjs <name ..>  -> out/voice/<name>/cues.json  (voice/sound.py plays them)
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..').replaceAll('\\', '/'), req = createRequire(R + '/x.js');
for (const n of process.argv.slice(2)) {
  const D = `${R}/out/voice/${n}`; fs.mkdirSync(D, { recursive: true });
  await req('esbuild').build({ stdin: { contents: `import F from '${R}/src/films/series/${n}.ts'; import { film, cues } from '${R}/src/films/series/kit.ts'; film(F); export default { end: F.time.end, cues: cues() };`, resolveDir: R, loader: 'ts' }, bundle: true, outfile: D + '/cues.mjs', format: 'esm', platform: 'node', loader: { '.json': 'json' }, logLevel: 'error' });
  const x = (await import(pathToFileURL(D + '/cues.mjs') + '?' + Date.now())).default; fs.rmSync(D + '/cues.mjs'); fs.writeFileSync(D + '/cues.json', JSON.stringify(x)); console.log(n, x.end, x.cues.length, 'cues');
}
