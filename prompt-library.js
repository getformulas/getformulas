(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const cache = new Map(), pending = new Map();
  let manifest = [], art = [], mode = 'gallery', page = 0, revision = 0, timer;
  const size = 24;
  const rankKey = 'getformulas-local-prompt-copies';
  let ranks = {};
  try { ranks = JSON.parse(localStorage.getItem(rankKey) || '{}') || {}; } catch {}
  const norm = s => String(s || '').toLowerCase().trim().replace(/\s+/g, ' ');
  function el(tag, text, cls) {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  }
  async function json(url) {
    const r = await fetch(url);
    if (!r.ok) throw Error('Unable to load library');
    return r.json();
  }
  async function load(entry) {
    if (cache.has(entry.slug)) return cache.get(entry.slug);
    if (!pending.has(entry.slug)) pending.set(entry.slug,
      json('/prompt-catalog/' + entry.file).then(data => {
        cache.set(entry.slug, data); return data;
      }).finally(() => pending.delete(entry.slug)));
    return pending.get(entry.slug);
  }
  async function loadMany(entries) {
    const result = new Array(entries.length);
    let next = 0;
    await Promise.all(Array.from({length:Math.min(4, entries.length)}, async () => {
      while (next < entries.length) {
        const i = next++; result[i] = await load(entries[i]);
      }
    }));
    return result.flat();
  }
  function tile(r, eager = false) {
    const b = el('button', null, 'tile'); b.type = 'button';
    if (r.image) {
      const img = el('img'); img.src = r.image; img.alt = r.title;
      img.loading = eager ? 'eager' : 'lazy'; img.decoding = 'async';
      b.append(img, el('span', 'Artwork', 'badge'));
    } else {
      const graphic = el('div', 'Aa', 'text-art');
      graphic.setAttribute('aria-hidden','true'); b.append(graphic);
    }
    const body = el('div', null, 'tile-body');
    body.append(el('h3', r.title), el('span', r.category + ' · ' + r.tool, 'meta'));
    b.append(body); b.addEventListener('click', () => openDetail(r));
    return b;
  }
  function recordCopy(r) {
    const entry = manifest.find(x => x.name === r.category);
    ranks[r.id] = {title:r.title, slug:entry?.slug || '', count:(ranks[r.id]?.count || 0)+1};
    try { localStorage.setItem(rankKey, JSON.stringify(ranks)); } catch {}
    drawRanking();
  }
  function drawRanking() {
    const list = $('ranking-list'); list.replaceChildren();
    const top = Object.entries(ranks).filter(([,v])=>v && Number.isFinite(v.count) && v.count>0)
      .sort((a,b)=>b[1].count-a[1].count).slice(0,5);
    $('ranking-note').hidden = top.length > 0;
    for (const [id,item] of top) {
      const li = el('li'), b = el('button',item.title); b.type = 'button';
      b.onclick = async () => {
        try {
          let r = art.find(x=>x.id===id);
          if (!r) {
            const entry = manifest.find(x=>x.slug===item.slug);
            if (entry) r = (await load(entry)).find(x=>x.id===id);
          }
          if (r) openDetail(r);
        } catch { $('status').textContent = 'Could not open this prompt.'; }
      };
      li.append(b, el('small',' · '+item.count+' copies')); list.append(li);
    }
  }
  function openDetail(r) {
    const root = $('detail-content'); root.replaceChildren();
    const layout = el('div', null, 'detail-layout');
    if (r.image) {
      const img = el('img'); img.src = r.image; img.alt = r.title; layout.append(img);
    }
    const content = el('div');
    content.append(el('div', r.category + ' · ' + r.subcategory, 'eyebrow'),
      el('h2', r.title), el('p', r.tool + ' · ' + r.level, 'meta'));
    const area = el('textarea'); area.value = r.prompt;
    area.setAttribute('aria-label','Editable prompt');
    const copy = el('button','Copy prompt','primary'); copy.type = 'button';
    copy.addEventListener('click', async () => {
      try {
        if (!navigator.clipboard) throw Error();
        await navigator.clipboard.writeText(area.value);
        copy.textContent = 'Copied';
        recordCopy(r);
        $('status').textContent = 'Prompt copied to clipboard.';
      } catch {
        area.focus(); area.select(); copy.textContent = 'Text selected — copy manually';
      }
    });
    content.append(area, copy);
    if (r.example && !r.image) content.append(el('h3','Example'), el('p',r.example,'meta'));
    layout.append(content); root.append(layout);
    $('detail').showModal();
  }
  function setMode(value) {
    mode = value; page = 0;
    $('gallery-tab').setAttribute('aria-pressed', String(mode === 'gallery'));
    $('all-tab').setAttribute('aria-pressed', String(mode === 'all'));
  }
  function matches(r, q, level) {
    return (level === 'All' || r.level === level) &&
      (!q || norm([r.title,r.prompt,r.category,r.subcategory,r.tool].join(' ')).includes(q));
  }
  async function render() {
    const current = ++revision, q = norm($('search').value);
    const cat = $('category').value, level = $('level').value;
    const unfiltered = mode === 'gallery' && !q && !cat && level === 'All';
    $('featured').hidden = !unfiltered; $('themes').hidden = !unfiltered;
    $('cards').setAttribute('aria-busy','true');
    try {
      let records;
      if (mode === 'gallery') {
        const categoryName = manifest.find(x => x.slug === cat)?.name;
        records = (unfiltered ? art.slice(8) : art).filter(r =>
          (!cat || r.category === categoryName) && matches(r,q,level));
      } else {
        const entries = cat ? manifest.filter(x => x.slug === cat) : manifest;
        if (!q && level === 'All') {
          const total = entries.reduce((n,x) => n+x.count,0);
          const offset = page*size;
          let start = 0; const needed = [];
          for (const entry of entries) {
            if (start < offset+size && start+entry.count > offset) needed.push(entry);
            start += entry.count;
          }
          const preceding = entries.slice(0, entries.indexOf(needed[0])).reduce((n,x)=>n+x.count,0);
          const batch = await loadMany(needed);
          records = batch.slice(offset-preceding,offset-preceding+size);
          if (current !== revision) return;
          show(records,total,false); return;
        }
        records = (await loadMany(entries)).filter(r => matches(r,q,level));
        if (q) {
          const categoryName = manifest.find(x => x.slug === cat)?.name;
          records = [...art.filter(r => (!cat || r.category === categoryName) && matches(r,q,level)), ...records];
        }
      }
      if (current !== revision) return;
      show(records.slice(page*size,(page+1)*size),records.length,unfiltered);
    } catch {
      if (current === revision) {
        $('cards').replaceChildren(); $('count').textContent = 'Could not load prompts. Please try again.';
        $('empty').hidden = true; $('page-info').textContent = '';
      }
    } finally {
      if (current === revision) $('cards').setAttribute('aria-busy','false');
    }
  }
  function show(records,total,unfiltered) {
    $('cards').replaceChildren(...records.map(r => tile(r)));
    $('heading').textContent = mode === 'gallery' ? (unfiltered ? 'More artwork' : 'Artwork gallery') : 'All prompts';
    $('count').textContent = total.toLocaleString() + (mode === 'gallery' ? ' artwork examples' : ' matching prompts');
    $('empty').hidden = total !== 0;
    $('page-info').textContent = total ? (page*size+1)+'–'+Math.min((page+1)*size,total)+' of '+total.toLocaleString() : '0 results';
    $('back').disabled = page === 0; $('more').disabled = (page+1)*size >= total;
  }
  function browseAll() {
    setMode('all'); render();
    $('results').scrollIntoView({block:'start'});
  }
  async function start() {
    const [categories, earlier, collection] = await Promise.all([
      json('/prompt-catalog/manifest.json'),json('/gallery-art/catalog.json'),
      json('/gallery-art/collection-100.json')
    ]);
    manifest = categories;
    // Interleave categories so the first screen represents the whole collection.
    const groups = manifest.map(c => collection.filter(r => r.category === c.name));
    art = [];
    for (let i=0; i<Math.max(...groups.map(g=>g.length)); i++) {
      for (const group of groups) if (group[i]) art.push(group[i]);
    }
    art.push(...earlier);
    drawRanking();
    for (const item of manifest) $('category').add(new Option(item.name,item.slug));
    const requested = new URLSearchParams(location.search).get('category');
    if (manifest.some(x=>x.slug === requested)) {
      $('category').value = requested; setMode('all');
    }
    $('rail').replaceChildren(...art.slice(0,8).map((r,i)=>tile(r,i<4)));
    $('prev').onclick = () => $('rail').scrollBy({left:-$('rail').clientWidth*.8,behavior:'smooth'});
    $('next').onclick = () => $('rail').scrollBy({left:$('rail').clientWidth*.8,behavior:'smooth'});
    const tones = ['#34305d','#1b4055','#43324d','#244441'];
    manifest.forEach((item,i) => {
      const b = el('button',item.name,'theme'); b.type = 'button';
      b.style.setProperty('--tone',tones[i%tones.length]);
      b.append(el('span',art.filter(r=>r.category===item.name).length+' image examples'));
      b.onclick = () => {
        $('category').value = item.slug; $('search').value = ''; $('level').value = 'All';
        setMode('gallery'); render(); $('results').scrollIntoView({block:'start'});
      };
      $('theme-grid').append(b);
    });
    $('gallery-tab').onclick = () => {
      $('category').value = ''; $('search').value = ''; $('level').value = 'All';
      setMode('gallery'); render();
    };
    $('all-tab').onclick = () => { setMode('all'); render(); };
    $('category').onchange = () => { setMode(mode); render(); };
    $('level').onchange = () => { page = 0; render(); };
    $('search-form').onsubmit = e => { e.preventDefault(); browseAll(); };
    $('search').oninput = () => {
      ++revision; clearTimeout(timer);
      timer = setTimeout(() => { setMode('all'); render(); },300);
    };
    document.querySelectorAll('[data-query]').forEach(b => b.onclick = () => {
      $('search').value = b.dataset.query; $('category').value = ''; browseAll();
    });
    $('back').onclick = () => { if (page) { page--; render(); $('results').scrollIntoView(); } };
    $('more').onclick = () => { page++; render(); $('results').scrollIntoView(); };
    $('close').onclick = () => $('detail').close();
    $('detail').addEventListener('click',e => { if (e.target === $('detail')) $('detail').close(); });
    render();
  }
  start().catch(() => { $('count').textContent = 'Library unavailable. Please refresh to retry.'; });
})();
