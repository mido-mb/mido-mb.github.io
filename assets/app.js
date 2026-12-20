(function(){
'use strict';
var root=document.documentElement;
function stored(k){try{return localStorage.getItem(k)}catch(e){return null}}
function store(k,v){try{localStorage.setItem(k,v)}catch(e){}}
var theme=stored('mido-theme')||'dark';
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
