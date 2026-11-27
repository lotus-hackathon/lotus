// Isolated audit probes: no real DB, credentials, network, or provider calls.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('../fe/node_modules/typescript');
function load(file, overrides = {}) {
  const source = ts.transpileModule(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), {
    compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true},
  }).outputText;
  const exports = {};
  const context = { exports, require: (id) => overrides[id] ?? require(id), process, Buffer,
    crypto: require('node:crypto').webcrypto, console };
  vm.runInNewContext(source, context, {filename: file});
  return exports;
}
(async () => {
  let data = JSON.stringify({memories: [], personas: [], conversations: []});
  const fakeFs = {
    readFile: async () => data,
    mkdir: async () => {},
    writeFile: async (_file, content) => { data = content; },
  };
  const store = load('fe/lib/store.ts', {'fs/promises': fakeFs});
  await Promise.all(['A', 'B'].map(content => store.saveMemory({userId:'audit', content, age:22, year:2026})));
  console.log('Concurrent writes: expected 2 memories; actual', JSON.parse(data).memories.length);
  const safety = load('fe/lib/safety.ts');
  console.log('Benign English sentence:', JSON.stringify(safety.checkSafety('What will you do tomorrow?')));
  console.log('Vietnamese sensitive-topic sentence:', JSON.stringify(safety.checkSafety('Bạn nghĩ gì về cái chết?')));
  const formatter = load('fe/lib/response-formatter.ts');
  const forged = formatter.parseModelResponse(JSON.stringify({answer:'test',confidence:'high',basedOnMemories:[999]}), 'inferred', []);
  console.log('Unverified model provenance:', JSON.stringify({confidence:forged.confidence,basedOnMemories:forged.basedOnMemories}));
})();
