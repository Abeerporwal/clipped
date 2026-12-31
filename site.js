const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], reduced=matchMedia('(prefers-reduced-motion: reduce)');
const motion=(el,frames,ms=370)=>{if(!reduced.matches)el.animate(frames,{duration:ms,easing:'cubic-bezier(.15,.72,.15,1)'})};
$('.burger').onclick=()=>$('.burger').setAttribute('aria-expanded',$('nav').classList.toggle('open'));
$('nav').onclick=()=>{$('nav').classList.remove('open');$('.burger').setAttribute('aria-expanded','false')};
function show(k){
 const t=$('.heroShot');t.classList.toggle('wide',k==='folders');$('#heroimg').src='assets/'+k+'.png';$('#heroimg').alt='Native Clipped preview · '+k;
 all('[data-shot]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.shot===k));motion(t,[{translate:'0 14px',opacity:.45},{translate:'0 0',opacity:1}])
}
all('[data-shot]').forEach(b=>b.onclick=()=>show(b.dataset.shot));$('.cmd').onclick=()=>show('f36');$('.vee').onclick=()=>show('folders');$('.heroShot').onclick=()=>show($('#heroimg').src.endsWith('light.png')?'home':'light');
const st=$('.stage');
$('.hero').onpointermove=e=>{if(reduced.matches||e.pointerType==='touch')return;st.style.setProperty('--x',2*e.clientX/innerWidth-1);st.style.setProperty('--y',2*e.clientY/innerHeight-1)};
addEventListener('scroll',()=>{if(scrollY<1300&&!reduced.matches)st.style.setProperty('--s',Math.min(1,scrollY/700))},{passive:true});
all('.film').forEach(box=>{
 const film=box.querySelector('video'),btn=box.querySelector('.play');
 btn.onclick=()=>film.play().catch(()=>btn.hidden=true);
 film.onplay=()=>{btn.hidden=true;all('.film video').forEach(v=>{if(v!==film)v.pause()})};
 film.onended=()=>btn.hidden=false;
});
const beam=$('.seesaw video');$('#copycode').onclick=()=>{beam.currentTime=0;$('#lost').textContent='example.org/moon/launch';if(reduced.matches){beam.currentTime=3.2}else beam.play().catch(()=>beam.currentTime=3.2)};
beam.ontimeupdate=()=>{if(beam.currentTime>1.71&&$('#lost').textContent!=='Door code 0420'){$('#lost').textContent='Door code 0420';motion($('#lost'),[{translate:'0 -130px'},{translate:'0 0'}]);$('#copycode').textContent='Replay ↻'}};
all('[data-find]').forEach((b,i)=>b.onclick=()=>{all('[data-find]').forEach(x=>x.setAttribute('aria-pressed',x===b));const a=$('.recovery img');a.src='assets/'+['f36','f44','f50'][i]+'.png';a.alt='Search results for '+b.dataset.find;motion(a,[{translate:'0 30px'},{translate:'0 0'}])});
$('#shortcuts').innerHTML=[['⌥ ⌘ V','Open or hide Clipped'],['⌘ F','Search history'],['↑ ↓','Navigate rows'],['⌘ C','Copy original'],['Return','Prepare or confirm'],['Tab / ⇧ Tab','Cycle paste options'],['← →','Change paste format'],['⌘ V','Paste in the destination'],['⌘ 1–9','Quick Paste by position'],['⌘ click','Select in stack order'],['⌘ ⌫ · Return','Confirm deletion'],['Esc','Back, cancel or hide'],['⌘ ,','Settings'],['⌘ H / ⌘ Q','Hide or quit · Mac only'],['⇧ ⌘ 3 / 4 / 5','macOS screenshots · add Control for clipboard copies with 3 or 4'],['⌘ Tab','Switch Mac apps when Dock is enabled']].map(([k,v])=>'<div><kbd>'+k+'</kbd>'+v+'</div>').join('');
const cards=[
['home','A thousand little things.','Keep up to 1,000 clips. Find links, rich text, code, screenshots and files by app, date, type, folder or pin. A repeated copy brings the same clip back to the top.','history'],
['ocr','Read the pixels.','Search words inside a screenshot with offline OCR. Prepare the image or extract the words with line breaks kept or joined.','ocr'],
['rich','Choose what travels.','Keep the original styling or strip it. Tab switches formats, Return confirms and ⌘V pastes. Quick Paste picks one of the first nine clips.','rich'],
['sel4','Fill a form in order.','⌘-click items to build a Paste Stack. Remove and reselect to change the order. Paste repeatedly with keyboard access or advance with Next. Escape cancels.','stack'],
['folders','A place for every project.','Pick folder colours and icons. Drag in clips, pin favourites, rename a link without changing its URL, or select several clips to delete together.','folders'],
['email','Write it once.','Turn a reply into a reusable snippet. Edit the template in your library, then find it with type:snippet.','snippet'],
['f58','Keep files as files.','Open a file, show it in Finder, copy its path or transfer the original reference. Drag clips into apps that accept their format. Keep the source file in place.','files'],
['screen','Catch a screenshot.','Automatic import follows your Mac’s screenshot folder. Clipped also captures a display, window or region to Clipped and Desktop.','screenshot'],
['region','Record your way.','Select a display, window or region. Add system audio, a microphone or a mirrored camera. Move or resize your inset, pause, resume and stop.','record'],
['finalVideos','Ready to share.','Check duration, time and file size. Play, open, export or attach an MP4 in compatible apps. Deleting the library recording leaves its Desktop copy alone.','videos']
];
function zoom(k,t){return '<button class="zoom '+k+'" aria-label="Enlarge '+t+'"><img loading="lazy" alt="'+t+'" src="assets/'+k+'.png"></button>'}
const tour=$('#gallery');tour.innerHTML='<div class="cinema"><div class="screen"><video playsinline muted preload="none" aria-label="Feature demonstration"></video><button class="again" aria-label="Play or pause feature">▶</button></div><div class="track"></div></div><div class="chapters"></div>';
let current=-1;
const mobileTour=matchMedia('(max-width:760px)'), reel=$('.screen video');
function chapter(n,manual=false){
 if(n===current)return;
 current=n;
 const item=all('.chapter')[n];const film=$('.cinema');
 if(film.parentElement!==tour)tour.prepend(film);
 all('.chapter').forEach((el,i)=>el.classList.toggle('active',i===n));all('.track button').forEach((b,i)=>b.setAttribute('aria-pressed',i===n));
 reel.src='assets/tour'+n+'.mp4';reel.preload='metadata';reel.setAttribute('aria-label',cards[n][1]);
 if(!reduced.matches||manual)reel.play().catch(()=>{});
 motion(reel,[{opacity:.3,scale:1.04},{opacity:1,scale:1}]);
}
cards.forEach(([k,t,p,task],i)=>{
 const ch=document.createElement('article');ch.className='chapter';ch.innerHTML='<b class="eyebrow">'+String(i+1).padStart(2,'0')+' / 10</b><h3>'+t+'</h3><p>'+p+'</p><a class="jump" href="#playground" data-try="'+task+'">Try it ↗</a><button class="zoom" data-original="'+k+'" aria-label="Enlarge '+t+'">View screenshot</button>';
 $('.chapters').append(ch);
 const b=document.createElement('button');b.setAttribute('aria-label',t);b.title=t;b.onclick=()=>{chapter(i,true);ch.scrollIntoView({block:mobileTour.matches?'end':'center',behavior:'instant'})};$('.track').append(b);
});
function updateTour(){
 const rect=tour.getBoundingClientRect();
 if(rect.top>innerHeight||rect.bottom<0){reel.pause();return}
 const center=mobileTour.matches?Math.min(innerHeight*.8,innerHeight*.5+200):innerHeight*.53;
 let best=Infinity,n=0;
 all('.chapter').forEach((el,i)=>{const r=el.getBoundingClientRect(),d=Math.abs(r.top+r.height/2-center);if(d<best){best=d;n=i}});
 chapter(n)
}
function configureTour(){
 tour.prepend($('.cinema'));current=-1;updateTour()
}
mobileTour.addEventListener('change',configureTour);
reel.onplay=()=>$('.again').textContent='Ⅱ';reel.onpause=()=>$('.again').textContent='▶';reel.onended=()=>$('.again').textContent='↻';
$('.again').onclick=()=>reel.paused?reel.play().catch(()=>{}):reel.pause();
addEventListener('scroll',updateTour,{passive:true});addEventListener('resize',configureTour);updateTour();
const steps=[
['download','Download the DMG','Choose Download v5.0.3 below. Check the version and checksum before opening it. The signature warning applies to this public build.'],
['finder','Move to Applications','Open the DMG in Finder. Drag Clipped onto Applications. Eject the disk image when the copy finishes.'],
['welcome','Open Clipped','Launch from Applications if macOS permits. Choose your name, theme and Liquid Glass preference. Follow the welcome tutorial.'],
['Permissions','Choose access','In System Settings → Privacy & Security, allow clipboard access if prompted. Allow the configured screenshot folder under Files & Folders when needed.'],
['privacyPane','Privacy & Security','Check Files & Folders, Accessibility and Input Monitoring here. On newer systems some control permissions may appear under System & App Protection Override.'],
['general','Set up pasting','⌘V works manually. Optional Accessibility supports direct paste. Keyboard access through Accessibility or Input Monitoring can advance Paste Stack. Approve only what you use.'],
['camera','Capture controls','For recording, review Screen & System Audio Recording in Privacy & Security. Enable Camera and Microphone only if using them. Reopen the app if macOS asks.'],
['Tutorial','Finish setup','Follow the three-step tutorial or skip it. Revisit the tutorial from Settings whenever you need a refresher.'],
['pref2','Try your first copy','Copy a link, press ⌥⌘V, then use the arrows and Return. Choose a format with Tab, confirm with Return and paste with ⌘V.']
];
$('#steps').innerHTML=steps.map(([k,t,p],i)=>'<article>'+zoom(k,t)+'<h3>'+(i+1)+'. '+t+'</h3><p>'+p+'</p></article>').join('');
const prefs=[['general','General','Launch at login, pause monitoring, choose the Dock or menu bar, review access and set OCR line breaks.'],['pref1','Appearance','Follow the system or choose light or dark. Try glass, compact rows, panel size and remembered positions.'],['pref2','Shortcuts','Customise the open shortcut. Use the keyboard guide to learn the default commands.'],['pref3','Storage','Adjust history count, retention and payload limits. Pins and snippets are protected from expiry. Review limits before lowering them.'],['pref4','Privacy','Exclude source apps or skip likely secrets. The optional check can miss sensitive data. Pause capture before copying private material.']];
prefs.forEach(([k,t,p],i)=>{const b=document.createElement('button');b.textContent=t;$('#prefs').append(b);b.onclick=()=>{all('#prefs button').forEach(a=>a.setAttribute('aria-pressed',b===a));$('#prefshot').src='assets/'+k+'.png';$('#prefshot').alt=t+' settings';$('#preftext').textContent=p;motion($('#prefshot'),[{opacity:.1},{opacity:1}])};if(!i)b.click()});
$('#questions').innerHTML=[
['Which version am I downloading?','The free beta download is v5.0.3. Build 511 includes screenshots, recordings, camera controls and custom names. The original film and browser demo show 5.0.2. Meet Clipped illustrates the new version.'],
['Will it run on my Mac?','The public app is universal for Intel and Apple Silicon on macOS 14 and later. It is ad hoc signed. Gatekeeper rejected it in our check. A valid disk image checksum does not establish notarization. Do not bypass security warnings.'],
['Where are my clips kept?','Clipped stores history locally in ~/Library/Application Support/local.clipboard.clip. It does not offer cloud sync or claim app-level encryption. In-app captures also go to Desktop, which may sync through your own iCloud settings.'],
['Can I exclude private apps?','Yes. Pause monitoring or exclude specific apps. Clipped skips concealed and transient copies. Its optional text check can miss secrets. Storage settings let you clear history. Deleting a clip does not delete the original file.'],
['What if I decline permissions?','Use ⌘V yourself and advance the stack with Next. Automatic import needs access to the screenshot folder or clipboard. Captures sent directly to another app without either handoff may be unavailable.'],
['How do updates work?','Check GitHub Releases for the version before downloading. Back up your library before replacing the app. A beta can change, and a new signature may require permission review.'],
['What does the browser demo save?','Example clips, edits and preferences stay in this browser’s local storage. Reset Demo restores the examples. Media is pre-recorded. No account, analytics or hardware access is required.']
].map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join('');
const light=$('#lightbox');all('.zoom').forEach(b=>b.onclick=()=>{const i=b.querySelector('img');light.querySelector('img').src=i?i.src:'assets/'+b.dataset.original+'.png';light.querySelector('img').alt=i?i.alt:b.getAttribute('aria-label');light.showModal()});light.onclick=()=>light.close();
if(!reduced.matches){const obs=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('reveal');obs.unobserve(e.target)}}),{rootMargin:'0px 0px 80px'});all('.tile,.steps article').forEach(el=>{el.classList.add('reveal');obs.observe(el)})}
async function writeDemoText(text){try{await navigator.clipboard.writeText(text);$('#demo-live').textContent='Sample text copied to your system clipboard.'}catch{$('#demo-live').textContent='Browser clipboard unavailable. Use Paste prepared clip here.'}}
