'use strict';

module.exports = async function handler(req, res) {
  const {default:worker} = await import('../server/worker.mjs');
  const op = req.query?.op ?? new URL(req.url,'https://beer-iota.vercel.app').pathname.split('/')[2];
  const path = op === undefined ? '/v1' : '/v1/' + encodeURIComponent(op);
  const headers = new Headers();
  for (const name of ['accept','content-type']) {
    if (req.headers[name]) headers.set(name,req.headers[name]);
  }
  const options = { method:req.method, headers };
  if (req.method === 'POST') {
    options.body = req;
    options.duplex = 'half';
  }
  const reply = await worker.fetch(new Request('https://beer-iota.vercel.app' + path, options));
  reply.headers.forEach((value,key) => res.setHeader(key,value));
  res.statusCode = reply.status;
  res.end(Buffer.from(await reply.arrayBuffer()));
}
