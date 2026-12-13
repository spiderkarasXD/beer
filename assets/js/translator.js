'use strict';
/* =========================================================
   Переводчик: русский / английский  ⇄  пивной язык
   ========================================================= */
(() => {
  const { $, h, store, snack } = Beer;

  const { toBeer, fromBeer } = BeerCodec;
  Beer.translator = { toBeer, fromBeer };

  Beer.route('translate', {
    title: 'Beer Translate',
    nav: 'translate',
    mount(el) {
      let toBeerMode = store.get('tr:mode', 'text') === 'text';

      el.appendChild(h(`
        <div>
          <section class="hero">
            <h1>${lng('Переводчик на <b>пивной</b> язык', 'Translator into the <b>beer</b> language')}</h1>
            <p>${lng('Введи текст на русском или английском. Перевод появится рядом. Пивной текст можно расшифровать обратно.', 'Enter text in Russian or English to encode it, or switch direction to decode it.')} <a href="#/api" style="color:inherit">${lng('Документация API','API docs')}</a></p>
          </section>

          <div class="tr-controls">
            <div class="segmented" role="group" aria-label="${lng('Направление', 'Direction')}">
              <button data-mode="text"><span class="ms">check</span>${lng('Текст → Пивной', 'Text → Beer')}</button>
              <button data-mode="beer"><span class="ms">check</span>${lng('Пивной → Текст', 'Beer → Text')}</button>
            </div>
            <button class="btn tonal sl" id="trSwap"><span class="ms">swap_horiz</span>${lng('Поменять', 'Swap')}</button>
          </div>

          <div class="tr-grid">
            <div class="tr-pane in">
              <header>
                <span class="label-l lang" id="trInLabel"></span>
                <button class="icon-btn sl" id="trPaste" title="${lng('Вставить', 'Paste')}"><span class="ms">content_paste</span></button>
                <button class="icon-btn sl" id="trClear" title="${lng('Очистить', 'Clear')}"><span class="ms">close</span></button>
              </header>
              <textarea id="trInput" spellcheck="false" aria-label="${lng('Исходный текст', 'Source text')}"></textarea>
              <footer>
                <span class="count" id="trCount"></span>
                <button class="chip sl" id="trDetect" hidden><span class="ms">auto_fix_high</span>${lng('Похоже на пивной — расшифровать?', 'Looks like beer — decode it?')}</button>
              </footer>
            </div>
            <div class="tr-pane out">
              <header>
                <span class="label-l lang" id="trOutLabel"></span>
              </header>
              <div class="output" id="trOutput" aria-live="polite"></div>
              <footer>
                <span class="count" id="trOutCount"></span>
                <button class="icon-btn sl" id="trRoll" title="${lng('Другой шифр','Shuffle cipher')}"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h3c6 0 6 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3"/></svg></button>
                <button class="icon-btn sl" id="trShare" title="${lng('Поделиться', 'Share')}" hidden><span class="ms">share</span></button>
                <button class="btn sl" id="trCopy"><span class="ms">content_copy</span>${lng('Копировать', 'Copy')}</button>
              </footer>
            </div>
          </div>

          <div class="tips">
            <div class="tip"><span class="ms">bolt</span><div><b>${lng('Мгновенно', 'Instant')}</b><span>${lng('Перевод появляется прямо во время набора.', 'The translation appears as you type.')}</span></div></div>
            <div class="tip"><span class="ms">language</span><div><b>RU + EN</b><span>${lng('Понимает кириллицу и латиницу, остальное оставляет как есть.', 'Understands Cyrillic and Latin, leaves everything else as is.')}</span></div></div>
            <div class="tip"><span class="ms">sports_esports</span><div><b>${lng('Скучно?', 'Bored?')}</b><span>${lng('Загляни во вкладку «Игры» — там сапёр, змейка и казино.', 'Check the Games tab — minesweeper, snake and a casino.')}</span></div></div>
          </div>
          <div class="footer">Beer Translate · ${lng('сделано с любовью к крафту 🍻', 'made with love for craft beer 🍻')}</div>
        </div>`));

      const input = $('#trInput', el);
      const output = $('#trOutput', el);
      const detect = $('#trDetect', el);
      input.value = store.get('tr:input', '');

      if (navigator.share) $('#trShare', el).hidden = false;

      function render() {
        Beer.$$('.segmented button', el).forEach((b) =>
          b.setAttribute('aria-pressed', String((b.dataset.mode === 'text') === toBeerMode)));
        const beerLang = lng('Пивной язык 🍺', 'Beer language 🍺');
        $('#trInLabel', el).textContent = toBeerMode ? 'Русский / English' : beerLang;
        $('#trOutLabel', el).textContent = toBeerMode ? beerLang : 'Русский / English';
        input.placeholder = toBeerMode ? lng('Введите текст…', 'Type some text…') : lng('Вставьте пивной шифр…', 'Paste a beer cipher…');
        output.dataset.placeholder = lng('Здесь появится перевод', 'The translation will appear here');
        translate();
      }

      const motion = matchMedia('(prefers-reduced-motion: no-preference)');
      function reveal(button) {
        if (!motion.matches || !output.animate) return;
        const timing = {duration:360, easing:'ease-out'};
        button.animate([{transform:'rotate(-180deg)'},{transform:'rotate(0)'}],timing);
        output.animate([
          {clipPath:'inset(0 100% 0 0)',opacity:.4},
          {clipPath:'inset(0)',opacity:1}
        ], timing);
      }
      $('#trRoll', el).onclick = () => {
        translate();
        reveal($('#trRoll svg', el));
      };
      function translate() {
        $('#trRoll', el).hidden = !toBeerMode || !/[a-zа-яё]/i.test(input.value);
        const val = input.value;
        store.set('tr:input', val);
        $('#trCount', el).textContent = val.length + ' ' + plural(val.length, lng(['символ', 'символа', 'символов'], ['character', 'characters']));
        if (toBeerMode) {
          output.textContent = toBeer(val);
          const probe = fromBeer(val.trim());
          detect.hidden = !(val.trim().length >= 7 && probe.ratio > 0.7);
        } else {
          output.textContent = fromBeer(val).text;
          detect.hidden = true;
        }
        const o = output.textContent.length;
        $('#trOutCount', el).textContent = o ? o + ' ' + plural(o, lng(['символ', 'символа', 'символов'], ['character', 'characters'])) : '';
      }

      function setMode(textMode) {
        toBeerMode = textMode;
        store.set('tr:mode', textMode ? 'text' : 'beer');
        render();
      }

      Beer.$$('.segmented button', el).forEach((b) => (b.onclick = () => setMode(b.dataset.mode === 'text')));
      $('#trSwap', el).onclick = () => {
        const out = output.textContent;
        input.value = out;
        setMode(!toBeerMode);
        reveal($('#trSwap .ms', el));
      };
      detect.onclick = () => setMode(false);
      input.addEventListener('input', translate);
      $('#trClear', el).onclick = () => { input.value = ''; translate(); input.focus(); };
      $('#trPaste', el).onclick = async () => {
        try {
          input.value = await navigator.clipboard.readText();
          translate();
        } catch (e) { snack(lng('Браузер не дал доступ к буферу обмена', 'The browser blocked clipboard access')); input.focus(); }
      };
      $('#trCopy', el).onclick = async () => {
        const t = output.textContent;
        if (!t) return snack(lng('Сначала введите текст', 'Type some text first'));
        try { await navigator.clipboard.writeText(t); snack(lng('Скопировано 🍺', 'Copied 🍺')); }
        catch (e) {
          const ta = h('<textarea style="position:fixed;opacity:0"></textarea>');
          ta.value = t; document.body.appendChild(ta); ta.select();
          try { document.execCommand('copy'); snack(lng('Скопировано 🍺', 'Copied 🍺')); } catch (e2) { snack(lng('Не удалось скопировать', 'Could not copy')); }
          ta.remove();
        }
      };
      $('#trShare', el).onclick = () => {
        const t = output.textContent;
        if (t) navigator.share({ text: t }).catch(() => {});
      };

      render();
    },
  });

  // формы: по-русски [1, 2–4, 5+], по-английски [1, остальное]
  function plural(n, forms) {
    if (forms.length === 2) return n === 1 ? forms[0] : forms[1];
    const a = n % 100, b = n % 10;
    if (a > 10 && a < 20) return forms[2];
    if (b === 1) return forms[0];
    if (b >= 2 && b <= 4) return forms[1];
    return forms[2];
  }
  Beer.plural = plural;
})();
