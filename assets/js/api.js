'use strict';
(() => {
  const base = 'https://api.beerlanguage.ru/v1/';
  const paths = {
  "play_circle": "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M10 8l6 4-6 4z",
  "send": "M3 3l18 9-18 9 2-9zM5 12h16",
  "menu_book": "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  "code": "M7 6l-6 6 6 6m10-12 6 6-6 6M14 3l-4 18",
  "content_copy": "M8 8h13v13H8zM4 16H3V3h13v1"
};
  const icon = name => `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
  const copy = (id, label) => `<button class="icon-btn" id="${id}" title="${label}" aria-label="${label}">${icon('content_copy')}</button>`;
  function socketRequest(url, body, signal) {
    return new Promise((resolve, reject) => {
      const ws = new WebSocket(url.replace(/^https:/, 'wss:'));
      const abort = () => { ws.close(); reject(signal.reason); };
      signal.addEventListener('abort', abort, {once:true});
      ws.onopen = () => ws.send(body);
      ws.onmessage = event => {
        try {
          const {status, body:data} = JSON.parse(event.data);
          if (!Number.isInteger(status) || !data) throw Error('Invalid API response');
          resolve({status, data, transport:'WebSocket'});
        } catch (error) { reject(error); }
        ws.close();
      };
      ws.onclose = () => {
        signal.removeEventListener('abort', abort);
        reject(Error('Socket closed before reply'));
      };
    });
  }

  // Both operations are side-effect free. Include body consumption in the deadline.
  let retryPostAt = 0;
  async function request(url, text, signal, report) {
    const body = JSON.stringify({text});
    const post = async (ms) => {
      const ctrl = new AbortController();
      const cancel = () => ctrl.abort();
      signal.addEventListener('abort', cancel, {once:true});
      const timer = setTimeout(cancel, ms);
      try {
        const res = await fetch(url, {method:'POST', headers:{'Content-Type':'application/json'}, body, signal:ctrl.signal});
        const data = await res.json();
        retryPostAt = 0;
        return {status:res.status, data, transport:'POST'};
      } finally {
        clearTimeout(timer);
        signal.removeEventListener('abort', cancel);
      }
    };
    if (performance.now() < retryPostAt) {
      report('WebSocket');
      try { return await socketRequest(url, body, signal); }
      catch (error) {
        if (signal.aborted) throw error;
        report('POST');
        return post(10000);
      }
    }
    report('POST');
    try { return await post(body.length > 32768 ? 4500 : 1600); }
    catch (error) {
      if (signal.aborted) throw error;
      report('WebSocket');
      const reply = await socketRequest(url, body, signal);
      retryPostAt = performance.now() + 60000;
      return reply;
    }
  }


  Beer.route('api', {
    title: lng('Документация API','API documentation'), nav:'api',
    mount(view, scope) {
      const t = lng;
      const root = Beer.h(`
        <div class="api-doc">
          <section class="hero">
            <h1>Beer Language <b>API</b></h1>
            <p>${t('Переводи русский и английский текст на пивной язык и обратно. Запросы в JSON без ключа API.','Translate to Beer and back with JSON. No API key required.')}</p>
            <div class="api-base"><code>${base}</code>${copy('copyBase',t('Копировать адрес','Copy URL'))}</div>
            <svg viewBox="0 0 280 150" aria-hidden="true">
              <g fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round">
                <path d="M56 48 26 77l30 28m168-57 30 29-30 28"/>
                <g transform="rotate(10 140 74)" stroke="#593906" stroke-width="5">
                  <rect x="163" y="52" width="43" height="51" rx="14" stroke-width="13"/>
                  <rect x="163" y="52" width="43" height="51" rx="14" stroke="#ffe8b1" stroke-width="5"/>
                  <rect x="91" y="38" width="83" height="93" rx="13" fill="#ffb823"/>
                  <path d="M107 67v44m24-45v45m25-45v45" stroke="#ffe796" stroke-width="8"/>
                  <path d="M94 55C72 51 79 23 99 24C104 0 141 0 147 22C175 9 194 51 168 54H155Q145 54 145 65C145 80 125 80 125 65Q125 54 115 55Z" fill="#fffdf4"/>
                </g>
              </g>
              <g fill="#ffb823"><circle cx="74" cy="23" r="5"/><circle cx="204" cy="28" r="8"/><circle cx="220" cy="10" r="4"/><circle cx="63" cy="126" r="7"/></g>
            </svg>
          </section>
          <div class="api-grid">
            <section class="api-box">
              <h2>${icon('play_circle')}${t('Проверить API','Try the API')}</h2>
              <div class="segmented">
                <button data-op="encode">${t('Зашифровать','Encode')}</button>
                <button data-op="decode">${t('Расшифровать','Decode')}</button>
              </div>
              <div class="api-line"><strong>POST</strong><code id="apiPath"></code></div>
              <label for="apiText">${t('Текст запроса','Request text')}</label>
              <textarea rows="3" id="apiText" spellcheck="false"></textarea>
              <div class="api-line"><button class="btn" id="apiRun">${icon('send')}${t('Отправить','Send request')}</button><small id="apiCount"></small></div>
              <div class="api-line"><b>${t('Ответ','Response')}</b><small role="status" id="apiStatus"></small>${copy('copyResult',t('Копировать текст ответа','Copy response text'))}</div>
              <pre id="apiResult" aria-live="polite"></pre>
              <button id="apiReverse" class="btn tonal" hidden></button>
            </section>
            <section class="api-box api-samples">
              <h2>${icon('code')}${t('Пример запроса','Example request')}</h2>
              <div class="api-editor">
                <div class="api-line">
                  <button data-lang="py">Python</button><button data-lang="js">JavaScript</button>
                  ${copy('copyCode',t('Копировать код','Copy code'))}
                </div>
                <pre><code id="apiCode"></code></pre>
              </div>
              <p id="apiHint"></p>
              <p>${t('Если POST зависнет, форма повторит запрос через WebSocket. Через минуту она снова попробует POST.', 'If POST stalls, this form retries over WebSocket and tries POST again after a minute.')}</p>
              <p id="apiNoise">${t('Вставка «папук» исчезнет при расшифровке. В этом примере получится «beer».','The decoder skips “папук”. This example returns “beer”.')}</p>
            </section>
          </div>
          <section class="api-box api-ref">
            <h2>${icon('menu_book')}${t('Справочник','Reference')}</h2>
            <p>${t('Отправляй строку в поле','Send a string in')} <code>text</code> ${t('с заголовком','with')} <code>Content-Type: application/json</code>. ${t('Ответ имеет тот же формат. Лимиты указаны в единицах UTF-16.','The response has the same shape. Limits use UTF-16 units.')}</p>
            <div><code>POST /v1/encode</code><span>10 000</span><span>${t('Для английских букв есть три варианта кода. После каждой буквы с вероятностью 8% добавляется «папук».','English letters have three codes each. Each letter has an 8% chance of adding “папук”.')}</span></div>
            <div><code>POST /v1/decode</code><span>300 000</span><span>${t('Убирает вставки и возвращает строчные буквы. Читает и старые коды.','Removes inserted noise and returns lowercase text. Also reads legacy codes.')}</span></div>
            <details><summary>${t('Коды ошибок','Error codes')}</summary><p>${t('Причина ошибки приходит в поле','Read the error message in')} <code>error</code>.</p>
              ${[[400,t('Неверный JSON или поле text не строка','Invalid JSON or non-string text')],[404,t('Путь не найден','Unknown path')],[405,t('Нужен POST','Use POST')],[413,t('Превышен лимит','Payload too large')],[415,t('Нужен application/json','Expected application/json')]].map(([n,msg])=>`<p><code>${n}</code> ${msg}</p>`).join('')}
            </details>
            <p>${t('Запросы из этой формы уходят на сервер. Пивной шифр игровой, не отправляй пароли и личные данные.','This form sends requests to the server. Beer is a playful encoding. Keep passwords and personal data out of it.')}</p>
          </section>
        </div>`);
      view.append(root);
      const get = id => root.querySelector('#'+id);
      const input = get('apiText'), run = get('apiRun'), result = get('apiResult'), reverse = get('apiReverse');
      const samples = {encode:'Beer', decode:BeerCodec.toBeer('B', () => 0) + BeerCodec.toBeer('eer', () => 0.5)};
      const demo = samples.decode;
      let op = 'encode', lang = 'py', output = '', active;
      scope.add(() => active?.abort());
      function snippet() {
        const url = base + op, value = JSON.stringify(input.value);
        const code = lang === 'py' ? `import requests

url = "${url}"
payload = {"text": ${value}}

response = requests.post(
    url, json=payload, timeout=15
)
response.raise_for_status()
print(response.json()["text"])` : `async function translate() {
  const url = "${url}";
  const body = JSON.stringify({ text: ${value} });
  let response, data;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      signal: AbortSignal.timeout(
        typeof window === "undefined" ? 15000 : 2500
      )
    });
    data = await response.json();
  } catch (error) {
    if (typeof WebSocket === "undefined") throw error;
    const ws = new WebSocket(url.replace("https:", "wss:"));
    data = await new Promise((resolve, reject) => {
      const timer = setTimeout(() => ws.close(), 10000);
      ws.onopen = () => ws.send(body);
      ws.onmessage = e => {
        try { resolve(JSON.parse(e.data).body); }
        catch (err) { reject(err); }
        ws.close();
      };
      ws.onclose = () => {
        clearTimeout(timer);
        reject(Error("Connection closed"));
      };
    });
    if (data.error) throw Error(data.error);
    return console.log(data.text);
  }
  if (!response.ok) throw Error(data.error);
  console.log(data.text);
}

