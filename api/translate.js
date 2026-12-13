import worker from '../server/worker.mjs';

export default async function handler(req, res) {
  const op = req.query.op;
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
  const reply = await worker.fetch(new Request('https://api.beerlanguage.ru' + path, options));
  reply.headers.forEach((value,key) => res.setHeader(key,value));
  res.statusCode = reply.status;
  res.end(Buffer.from(await reply.arrayBuffer()));
}
