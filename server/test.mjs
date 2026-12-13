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
const post = (op,text) => worker.fetch(new Request('https://beer-iota.vercel.app/v1/'+op,{
  method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({text})
}));
const cipher = (await (await post('encode',sample)).json()).text;
assert.equal((await (await post('decode',cipher)).json()).text,sample.toLowerCase());
assert.equal((await post('encode',123)).status,400);
assert.equal((await post('encode','x'.repeat(10001))).status,413);
assert.equal((await post('decode','x'.repeat(300001))).status,413);
assert.equal((await post('test','')).status,404);
const url = 'https://beer-iota.vercel.app/';
const docs = await worker.fetch(new Request(url, {headers:{Accept:'text/html'}}));
assert.equal(docs.headers.get('Location'),'https://beerlanguage.ru/#/api');
assert.equal((await (await worker.fetch(new Request(url))).json()).docs,docs.headers.get('Location'));
const cors = await worker.fetch(new Request(url+'v1/encode', {method:'OPTIONS'}));
assert.equal(cors.status,204);
assert.equal(cors.headers.get('Access-Control-Max-Age'),'7200');
class TestSocket extends EventTarget {
  accept() {}
  readyState = 1;
  sent = [];
  send(data) { this.sent.push(JSON.parse(data)); }
  close() { this.readyState = 3; }
}
async function socketPost(op, data) {
  const server = new TestSocket();
  globalThis.WebSocketPair = class { 0 = {}; 1 = server; };
  const Original = globalThis.Response;
  try {
    globalThis.Response = class extends Original {
      constructor(body,init) { super(body,init?.status === 101 ? {} : init); }
    };
    await worker.fetch(new Request(url+'v1/'+op,{headers:{Upgrade:'websocket'}}));
  } finally {
    globalThis.Response = Original;
    delete globalThis.WebSocketPair;
  }
  server.dispatchEvent(new MessageEvent('message',{data}));
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(server.sent.length,1);
  assert.equal(server.readyState,3);
  return server.sent[0];
}
const ws = await socketPost('encode',JSON.stringify({text:sample}));
assert.equal(ws.status,200);
assert.deepEqual(await socketPost('decode',JSON.stringify(ws.body)),{status:200,body:{text:sample.toLowerCase()}});
assert.equal((await socketPost('decode','{')).status,400);
assert.equal((await socketPost('encode',JSON.stringify({text:'a'.repeat(10001)}))).status,413);

for (const path of ['/', '/v1/', '/v1', '/v1/encode', '/v1/decode']) {
  const legacy = 'https://api.beerlanguage.ru'+path+'?lang=ru';
  const reply = await worker.fetch(new Request(legacy,{method:path.length>4?'POST':'GET'}));
  assert.equal(reply.status,307);
  assert.equal(reply.headers.get('Location'),url+(path.length>4?path.slice(1):'v1')+'?lang=ru');
  assert.equal(reply.headers.get('Access-Control-Allow-Origin'),'*');
  assert.equal((await worker.fetch(new Request(legacy,{method:'OPTIONS'}))).status,204);
}
