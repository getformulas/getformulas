/* Homepage design trial. Existing calculator and library code remains intact. */
(() => {
  function installUniverseTrial() {
    const home = document.getElementById('home');
    const copy = home?.querySelector('.gf-hero-copy');
    const art = home?.querySelector('#gf-constellation, #gf-formula-generator, #gf-orbiting-art, .gf-illustration');
    if (!copy || !art || document.body.classList.contains('gf-universe-trial')) return;
    document.body.classList.add('gf-universe-trial');
    copy.querySelector('.gf-kicker').textContent = '●  Formula knowledge hub';
    copy.querySelector('h1').innerHTML = 'Explore the <span class="gf-universe-gradient">formula universe.</span>';
    copy.querySelector('p').textContent = 'Discover formulas, worked examples and calculators for study, work and everyday life.';
    const oldControl = document.getElementById('gf-motion-control');
    oldControl?.remove();
    document.getElementById('gf-connection-links')?.closest('.gf-block')?.remove();
    const actions = copy.querySelector('.gf-actions');
    if (actions) actions.innerHTML = '<a class="gf-home-link" href="#formulas">Explore formulas →</a><a class="gf-home-link" href="#directory">Open calculators</a><a class="gf-home-link" href="/ai-prompts.html">AI Prompts →</a>';
    const sections=home.querySelector('.gf-home-sections');
    if(sections){
      const quick=document.createElement('section');quick.className='gf-trial-quick';
      quick.setAttribute('aria-label','Explore GetFormulas');
      quick.innerHTML='<a href="#formulas"><strong>ƒ · Formulas</strong><span>Browse subjects and examples</span></a><a href="#directory"><strong>▦ · Calculators</strong><span>Calculate with your own values</span></a><a href="/ai-prompts.html"><strong>✦ · AI Prompts</strong><span>Copy prompts for images, code and more</span></a>';
      sections.prepend(quick);
    }
    const chips = document.createElement('div');
    chips.className = 'gf-trial-chips';
    chips.innerHTML = '<span>Try</span>';
    ['Circle area','Percentage','Interest'].forEach(term => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = term;
      b.onclick = () => { const input = copy.querySelector('input'); if(input){input.value=term; input.dispatchEvent(new Event('input',{bubbles:true})); input.focus();} };
      chips.append(b);
    });
    copy.querySelector('.gf-home-form')?.after(chips);
    const figure = document.createElement('div');
    figure.className = 'gf-universe-figure';
    figure.innerHTML = `<svg viewBox="0 0 340 300" role="img" aria-label="Rotating mathematical torus wireframe">
      <defs><radialGradient id="gf-ut-halo"><stop stop-color="#8765ff" stop-opacity=".3"/><stop offset="1" stop-color="#8765ff" stop-opacity="0"/></radialGradient>
      <linearGradient id="gf-ut-gradient" x2="1" y2="1"><stop stop-color="#73e6ee"/><stop offset=".52" stop-color="#ad98ff"/><stop offset="1" stop-color="#f19fdf"/></linearGradient></defs>
      <circle cx="170" cy="148" r="145" fill="url(#gf-ut-halo)"/>
      <g fill="none" stroke="#a893ff" opacity=".5"><ellipse cx="170" cy="148" rx="151" ry="49" transform="rotate(-24 170 148)"/><circle cx="170" cy="148" r="120" stroke-dasharray="3 7"/></g>
      <g class="gf-ut-wire" fill="none" stroke="url(#gf-ut-gradient)" stroke-width="1.15"></g>
      <g fill="#a6e9ff"><circle cx="31" cy="191" r="4"/><circle cx="277" cy="71" r="4"/></g>
      <g fill="#d6baff" font-family="Georgia,serif" font-size="20"><text x="34" y="64">∑</text><text x="287" y="244">π</text><text x="258" y="38">ƒ(x)</text></g></svg>
      <button type="button" class="gf-universe-motion">Pause motion</button>`;
    art.replaceWith(figure);
    const ns='http://www.w3.org/2000/svg', wire=figure.querySelector('.gf-ut-wire');
    const paths=Array.from({length:48},()=>{const p=document.createElementNS(ns,'path');wire.append(p);return p;});
    const pi=Math.PI, cos=Math.cos, sin=Math.sin;
    const circles=[];
    for(let j=0;j<18;j++){const v=j*2*pi/18;circles.push(Array.from({length:65},(_,i)=>{const u=i*2*pi/64,r=1.35+.52*cos(v);return [r*cos(u),.52*sin(v),r*sin(u)];}));}
    for(let j=0;j<30;j++){const u=j*2*pi/30;circles.push(Array.from({length:25},(_,i)=>{const v=i*2*pi/24,r=1.35+.52*cos(v);return [r*cos(u),.52*sin(v),r*sin(u)];}));}
    let angle=.35, playing=true, frame=0, last=0;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)'), motion=figure.querySelector('button');
    playing=!reduced.matches;
    function draw(){
      const ca=cos(angle),sa=sin(angle),ct=cos(.65),st=sin(.65);
      circles.forEach((points,j)=>{
        let d='';
        points.forEach(([x,y,z],i)=>{
          const u=x*ca-z*sa,w=x*sa+z*ca,v=y*ct-w*st,depth=y*st+w*ct,k=4/(4+depth);
          d+=(i?'L':'M')+(170+62*u*k).toFixed(1)+' '+(148+62*v*k).toFixed(1);
        });
        paths[j].setAttribute('d',d);
      });
    }
    function tick(t){frame=0;if(!playing||document.hidden){last=0;return;}if(last)angle+=Math.min(t-last,50)*.0004;last=t;draw();frame=requestAnimationFrame(tick);}
    function sync(){motion.textContent=playing?'Pause motion':'Play motion';motion.setAttribute('aria-pressed',String(playing));if(!playing&&frame){cancelAnimationFrame(frame);frame=0;last=0;}if(playing&&!frame&&!document.hidden)frame=requestAnimationFrame(tick);}
    motion.onclick=()=>{playing=!playing;sync();};
    reduced.addEventListener('change',e=>{playing=!e.matches;sync();});
    document.addEventListener('visibilitychange',sync);draw();sync();
    const brand=document.querySelector('header .brand');
    if(brand){
      const logo=document.createElement('img');
      logo.className='gf-universe-logo';
      logo.src='getformulas-logo.png';
      logo.alt='GetFormulas';
      logo.width=660;logo.height=170;
      brand.replaceChildren(logo);
    }
    const nav=document.querySelector('header nav');
    const dialog=document.createElement('dialog');dialog.className='gf-universe-dialog';
    document.body.append(dialog);
    const examples=[['Circle area','A = πr²'],['Percentage','P = (part / total) × 100'],['Simple interest','I = P × r × t / 100']];
    let saved=[];
    try {saved=JSON.parse(localStorage.getItem('gf-trial-saved')||'[]');if(!Array.isArray(saved))saved=[];}catch{}
    function save(){try{localStorage.setItem('gf-trial-saved',JSON.stringify(saved));}catch{}}
    function panel(mode){
      dialog.replaceChildren();
      const title=document.createElement('h2');title.textContent=mode==='lab'?'Formula Lab':'Saved formulas';dialog.append(title);
      const content=document.createElement('div');dialog.append(content);
      if(mode==='lab'){
        const label=document.createElement('label');label.textContent='Formula example';
        const select=document.createElement('select');examples.forEach(([name],i)=>select.add(new Option(name,String(i))));label.append(select);content.append(label);
        const output=document.createElement('p');output.setAttribute('aria-live','polite');content.append(output);
        const update=()=>{output.textContent=examples[Number(select.value)].join(' · ');};select.onchange=update;update();
        const b=document.createElement('button');b.textContent='Save formula';b.onclick=()=>{const i=Number(select.value);if(!saved.includes(i)){saved.push(i);save();}b.textContent='Saved';};select.onchange=()=>{update();b.textContent='Save formula';};content.append(b);
        const view=document.createElement('button');view.textContent='View saved formulas';view.onclick=()=>panel('saved');content.append(view);
      }else{
        if(!saved.length)content.textContent='No saved formulas yet. Open Formula Lab to save an example.';
        saved.filter(i=>examples[i]).forEach(i=>{const row=document.createElement('p');row.textContent=examples[i].join(' · ')+' ';const b=document.createElement('button');b.textContent='Remove';b.onclick=()=>{saved=saved.filter(n=>n!==i);save();panel('saved');};row.append(b);content.append(row);});
      }
      const close=document.createElement('button');close.textContent='Close';close.onclick=()=>dialog.close();dialog.append(close);if(!dialog.open)dialog.showModal();
    }
    if(nav){const before=Array.from(nav.querySelectorAll('a')).find(a=>a.textContent.trim()==='About');
      [['Recommended Tools','lab']].forEach(([name,mode])=>{const a=document.createElement('a');a.href='#'+mode;a.textContent=name;a.onclick=e=>{e.preventDefault();panel(mode);};nav.insertBefore(a,before?.parentNode===nav?before:null);});}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',installUniverseTrial);
  else installUniverseTrial();
})();
