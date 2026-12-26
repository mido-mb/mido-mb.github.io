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
for(var i=0;i<assets.length;i++){if(/\.apk$/i.test(assets[i].name)&&(repo!=='Typewriter'||/^Typewriter-[\d.]+\.apk$/i.test(assets[i].name))){asset=assets[i];break}}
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

/* MIDO update extras */
(function(){
'use strict';
var GH='https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png';
var IG='<svg class="ig-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none"/></svg>';
function lang(){return document.documentElement.lang==='ar'?'ar':'en'}
function bi(el){var l=lang();el.querySelectorAll('[data-en]').forEach(function(n){n.textContent=l==='ar'?n.getAttribute('data-ar'):n.getAttribute('data-en')})}
function esc(s){return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;')}
var slug=(location.pathname.match(/apps\/([a-z-]+)\.html/)||[])[1]||'';
var base=location.pathname.indexOf('/apps/')>-1?'../':'./';
var FALL={
'mido-share':{repo:'mido-share',version:'7.0',size:'8.7 MB',date:'2026-12-17',downloads:6,notes:'Mido Share 7.0\n- MIDO STUDIO logo at startup\n- Latest Mido Share APK, built automatically from main.'},
'mido-ai':{repo:'MIDO-AI',version:'v21',size:'56.4 MB',date:'2026-12-21',downloads:42,notes:'Automatic build from main branch.\n\nInstall: MidoAI-v21.apk (newest) — older versions are kept for rollback.'},
'mido-vr-pro':{repo:'Mido-vr-pro',version:'v1.8.0',size:'22.9 MB',date:'2026-12-21',downloads:null,notes:'MIDO VR 1.7.0\n- New character face (MIDO original)\n- Smoother movement and shooting\n- Auto-published by GitHub Actions'}};
var HOW={
'mido-share':[['Download the APK from this page and allow installation from your browser if Android asks.','حمّل ملف APK من هذه الصفحة واسمح بالتثبيت من المتصفح إذا طلب أندرويد ذلك.'],['Open Mido Share on both phones and connect them to the same Wi-Fi, or turn on the hotspot in the app.','افتح Mido Share في الهاتفين واربطهما بنفس Wi-Fi أو فعّل نقطة الاتصال داخل التطبيق.'],['On the sending phone choose the files, photos, videos or apps you want to share.','في هاتف الإرسال اختر الملفات أو الصور أو الفيديوهات أو التطبيقات التي تريد مشاركتها.'],['Select the receiving phone from the list and accept the transfer on the other phone.','اختر الهاتف المستقبل من القائمة واقبل عملية النقل في الهاتف الآخر.'],['Wait for the progress bar to finish; received files are saved on the phone and can be opened from the app.','انتظر انتهاء شريط التقدم؛ تُحفظ الملفات المستلمة في الهاتف ويمكن فتحها من التطبيق.'],['Use the language setting to switch between Arabic and English at any time.','استعمل إعداد اللغة للتبديل بين العربية والإنجليزية في أي وقت.']],
'mido-ai':[['Download the APK from this page and allow installation from your browser if Android asks.','حمّل ملف APK من هذه الصفحة واسمح بالتثبيت من المتصفح إذا طلب أندرويد ذلك.'],['Open MIDO AI and start a new chat from the main screen.','افتح MIDO AI وابدأ محادثة جديدة من الشاشة الرئيسية.'],['Type your question in Arabic or English, or use the microphone to speak.','اكتب سؤالك بالعربية أو الإنجليزية، أو استعمل الميكروفون للتحدث.'],['Choose a character, open the library for saved chats, and try Ideas and Tools for ready-made help.','اختر شخصية، وافتح المكتبة للمحادثات المحفوظة، وجرّب الأفكار والأدوات للمساعدة الجاهزة.'],['In Settings change language, appearance and voice options to what suits you.','من الإعدادات غيّر اللغة والمظهر وخيارات الصوت حسب ما يناسبك.'],['Update from inside the app when a new version is announced, or download the newest APK here.','حدّث من داخل التطبيق عند إعلان إصدار جديد، أو حمّل أحدث APK من هنا.']],
'mido-vr-pro':[['Download the APK from this page and allow installation from your browser if Android asks.','حمّل ملف APK من هذه الصفحة واسمح بالتثبيت من المتصفح إذا طلب أندرويد ذلك.'],['Open Mido VR Pro and choose a scene or game from the menu.','افتح Mido VR Pro واختر مشهدا أو لعبة من القائمة.'],['Put the phone into a simple VR headset and adjust the lenses until the picture is clear.','ضع الهاتف داخل نظارة VR بسيطة واضبط العدسات حتى تصبح الصورة واضحة.'],['Look around to aim and use touch or a controller to move and shoot.','انظر حولك للتصويب واستعمل اللمس أو يد التحكم للحركة وإطلاق النار.'],['Play signed in and your display name and score will appear on the leaderboard below automatically.','العب وأنت مسجّل الدخول وسيظهر اسمك ونقاطك في لوحة الصدارة أسفل الصفحة تلقائيًا.'],['Take a short break every 20 minutes and switch language between Arabic and English in the app.','خذ استراحة قصيرة كل 20 دقيقة وبدّل اللغة بين العربية والإنجليزية داخل التطبيق.']]};
var FAQ=[['Is the app free?','هل التطبيق مجاني؟','Yes, all MIDO STUDIO apps are free to download from this page.','نعم، كل تطبيقات MIDO STUDIO مجانية للتحميل من هذه الصفحة.'],['Does it support Arabic and English?','هل يدعم العربية والإنجليزية؟','Yes, every app supports both Arabic and English.','نعم، كل تطبيق يدعم العربية والإنجليزية معا.'],['How do I update?','كيف أحدّث التطبيق؟','Download the newest APK from this page, or update from inside the app when available. Your data stays on your phone.','حمّل أحدث APK من هذه الصفحة، أو حدّث من داخل التطبيق عند توفر ذلك. بياناتك تبقى في هاتفك.'],['Is the APK safe?','هل ملف APK آمن؟','The APK is built automatically from the official MIDO STUDIO GitHub repository linked on this page.','يُبنى ملف APK تلقائيا من مستودع MIDO STUDIO الرسمي على GitHub المرتبط في هذه الصفحة.']];
var relData=FALL[slug]||null;
function fmtDate(d){try{return new Date(d).toLocaleDateString(lang()==='ar'?'ar-DZ':'en-GB',{year:'numeric',month:'short',day:'numeric'})}catch(e){return d}}
function applyRelease(){
 if(!relData)return;
 var box=document.querySelector('[data-repo]');if(!box)return;
 function set(f,v){var n=box.querySelector('[data-field="'+f+'"]');if(n&&v)n.textContent=v}
 set('version',relData.version);set('size',relData.size);set('date',fmtDate(relData.date));
 var meta=box.querySelector('.dl-meta');
 if(meta&&!meta.querySelector('[data-field="downloads"]')){var d=document.createElement('div');d.innerHTML='<b data-field="downloads">—</b><span data-en="Downloads" data-ar="التحميلات">Downloads</span>';meta.appendChild(d);bi(d)}
 set('downloads',relData.downloads==null?'—':String(relData.downloads));
 var st=box.querySelector('[data-status]')||box.querySelector('.meta');
 if(st){st.setAttribute('data-en','Latest release ready to download');st.setAttribute('data-ar','أحدث إصدار جاهز للتحميل');st.textContent=lang()==='ar'?'أحدث إصدار جاهز للتحميل':'Latest release ready to download'}
 var db=box.querySelector('.dl-btn');if(db&&relData.url)db.href=relData.url;var wn=document.querySelector('.whatsnew');if(wn&&relData.notes)wn.textContent=relData.notes;
}
function fetchRelease(){
 if(!relData)return;
 fetch('https://api.github.com/repos/mido-mb/'+relData.repo+'/releases/latest',{headers:{'Accept':'application/vnd.github+json'}})
 .then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})
 .then(function(rel){
  var assets=(rel.assets||[]).filter(function(a){return /\.apk$/i.test(a.name)&&!/debug/i.test(a.name)});
  if(!assets.length)return;
  assets.sort(function(a,b){return new Date(b.created_at)-new Date(a.created_at)});
  var a=assets[0];
  var m=(a.name+' '+rel.name+' '+rel.tag_name).match(/v?(\d+(?:\.\d+)+|\d+)/i);
  relData={repo:relData.repo,version:m?('v'+m[1].replace(/^v/i,'')):rel.tag_name,size:(a.size/1048576).toFixed(1)+' MB',date:a.created_at||rel.published_at,downloads:assets.reduce(function(s,x){return s+(x.download_count||0)},0),notes:rel.body||relData.notes,url:a.browser_download_url};
  applyRelease();
 }).catch(function(){applyRelease()});
}
function fixButtons(){
 document.querySelectorAll('a[href*="instagram.com"]').forEach(function(a){
  var inFooter=!!a.closest('footer');
  var inDownload=!!a.closest('.download-box');
  var inBoard=!!a.closest('#leaderboard');
  var inNav=!!a.closest('.nav');
  a.classList.remove('insta-icon-only');
  if(inFooter){a.classList.add('soc-ic');a.innerHTML=IG;a.setAttribute('aria-label','Instagram');return}
  if(inNav){a.innerHTML=IG+'<span>Instagram</span>';return}
  if(inBoard){a.classList.add('btn','primary');a.innerHTML=IG+'<span data-en="Submit your score" data-ar="أرسل نتيجتك">Submit your score</span>';var sib=a.nextElementSibling;if(sib&&/Submit your score/.test(sib.textContent))sib.style.display='none';bi(a);return}
  if(inDownload){a.classList.add('btn','insta');a.innerHTML=IG+'<span>Instagram</span>';return}
  a.classList.add('btn','insta','insta-wide');
  a.innerHTML=IG+'<span data-en="Follow on Instagram" data-ar="تابعنا على إنستغرام">Follow on Instagram</span>';bi(a);
 });
 document.querySelectorAll('a[href*="github.com"]').forEach(function(a){
  if(a.closest('footer')){a.classList.add('soc-ic');a.innerHTML='<img src="'+GH+'" alt="GitHub">';a.setAttribute('aria-label','GitHub');return}
  if((a.classList.contains('btn')&&a.textContent.trim()==='GitHub')||a.closest('.nav')){
   var label=a.textContent.trim()||'GitHub';
   if(!a.querySelector('img.gh-logo'))a.innerHTML='<img class="gh-logo" src="'+GH+'" alt="GitHub"><span>'+esc(label)+'</span>';
  }
 });
 document.querySelectorAll('.download-box .actions a').forEach(function(a){
  if(/\/releases\/?$/.test(a.getAttribute('href')||''))a.remove();
 });
}
function addGithubBtn(){var box=document.querySelector('.download-box .actions');if(box&&slug&&!box.querySelector('a[href*="github.com/mido-mb/"]')){var repo=(FALL[slug]||{}).repo;if(repo){var a=document.createElement('a');a.className='btn';a.href='https://github.com/mido-mb/'+repo;a.target='_blank';a.rel='noopener';a.innerHTML='<img class="gh-logo" src="'+GH+'" alt="GitHub"><span>GitHub</span>';box.appendChild(a)}}}function fixShots(){
 document.querySelectorAll('.shots img,.gallery img').forEach(function(img){
  var s=img.getAttribute('src')||'';
  if(/^https?:\/\//.test(s)&&s.indexOf('mido-mb.github.io')<0){var f=img.closest('figure')||img;f.remove()}
 });
 var secs=document.querySelectorAll('section.shots');
 secs.forEach(function(s,i){if(i>0)s.remove()});
}
function vrIcon(){
 var src=base+'assets/80257_14_8qva.png';
 document.querySelectorAll(slug==='mido-vr-pro'?'.app-hero img':'article[data-repo="Mido-vr-pro"] .app-icon img').forEach(function(img){img.src=src});
 if(slug==='mido-vr-pro'){var h=document.querySelector('.app-hero .app-icon');if(h&&!h.querySelector('img'))h.innerHTML='<img src="'+src+'" alt="Mido VR Pro">'}
}
function addExtras(){
 if(!slug||!HOW[slug])return;
 var main=document.querySelector('main');if(!main||document.querySelector('.app-extra'))return;
 var lead=document.querySelector('.app-hero .lead');
 if(lead&&!document.querySelector('.lang-badge')){var b=document.createElement('div');b.className='lang-badge';b.textContent='🌐 Supports Arabic and English • يدعم العربية والإنجليزية';lead.after(b)}
 var wrap=document.createElement('div');
 var steps=HOW[slug].map(function(s){return '<li><span data-en="'+esc(s[0])+'" data-ar="'+esc(s[1])+'">'+esc(s[0])+'</span></li>'}).join('');
 var faq=FAQ.map(function(f){return '<details><summary><span data-en="'+esc(f[0])+'" data-ar="'+esc(f[1])+'">'+esc(f[0])+'</span></summary><p data-en="'+esc(f[2])+'" data-ar="'+esc(f[3])+'">'+esc(f[2])+'</p></details>'}).join('');
 wrap.innerHTML=
 '<section class="app-extra howto"><div class="section-head"><div><p class="eyebrow" data-en="📖 Guide" data-ar="📖 دليل">📖 Guide</p><h2 data-en="How to use" data-ar="كيفية الاستعمال">How to use</h2></div></div><ol>'+steps+'</ol></section>'+
 '<section class="app-extra"><div class="section-head"><div><p class="eyebrow" data-en="🆕 Updates" data-ar="🆕 التحديثات">🆕 Updates</p><h2 data-en="What\'s new" data-ar="أخبار التحديثات">What\'s new</h2></div></div><div class="panel whatsnew"></div></section>'+
 '<section class="app-extra"><div class="section-head"><div><p class="eyebrow" data-en="⭐ Rating" data-ar="⭐ التقييم">⭐ Rating</p><h2 data-en="Rate this app" data-ar="قيّم هذا التطبيق">Rate this app</h2></div></div><div class="panel"><div class="rate-stars" role="radiogroup" aria-label="Rating">'+[1,2,3,4,5].map(function(n){return '<button type="button" data-rate="'+n+'" aria-label="'+n+'">★</button>'}).join('')+'</div><p class="rate-msg sub" data-en="Tap a star to rate. Your rating is saved on this device." data-ar="اضغط نجمة للتقييم. يُحفظ تقييمك في هذا الجهاز.">Tap a star to rate. Your rating is saved on this device.</p><button type="button" class="btn primary share-btn">↗ <span data-en="Share" data-ar="مشاركة">Share</span></button></div></section>'+
 '<section class="app-extra faq"><div class="section-head"><div><p class="eyebrow" data-en="❓ FAQ" data-ar="❓ أسئلة">❓ FAQ</p><h2 data-en="Frequently asked questions" data-ar="أسئلة شائعة">Frequently asked questions</h2></div></div>'+faq+'</section>';
 var anchor=document.querySelector('#leaderboard')||document.querySelector('.back');
 if(anchor)anchor.before(wrap);else main.appendChild(wrap);
 bi(wrap);
 var saved=0;try{saved=+localStorage.getItem('mido-rate-'+slug)||0}catch(e){}
 function paint(n){wrap.querySelectorAll('[data-rate]').forEach(function(btn){btn.classList.toggle('on',+btn.getAttribute('data-rate')<=n)})}
 paint(saved);
 wrap.querySelectorAll('[data-rate]').forEach(function(btn){btn.addEventListener('click',function(){var n=+btn.getAttribute('data-rate');paint(n);try{localStorage.setItem('mido-rate-'+slug,n)}catch(e){}var m=wrap.querySelector('.rate-msg');m.textContent=(lang()==='ar'?'شكرا! تقييمك: ':'Thanks! Your rating: ')+n+'/5 ★'})});
 var sh=wrap.querySelector('.share-btn');
 if(sh)sh.addEventListener('click',function(){var data={title:document.title,url:location.href};if(navigator.share)navigator.share(data).catch(function(){});else if(navigator.clipboard)navigator.clipboard.writeText(location.href).then(function(){sh.querySelector('span').textContent=lang()==='ar'?'تم نسخ الرابط ✓':'Link copied ✓'})});
}
document.addEventListener('DOMContentLoaded',function(){
 fixButtons();addGithubBtn();fixShots();vrIcon();addExtras();applyRelease();fetchRelease();
 setTimeout(function(){fixButtons();addGithubBtn();fixShots();vrIcon();applyRelease()},700);
 [2600,5000,9000].forEach(function(t){setTimeout(applyRelease,t)});
 var lb=document.getElementById('langBtn');
 if(lb)lb.addEventListener('click',function(){setTimeout(function(){document.querySelectorAll('.app-extra,.insta-wide,#leaderboard').forEach(bi);applyRelease()},60)});
});
})();

