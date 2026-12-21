(function(){
'use strict';
var root=document.documentElement;
function stored(k){try{return localStorage.getItem(k)}catch(e){return null}}
function store(k,v){try{localStorage.setItem(k,v)}catch(e){}}
var theme=stored('mido-theme')||'light';
function applyTheme(){root.setAttribute('data-theme',theme);var b=document.getElementById('themeBtn');if(b)b.textContent=theme==='dark'?'☀️':'🌙';store('mido-theme',theme)}
var lang=stored('mido-lang')||((navigator.language||'en').toLowerCase().indexOf('ar')===0?'ar':'en');
function applyLang(){
root.lang=lang;root.dir=lang==='ar'?'rtl':'ltr';
document.querySelectorAll('[data-en]').forEach(function(el){el.textContent=lang==='ar'?el.getAttribute('data-ar'):el.getAttribute('data-en')});
document.querySelectorAll('[data-en-ph]').forEach(function(el){el.placeholder=lang==='ar'?el.getAttribute('data-ar-ph'):el.getAttribute('data-en-ph')});
var b=document.getElementById('langBtn');if(b)b.textContent=lang==='ar'?'EN':'العربية';
store('mido-lang',lang);
}
document.addEventListener('DOMContentLoaded',function(){
applyTheme();applyLang();
var tb=document.getElementById('themeBtn');if(tb)tb.addEventListener('click',function(){theme=theme==='dark'?'light':'dark';applyTheme()});
var lb=document.getElementById('langBtn');if(lb)lb.addEventListener('click',function(){lang=lang==='ar'?'en':'ar';applyLang()});
var y=document.getElementById('year');if(y)y.textContent=new Date().getFullYear();
var search=document.getElementById('appSearch');
if(search){search.addEventListener('input',function(){
var q=search.value.trim().toLowerCase(),visible=0;
document.querySelectorAll('[data-search]').forEach(function(card){var show=!q||card.getAttribute('data-search').toLowerCase().indexOf(q)>-1;card.style.display=show?'':'none';if(show)visible++});
var empty=document.getElementById('noResults');if(empty)empty.style.display=visible?'none':'block';
})}
document.querySelectorAll('[data-repo]').forEach(function(box){
var repo=box.getAttribute('data-repo');
fetch('https://api.github.com/repos/mido-mb/'+repo+'/releases/latest',{headers:{'Accept':'application/vnd.github+json'}})
.then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})
.then(function(rel){
var assets=rel.assets||[];
var asset=null;
for(var i=0;i<assets.length;i++){if(/\.apk$/i.test(assets[i].name)){asset=assets[i];break}}
if(!asset&&assets.length)asset=assets[0];
var btn=box.querySelector('.dl-btn');
if(btn&&asset)btn.href=asset.browser_download_url;
function set(field,value){var el=box.querySelector('[data-field="'+field+'"]');if(el)el.textContent=value}
set('version',rel.tag_name||rel.name||'—');
set('file',asset?asset.name:'—');
set('size',asset?(asset.size/1048576).toFixed(1)+' MB':'—');
set('date',rel.published_at?new Date(rel.published_at).toLocaleDateString(lang==='ar'?'ar-DZ':'en-GB'):'—');
var meta=box.querySelector('.meta');
if(meta){meta.setAttribute('data-en','Latest: '+(rel.tag_name||'')+(asset?' • '+(asset.size/1048576).toFixed(1)+' MB':''));meta.setAttribute('data-ar','الأحدث: '+(rel.tag_name||'')+(asset?' • '+(asset.size/1048576).toFixed(1)+' MB':''));meta.textContent=lang==='ar'?meta.getAttribute('data-ar'):meta.getAttribute('data-en')}
})
.catch(function(){var meta=box.querySelector('.meta');if(meta){meta.textContent=lang==='ar'?'افتح صفحة الإصدارات للتحميل':'Open the releases page to download'}});
});
});
})();

