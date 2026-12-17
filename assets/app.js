const D = window.ARCHIVE || {events:[],photos:[],videos:[],news:[],sources:[]};
const $ = s => document.querySelector(s);
const esc = s => String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmtDate = d => { if(!d) return ''; const x=new Date(d+'T00:00:00'); return x.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'long',year:'numeric'}); };

function stats(){
  const items=[[D.events.length,'timeline entries'],[D.photos.length,'photos'],[D.videos.length,'videos'],[D.news.length,'news / reports'],[D.sources.length,'archive sources']];
  $('#stats').innerHTML = items.map(([n,l])=>`<div class="stat"><b>${n}</b><span>${l}</span></div>`).join('');
}
function dayOptions(){
  const days=[...new Set([...D.events,...D.photos,...D.videos,...D.news].map(x=>x.date).filter(Boolean))].sort();
  $('#dayFilter').innerHTML='<option value="">All dates</option>'+days.map(d=>`<option value="${d}">${fmtDate(d)}</option>`).join('');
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
    html+=`<article class="event"><div class="when">${esc(e.time||'time not verified')}<small>${esc(e.date)} · Asia/Dhaka</small></div>
      <div><h3>${esc(e.title)}</h3><p>${esc(e.summary)}</p>
      <p class="meta">${e.place?esc(e.place)+' · ':''}<a href="${esc(e.url)}" target="_blank" rel="noopener">${esc(e.source)}</a></p></div></article>`;
  }
  $('#timelineList').innerHTML=html||'<p class="lead">No timeline entries match.</p>';

  $('#photoGrid').innerHTML=D.photos.filter(match).map(p=>`
    <article class="card">${p.img?`<a href="${esc(p.url)}" target="_blank" rel="noopener"><img loading="lazy" src="${esc(p.img)}" alt="${esc(p.title)}"></a>`:''}
    <div class="body"><h3>${esc(p.title)}</h3><p>${esc(p.caption||'')}</p>
    <p class="meta">${fmtDate(p.date)}${p.time?' · '+esc(p.time):''}${p.place?' · '+esc(p.place):''}<br>
    Photo: ${esc(p.credit||'')} · ${esc(p.license||'')}<br><a href="${esc(p.url)}" target="_blank" rel="noopener">Original / licence page</a></p></div></article>`).join('')
    ||'<p class="lead">No photos match.</p>';

  $('#videoGrid').innerHTML=D.videos.filter(match).map(v=>`
    <article class="card">${v.youtube?`<iframe loading="lazy" src="https://www.youtube-nocookie.com/embed/${esc(v.youtube)}" title="${esc(v.title)}" allowfullscreen></iframe>`:''}
    <div class="body"><h3>${esc(v.title)}</h3><p>${esc(v.caption||'')}</p>
    <p class="meta">${fmtDate(v.date)}${v.time?' · '+esc(v.time):''} · ${esc(v.source||'')}<br><a href="${esc(v.url)}" target="_blank" rel="noopener">Watch at source</a></p></div></article>`).join('')
    ||'<p class="lead">No videos match.</p>';

  $('#newsList').innerHTML=D.news.filter(match).slice().sort((a,b)=>a.date.localeCompare(b.date)).map(n=>`
    <article class="row"><span class="tag">${esc(n.type)}</span><span class="tag">${fmtDate(n.date)}${n.time?' · '+esc(n.time):''}</span>
    <h3><a href="${esc(n.url)}" target="_blank" rel="noopener">${esc(n.title)}</a></h3>
    <p>${esc(n.summary||'')}</p><p class="meta">${esc(n.source||'')}</p></article>`).join('')
    ||'<p class="lead">No news/report entries match.</p>';

  $('#sourceList').innerHTML=D.sources.filter(match).map(s=>`
    <article class="row"><span class="tag">${esc(s.kind||'archive')}</span>
    <h3><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a></h3>
    <p>${esc(s.summary||'')}</p><p class="meta">${esc(s.source||'')}</p></article>`).join('')
    ||'<p class="lead">No sources match.</p>';
}
stats(); dayOptions(); render();
['q','typeFilter','dayFilter'].forEach(id=>document.getElementById(id).addEventListener('input',render));