(function(){var F={'Mido-share':['7.0','8.7 MB'],'mido-share':['7.0','8.7 MB'],'MIDO-AI':['v21','56.4 MB'],'Mido-vr-pro':['v1.7.0','22.9 MB']};function apply(card,v,s,url){var a=card.querySelector('[data-field="version"]'),b=card.querySelector('[data-field="size"]');if(a)a.textContent=v;if(b)b.textContent=s;var d=card.querySelector('a[href*="releases"]');if(d&&url)d.href=url}document.addEventListener('DOMContentLoaded',function(){document.querySelectorAll('article[data-repo]').forEach(function(card){var repo=card.getAttribute('data-repo'),f=F[repo];if(f)apply(card,f[0],f[1]);fetch('https://api.github.com/repos/mido-mb/'+repo+'/releases/latest').then(function(r){return r.json()}).then(function(rel){var as=(rel.assets||[]).filter(function(x){return /\.apk$/i.test(x.name)&&!/debug/i.test(x.name)});if(!as.length)return;as.sort(function(x,y){return new Date(y.created_at)-new Date(x.created_at)});var a=(repo==='Typewriter'?(as.filter(function(x){return /^Typewriter-[\d.]+\.apk$/i.test(x.name)})[0]||as[0]):as[0]),m=(a.name+' '+rel.name+' '+rel.tag_name).match(/v?(\d+(?:\.\d+)+|\d+)/i);apply(card,m?('v'+m[1].replace(/^v/i,'')):rel.tag_name,(a.size/1048576).toFixed(1)+' MB',a.browser_download_url)}).catch(function(){})})})})();