/* MIDO refresh: SVG icons, reveal animation, screenshot lightbox */
(function(){
'use strict';
var P={share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',bot:'<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 8V4M8 4h8"/><circle cx="9" cy="14" r="1" fill="currentColor"/><circle cx="15" cy="14" r="1" fill="currentColor"/><path d="M9 18h6"/>',vr:'<path d="M3 9a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v5a3 3 0 0 1-3 3h-2.2a2 2 0 0 1-1.6-.8L12 13.5l-2.2 2.7a2 2 0 0 1-1.6.8H6a3 3 0 0 1-3-3Z"/><circle cx="8" cy="12" r="1" fill="currentColor"/><circle cx="16" cy="12" r="1" fill="currentColor"/>',phone:'<rect x="7" y="2" width="10" height="20" rx="2.5"/><path d="M11 18.5h2"/>',camera:'<path d="M4 8h3l2-3h6l2 3h3v11H4Z"/><circle cx="12" cy="13" r="3.5"/>',chat:'<path d="M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5Z"/><path d="M8.5 11h7M8.5 14.5h4"/>',shield:'<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6Z"/><path d="m9 12 2 2 4-4"/>',zap:'<path d="M13 2 4 14h6l-1 8 9-12h-6Z"/>',file:'<path d="M6 2h8l4 4v16H6Z"/><path d="M14 2v4h4"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.5 4.5l1.5 1.5M18 18l1.5 1.5M19.5 4.5 18 6M6 18l-1.5 1.5"/>',moon:'<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z"/>',search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/>',grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',insta:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1" fill="currentColor"/>',down:'<path d="M12 3v12m0 0 5-5m-5 5-5-5M4 21h16"/>'};
function svg(n){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+P[n]+'</svg>'}
var MAP=[['📲','share'],['🤖','bot'],['🥽','vr'],['📱','phone'],['📸','camera'],['💬','chat'],['🛡️','shield'],['🛡','shield'],['⚡','zap'],['📄','file'],['☀️','sun'],['☀','sun'],['🌙','moon'],['🔎','search'],['🔍','search'],['📷','camera']];
function iconFor(t){for(var i=0;i<MAP.length;i++){if(t.indexOf(MAP[i][0])>-1)return MAP[i][1]}return null}
document.addEventListener('DOMContentLoaded',function(){
document.querySelectorAll('.app-icon,.feature .ic').forEach(function(el){var n=iconFor(el.textContent||'');if(n)el.innerHTML=svg(n)});
var tb=document.getElementById('themeBtn');
function themeIcon(){if(!tb)return;tb.innerHTML=svg(document.documentElement.getAttribute('data-theme')==='dark'?'sun':'moon');tb.setAttribute('aria-label','Toggle theme')}
themeIcon();if(tb)tb.addEventListener('click',function(){setTimeout(themeIcon,0)});
var els=document.querySelectorAll('.card,.feature,.panel,.stat');
els.forEach(function(el,i){el.classList.add('reveal');el.style.transitionDelay=(i%3*70)+'ms'});
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});els.forEach(function(el){io.observe(el)})}else{els.forEach(function(el){el.classList.add('in')})}
document.querySelectorAll('.shots img').forEach(function(img){img.loading='lazy';img.addEventListener('click',function(){var d=document.createElement('dialog');d.className='shot-dialog';d.innerHTML='<img alt="">';d.querySelector('img').src=img.src;d.querySelector('img').alt=img.alt||'';d.addEventListener('click',function(){d.close();d.remove()});document.body.appendChild(d);if(d.showModal)d.showModal()})});
});
})();

/* Real app launcher icons (not emoji) before each app */
(function(){'use strict';var ICONS={'Mido-share':'Mido Share','MIDO-AI':'MIDO AI','Mido-vr-pro':'Mido VR Pro'};document.addEventListener('DOMContentLoaded',function(){document.querySelectorAll('.app-icon').forEach(function(el){var box=el.closest('[data-repo]');var repo=box?box.getAttribute('data-repo'):null;if(!repo||!ICONS[repo])return;var img=document.createElement('img');img.src='https://raw.githubusercontent.com/mido-mb/'+repo+'/main/app/src/main/res/mipmap-xxxhdpi/ic_launcher.png';img.alt=ICONS[repo]+' app icon';img.width=192;img.height=192;img.loading='lazy';el.textContent='';el.appendChild(img)})})})();

