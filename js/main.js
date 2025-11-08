// main.js: carousel + basic site logic
const STORAGE_KEY = 'sports369_db_v1';
const DEFAULTS = [
  { id:'golo-decide', title:'Golo nos descontos decide clássico', excerpt:'Reviravolta emocionante no final.', image:'images/hero-futebol.jpg', content:'<p>Detalhes do jogo...</p>', date:'2025-10-30T18:30:00Z', category:'Futebol', tags:['golo','clássico']},
  { id:'recorde-atletismo', title:'Recorde nacional no atletismo', excerpt:'Nova marca histórica na pista.', image:'images/hero-atletismo.jpg', content:'<p>Resumo e reações.</p>', date:'2025-09-22T10:00:00Z', category:'Atletismo', tags:['recorde']}
];
function loadDB(){ try{ const raw = localStorage.getItem(STORAGE_KEY); if(!raw){ localStorage.setItem(STORAGE_KEY, JSON.stringify({articles:DEFAULTS, users:[{user:'admin',pass:'12345'}]})); return JSON.parse(localStorage.getItem(STORAGE_KEY)); } return JSON.parse(raw);}catch(e){ console.error(e); return {articles:DEFAULTS, users:[{user:'admin',pass:'12345'}]}; } }
function saveDB(db){ localStorage.setItem(STORAGE_KEY, JSON.stringify(db)); }
function formatDate(iso){ try{ return (new Date(iso)).toLocaleString('pt-PT',{year:'numeric',month:'short',day:'numeric'});}catch(e){return iso;} }

// Carousel
(function(){
  const slides = document.querySelectorAll('.carousel-slide');
  const dots = document.querySelectorAll('.dot');
  const prev = document.getElementById('prev');
  const next = document.getElementById('next');
  let idx = 0;
  let timer = null;
  function show(i){
    slides.forEach(s=>s.style.display='none');
    dots.forEach(d=>d.classList.remove('active'));
    slides[i].style.display='block';
    dots[i].classList.add('active');
    idx = i;
  }
  function nextSlide(){ show((idx+1)%slides.length); }
  function start(){ timer = setInterval(nextSlide, 5000); }
  function stop(){ if(timer) clearInterval(timer); timer=null; }
  if(slides.length){
    show(0); start();
    if(prev) prev.addEventListener('click', ()=>{ stop(); show((idx-1+slides.length)%slides.length); start(); });
    if(next) next.addEventListener('click', ()=>{ stop(); show((idx+1)%slides.length); start(); });
    dots.forEach((d,i)=> d.addEventListener('click', ()=>{ stop(); show(i); start(); }));
    // pause on hover
    const car=document.querySelector('.carousel'); car.addEventListener('mouseenter', stop); car.addEventListener('mouseleave', start);
  }
})();

// Render latest on index/blog
document.addEventListener('DOMContentLoaded', ()=>{
  const db = loadDB();
  const articles = db.articles.slice().sort((a,b)=> new Date(b.date)-new Date(a.date));
  const latest = document.getElementById('latest');
  if(latest){
    latest.innerHTML='';
    articles.slice(0,8).forEach(a=>{
      const el = document.createElement('div'); el.className='card';
      el.innerHTML = `<img src="${a.image||'images/default.jpg'}"><div class="card-content"><div class="meta">${a.category} • ${formatDate(a.date)}</div><h3 class="title">${a.title}</h3><p class="excerpt">${a.excerpt}</p><div style="margin-top:8px"><a class="small" href="article.html#id=${a.id}">Ler artigo →</a></div></div>`;
      latest.appendChild(el);
    });
  }
  // blog list
  const list = document.getElementById('articles-list');
  if(list){
    const qp = new URLSearchParams(location.search); const qcat = qp.get('cat') || '';
    let arr = articles;
    if(qcat) arr = arr.filter(x=>x.category===qcat);
    if(arr.length===0) list.innerHTML='<p class="small">Nenhum artigo.</p>';
    else{
      list.innerHTML='';
      arr.forEach(a=>{
        const div = document.createElement('div'); div.className='list-item';
        div.innerHTML = `<h3 style="margin:0"><a href="article.html#id=${a.id}">${a.title}</a></h3><div class="small">${a.category} • ${formatDate(a.date)} • ${ (a.tags||[]).join(', ') }</div><p class="small">${a.excerpt}</p>`;
        list.appendChild(div);
      });
    }
  }
  // article page
  const articleEl = document.getElementById('article');
  if(articleEl){
    function getId(){ const h = location.hash || ''; const q = new URLSearchParams(location.search); if(h.includes('id=')) return h.split('id=')[1]; if(q.has('id')) return q.get('id'); return null; }
    const id = getId(); const art = articles.find(a=>a.id===id);
    if(!art){ document.getElementById('article-title').innerText='Artigo não encontrado'; document.getElementById('article-body').innerText='O artigo solicitado não existe.'; }
    else{
      document.getElementById('article-img').src = art.image || 'images/default.jpg';
      document.getElementById('article-meta').innerText = formatDate(art.date);
      document.getElementById('article-title').innerText = art.title;
      document.getElementById('article-cat').innerText = art.category + (art.tags && art.tags.length? ' • ' + art.tags.join(', '):'');
      document.getElementById('article-body').innerHTML = art.content;
    }
  }
});