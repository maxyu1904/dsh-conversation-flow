import { build } from 'esbuild';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const pkgJson = JSON.parse(await fs.readFile(path.join(rootDir, 'package.json'), 'utf8'));
const PACKAGE_ID = pkgJson.name;

// 1. Build Host bundle -> lib/index.js (ESM for Node.js DSH Cordis host)
await fs.mkdir(path.join(rootDir, 'lib'), { recursive: true });
await build({
  entryPoints: [path.join(rootDir, 'src/host/index.ts')],
  outfile: path.join(rootDir, 'lib/index.js'),
  bundle: true,
  platform: 'node',
  target: 'node20',
  format: 'esm',
  external: ['@deepseek-ai/*'],
  sourcemap: false,
});
console.log('Built lib/index.js');

// 2. Build Client bundle -> client/client.js
//    Wrapped in DeepSeek Harness's window.__ModuleLoader__.load({ id, factory(require) { ... } })
//    Externalizes React & @deepseek-ai/* so the plugin shares DSH's exact React runtime instance.
await fs.mkdir(path.join(rootDir, 'client'), { recursive: true });

const cssContent = await fs.readFile(path.join(rootDir, 'src/ui/styles.css'), 'utf8');

const result = await build({
  entryPoints: [path.join(rootDir, 'src/client/index.ts')],
  bundle: true,
  write: false,
  platform: 'browser',
  target: 'es2022',
  format: 'cjs',
  jsx: 'automatic',
  external: ['react', 'react-dom', 'react/jsx-runtime', '@deepseek-ai/*'],
  define: {
    __CF_INLINE_CSS__: JSON.stringify(cssContent),
  },
  minify: false,
});

const cjsCode = result.outputFiles[0].text;

const wrappedClient = `window.__ModuleLoader__.load({
  id: ${JSON.stringify(PACKAGE_ID)},
  factory(require) {
    var module = { exports: {} };
    var exports = module.exports;
    Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
${cjsCode}
    return module.exports;
  },
});
`;

await fs.writeFile(path.join(rootDir, 'client/client.js'), wrappedClient, 'utf8');
console.log(
  `Built client/client.js (${(Buffer.byteLength(wrappedClient) / 1024).toFixed(1)} KB)`,
);
