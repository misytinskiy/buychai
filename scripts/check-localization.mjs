import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { createRequire } from 'node:module';

const root = path.resolve(import.meta.dirname, '..');
const messages = JSON.parse(fs.readFileSync(path.join(root, 'lib/i18n/messages.json'), 'utf8'));
for (const [key, entry] of Object.entries(messages)) {
  for (const locale of ['ru', 'kk', 'en']) assert.ok(entry[locale]?.trim(), `${locale}: missing translation for ${key}`);
}
// Execute the actual translator, transpiled with the project's existing TypeScript dependency.
const corePath = path.join(root, 'lib/i18n/core.ts');
const compiled = ts.transpileModule(fs.readFileSync(corePath, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true, target: ts.ScriptTarget.ES2020 },
}).outputText;
const compiledModule = { exports: {} };
new Function('require', 'module', 'exports', compiled)(createRequire(corePath), compiledModule, compiledModule.exports);
const { translator, isLocale } = compiledModule.exports;
assert.equal(isLocale('kk'), true);
assert.equal(isLocale('kz'), false);
assert.equal(isLocale('de'), false);
assert.equal(translator('en')('Корзина'), 'Cart');
assert.equal(translator('kk')('Корзина'), 'Себет');
assert.equal(translator('ru')('Explore tea'), 'Выбрать чай');
assert.equal(translator('en')('Фасовка: Ромашка'), 'Pack size: Chamomile');
assert.equal(translator('en')('30 г'), '30 g');
assert.equal(translator('kk')('2 мин'), '2 мин');
assert.equal(translator('en')('customer@example.com'), 'customer@example.com');
assert.equal(translator('en')('assortment-073'), 'assortment-073');
assert.equal(translator('en')('Новый текст редактора'), 'Новый текст редактора');
const object = { name: 'Корзина' };
assert.equal(translator('en')(object), object, 'Never mutate data objects');

// Cover current CMS content without sending data to any translation service.
if (process.argv.includes('--live')) {
  process.loadEnvFile(path.join(root, '.env.local'));
  const fields = new Set(['name','kind','region','harvest','description','brewing','note','flavors','title','category','alt','intro','text','caption','attribution','tags']);
  const properNames = new Set(['Tokusen','Premium grade','Fukami blend']);
  const missing = new Set();
  function inspect(key, value) {
    if (Array.isArray(value)) value.forEach(item => inspect(key, item));
    else if (value && typeof value === 'object') Object.entries(value).forEach(([k,v]) => inspect(k,v));
    else if (fields.has(key) && typeof value === 'string' && value.trim() && !messages[value.trim().replace(/\s+/g,' ')] && !properNames.has(value)) missing.add(value);
  }
  for (const table of ['products','blog_posts']) {
    let count=0;
    for (let offset=0;;offset+=500) {
      const url=new URL('/rest/v1/'+table,process.env.NEXT_PUBLIC_SUPABASE_URL);
      url.searchParams.set('limit','500');url.searchParams.set('offset',String(offset));
      const response=await fetch(url,{headers:{apikey:process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY},signal:AbortSignal.timeout(20000)});
      assert.ok(response.ok,`Unable to read ${table}: ${response.status}`);
      const rows=await response.json();rows.forEach(row=>inspect('',row));count+=rows.length;
      if(rows.length<500)break;
    }
    console.log(`${table}: ${count} published, publicly readable records checked`);
  }
  assert.equal(missing.size,0,`Untranslated CMS content:\n${[...missing].join('\n')}`);
}
console.log(`Localization passed: ${Object.keys(messages).length} entries in RU / KK / EN.`);
