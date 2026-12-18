const D = window.ARCHIVE || {events:[],photos:[],videos:[],news:[],sources:[],hasina:[]};
const $ = s => document.querySelector(s);
const esc = s => String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmtDate = d => { if(!d) return ''; const x=new Date(d+'T00:00:00'); return x.toLocaleDateString('bn-BD',{weekday:'short',day:'numeric',month:'long',year:'numeric'}); };

function stats(){
  const items=[[D.events.length,'টি ঘটনা'],[D.photos.length,'টি ছবি'],[D.videos.length,'টি ভিডিও'],[D.news.length,'টি সংবাদ/প্রতিবেদন'],[D.sources.length,'টি উৎস'],[(D.hasina||[]).length,'টি হাসিনা-আমলের entry']];
  $('#stats').innerHTML = items.map(([n,l])=>`<div class="stat"><b>${n.toLocaleString('bn-BD')}</b><span>${l}</span></div>`).join('');
}
function dayOptions(){
  const days=[...new Set([...D.events,...D.photos,...D.videos,...D.news].map(x=>x.date).filter(Boolean))].sort();
  $('#dayFilter').innerHTML='<option value="">সব তারিখ</option>'+days.map(d=>`<option value="${d}">${fmtDate(d)}</option>`).join('');
}
function match(x){
  const q=$('#q').value.trim().toLowerCase(), t=$('#typeFilter').value, day=$('#dayFilter').value;
  if(t && x.type!==t) return false;
  if(day && x.date!==day) return false;
  if(!q) return true;
  return JSON.stringify(x).toLowerCase().includes(q);
}
function render(){
  // Timeline grouped by day
  const ev=D.events.filter(match).slice().sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
  let html='',last='';
  for(const e of ev){
    if(e.date!==last){html+=`<h3 class="day">${fmtDate(e.date)}</h3>`;last=e.date;}
    html+=`<article class="event"><div class="when">${esc(e.time||'সময় যাচাই করা হয়নি')}<small>${esc(e.date)} · এশিয়া/ঢাকা</small></div>
      <div><h3>${esc(e.title)}</h3><p>${esc(e.summary)}</p>
      <p class="meta">${e.place?esc(e.place)+' · ':''}<a href="${esc(e.url)}" target="_blank" rel="noopener">${esc(e.source)}</a></p></div></article>`;
  }
  $('#timelineList').innerHTML=html||'<p class="lead">কোনো ঘটনা মিলল না।</p>';

  $('#photoGrid').innerHTML=D.photos.filter(match).map(p=>`
    <article class="card">${p.img?`<a href="${esc(p.url)}" target="_blank" rel="noopener"><img loading="lazy" src="${esc(p.img)}" alt="${esc(p.title)}"></a>`:''}
    <div class="body"><h3>${esc(p.title)}</h3><p>${esc(p.caption||'')}</p>
    <p class="meta">${fmtDate(p.date)}${p.time?' · '+esc(p.time):''}${p.place?' · '+esc(p.place):''}<br>
    ছবি: ${esc(p.credit||'')} · ${esc(p.license||'')}<br><a href="${esc(p.url)}" target="_blank" rel="noopener">মূল ছবি / লাইসেন্সের পাতা</a></p></div></article>`).join('')
    ||'<p class="lead">কোনো ছবি মিলল না।</p>';

  $('#videoGrid').innerHTML=D.videos.filter(match).map(v=>`
    <article class="card">${v.youtube?`<iframe loading="lazy" src="https://www.youtube-nocookie.com/embed/${esc(v.youtube)}" title="${esc(v.title)}" allowfullscreen></iframe>`:''}
    <div class="body"><h3>${esc(v.title)}</h3><p>${esc(v.caption||'')}</p>
    <p class="meta">${fmtDate(v.date)}${v.time?' · '+esc(v.time):''} · ${esc(v.source||'')}<br><a href="${esc(v.url)}" target="_blank" rel="noopener">উৎসে দেখুন</a></p></div></article>`).join('')
    ||'<p class="lead">কোনো ভিডিও মিলল না।</p>';

  $('#newsList').innerHTML=D.news.filter(match).slice().sort((a,b)=>a.date.localeCompare(b.date)).map(n=>`
    <article class="row"><span class="tag">${n.type==='report'?'প্রতিবেদন':'সংবাদ'}</span><span class="tag">${fmtDate(n.date)}${n.time?' · '+esc(n.time):''}</span>
    <h3><a href="${esc(n.url)}" target="_blank" rel="noopener">${esc(n.title)}</a></h3>
    <p>${esc(n.summary||'')}</p><p class="meta">${esc(n.source||'')}</p></article>`).join('')
    ||'<p class="lead">কোনো সংবাদ/প্রতিবেদন মিলল না।</p>';

  const hs=(D.hasina||[]).filter(match).slice().sort((a,b)=>a.date.localeCompare(b.date));
  let hh='',hlast='';
  for(const e of hs){
    const yr=e.date.slice(0,4);
    if(yr!==hlast){hh+=`<h3 class="day">${yr.replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d])} সাল</h3>`;hlast=yr;}
    hh+=`<article class="row"><span class="tag">${esc(e.category)}</span><span class="tag">${esc(e.evidence)}</span><span class="tag">${esc(e.date)}</span>
    <h3><a href="${esc(e.url)}" target="_blank" rel="noopener">${esc(e.title)}</a></h3>
    <p>${esc(e.summary||'')}</p><p class="meta">প্রমাণ/উৎস: ${esc(e.source||'')}</p></article>`;
  }
  $('#hasinaList').innerHTML=hh||'<p class="lead">কোনো entry মিলল না।</p>';

  $('#sourceList').innerHTML=D.sources.filter(match).map(s=>`
    <article class="row"><span class="tag">${esc(s.kind||'আর্কাইভ')}</span>
    <h3><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a></h3>
    <p>${esc(s.summary||'')}</p><p class="meta">${esc(s.source||'')}</p></article>`).join('')
    ||'<p class="lead">কোনো উৎস মিলল না।</p>';
}
stats(); dayOptions(); render();
['q','typeFilter','dayFilter'].forEach(id=>document.getElementById(id).addEventListener('input',render));
