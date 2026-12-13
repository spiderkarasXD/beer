import assert from 'node:assert/strict';
import worker from './worker.mjs';
const {toBeer, fromBeer} = globalThis.BeerCodec;
const sample = 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ ABCDEFGHIJKLMNOPQRSTUVWXYZ ш1 щ1 папук! 123 🍺\n';
for (const n of [0,.45,.99]) {
  const cipher = toBeer(sample, () => n);
  assert.equal(cipher.includes('папук'), n === 0);
  assert.equal(fromBeer(cipher).text, sample.toLowerCase());
}
assert.equal(fromBeer('bb77beer00e_pivo_1e_pivo_1r_root_66').text,'beer');
assert.equal(fromBeer('папук').text,'папук');
const post = (op,text) => worker.fetch(new Request('https://api.beerlanguage.ru/v1/'+op,{
  method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({text})
}));
const cipher = (await (await post('encode',sample)).json()).text;
assert.equal((await (await post('decode',cipher)).json()).text,sample.toLowerCase());
assert.equal((await post('encode',123)).status,400);
assert.equal((await post('encode','x'.repeat(10001))).status,413);
assert.equal((await post('decode','x'.repeat(300001))).status,413);
assert.equal((await post('test','')).status,404);
const url = 'https://api.beerlanguage.ru/';
const docs = await worker.fetch(new Request(url, {headers:{Accept:'text/html'}}));
assert.equal(docs.headers.get('Location'),'https://beerlanguage.ru/#/api');
assert.equal((await (await worker.fetch(new Request(url))).json()).docs,docs.headers.get('Location'));