(function(){document.addEventListener('DOMContentLoaded',function(){var lb=document.getElementById('leaderboard');if(!lb)return;var note=lb.querySelector('.lb-note');if(note){note.setAttribute('data-en','Live from the game — scores update automatically when players play. Only display name and score are shown.');note.setAttribute('data-ar','مباشرة من اللعبة — تتحدّث النتائج تلقائيًا عندما يلعب اللاعبون. يظهر الاسم والنقاط فقط.');note.textContent=document.documentElement.lang==='ar'?note.getAttribute('data-ar'):note.getAttribute('data-en')}})})();

(function(){function L(){return document.documentElement.lang==='ar'?'ar':'en'}function bi(el){el.querySelectorAll('[data-en]').forEach(function(n){n.textContent=L()==='ar'?n.getAttribute('data-ar'):n.getAttribute('data-en')})}document.addEventListener('DOMContentLoaded',function(){
 document.querySelectorAll('img').forEach(function(img){img.loading='lazy';img.decoding='async';if(!img.alt)img.alt='MIDO STUDIO'});
 var slug=(location.pathname.match(/apps\/([a-z-]+)\.html/)||[])[1];
 if(slug){var shots=[].slice.call(document.querySelectorAll('.shots img')).filter(function(i){return i.offsetParent!==null||i.src});
  if(shots.length>1&&!document.querySelector('.intro-show')){var sec=document.createElement('section');sec.className='app-extra intro-show';sec.innerHTML='<div class="section-head"><div><p class="eyebrow" data-en="🎬 Preview" data-ar="🎬 معاينة">🎬 Preview</p><h2 data-en="App preview" data-ar="معاينة التطبيق">App preview</h2><p class="sub" data-en="Screenshot slideshow (not a video)" data-ar="عرض صور متحركة (ليس فيديو)">Screenshot slideshow (not a video)</p></div></div><div class="panel show-panel"><img class="show-img" alt="App screenshot preview"><div class="show-dots"></div></div>';var anchor=document.querySelector('.howto')||document.querySelector('.back');if(anchor)anchor.before(sec);var img=sec.querySelector('.show-img'),dots=sec.querySelector('.show-dots'),idx=0;shots.forEach(function(s,i){var d=document.createElement('button');d.type='button';d.setAttribute('aria-label','Screenshot '+(i+1));d.addEventListener('click',function(){show(i)});dots.appendChild(d)});function show(i){idx=i;img.src=shots[i].src;dots.querySelectorAll('button').forEach(function(d,j){d.classList.toggle('on',j===i)})}show(0);setInterval(function(){show((idx+1)%shots.length)},2600);bi(sec)}}
 var apps=document.getElementById('apps');
 if(apps&&!document.getElementById('appSearch')){var inp=document.createElement('input');inp.id='appSearch';inp.type='search';inp.className='app-search';inp.setAttribute('data-en-ph','🔎 Search apps…');inp.setAttribute('data-ar-ph','🔎 ابحث عن تطبيق…');inp.placeholder=L()==='ar'?'🔎 ابحث عن تطبيق…':'🔎 Search apps…';inp.setAttribute('aria-label','Search apps');var head=apps.querySelector('.section-head');if(head)head.after(inp);inp.addEventListener('input',function(){var q=inp.value.trim().toLowerCase();document.querySelectorAll('article.card').forEach(function(c){c.style.display=!q||c.textContent.toLowerCase().indexOf(q)>-1?'':'none'})})}
 if(apps&&!document.querySelector('.coming-soon')){var cs=document.createElement('section');cs.className='section coming-soon';cs.innerHTML='<div class="section-head"><div><p class="eyebrow" data-en="🔜 Coming soon" data-ar="🔜 قريباً">🔜 Coming soon</p><h2 data-en="Coming soon" data-ar="قريباً">Coming soon</h2><p class="sub" data-en="New MIDO STUDIO apps are in development. Follow on Instagram for announcements." data-ar="تطبيقات جديدة من MIDO STUDIO قيد التطوير. تابعنا على إنستغرام للإعلانات.">New MIDO STUDIO apps are in development.</p></div></div><div class="panel"><p data-en="🚀 More free Arabic Android apps are on the way." data-ar="🚀 المزيد من تطبيقات أندرويد العربية المجانية في الطريق.">🚀 More free Arabic Android apps are on the way.</p></div>';apps.after(cs);bi(cs)}
});})();