translate().catch(console.error);`;
        const el = get('apiCode');
        el.replaceChildren();
        const tokens = /"(?:\\.|[^"\\])*"|\b(?:async|function|const|await|throw|if|import)\b/g;
        let start = 0;
        for (const m of code.matchAll(tokens)) {
          const part = document.createElement('span');
          part.className = m[0][0] === '"' ? 'str' : 'kw';
          part.textContent = m[0];
          el.append(code.slice(start,m.index),part);
          start = m.index + m[0].length;
        }
        el.append(code.slice(start));
        get('apiHint').textContent = lang === 'py' ? t('Установка requests','Install requests') : t('Запусти в консоли браузера или в Node.js 18+.','Run in the browser console or Node.js 18+.');
        if (lang === 'py') {
          const install = document.createElement('code');
          install.textContent = 'python -m pip install requests';
          get('apiHint').append(install);
        }
        root.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed', b.dataset.lang === lang));
      }
      function update() {
        active?.abort();
        run.removeAttribute("aria-busy");
        const limit = op === 'encode' ? 10000 : 300000;
        get('apiNoise').hidden = op !== 'decode' || input.value !== demo;
        samples[op] = input.value;
        run.disabled = input.value.length > limit;
        get('apiCount').textContent = input.value.length.toLocaleString('ru-RU') + ' / ' + limit.toLocaleString('ru-RU');
        get('apiCount').classList.toggle('bad',run.disabled);
        get('apiPath').textContent = '/v1/' + op;
        result.textContent = t('Здесь появится JSON после отправки','Send a request to see JSON here');
        get('apiStatus').textContent = '';
        reverse.hidden = get('copyResult').disabled = true;
        root.querySelectorAll('[data-op]').forEach(b=>b.setAttribute('aria-pressed', b.dataset.op === op));
        snippet();
      }
      function select(next, value = samples[next]) {
        op = next;
        input.value = value;
        update();
      }
      input.oninput = update;
      root.querySelectorAll('[data-op]').forEach(b=>b.onclick=()=>select(b.dataset.op));
      root.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{lang=b.dataset.lang; snippet();});
      reverse.onclick = () => select(op === 'encode' ? 'decode' : 'encode', output);
      for (const [id,read] of Object.entries({copyBase:()=>base,copyCode:()=>get('apiCode').textContent,copyResult:()=>output})) {
        get(id).onclick = async () => {
          try { await navigator.clipboard.writeText(read()); Beer.snack(t('Скопировано','Copied')); }
          catch { Beer.snack(t('Не удалось скопировать','Copy failed')); }
        };
      }
      run.onclick = async () => {
        update();
        const ctrl = active = new AbortController();
        const status = get('apiStatus');
        run.disabled = true;
        run.setAttribute('aria-busy','true');
        result.textContent = t('Отправляем запрос…','Sending…');
        const started = performance.now();
        const timer = setTimeout(()=>ctrl.abort('timeout'),15000);
        try {
          const {status:code,data,transport} = await request(base + op, input.value, ctrl.signal, method => {
            status.classList.remove('bad');
            status.textContent = method + '…';
          });
          if (ctrl.signal.aborted) return;
          status.textContent = transport + ' · ' + code + ' · ' + Math.round(performance.now()-started) + t(' мс',' ms');
          status.classList.toggle('bad',code !== 200);
          result.textContent = JSON.stringify(data,null,2);
          if (code === 200 && typeof data.text === 'string') {
            output = data.text;
            reverse.textContent = op === 'encode' ? t('Расшифровать ответ','Decode response') : t('Зашифровать ответ','Encode response');
            reverse.hidden = get('copyResult').disabled = false;
          }
        } catch {
          if (active !== ctrl || (ctrl.signal.aborted && ctrl.signal.reason !== 'timeout')) return;
          status.textContent = '';
          result.textContent = t('Нет ответа от API. Проверь соединение и повтори запрос.','No response. Check your connection and retry.');
        } finally {
          clearTimeout(timer);
          if (active === ctrl) run.removeAttribute('aria-busy');
          if (active === ctrl && (!ctrl.signal.aborted || ctrl.signal.reason === 'timeout')) run.disabled = false;
        }
      };
      select(op);
    }
  });
})();
