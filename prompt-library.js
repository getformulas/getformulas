(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const categories = $('categories'), sub = $('subcategory'), search = $('search');
  const level = $('level'), cards = $('cards'), more = $('more'), status = $('status');
  const cache = new Map(), pending = new Map(), edits = new Map();
  const pageSize = 20;
  let manifest = [], active = '', limit = pageSize, revision = 0, timer;
  const norm = value => value.toLowerCase().trim().replace(/\s+/g, ' ');
  async function load(entry) {
    if (cache.has(entry.slug)) return cache.get(entry.slug);
    if (!pending.has(entry.slug)) {
      const promise = fetch('/prompt-catalog/' + entry.file).then(r => {
        if (!r.ok) throw Error('Unable to load category');
        return r.json();
      }).then(data => { cache.set(entry.slug, data); return data; })
        .finally(() => pending.delete(entry.slug));
      pending.set(entry.slug, promise);
    }
    return pending.get(entry.slug);
  }
  async function loadMany(entries) {
    const result = new Array(entries.length);
    let next = 0;
    await Promise.all(Array.from({length: Math.min(4, entries.length)}, async () => {
      while (next < entries.length) {
        const i = next++;
        result[i] = await load(entries[i]);
      }
    }));
    return result.flat();
  }
  function drawCategories() {
    categories.replaceChildren();
    for (const item of [{name:'All categories',slug:'',count:10000}, ...manifest]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = item.name + ' (' + item.count.toLocaleString() + ')';
      button.setAttribute('aria-pressed', String(active === item.slug));
      button.addEventListener('click', () => {
        active = item.slug; limit = pageSize; sub.value = '';
        const url = new URL(location.href);
        if (active) url.searchParams.set('category', active);
        else url.searchParams.delete('category');
        history.replaceState(null, '', url);
        drawCategories(); drawSubcategories(); render();
      });
      categories.append(button);
    }
  }
  function drawSubcategories() {
    const values = active ? (manifest.find(x => x.slug === active)?.subcategories || []) :
      [...new Set(manifest.flatMap(x => x.subcategories))].sort();
    sub.replaceChildren(new Option('All subcategories', ''));
    for (const value of values) sub.add(new Option(value, value));
  }
  function cardFor(record) {
    const card = document.createElement('article'); card.className = 'prompt';
    const tag = document.createElement('div'); tag.className = 'tag';
    tag.textContent = record.category + ' · ' + record.subcategory + ' · ' + record.level;
    const title = document.createElement('h3'); title.textContent = record.title;
    const meta = document.createElement('p'); meta.textContent = 'Use: ' + record.use + ' · Suggested tool: ' + record.tool;
    const area = document.createElement('textarea');
    area.value = edits.get(record.id) ?? record.prompt;
    area.setAttribute('aria-label', record.title + ' prompt');
    area.addEventListener('input', () => edits.set(record.id, area.value));
    const copy = document.createElement('button'); copy.type = 'button'; copy.textContent = 'Copy prompt';
    async function copyText(value, button) {
      try {
        if (!navigator.clipboard || !window.isSecureContext) throw Error('Clipboard unavailable');
        await navigator.clipboard.writeText(value);
        button.textContent = 'Copied';
        status.textContent = 'Copied to clipboard.';
      } catch {
        if (value === area.value) { area.focus(); area.select(); }
        else {
          const temporary = document.createElement('textarea');
          temporary.value = value; temporary.setAttribute('aria-label', 'Example to copy');
          details.append(temporary); temporary.focus(); temporary.select();
          temporary.addEventListener('blur', () => temporary.remove(), {once:true});
        }
        status.textContent = 'Text selected. Use your device’s Copy command.';
      }
    }
    copy.onclick = () => copyText(area.value, copy);
    const details = document.createElement('details'); details.className = 'prompt-example';
    const summary = document.createElement('summary'); summary.textContent = 'View example';
    const example = document.createElement('p'); example.textContent = record.example;
    const copyExample = document.createElement('button'); copyExample.type = 'button';
    copyExample.textContent = 'Copy example'; copyExample.onclick = () => copyText(record.example, copyExample);
    details.append(summary, example, copyExample);
    card.append(tag, title, meta, area, copy, details);
    return card;
  }
  async function render() {
    const current = ++revision;
    const q = norm(search.value), chosenSub = sub.value, chosenLevel = level.value;
    const entries = active ? manifest.filter(x => x.slug === active) : manifest;
    cards.setAttribute('aria-busy', 'true'); more.hidden = true; $('empty').hidden = true;
    $('heading').textContent = active ? entries[0].name : 'All prompts';
    try {
      let records, total;
      if (!q && !chosenSub && chosenLevel === 'All') {
        total = entries.reduce((n, e) => n + e.count, 0);
        const needed = []; let size = 0;
        for (const entry of entries) { if (size >= limit) break; needed.push(entry); size += entry.count; }
        records = (await loadMany(needed)).slice(0, limit);
      } else {
        records = (await loadMany(entries)).filter(r =>
          (!chosenSub || r.subcategory === chosenSub) &&
          (chosenLevel === 'All' || r.level === chosenLevel) &&
          (!q || norm([r.title, r.prompt, r.category, r.subcategory, r.use, r.tool].join(' ')).includes(q)));
        total = records.length; records = records.slice(0, limit);
      }
      if (current !== revision) return;
      cards.replaceChildren(...records.map(cardFor));
      $('count').textContent = total.toLocaleString() + ' prompts';
      $('empty').hidden = total !== 0; more.hidden = records.length >= total;
      more.textContent = 'Load more prompts';
    } catch {
      if (current !== revision) return;
      cards.replaceChildren(); $('count').textContent = 'Could not load prompts';
      status.textContent = 'Check your connection and try again.';
      more.hidden = false; more.textContent = 'Retry';
    } finally {
      if (current === revision) cards.setAttribute('aria-busy', 'false');
    }
  }
  async function start() {
    const response = await fetch('/prompt-catalog/manifest.json');
    if (!response.ok) throw Error('Catalog unavailable');
    manifest = await response.json();
    const requested = new URLSearchParams(location.search).get('category') || '';
    active = manifest.some(x => x.slug === requested) ? requested : '';
    drawCategories(); drawSubcategories();
    search.addEventListener('input', () => {
      ++revision; clearTimeout(timer); limit = pageSize;
      timer = setTimeout(render, 250);
    });
    sub.addEventListener('change', () => { limit = pageSize; render(); });
    level.addEventListener('change', () => { limit = pageSize; render(); });
    more.addEventListener('click', () => {
      if (more.textContent === 'Retry') more.textContent = 'Load more prompts';
      else limit += pageSize;
      render();
    });
    render();
  }
  start().catch(() => {
    $('count').textContent = 'Catalog unavailable';
    status.textContent = 'Please refresh the page to try again.';
  });
})();