(function(){function fix(){var p=location.pathname,v=p.indexOf('mido-ai')>-1?'v21':p.indexOf('mido-share')>-1?'7.0':p.indexOf('mido-vr')>-1?'1.8.0':null;if(!v)return;document.querySelectorAll('b,strong,span,div').forEach(function(el){if(el.children.length===0&&el.textContent.trim()==='apk-latest')el.textContent=v;});}document.addEventListener('DOMContentLoaded',function(){fix();setInterval(fix,700);});})();

(function(){var M={'Mido-share':'Latest: 7.0 • 8.7 MB','MIDO-AI':'Latest: v21 • 56.4 MB','Mido-vr-pro':'Latest: 1.8.0 • 22.9 MB'};function f(){document.querySelectorAll('article[data-repo]').forEach(function(c){var m=M[c.getAttribute('data-repo')];if(!m)return;var el=c.querySelector('.meta');if(el&&el.textContent!==m)el.textContent=m;});}document.addEventListener('DOMContentLoaded',function(){f();setInterval(f,800);});})();

(function(){var D={'mido-share':['7.0','8.7 MB'],'mido-ai':['v21','56.4 MB'],'mido-vr-pro':['1.8.0','22.9 MB']};function f(){var p=location.pathname,k=p.indexOf('mido-share')>-1?'mido-share':p.indexOf('mido-ai')>-1?'mido-ai':p.indexOf('mido-vr')>-1?'mido-vr-pro':null;document.querySelectorAll('article[data-repo] .meta,article[data-repo] [class*=meta]').forEach(function(el){var c=el.closest('article');var r=c.getAttribute('data-repo');var m=r==='Mido-share'?'Latest: 7.0 \u2022 8.7 MB':r==='MIDO-AI'?'Latest: v21 \u2022 56.4 MB':r==='Mido-vr-pro'?'Latest: 1.8.0 \u2022 22.9 MB':null;if(m&&el.children.length===0)el.textContent=m;});if(!k)return;document.querySelectorAll('.stat b,.download-box b,main b').forEach(function(el){var t=el.textContent.trim();if(t==='apk-latest')el.textContent=D[k][0];else if(/^\d+(\.\d+)? MB$/.test(t)&&t!==D[k][1])el.textContent=D[k][1];});}document.addEventListener('DOMContentLoaded',function(){f();setInterval(f,600);});})();

/* Back-to-top button + scroll reveal animations */
(function(){
  function init(){
    if(!document.querySelector('.to-top')){
      var b=document.createElement('button');
      b.type='button';b.className='to-top';b.textContent='\u2191';
      b.setAttribute('aria-label','Back to top');
      b.title='Back to top / \u0627\u0644\u0639\u0648\u062f\u0629 \u0644\u0644\u0623\u0639\u0644\u0649';
      b.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'});});
      document.body.appendChild(b);
      var onScroll=function(){b.classList.toggle('show',window.scrollY>600);};
      window.addEventListener('scroll',onScroll,{passive:true});onScroll();
    }
    if('IntersectionObserver' in window){
      var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{threshold:.12});
      document.querySelectorAll('.card,.panel,.feature,.download-box').forEach(function(el){if(!el.classList.contains('in')){el.classList.add('reveal');io.observe(el);}});
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
