import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const nativeJsPath = path.resolve(__dirname, '../node_modules/rollup/dist/native.js');

if (fs.existsSync(nativeJsPath)) {
  let content = fs.readFileSync(nativeJsPath, 'utf8');
  if (!content.includes('require(\'@rollup/wasm-node/dist/native.js\')')) {
    content = content.replace(
      /const nativeModule = requireWithFriendlyError\([\s\S]*?\);/,
      `let nativeModule;
try {
  nativeModule = requireWithFriendlyError(
    existsSync(path.join(__dirname, localName)) ? localName : \`@rollup/rollup-\${packageBase}\`
  );
} catch (e) {
  nativeModule = require('@rollup/wasm-node/dist/native.js');
}`
    );
    fs.writeFileSync(nativeJsPath, content, 'utf8');
    console.log('✓ Applied Rollup WASM compatibility patch for Windows App Control');
  }
}

