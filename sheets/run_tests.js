#!/usr/bin/env node
// Run the Apps Script toolkit tests locally: `node sheets/run_tests.js`
// Loads Code.gs + Tests.gs into one VM context with a tiny `Utilities` shim.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const Utilities = {
  base64Decode: (s) => Array.from(Buffer.from(s, 'base64')),
  base64Encode: (s) => Buffer.from(String(s), 'utf8').toString('base64'),
  newBlob: (bytes) => ({ getDataAsString: () => Buffer.from(bytes).toString('utf8') }),
  Charset: { UTF_8: 'UTF-8' },
};

const ctx = vm.createContext({ Utilities, console });
for (const f of ['Code.gs', 'Tests.gs']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, f), 'utf8'), ctx, { filename: f });
}
try {
  console.log(vm.runInContext('RUN_TESTS()', ctx));
} catch (e) {
  console.error(e.message);
  process.exit(1);
}
