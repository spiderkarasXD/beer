import '../assets/js/codec.js';

const headers = {
  'Access-Control-Allow-Origin': '*',
  'Cache-Control': 'no-store',
};
const json = (body, status = 200) => Response.json(body, {status, headers});
const maxText = 10000;
const maxCipher = maxText * 30;

function translate(data, encode, limit) {
  if (typeof data?.text !== 'string') return json({error:'Expected a text string'},400);
  if (data.text.length > limit) return json({error:'Text too long',limit},413);
  const codec = globalThis.BeerCodec;
  return json({text: encode ? codec.toBeer(data.text) : codec.fromBeer(data.text).text});
}

// One JSON message per connection, using the same validation as POST.
function socketResponse(encode, limit) {
  const [client, server] = Object.values(new WebSocketPair());
  server.accept();
  const idle = setTimeout(() => server.close(1008, 'Request timeout'), 10000);
  server.addEventListener('close', () => clearTimeout(idle));
  server.addEventListener('error', () => clearTimeout(idle));
  server.addEventListener('message', async ({data}) => {
    clearTimeout(idle);
    let response;
    try {
      if (typeof data !== 'string') response = json({error:'Expected JSON text'},400);
      else if (data.length > 6 * limit + 1024) response = json({error:'Body too large'},413);
      else response = translate(JSON.parse(data),encode,limit);
    } catch { response = json({error:'Invalid JSON'},400); }
    const body = await response.json();
    if (server.readyState === 1) {
      server.send(JSON.stringify({status:response.status,body}));
      server.close(1000);
    }
  }, {once:true});
  return new Response(null,{status:101,webSocket:client});
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const path = url.pathname;
    if (request.method === 'OPTIONS') return new Response(null, {status:204, headers:{
      ...headers,
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '7200',
    }});
    if (url.hostname === 'api.beerlanguage.ru' && !request.headers.has('Upgrade')) {
      const index = ['/', '/v1', '/v1/'].includes(path);
      if (index || ['/v1/encode', '/v1/decode'].includes(path)) {
        const location = 'https://beer-iota.vercel.app' + (index ? '/v1' : path) + url.search;
        return new Response(null, {status:307, headers:{...headers, Location:location}});
      }
    }
    if (request.method === 'GET' && ['/', '/v1', '/v1/'].includes(path)) {
      const docs = 'https://beerlanguage.ru/#/api';
      if (request.headers.get('Accept')?.includes('text/html')) {
        return new Response(null, {status:302, headers:{...headers, Location:docs, Vary:'Accept'}});
      }
      return json({
        docs,
        name: 'Beer Language API v1',
        base: 'https://beer-iota.vercel.app',
        endpoints: {'POST /v1/encode': maxText, 'POST /v1/decode': maxCipher},
        units: 'maximum UTF-16 code units',
        contentType: 'application/json',
        request: {text: 'Привет, beer!'},
        response: {text: '...'},
        note: 'Decoding returns lowercase. This playful encoding does not protect secrets.'
      });
    }
    if (!['/v1/encode','/v1/decode'].includes(path)) return json({error:'Unknown endpoint'},404);
    const encode = path === '/v1/encode';
    const limit = encode ? maxText : maxCipher;
    if (request.method === 'GET' && request.headers.get('Upgrade')?.toLowerCase() === 'websocket')
      return socketResponse(encode, limit);
    if (request.method !== 'POST') return json({error:'Use POST'},405);
    if (!/^application\/json(?:;|$)/i.test(request.headers.get('content-type') || ''))
      return json({error:'Expected application/json'},415);
    let data;
    try {
      let size = 0;
      const decoder = new TextDecoder('utf-8', {fatal:true});
      let body = '';
      for await (const chunk of request.body) {
        size += chunk.length;
        if (size > limit * 6 + 1024) return json({error:'Body too large'},413);
        body += decoder.decode(chunk, {stream:true});
      }
      data = JSON.parse(body + decoder.decode());
    } catch { return json({error:'Invalid JSON'},400); }
    return translate(data, encode, limit);
  }
};