/* App page real icon visible + Instagram icon only */
(function(){'use strict';var MAP={'mido-share':['Mido-share','Mido Share'],'mido-ai':['MIDO-AI','MIDO AI'],'mido-vr-pro':['Mido-vr-pro','Mido VR Pro']};var INSTA='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none"/></svg>';document.addEventListener('DOMContentLoaded',function(){var slug=location.pathname.split('/').pop().replace('.html','');var hit=MAP[slug];if(hit){document.querySelectorAll('.app-hero .app-icon,.app-icon').forEach(function(el){if(el.querySelector('img'))return;var img=document.createElement('img');img.src='https://raw.githubusercontent.com/mido-mb/'+hit[0]+'/main/app/src/main/res/mipmap-xxxhdpi/ic_launcher.png';img.alt=hit[1]+' app icon';img.width=192;img.height=192;el.textContent='';el.appendChild(img)})}document.querySelectorAll('a[href*="instagram.com"]').forEach(function(a){a.innerHTML=INSTA;a.setAttribute('aria-label','Instagram');a.title='Instagram';a.classList.add('insta-icon-only')})})})();

/* Real app screenshots gallery: emulator shots in assets/screens/<app>/1.png..6.png auto-load */
(function(){'use strict';var REMOTE={'mido-ai':['https://raw.githubusercontent.com/mido-mb/MIDO-AI/main/public/assets/aistudio/Screenshot_20261218-214602_353bb8f1.png']};document.addEventListener('DOMContentLoaded',function(){var slug=location.pathname.split('/').pop().replace('.html','');var hero=document.querySelector('.app-hero');if(!hero||!slug)return;var sec=document.createElement('section');sec.className='section';sec.innerHTML='<div class="section-head"><h2>Screenshots</h2><p>Real app screens</p></div><div class="shots"></div>';var box=sec.querySelector('.shots');var urls=(REMOTE[slug]||[]).slice();for(var i=1;i<=6;i++)urls.push('../assets/screens/'+slug+'/'+i+'.png');var alive=0;urls.forEach(function(u,idx){var fig=document.createElement('figure');var img=document.createElement('img');img.alt=slug+' screenshot '+(idx+1);img.loading='lazy';img.onload=function(){alive++;sec.style.display=''};img.onerror=function(){fig.remove();if(!box.children.length)sec.style.display='none'};img.src=u;fig.appendChild(img);box.appendChild(fig)});sec.style.display='none';hero.after(sec)})})();

document.addEventListener('DOMContentLoaded',function(){document.querySelectorAll('.shots').forEach(function(box){var sec=box.closest('section');box.querySelectorAll('img').forEach(function(img){img.loading='eager';var s=img.src;img.src='';img.src=s;img.onload=function(){if(sec)sec.style.display=''}})})});

/* Screenshots gallery v2 (visible, eager) */
document.addEventListener('DOMContentLoaded',function(){var slug=location.pathname.split('/').pop().replace('.html','');var hero=document.querySelector('.app-hero');if(!hero)return;document.querySelectorAll('.shots').forEach(function(b){var s=b.closest('section');if(s)s.remove()});var urls=[];if(slug==='mido-ai')urls.push('https://raw.githubusercontent.com/mido-mb/MIDO-AI/main/public/assets/aistudio/Screenshot_20261218-214602_353bb8f1.png');for(var i=1;i<=6;i++)urls.push('../assets/screens/'+slug+'/'+i+'.png');var sec=document.createElement('section');sec.className='section';sec.innerHTML='<div class="section-head"><h2>Screenshots</h2><p>Real app screens</p></div><div class="shots"></div>';var box=sec.querySelector('.shots');urls.forEach(function(u,idx){var fig=document.createElement('figure');var img=document.createElement('img');img.alt=slug+' screenshot '+(idx+1);img.loading='eager';img.onerror=function(){fig.remove();if(!box.children.length)sec.remove()};img.src=u;fig.appendChild(img);box.appendChild(fig)});hero.after(sec)});
