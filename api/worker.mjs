import '../assets/js/codec.js';

const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Cache-Control': 'no-store',
};
const json = (body, status = 200) => Response.json(body, {status, headers});
const maxText = 10000;
const maxCipher = maxText * 30;

export default {
  async fetch(request) {
    const path = new URL(request.url).pathname;
    if (request.method === 'OPTIONS') return new Response(null, {status:204, headers});
    if (request.method === 'GET' && ['/', '/v1', '/v1/'].includes(path)) {
      const docs = 'https://beerlanguage.ru/#/api';
      if (request.headers.get('Accept')?.includes('text/html')) {
        return new Response(null, {status:302, headers:{...headers, Location:docs, Vary:'Accept'}});
      }
      return json({
        docs,
        name: 'Beer Language API v1',
        base: 'https://api.beerlanguage.ru',
        endpoints: {'POST /v1/encode': maxText, 'POST /v1/decode': maxCipher},
        units: 'maximum UTF-16 code units',
        contentType: 'application/json',
        request: {text: 'Привет, beer!'},
        response: {text: '...'},
        note: 'Decoding returns lowercase. This playful encoding does not protect secrets.'
      });
    }
    if (!['/v1/encode','/v1/decode'].includes(path)) return json({error:'Unknown endpoint'},404);
    if (request.method !== 'POST') return json({error:'Use POST'},405);
    if (!/^application\/json(?:;|$)/i.test(request.headers.get('content-type') || ''))
      return json({error:'Expected application/json'},415);
    const encode = path === '/v1/encode';
    const limit = encode ? maxText : maxCipher;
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
    if (typeof data?.text !== 'string') return json({error:'Expected a text string'},400);
    if (data.text.length > limit) return json({error:'Text too long',limit},413);
    const codec = globalThis.BeerCodec;
    return json({text: encode ? codec.toBeer(data.text) : codec.fromBeer(data.text).text});
  }
};
