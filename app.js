{
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const fmt=n=>Number(n||0).toLocaleString('en-US',{maximumFractionDigits:1});
const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),3500)};
const ls={get(k,d){try{return JSON.parse(localStorage.getItem('pg:'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('pg:'+k,JSON.stringify(v));return true}catch{return false}}};
/* ---------- اللغة والثيم ---------- */
let LANG=ls.get('lang','ar');const L=(a,e)=>LANG==='en'?e:a;
const SKINS=[['teal','فيروزي','#063B3A','#25D0BF'],['blue','أزرق','#0A2E5C','#5CB8FF'],['violet','بنفسجي','#2F1D66','#BBA4FF'],['rose','وردي','#5A1234','#FF9EBB'],['graphite','رمادي وأصفر','#16181D','#FFD84A']];
const root=document.documentElement,isDark=()=>getComputedStyle(root).colorScheme==='dark'||(getComputedStyle(root).colorScheme!=='light'&&matchMedia('(prefers-color-scheme:dark)').matches);
const sun='<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',moon='<path d="M20 14A8 8 0 1 1 10 4a7 7 0 0 0 10 10z"/>';
const svg=p=>`<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const IMG=svg('<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="m4 18 5-5 4 4 3-3 4 4"/>');
function look(){const m=ls.get('mode','auto'),k=ls.get('skin','teal');if(m==='auto')root.removeAttribute('data-mode');else root.dataset.mode=m;root.dataset.skin=k;root.lang=LANG;root.dir=LANG==='en'?'ltr':'rtl';$('meta[name=theme-color]').content=(SKINS.find(x=>x[0]===k)||SKINS[0])[2];
  $('#tools').innerHTML=`<button id="tl-lang" aria-label="${L('Switch to English','التبديل إلى العربية')}" data-raw>${L('EN','ع')}</button><button id="tl-mode" aria-label="${isDark()?L('الوضع النهاري','Light mode'):L('الوضع الليلي','Dark mode')}">${svg(isDark()?sun:moon)}</button><button id="tl-skin" aria-label="${L('الثيم','Theme')}">${svg('<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2s-1-1.500 0-2.500 4 .5 5.500-1S21 3 12 3z"/><circle cx="8" cy="10" r="1"/><circle cx="12" cy="7.500" r="1"/><circle cx="16" cy="10" r="1"/>')}</button>`;
  $('#tl-lang').onclick=()=>{LANG=LANG==='en'?'ar':'en';ls.set('lang',LANG);look();navDraw();statics();route()};$('#tl-mode').onclick=()=>{ls.set('mode',isDark()?'light':'dark');look()};$('#tl-skin').onclick=()=>{skinDraw();$('#skins').showModal()}}
function skinDraw(){const m=ls.get('mode','auto'),k=ls.get('skin','teal'),d=$('#skins');d.innerHTML=`<h2>الثيم</h2><div class="sw">${SKINS.map(x=>`<button data-s="${x[0]}" aria-pressed="${x[0]===k}"><i style="background:linear-gradient(135deg,${x[2]} 50%,${x[3]} 50%)"></i>${x[1]}</button>`).join('')}</div><h3>الإضاءة</h3><div class="chips">${[['auto','حسب الجهاز'],['light','نهاري'],['dark','ليلي']].map(x=>`<button data-m="${x[0]}" aria-pressed="${x[0]===m}">${x[1]}</button>`).join('')}</div><button class="btn" data-x>إغلاق</button>`;
  d.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-x'))return d.close();if(b.dataset.s)ls.set('skin',b.dataset.s);if(b.dataset.m)ls.set('mode',b.dataset.m);look();skinDraw()}}
/* الترجمة: يستبدل كل نص عربي معروف في الصفحة. ما كتبه الفريق أو الذكاء (data-raw) لا يُمس */
let DICT=null,REX=null;const TC=new Map();
function dict(){const d=new Map(Object.entries(EN.UI)),tn=[...TYPES.keys()];EN.TY.forEach((x,i)=>tn[i]&&d.set(tn[i],x[0]));for(const k in EN.CAT)d.set(CAT[k],EN.CAT[k]);for(const i of Object.values(Engine.ING)){d.set(i.ar,ingName(i.k));const e=EN.ING[i.k];if(e){d.has(i.use)||d.set(i.use,e.use);d.has(i.warn)||d.set(i.warn,e.warn)}}EN.CON.forEach((x,i)=>d.has(Engine.CONCERN[i][1])||d.set(Engine.CONCERN[i][1],x));EN.ACT.forEach((x,i)=>d.has(Engine.ACT[i][0])||d.set(Engine.ACT[i][0],x));for(const k in EN.FORM)d.set(Engine.FORM_AR[k],EN.FORM[k]);
  DICT=d;TC.clear();const q=[...d.keys()].filter(k=>k&&k.length>0).sort((a,b)=>b.length-a.length).map(k=>(/^[\u0621-\u0652]/.test(k)?'(?<![\u0621-\u0652])':'')+k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+(/[\u0621-\u0652]$/.test(k)?'(?![\u0621-\u0652])':''));REX=new RegExp(q.join('|'),'g')}
const HASAR=/[\u0600-\u06ff]|←/;
function tr(s){if(!HASAR.test(s))return s;if(TC.has(s))return TC.get(s);const o=s.replace(/\s+/g,' ').replace(REX,m=>DICT.get(m)).replace(/،/g,',').replace(/؛/g,';').replace(/؟/g,'?').replace(/«/g,'“').replace(/»/g,'”').replace(/←/g,'→').replace(/ ([.,;:])/g,'$1');if(TC.size>8000)TC.clear();TC.set(s,o);return o}
function localize(n){if(LANG!=='en'||!n)return;if(!DICT){if(!TYPES.size)return;dict()}
  const one=t=>{if(!HASAR.test(t.data)||t.parentElement&&t.parentElement.closest('[data-raw],script,style,textarea'))return;const v=tr(t.data);if(v!==t.data)t.data=v};
  if(n.nodeType===3)return one(n);if(n.nodeType!==1)return;const w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT);let t;const all=[];while(t=w.nextNode())all.push(t);all.forEach(one);
  for(const e of[n,...n.querySelectorAll('[placeholder],[aria-label]')])for(const a of['placeholder','aria-label']){const v=e.getAttribute(a);if(v&&HASAR.test(v)&&!e.closest('[data-raw]'))e.setAttribute(a,tr(v))}}
new MutationObserver(l=>{if(LANG==='en')for(const m of l)m.type==='childList'?m.addedNodes.forEach(localize):localize(m.target)}).observe(document.body,{childList:true,subtree:true,characterData:true});
const ST=[];const statics=()=>{if(!ST.length)$$('footer [data-t],#scan h2,#scan [data-t],#period').forEach(e=>ST.push([e,e.textContent]));for(const[e,t]of ST)e.textContent=e.id==='period'&&PACK?PACK.label:t;document.title='Points Guide AI'};
const ingName=k=>{const s=String(k).replace(/-(wt|dm|eye|nasal|topical|inh|neb|ec|low|cold)$/,(m,x)=>({eye:' (eye)',nasal:' (nasal)',topical:' (topical)',inh:' (inhaled)',neb:' (nebuliser)',cold:' + decongestant/antihistamine',wt:' (weight)',dm:' (diabetes)'}[x]||''));return s.charAt(0).toUpperCase()+s.slice(1).replace(/\+/g,' + ')};
const CAT={'MAKE UP':'المكياج','SKIN CARE':'العناية بالبشرة','PERSONAL CARE':'العناية الشخصية','HAIR CARE':'العناية بالشعر','MEDICINE':'الأدوية','MOTHER & BABY':'الأم والطفل','INNER BEAUTY':'المكمّلات','HEALTH CARE':'الرعاية الصحية','ANESTHESIA':'عدسات Anesthesia','FOODS & BEVERAGES':'أغذية ومشروبات','TRAVEL':'السفر','SPORTS':'الرياضة','HOME':'المنزل','GENERAL':'عام'};
const cat=g=>CAT[g]||g||'عام';
const TABS=[['search','بحث','<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>'],['top','النقاط','<path d="M5 20v-7M12 20V4M19 20v-11"/>'],['ask','المساعد','<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M9 10.500h.01M12 10.500h.01M15 10.500h.01"/>'],['branch','فرعي','<path d="M4 10 12 4l8 6v10H4zM10 20v-6h4v6"/>'],['app','التطبيق','<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M12 7v7M9 11l3 3 3-3M10 18h4"/>'],['update','التحديث','<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>']];
const navDraw=()=>$('#nav').innerHTML=TABS.map(t=>`<a href="#${t[0]}" data-t="${t[0]}"><svg viewBox="0 0 24 24" aria-hidden="true">${t[2]}</svg>${t[1]}</a>`).join('');
navDraw();

let BASE=[],TYPES=new Map(),ALL=[],BY=new Map(),PACK=null,SEED=null,FIX={},db=null,sample=null,web=false,canWrite=null,Q='',flt={g:'',b:'',only:''},UPD=[],CURID='';

/* ---------- التخزين: قاعدة مشتركة إن توفرت، وإلا على الجهاز ---------- */
const PART=170000;
const store={
  async publish(pack){const id='u'+Date.now().toString(36);
    if(!ls.set('pack',pack))throw new Error('مساحة الجهاز لا تكفي');ls.set('packAt',new Date().toISOString());return id;
    const s=JSON.stringify(pack).replace(/[\u007f-\uffff]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0')),n=Math.ceil(s.length/PART);
    for(let i=0;i<n;i++)await db.doc(`packs/${id}-${i}`).set({s:s.slice(i*PART,(i+1)*PART)});
    await db.doc('updates/'+id).set({label:pack.label,src:pack.src,at:new Date().toISOString(),n,items:pack.items.length,out:pack.out.length,branch:siteName()||''});
    await db.doc('state/current').set({id});return id},
  async load(id){const u=await db.doc('updates/'+id).get();if(!u.exists)throw new Error('التحديث غير موجود');const n=u.data().n,parts=[];for(let i=0;i<n;i++){const p=await db.doc(`packs/${id}-${i}`).get();if(!p.exists)throw new Error('جزء ناقص من التحديث');parts.push(p.data().s)}return JSON.parse(parts.join(''))},
  async fix(map){Object.assign(FIX,map);if(!db)return ls.set('fix',FIX);const d=db.doc('state/fixes'),s=await d.get();if(s.exists)await d.update({map});else await d.set({map})},
  async enrich(c){if(!db)return ls.get('e:'+c,null);const s=await db.doc('enrich/'+safe(c)).get();return s.exists?s.data():null},
  async saveEnrich(c,v){if(!db)return ls.set('e:'+c,v);await db.doc('enrich/'+safe(c)).set(v)}
};
const safe=c=>String(c).replace(/[^A-Za-z0-9_.-]/g,'_');

/* ---------- البيانات ---------- */
const tick=()=>new Promise(r=>setTimeout(r));
async function getJSON(f){for(let k=0;;k++){const c=new AbortController(),t=setTimeout(()=>c.abort(),12000*(k+1)*(k+1));try{const r=await fetch('data/'+f,{signal:c.signal});if(!r.ok)throw new Error(f+' '+r.status);const j=await r.json();const p=$('#prog');if(p)p.value+=14;return j}catch(e){if(k>1)throw e;const m=$('#loadmsg');if(m)m.textContent='الاتصال بطيء، نعيد المحاولة…'}finally{clearTimeout(t)}}}
function applyFixIng(){for(const f of Object.values(FIX))if(f.ing&&!Engine.ING[f.ing])Engine.ING[f.ing]={k:f.ing,ar:f.ar||f.ing,type:f.type||'مستحضر دوائي',cls:'x:'+(f.type||''),rx:f.rx?1:0,use:f.use||'',warn:f.warn||'',ai:1}}
function classifyOne(r){const f=FIX[r.c];r.x=Engine.classify(f&&f.ing!==undefined?{...r,ing:f.ing}:r);if(f&&f.type&&TYPES.has(f.type)&&!r.x.ing){r.x.type=f.type;r.x.generic=false;r.x.src='ai'}if(f)r.x.src='ai';r.bl=(r.n+' '+r.b+' '+r.c).toUpperCase()}
async function build(pack,show){
  PACK=pack;applyFixIng();const m=new Map(pack.items.map(i=>[i[0],i])),o=new Set(pack.out);ALL=[];BY=new Map();
  const add=r=>{const i=m.get(r.c);r.st=i?'in':o.has(r.c)?'out':'none';r.star=i?i[1]:0;r.flag=i&&i[2]>=0?pack.flags[i[2]]:'';r.basic=i?i[3]:0;r.t=i?i[4]:0;if(!r.x)classifyOne(r);ALL.push(r);BY.set(r.c,r)};
  for(let k=0;k<BASE.length;k++){add(BASE[k]);if(show&&k%2500===0){$('#loadmsg')&&($('#loadmsg').textContent='تدقيق الاستخدامات والبدائل…');$('#prog')&&($('#prog').value=60+40*k/BASE.length);await tick()}}
  for(const n of pack.news||[])if(!BY.has(n[0]))add({c:n[0],n:n[1],b:n[2],g:n[3],bt:'',gt:'',old:0});
  $('#period').textContent=pack.label;
}
const site=()=>PACK.sites.findIndex(s=>String(s[0])===String(ls.get('site','')));
const siteName=()=>{if(!PACK)return'';const i=site();return i<0?'':PACK.sites[i][1]};
const ckey=Importer.key;
const contestOf=f=>{if(!f)return null;const k=ckey(f),al={WHITIQ:'WHITEIQ',PUREBEAUTYDEODRANT:'PUREBEAUTY'}[k]||k;return PACK.contest.find(c=>ckey(c.f)===al)||null};
const pc=v=>typeof v==='number'?fmt(v*100)+'%':String(v||'');

/* ---------- البحث ---------- */
const ar=s=>String(s||'').replace(/[\u064B-\u0652\u0670\u0640]/g,'').replace(/[إأآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي').toLowerCase();
const SYN={'مسكن وخافض حرارة (باراسيتامول)':'صداع سخونه حمي الم headache fever pain','مسكن ومضاد التهاب (NSAID)':'الم اسنان ظهر صداع التهاب دوره pain inflammation','مسكن موضعي للعضلات والمفاصل':'الم ظهر رقبه ركبه شد عضلي دهان muscle joint','مضاد هيستامين للحساسية':'حساسيه عطاس حكه رشح allergy itching','علاج الحموضة وارتجاع المريء':'حرقان حموضه معده heartburn reflux','أدوية الدوخة والغثيان':'دوار سفر ترجيع قيء غثيان nausea vomiting dizziness','أدوية التقلصات والقولون':'مغص بطن قولون colon cramps ibs','ملينات وعلاج الإمساك':'امساك constipation laxative','بروبيوتيك وصحة الأمعاء':'اسهال بكتيريا نافعه diarrhea probiotic','أدوية الجهاز الهضمي والانتفاخ':'غازات نفخه bloating gas','محلول معالجة الجفاف':'اسهال جفاف املاح ors dehydration','مذيب للبلغم وعلاج السعال':'كحه سعال بلغم cough phlegm','أقراص استحلاب لالتهاب الحلق':'حلق زور بلعوم sore throat','بخاخ ومحلول أنفي':'زكام انسداد انف احتقان جيوب nose congestion','علاج حب الشباب والبشرة الدهنية':'حبوب بثور acne pimples','علاج تساقط الشعر':'صلع تساقط hair loss','علاج قشرة الرأس':'قشره dandruff','عناية ببشرة الطفل':'تسلخ حفاض diaper rash','مطهر وعلاج الحروق والجروح':'حرق جرح burn wound','مضاد للفطريات':'فطريات تينيا fungal','علاج البواسير':'بواسير hemorrhoids piles','قطرة ومرطبات العين':'عين جفاف احمرار eye dry','قطرة وعلاجات الأذن':'اذن شمع ear','علاج قرح وأدوية الفم':'قرحه فم ulcer','أدوية الصداع النصفي':'شقيقه migraine','كريم تفتيح وتوحيد اللون':'تصبغات كلف تفتيح melasma whitening','واقي شمس':'شمس sunscreen sunblock','ميلاتونين للنوم':'ارق نوم sleep insomnia','أدوية الصحة الجنسية للرجال':'انتصاب ضعف جنسي erectile','أدوية السكري':'سكر diabetes','أدوية القلب والضغط':'ضغط pressure','أدوية خفض الكوليسترول':'دهون كوليسترول cholesterol','مزيل عرق':'عرق رائحه deodorant'};
const TB=new Map();const tb=t=>{if(!TB.has(t)){const k=[...TYPES.keys()].indexOf(t);TB.set(t,ar(t+' '+(SYN[t]||'')+' '+(k<0?'':EN.TY[k][0]+' '+EN.TY[k][1])))}return TB.get(t)};
const BR='بنادول:PANADOL,بندول:PANADOL,فيفادول:FEVADOL,ادول:ADOL,نكسيوم:NEXIUM,نيكسيوم:NEXIUM,فولتارين:VOLTAREN,بروفين:BRUFEN,نوروفين:NUROFEN,كلاريتين:CLARITINE,كلارينيز:CLARINASE,كلاريناز:CLARINASE,زيرتك:ZYRTEC,ايريوس:AERIUS,تلفاست:TELFAST,اوجمنتين:AUGMENTIN,فيوسيدين:FUCIDIN,فيوسيكورت:FUCICORT,بيبانثين:BEPANTHEN,ميبو:MEBO,سنسوداين:SENSODYNE,بارودونتكس:PARODONTAX,ستربسلز:STREPSILS,جافيسكون:GAVISCON,دولكولاكس:DULCOLAX,دوفلاك:DUPHALAC,سيتافيل:CETAPHIL,سيرافي:CERAVE,بيوديرما:BIODERMA,فيشي:VICHY,افين:AVENE,فازلين:VASELINE,نيفيا:NIVEA,دوف:DOVE,جونسون:JOHNSON,بامبرز:PAMPERS,سياليس:CIALIS,فياجرا:VIAGRA,سنافي:SNAFI,ليبيتور:LIPITOR,كونكور:CONCOR,جلوكوفاج:GLUCOPHAGE,جلوكير:GLUCARE,جانوفيا:JANUVIA,اوزمبيك:OZEMPIC,مونجارو:MOUNJARO,ساكسندا:SAXENDA,فنتولين:VENTOLIN,اوتريفين:OTRIVIN,بيتادين:BETADINE,لاميزيل:LAMISIL,ديفرين:DIFFERIN,كانستين:CANESTEN,دكتارين:DAKTARIN,بسكوبان:BUSCOPAN,موتيليوم:MOTILIUM,ريزك:RISEK,سولبادين:SOLPADEINE,روفيناك:ROFENAC,ايزدين:ISDIN,كولجيت:COLGATE,ميبلين:MAYBELLINE,لوريال:LOREAL,جارنييه:GARNIER,ماتيرا:MATERA,سوسكين:SOSKIN,هيلينفيتا:HELENVITA,كريسينا:CRESCINA'.split(',').map(x=>x.split(':')),BRM=new Map(BR);
const brandize=q=>q.split(/\s+/).map(w=>{const a=ar(w);return BRM.get(a)||BRM.get(a.replace(/^(ال|لل|ل|ب)/,''))||(BRM.has(a.replace(/^و/,''))?'و '+BRM.get(a.replace(/^و/,'')):w)}).join(' ');
function search(q,limit=60){
  q=brandize(q.trim());if(!q)return[];const up=q.toUpperCase(),dig=/^\d{3,14}$/.test(q),z=q.replace(/^0+/,'');const res=[];
  if(dig){for(const r of ALL){if(r.c===q||(r.gt&&r.gt.replace(/^0+/,'')===z))res.push([1000,r]);else if(r.c.startsWith(q))res.push([500-r.c.length,r]);else if(q.length>5&&r.gt.startsWith(q))res.push([300,r])}}
  else{const tk=up.split(/\s+/),at=ar(q).split(/\s+/).map(w=>w.length>4&&w.startsWith('ال')?w.slice(2):w);
    for(const r of ALL){let s=0;if(tk.every(t=>r.bl.includes(t)))s=r.n.toUpperCase().startsWith(up)?400:tk.every(t=>(' '+r.bl).includes(' '+t))?300:150;
      else{const i=Engine.ING[r.x.ing],b=tb(r.x.type)+(i?' '+ar(i.ar+' '+i.use)+' '+i.k+' '+((EN.ING[i.k]||{}).use||'').toLowerCase():'')+(r.x.kid?' اطفال طفل رضع kids':'')+(r.x.con?' '+ar(r.x.con.map(Engine.conAr).join(' ')):'');if(at.every(t=>b.includes(t))){const ty=at.every(t=>tb(r.x.type).includes(t)),us=i&&at.every(t=>(ar(i.use)+' '+((EN.ING[i.k]||{}).use||'').toLowerCase()).includes(t));s=(us&&ty?130:us?100:ty?(r.x.med&&!r.x.ing?30:80):40)+(r.t>0?20:0)}}
      if(s)res.push([s,r])}}
  res.sort((a,b)=>b[0]-a[0]||b[1].t-a[1].t||(a[1].n<b[1].n?-1:1));return res.slice(0,limit).map(x=>x[1]);
}

/* ---------- عناصر العرض ---------- */
const ptsH=r=>r.st==='in'?`<div class="pts">${fmt(r.t)}<span>نقطة</span></div>`:`<div class="pts z">0<span>${r.st==='out'?'خرج':'خارج القائمة'}</span></div>`;
const imgUrl=r=>'https://www.google.com/search?udm=2&q='+encodeURIComponent((r.n.toUpperCase().includes(r.b.toUpperCase().split(' ')[0])?'':r.b+' ')+r.n);
const imgA=r=>`<a class="ic" target="_blank" rel="noopener" href="${esc(imgUrl(r))}" aria-label="صور المنتج في Google" title="${L('صور المنتج في Google','Product images on Google')}">${IMG}</a>`;
const rowH=(r,sub)=>`<li class="it"><a class="row" href="#p-${esc(r.c)}"><span><span class="n">${esc(r.n)}</span><small>${sub||`${esc(r.b)} · ${esc(r.x.type)} · ${esc(r.c)}`}</small>${goalLine(r)}</span>${ptsH(r)}</a>${imgA(r)}</li>`;
const listH=a=>`<ul class="list">${a.map(r=>rowH(r)).join('')}</ul>`;
const unit=k=>k==='q'?L('قطعة','pcs'):L('ريال','SAR');
const day=s=>{const m=String(s).match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);return m?+(m[3]+m[2].padStart(2,'0')+m[1].padStart(2,'0')):0};
const INNER=r=>PACK.inner&&PACK.inner.tiers.length&&PACK.inner.items.includes(r.c);
/* كل ما يخص الصنف في الفرع المختار: مسابقة، بريميوم، Inner Beauty، Star List */
function goalsOf(r){
  const i=site(),g=[],k=contestOf(r.flag),bs=[r.b,...String(r.flag||'').split(/[&,()]/)].map(x=>x.toUpperCase().trim()).filter(Boolean),br=PACK.prem.find(p=>p[0][0]==='@'&&bs.includes(p[0].slice(1))),pr=PACK.prem.find(p=>p[0]===r.c),s=PACK.sites[i];
  if(r.flag&&(k||!INNER(r)&&!br))g.push({k:'con',n:k?k.f:r.flag,v:k&&i>=0&&k.v[i]||0,u:k&&k.k,c:k});
  if(pr&&(i<0||pr[4][i]))g.push({k:'prem',n:pr[1],v:i>=0&&pr[4][i]||0,u:pr[3]});
  if(br&&(i<0||br[4][i]))g.push({k:'prem',brand:!k&&r.flag||br[1],v:i>=0&&br[4][i]||0,u:br[3]});
  if(INNER(r))g.push({k:'inner'});
  if(r.star)g.push({k:'star',v:s?s[3]:0,u:'v',x:s?s[4]:0});
  return g}
const GN={con:()=>L('مسابقة','Contest'),prem:()=>L('بريميوم','Premium'),inner:()=>'Inner Beauty',star:()=>'Star List'};
const bn=t=>`<bdi data-raw>${esc(t)}</bdi>`;
const goalLine=r=>{if(!PACK.sites.length||r.st!=='in')return'';const a=goalsOf(r).filter(x=>x.k!=='star');if(!a.length)return'';return`<small class="goal">${a.map(x=>`<b>${GN[x.k]()}</b>${x.k==='con'?' '+bn(x.n):x.brand?' '+bn(x.brand):''}${x.v?`: ${L('هدف فرعك','branch target')} ${fmt(x.v)} ${unit(x.u)}`:''}`).join('<br>')}</small>`};
function goalsH(r){if(!PACK.sites.length)return'';const i=site(),s=PACK.sites[i],g=goalsOf(r),none=L('لا يوجد هدف لفرعك في الملف','No target for your branch in the file');
  const card=(t,n,v,rows)=>`<li><div class="gh"><span class="tag b2">${t}</span>${n?`<b>${bn(n)}</b>`:''}</div>${v?`<div class="gv">${v}</div>`:''}${rows.filter(Boolean).map(x=>`<p class="mut">${x}</p>`).join('')}</li>`;
  const out=g.map(x=>{const t=GN[x.k](),val=x.v?`${fmt(x.v)} ${unit(x.u)}`:'';
    if(x.k==='con'){const c=x.c,bad=c&&day(c.e)&&day(c.s)&&day(c.e)<day(c.s),now=+new Date().toLocaleDateString('en-CA').replace(/-/g,''),st=!c||bad||!day(c.e)?'':now>day(c.e)?L('انتهت','Ended'):now<day(c.s)?L('لم تبدأ بعد','Not started yet'):L('سارية الآن','Running now');
      return card(t,x.n,val,[!val&&s?none:'',c&&c.full?`${L('المكافأة: ','Reward: ')}<span data-raw>${esc(pc(c.basic))}</span> ${L('أساسية، ومع المسابقة','basic, with the contest')} <span data-raw>${esc(pc(c.full))}</span>`:'',c&&c.e?`${L('من','From')} <bdi>${esc(c.s)}</bdi> ${L('إلى','to')} <bdi>${esc(c.e)}</bdi>${st?' · '+st:''}`:'',bad?`<span class="warn">${L('تاريخ الانتهاء في ملف الإكسل قبل تاريخ البدء، فتأكد منه.','The end date in the Excel file is before the start date. Please check it.')}</span>`:'',val&&L('الهدف لكل أصناف المسابقة معاً، وليس لهذا الصنف وحده.','The target covers all contest products together, not this product alone.')])}
    if(x.k==='prem')return card(t,x.brand||'',val,[x.brand?L('الهدف لكل أصناف هذا البراند معاً.','The target covers all products of this brand together.'):L('هدف لهذا الصنف وحده.','Target for this product alone.')]);
    if(x.k==='inner')return card(L('مسابقة','Contest'),'Inner Beauty','',PACK.inner.tiers.map(q=>`${L('عند تحقيق','On reaching')} ${fmt(q[0])}: <bdi data-raw>${esc(q[1])}</bdi>`));
    return card(t,'',val,[!val&&s?none:'',x.x?`${L('حافز الفرع عند تحقيقه: ','Branch incentive: ')}${fmt(x.x)} ${unit('v')}`:'',val&&L('الهدف لكل أصناف Star List في الفرع معاً.','The target covers all Star List products in the branch together.')])});
  return`<section class="goals" id="goals"><h2>${s?L('هدف فرعك لهذا الصنف','Your branch target for this product'):L('هدف الفرع لهذا الصنف','Branch target for this product')}</h2><div data-pick></div>${!g.length?`<div class="note">${L('ليس على هذا الصنف مسابقة ولا بريميوم ولا هدف Star List في هذه القائمة.','This product has no contest, premium or Star List target in this list.')}</div>`:!s?`<p class="mut">${L('على هذا الصنف: ','This product is in: ')}${g.map(x=>GN[x.k]()+(x.k==='con'?' '+bn(x.n):'')).join('، ')}. ${L('اختر فرعك لعرض الهدف.','Choose your branch to see the target.')}</p>`:`<ul class="gl">${out.join('')}</ul>`}</section>`}
/* قائمة منسدلة للفروع مع بحث بالرمز أو الاسم */
const digits=t=>String(t).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const nm=t=>digits(t).toLowerCase().replace(/[^a-z0-9\u0621-\u064a]+/g,' ').trim();
function findSites(q){const t=nm(q),w=t.split(' ').filter(Boolean),j=t.replace(/ /g,'');if(!t)return PACK.sites;return PACK.sites.map(x=>{const n=nm(x[1]),c=String(x[0]);const s=c===j?4:c.startsWith(j)?3:n.startsWith(t)?2.5:w.every(y=>(' '+n).includes(' '+y))?2:w.every(y=>(c+' '+n).includes(y))||n.replace(/ /g,'').includes(j)?1:0;return[s,x]}).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]).map(x=>x[1])}
function pickSite(host,done){if(!host||!PACK.sites.length)return;const cur=()=>PACK.sites[site()],lab=x=>x?`${x[0]} — ${x[1]}`:'';let hit=[],at=-1;
  host.innerHTML=`<div class="pick"><label class="mut" for="pk">${L('الفرع','Branch')}</label><div class="pkf"><input id="pk" type="text" role="combobox" aria-expanded="false" aria-controls="pkl" aria-autocomplete="list" autocomplete="off" spellcheck="false" placeholder="${L('ابحث برمز الفرع أو اسمه','Search by branch code or name')}"><button type="button" class="pkx" aria-label="${L('إلغاء اختيار الفرع','Clear branch')}">×</button></div><ul id="pkl" role="listbox" aria-label="${L('الفروع','Branches')}" hidden></ul></div>`;
  const q=$('#pk',host),l=$('#pkl',host),x=$('.pkx',host);const rest=()=>{q.value=lab(cur());x.hidden=!cur()};rest();
  const shut=()=>{l.hidden=true;q.setAttribute('aria-expanded','false');q.removeAttribute('aria-activedescendant');at=-1};
  const mark=()=>{[...l.children].forEach((e,i)=>e.classList.toggle('on',i===at));const e=l.children[at];if(e&&at>=0){q.setAttribute('aria-activedescendant',e.id);e.scrollIntoView({block:'nearest'})}else q.removeAttribute('aria-activedescendant')};
  const open=t=>{hit=findSites(t);const c=cur();l.innerHTML=hit.length?hit.map((s,i)=>`<li id="pk${i}" role="option" data-i="${i}" aria-selected="${s===c}"><b>${s[0]}</b><span data-raw dir="ltr">${esc(s[1])}</span></li>`).join(''):`<li class="none">${L('لا يوجد فرع بهذا الرمز أو الاسم','No branch with this code or name')}</li>`;l.hidden=false;q.setAttribute('aria-expanded','true');at=t&&hit.length?0:-1;mark()};
  const take=s=>{ls.set('site',s?s[0]:'');shut();rest();done()};
  q.onfocus=()=>{q.select();open('')};q.onclick=()=>{if(l.hidden)open('')};q.oninput=()=>open(q.value);
  q.onkeydown=e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(l.hidden)open('');if(hit.length){at=(at+(e.key==='ArrowDown'?1:at<0?0:-1)+hit.length)%hit.length;mark()}}else if(e.key==='Enter'){e.preventDefault();if(!l.hidden&&hit[at])take(hit[at])}else if(e.key==='Escape'){shut();rest()}};
  q.onblur=()=>{shut();rest()};l.onpointerdown=e=>{if(e.pointerType==='mouse')e.preventDefault()};l.onmousedown=e=>e.preventDefault();l.onclick=e=>{const o=e.target.closest('[data-i]');if(o){take(hit[o.dataset.i]);q.blur()}};x.onclick=()=>take(null)}
const V={};
V.search=()=>{
  const top=ALL.filter(r=>r.t>0&&!r.x.tester).sort((a,b)=>b.t-a.t);const seen=new Set(),pick=[];for(const r of top){if(seen.has(r.b))continue;seen.add(r.b);pick.push(r);if(pick.length>7)break}
  $('#main').innerHTML=`<h1>ابحث عن المنتج، واعرف نقاطه وبديله الصحيح</h1><div class="search"><input id="q" type="search" autocomplete="off" aria-label="بحث" placeholder="الاسم أو الكود أو الباركود أو الاستخدام" value="${esc(Q)}"><button class="btn main" id="scanb">باركود</button></div><div data-pick></div><div class="chips" id="quick">${['صداع','حساسية','حموضة','سعال','واقي شمس','حب الشباب','تساقط الشعر','معجون أسنان'].map(x=>`<button>${x}</button>`).join('')}</div><div id="res" aria-live="polite"></div>`;
  const q=$('#q'),run=()=>{Q=q.value;const l=search(Q);$('#res').innerHTML=!Q.trim()?`<h2>الأعلى نقاطاً في كل براند</h2>${listH(pick)}`:l.length?`<p class="mut">${l.length===60?'أول 60 نتيجة':l.length+' نتيجة'}</p>${listH(l)}`:`<div class="note">لا توجد نتيجة لـ «${esc(Q)}». جرّب كلمة أقصر، أو كود الصنف.</div>`};
  let t;q.oninput=()=>{clearTimeout(t);t=setTimeout(run,140)};$('#quick').onclick=e=>{if(e.target.tagName==='BUTTON'){q.value=e.target.textContent;run()}};$('#scanb').onclick=openScan;run();pickSite($('[data-pick]'),run);
};
V.top=()=>{
  const cats=[...new Set(ALL.filter(r=>r.t>0).map(r=>r.g))];let n=40;
  $('#main').innerHTML=`<h1>الأصناف والبراندات بالنقاط</h1><div class="chips" id="cc">${['',...cats].map(c=>`<button data-c="${esc(c)}" aria-pressed="${flt.g===c}">${c?esc(cat(c)):'كل الفئات'}</button>`).join('')}</div><div class="two"><label class="mut">البراند<select id="br"></select></label><label class="mut">عرض<select id="only"><option value="">كل ما له نقاط</option><option value="star">Star List فقط</option>${PACK.flags.length?`<option value="con">أصناف المسابقات فقط</option>`:''}<option value="out">الأصناف التي خرجت</option></select></label></div><div id="tl"></div>`;
  $('#only').value=flt.only;
  const draw=()=>{const pool=ALL.filter(r=>(!flt.g||r.g===flt.g)&&!r.x.tester&&(flt.only==='out'?r.st==='out':r.t>0&&(flt.only!=='star'||r.star)&&(flt.only!=='con'||r.flag)));
    const bs=new Map();for(const r of pool){const b=bs.get(r.b)||{n:0,m:0};b.n++;b.m=Math.max(b.m,r.t);bs.set(r.b,b)}const bl=[...bs].sort((a,b)=>b[1].m-a[1].m||b[1].n-a[1].n);if(flt.b&&!bs.has(flt.b))flt.b='';
    $('#br').innerHTML=`<option value="">كل البراندات (${bl.length})</option>`+bl.map(([b,v])=>`<option value="${esc(b)}"${b===flt.b?' selected':''}>${esc(b)} — حتى ${fmt(v.m)} نقطة، ${v.n} صنف</option>`).join('');
    const l=pool.filter(r=>!flt.b||r.b===flt.b).sort((a,b)=>b.t-a.t||(a.b<b.b?-1:1));
    $('#tl').innerHTML=`<p class="mut">${fmt(l.length)} صنف</p>${listH(l.slice(0,n))}${l.length>n?'<div class="acts"><button class="btn" id="more">عرض المزيد</button></div>':''}`;const m=$('#more');if(m)m.onclick=()=>{n+=60;draw()}};
  $('#cc').onclick=e=>{const b=e.target.closest('button');if(!b)return;flt.g=b.dataset.c;$$('#cc button').forEach(x=>x.setAttribute('aria-pressed',x===b));n=40;draw()};$('#br').onchange=e=>{flt.b=e.target.value;n=40;draw()};$('#only').onchange=e=>{flt.only=e.target.value;n=40;draw()};draw();
};
V.branch=()=>{
  const i=site(),s=PACK.sites[i];
  if(!PACK.sites.length){$('#main').innerHTML=`<h1>${L('أهداف فرعك تظهر على جهازك فقط','Your branch targets appear on your device only')}</h1><div class="note"><p>${L('النسخة العامة لا تعرض أهداف الفروع ولا أسماء المديرين حفاظاً على الخصوصية. ارفع ملف الإكسل الشهري من قسم التحديث، وتظهر أهداف فرعك هنا على هذا الجهاز دون نشرها.','The public version hides branch targets and manager names for privacy. Load the monthly Excel file in Update and your branch targets appear here, on this device, without being published.')}</p><a class="btn main" href="#update">${L('رفع ملف الإكسل','Load the Excel file')}</a></div>`;return}
  $('#main').innerHTML=`<h1>${s?esc(s[1]):'اختر فرعك'}</h1><div data-pick></div>${!s?'<div class="note">بعد الاختيار تظهر أهداف Star List والمسابقات والبريميوم للفرع، ويُحفظ الاختيار على هذا الجهاز.</div>':`
  <div class="split"><div><b>${s[3]?fmt(s[3]):'—'}</b><span>هدف Star List (ريال)</span></div><div><b>${s[4]?fmt(s[4]):'—'}</b><span>الحافز (ريال)</span></div>${s[2]?`<div><b>${esc(s[2])}</b><span>مدير المنطقة</span></div>`:''}</div>
  <h2>أهداف المسابقات</h2><table class="nums"><thead><tr><th>المسابقة</th><th>الهدف</th><th>النسبة</th><th>تنتهي</th></tr></thead><tbody>${PACK.contest.filter(c=>c.v[i]).sort((a,b)=>b.v[i]-a.v[i]).map(c=>`<tr><td class="l">${esc(c.f)}</td><td>${fmt(c.v[i])} ${c.k==='q'?'قطعة':'ريال'}</td><td>${esc(pc(c.basic))} ← ${esc(pc(c.full))}</td><td>${esc(c.e)}</td></tr>`).join('')||'<tr><td colspan="4">لا توجد أهداف مسابقات لهذا الفرع.</td></tr>'}</tbody></table>
  <h2>أهداف البريميوم</h2><table class="nums"><thead><tr><th>الصنف</th><th>الهدف</th></tr></thead><tbody>${PACK.prem.filter(p=>p[4][i]).sort((a,b)=>b[4][i]-a[4][i]).map(p=>`<tr><td class="l">${p[0][0]==='@'?`${bn(p[1])} · ${L('كل أصناف البراند','all brand products')}`:`<a href="#p-${esc(p[0])}" style="color:inherit">${esc(p[1])}</a>`}</td><td>${fmt(p[4][i])} ${p[3]==='q'?'قطعة':'ريال'}</td></tr>`).join('')}</tbody></table>
  ${PACK.inner.tiers.length?`<h2>مسابقة Inner Beauty</h2><div class="split">${PACK.inner.tiers.map(t=>`<div><b>${esc(t[1])}</b><span>عند تحقيق ${fmt(t[0])}</span></div>`).join('')}</div>`:''}`}`;
  pickSite($('[data-pick]'),V.branch);
};

/* ---------- صفحة الصنف ---------- */
function useText(r){if(LANG==='en'){const e=EN.ING[r.x.ing],k=[...TYPES.keys()].indexOf(r.x.type),t=k<0?[r.x.type,'','gen']:EN.TY[k],g=(EN.G[t[2]]||EN.G.gen).split('|');const f=EN.FORM[r.x.form];return{uses:e?`${ingName(r.x.ing)} — ${e.use}.`:r.x.med?`${t[0]}. The active ingredient of this product is not confirmed yet.`:`${t[0]}. ${t[1]}.`,usage:(e&&f&&r.x.form!=='solid'&&r.x.form!=='top'?`Form: ${f}. `:'')+g[0],warn:e?e.warn+'.':g[1]}}const i=Engine.ING[r.x.ing],t=TYPES.get(r.x.type)||['','',''];return{uses:i?`${i.ar} — ${i.use}.`:(r.x.med?`${r.x.type}. المادة الفعالة لهذا الصنف لم تتأكد بعد.`:`${r.x.type}${r.x.con&&r.x.con.length?' — '+r.x.con.map(Engine.conAr).join('، '):''}. ${t[0]}`),usage:i&&i.cls!=='x'&&r.x.form&&r.x.form!=='solid'&&r.x.form!=='top'?`الشكل: ${Engine.FORM_AR[r.x.form]}. ${t[1]}`:t[1],warn:(i?i.warn+'. ':'')+(i?'':t[2])}}
V.product=async c=>{
  const r=BY.get(c);if(!r){$('#main').innerHTML='<div class="note">هذا الكود غير موجود في الدليل. <a href="#search">العودة للبحث</a></div>';return}
  const token=V.product.k=Symbol();let e=null;try{e=await Promise.race([store.enrich(c),new Promise(x=>setTimeout(x,4000,null))])}catch{}
  if(token!==V.product.k)return;drawProduct(r,e);
};
function boostH(r,short){const t=BOOST.tips[r.x.type],e=LANG==='en'?1:0,tog=Engine.together(r,ALL).slice(0,short?2:6);if(!t&&!tog.length)return'';
  return`${short?`<p><b>لنتيجة أفضل وأسرع</b></p>`:''}${t?`<p>${esc(t[e])}</p>${t[2]?`<p class="mut">${L('المدة المتوقعة: ','Expected time: ')}${esc(t[2+e])}</p>`:''}`:''}${tog.length?`<ul class="list">${tog.map(x=>rowH(x.r,`<b>${esc(x.t)}</b>${BOOST.why[x.t]?' · '+esc(BOOST.why[x.t][e]):''}`)).join('')}</ul>`:''}`}
function drawProduct(r,e,draft){
  const u=useText(r),v=e||{},rej=v.rejected||{},i=Engine.ING[r.x.ing],extra=r.t-r.basic;
  const alts=Engine.alternatives(r,ALL),good=alts.filter(a=>!rej[a.r.c]),bad=alts.filter(a=>rej[a.r.c]);const cls=Engine.sameClass(r,ALL)
  let only=ls.get('only',false),n=8;
  $('#main').innerHTML=`<a class="btn" href="#search">→ البحث</a>
  <div class="hero"><div><p>${esc(r.b)} · ${esc(cat(r.g))}</p><h1>${esc(r.n)}</h1><p>كود ${esc(r.c)}${r.gt?' · '+esc(r.gt):''}</p><a class="btn hi" target="_blank" rel="noopener" href="${esc(imgUrl(r))}">${IMG}صور المنتج</a></div><div class="big ${r.t?'':'z'}">${fmt(r.t)}<small>نقطة</small></div></div>
  ${r.st==='in'?`<div class="split"><div><b>${fmt(r.basic)}</b><span>النقاط الأساسية</span></div><div><b>${extra?'<bdi dir="ltr">+'+fmt(extra)+'</bdi>':'—'}</b><span>نقاط إضافية</span></div><div><b>${r.star?'نعم':'لا'}</b><span>Star List</span></div><div><b class="s">${r.flag?esc(r.flag):'—'}</b><span>المسابقة</span></div></div>`.replace(/<div><b class="s">—<\/b>.*?<\/div>/,''):`<div class="note w">${r.st==='out'?'<b>خرج من برنامج النقاط</b> حسب ورقة Item Out. اعرض أحد البدائل أدناه.':`<b>غير موجود في «${esc(PACK.label)}»</b>، لذلك لا تُحتسب له نقاط${r.old?`. النسخة القديمة كانت تعرض ${fmt(r.old)} نقطة، وهي غير مؤكدة`:''}.`}</div>`}
  ${r.st==='in'?goalsH(r):''}
  <div class="acts"><button id="ai" hidden></button><a class="btn main" target="_blank" rel="noopener" href="${esc(PG.gptFor(r))}">تأكد عبر ChatGPT ↗</a><button class="btn" id="edit">تعديل يدوي</button></div><div id="aibox" aria-live="polite"></div>
  <h2>البدائل</h2>${i&&i.rx?'<p class="warn">دواء بوصفة: تبديل الاسم التجاري أو التركيز يكون وفق الوصفة وبموافقة الطبيب.</p>':''}${r.x.med&&!r.x.ing?'<div class="note w">المادة الفعالة غير مؤكدة لهذا الدواء، فلا أعرض بديلاً حتى لا يكون خاطئاً. استعمل «تأكد عبر ChatGPT».</div>':alts.length?`<label style="display:flex;gap:10px;align-items:center;min-height:44px"><input id="only" type="checkbox" style="width:22px;min-height:22px"${only?' checked':''}>الأصناف ذات النقاط فقط</label><div id="al"></div>`:`<div class="note">${r.x.generic?'نوع هذا المنتج عام في الملف، فلا يمكن تأكيد بديل له آلياً. استعمل «تأكد عبر ChatGPT».':'لا يوجد في الدليل صنف مطابق في الاستخدام.'}</div>`}
  ${bad.length?`<details><summary class="mut" style="padding:10px 0;cursor:pointer">بدائل استُبعدت بعد التدقيق (${bad.length})</summary><ul class="list">${bad.map(a=>rowH(a.r,`<span class="bad" data-raw>${esc(rej[a.r.c])}</span>`)).join('')}</ul></details>`:''}
  ${v.boost||boostH(r)?`<h2>لنتيجة أفضل وأسرع</h2>${v.boost?`<p data-raw>${esc(v.boost)}</p>`:''}${boostH(r)}${i&&i.rx?'<p class="mut">لا تغيّر الجرعة الموصوفة لتسريع النتيجة.</p>':''}`:''}
  ${cls.length?`<h2>من الفئة العلاجية نفسها</h2><p class="mut">مواد فعالة مختلفة${i&&i.rx?'. ليست بديلاً يصرفه الصيدلي دون الطبيب':'. تحقق من مناسبتها للمريض'}.</p><ul class="list">${cls.map(b=>rowH(b,esc(Engine.ING[b.x.ing].ar))).join('')}</ul>`:''}
  <div class="two"><section><h2>الاستخدام ${i&&i.rx?'<span class="tag b1">بوصفة طبية</span>':''}</h2><p${v.uses?' data-raw':''}>${esc(v.uses||u.uses)}</p></section><section><h2>طريقة الاستخدام</h2><p${v.usage?' data-raw':''}>${esc(v.usage||u.usage||'راجع النشرة الداخلية.')}</p></section></div>
  <h2>التحذيرات</h2><p${v.warn?' data-raw':''}>${esc(v.warn||u.warn||'راجع النشرة الداخلية.')}</p>
  <p class="mut">${v.at?`راجعه ${v.how==='ai'?'الذكاء الاصطناعي واعتمده الفريق':'الفريق يدوياً'} في ${esc(String(v.at).slice(0,10))}.`:i&&!i.ai?'مبني على المادة الفعالة للصنف.':'نص عام لنوع المنتج، لم يُراجع لهذا الصنف تحديداً.'}</p>`;
  const dl=()=>{const l=good.filter(a=>!only||a.r.t>0);$('#al').innerHTML=l.length?`<ul class="list">${l.slice(0,n).map(a=>rowH(a.r,`<span class="b${a.band}"><b>${Engine.BAND[a.band]}</b></span> · ${esc(a.why)}${v.notes&&v.notes[a.r.c]?`<br><span data-raw>${esc(v.notes[a.r.c])}</span>`:''}`)).join('')}</ul>${l.length>n?'<div class="acts"><button class="btn" id="ma">عرض المزيد</button></div>':''}`:'<div class="note">لا يوجد بديل مطابق له نقاط حالياً. ألغِ الخيار أعلاه لعرض بقية البدائل.</div>';const m=$('#ma');if(m)m.onclick=()=>{n+=12;dl()}};
  pickSite($('[data-pick]'),()=>{const y=scrollY;drawProduct(r,e);scrollTo(0,y)});
  if($('#al')){dl();$('#only').onchange=x=>{only=x.target.checked;ls.set('only',only);dl()}}
  $('#ai').onclick=()=>aiCheck(r,v,alts);$('#edit').onclick=()=>editForm(r,{...v,uses:v.uses||u.uses,usage:v.usage||u.usage,warn:v.warn||u.warn},'manual');
}
const FORM_NOTE='لا تكتب اسم مريض أو بياناته.';
let DRAFT=null;
function editForm(r,v,how,sources){DRAFT={c:r.c,v,how};
  const b=$('#aibox');b.innerHTML=`<div class="note"><h3>${how==='ai'?'مسودة الذكاء الاصطناعي، راجعها قبل الاعتماد':'تعديل يدوي'}</h3>${v.head||''}<label class="mut">الاستخدام<textarea id="f1"></textarea></label><label class="mut">طريقة الاستخدام<textarea id="f2"></textarea></label><label class="mut">التحذيرات<textarea id="f3"></textarea></label><label class="mut">لنتيجة أفضل وأسرع<textarea id="f4"></textarea></label>${v.verd||''}${sources&&sources.length?`<p class="mut">المصادر: ${sources.map(s=>`<a href="${esc(s.url)}" target="_blank" rel="noopener" style="color:inherit">${esc(s.title||s.url)}</a>`).join('، ')}</p>`:''}<p class="mut">${FORM_NOTE}</p><div class="acts"><button class="btn main" id="ok">اعتماد وحفظ${db?' للجميع':' على هذا الجهاز'}</button><button class="btn" id="no">إلغاء</button></div></div>`;
  $('#f1').value=v.uses||'';$('#f2').value=v.usage||'';$('#f3').value=v.warn||'';$('#f4').value=v.boost||'';$('#no').onclick=()=>{DRAFT=null;b.innerHTML=''};
  $('#ok').onclick=async e=>{e.target.disabled=true;const rec={uses:$('#f1').value.trim(),usage:$('#f2').value.trim(),warn:$('#f3').value.trim(),boost:$('#f4').value.trim(),rejected:v.rejected||{},notes:v.notes||{},how,at:new Date().toISOString()};
    try{await store.saveEnrich(r.c,rec);if(v.fix){await store.fix({[r.c]:v.fix});applyFixIng();classifyOne(r)}DRAFT=null;toast('تم الحفظ');if(location.hash==='#p-'+r.c)drawProduct(r,rec)}catch(x){e.target.disabled=false;toast(errText(x))}};
  b.scrollIntoView({behavior:'smooth',block:'start'});
}
const errText=x=>({not_granted:'هذه الميزة غير مفعّلة لحسابك في هذا العرض.',rate_limited:'طلبات كثيرة الآن. انتظر دقيقة ثم أعد المحاولة.',invalid_argument:'لا تملك صلاحية الحفظ. اطلب من المالك صلاحية التعديل.',quota_exceeded:'امتلأت مساحة البيانات. احذف تحديثات قديمة.',revoked:'انقطع الاتصال بالبيانات. أعد فتح الصفحة.',unavailable:'الخدمة لا تستجيب الآن. أعد المحاولة.'})[x&&x.code]||(x&&x.message)||'تعذّر التنفيذ';
const medTypes=()=>[...new Set(Object.values(Engine.ING).map(i=>i.type))];
async function askJSON(prompt,box){
  const opts={};if(web)opts.webSearch=true;if(!web)opts.modelTier='complex';
  const r=await sample(prompt,opts);const t=r.text,a=t.indexOf('{'),z=t.lastIndexOf('}');if(a<0||z<0)throw new Error('لم يصل رد صالح. أعد المحاولة.');
  let j;try{j=JSON.parse(t.slice(a,z+1))}catch{throw new Error('وصل رد غير مكتمل. أعد المحاولة.')}
  return{j,src:(r.sources||[]).filter(s=>/^https?:\/\//.test(s.url)).slice(0,6)};
}
const noAI='<div class="note w">الذكاء الاصطناعي يعمل عند فتح المنصة من رابط Claude وأنت مسجّل الدخول. البحث والبدائل المدققة تعمل هنا دون ذلك.</div>';
async function aiCheck(r,v,alts){
  const b=$('#aibox');if(!sample){b.innerHTML=noAI+`<div class="acts"><a class="btn main" target="_blank" rel="noopener" href="${esc(PG.gptFor(r))}">تأكد عبر ChatGPT ↗</a></div>`;return}
  const btn=$('#ai');btn.disabled=true;b.innerHTML='<div class="note"><p>يراجع المادة الفعالة والاستخدام وكل بديل… قد يستغرق دقيقة.</p><progress></progress></div>';
  let cand=alts.slice(0,14).map(a=>a.r);if(cand.length<6)cand=cand.concat(ALL.filter(x=>x!==r&&!cand.includes(x)&&x.g===r.g&&x.x.type===r.x.type&&!x.x.tester).sort((p,q)=>q.t-p.t).slice(0,14-cand.length));
  const u=useText(r),p=`أنت صيدلي مراجع في السعودية. تحقق من هذا الصنف ${web?'بالبحث في مصادر موثوقة (SFDA، النشرة الداخلية، موقع الشركة)':'من معرفتك'}.
الصنف: "${r.n}" | البراند: ${r.b} | الفئة: ${r.g}
تصنيف النظام: النوع "${r.x.type}"، المادة الفعالة "${r.x.ing||'غير معروفة'}"، الاستخدام "${u.uses}"
بدائل مرشحة:
${cand.map(c=>`${c.c}: ${c.n} (${c.b})`).join('\n')}

القواعد: بديل الدواء يعني المادة الفعالة نفسها والشكل نفسه؛ وبديل غير الدواء يعني الغرض نفسه والفئة العمرية نفسها. إذا لم تتأكد فاكتب "unsure" ولا تخمّن. لا تذكر النقاط أو المبيعات.
${r.x.med?`ingredient: الاسم العلمي بالإنجليزية بحروف صغيرة، والمركّبات مفصولة بعلامة + ، ومن هذه المفاتيح إن طابق: ${Object.keys(Engine.ING).join(', ')}. واختر type من: ${medTypes().join('، ')}`:`ingredient اتركه فارغاً. واختر type من: ${[...TYPES.keys()].join('، ')}`}
${L('','اكتب كل النصوص بالإنجليزية ما عدا ingredient_ar و type.')}
أعد JSON فقط:
{"confidence":"high|medium|low","ingredient":"","ingredient_ar":"","rx":false,"type":"","correction":"ما الخطأ في تصنيف النظام، أو فارغ إن كان صحيحاً","uses":"سطر أو سطران بالعربية","usage":"سطر أو سطران","warnings":"أهم التحذيرات","better_results":"ما يُستخدم معه أو طريقة الاستعمال التي تعطي نتيجة أفضل أو أسرع بأمان","alternatives":[{"code":"","verdict":"ok|caution|reject","reason":"سبب قصير بالعربية"}]}`;
  try{const{j,src}=await askJSON(p);if(location.hash!=='#p-'+r.c)return;
    const ok=new Map(cand.map(c=>[c.c,c])),rejected={...(v.rejected||{})},notes={...(v.notes||{})},list=(Array.isArray(j.alternatives)?j.alternatives:[]).filter(a=>a&&ok.has(String(a.code)));
    for(const a of list){const c=String(a.code);delete rejected[c];delete notes[c];if(a.verdict==='reject')rejected[c]=String(a.reason||'غير مناسب');else notes[c]=(a.verdict==='caution'?'بحذر: ':'مؤكد: ')+String(a.reason||'')}
    const conf={high:'عالية',medium:'متوسطة',low:'منخفضة'}[j.confidence]||'غير محددة',ing=String(j.ingredient||'').toLowerCase().trim(),okT=TYPES.has(j.type)||medTypes().includes(j.type);let fix=null;
    if(j.confidence!=='low'){if(r.x.med&&ing&&ing!=='unsure'&&ing!==r.x.ing)fix={ing,ar:String(j.ingredient_ar||ing),type:okT?j.type:r.x.type,rx:!!j.rx,use:'',warn:''};else if(!r.x.med&&okT&&j.type!==r.x.type)fix={type:j.type}}
    if(fix&&fix.ing){fix.use=String(j.uses||'').slice(0,200);fix.warn=String(j.warnings||'').slice(0,200)}
    editForm(r,{uses:String(j.uses||''),usage:String(j.usage||''),warn:String(j.warnings||''),boost:String(j.better_results||''),rejected,notes,fix,
      head:`<p>الثقة: <b>${conf}</b>${web?'':' · دون بحث في الويب'}</p>${j.correction?`<p class="warn"><b>تصحيح:</b> <span data-raw>${esc(j.correction)}</span></p>`:'<p class="b3">تصنيف النظام صحيح.</p>'}${fix?`<p>عند الاعتماد يتغير التصنيف إلى: <b>${esc(fix.ar||fix.type)}</b></p>`:''}`,
      verd:list.length?`<h3>حكم البدائل</h3><ul class="list">${list.map(a=>`<li style="padding:8px 0"><span class="tag ${a.verdict==='ok'?'b3':a.verdict==='reject'?'bad':'b1'}">${a.verdict==='ok'?'مناسب':a.verdict==='reject'?'مستبعد':'بحذر'}</span> <bdi>${esc(ok.get(String(a.code)).n)}</bdi><br><span class="mut" data-raw>${esc(a.reason)}</span></li>`).join('')}</ul>`:''},'ai',src);
  }catch(x){b.innerHTML=`<div class="note w">${esc(errText(x))}</div>`}finally{btn.disabled=false}
}

/* ---------- التدقيق ---------- */
V.audit=()=>{
  const med=ALL.filter(r=>r.x.med),unk=med.filter(r=>!r.x.ing&&!FIX[r.c]).sort((a,b)=>b.t-a.t),fx=ALL.filter(r=>r.x.fixed),gen=ALL.filter(r=>r.x.generic&&r.t>0&&!r.x.tester);
  $('#main').innerHTML=`<h1>${fmt(fx.length)} صنفاً صُحّح استخدامه عن الملف القديم</h1><div class="split"><div><b>${fmt(ALL.length)}</b><span>صنف في الدليل</span></div><div><b>${fmt(med.length-unk.length)} من ${fmt(med.length)}</b><span>دواء بمادة فعالة محددة</span></div><div><b>${fmt(unk.length)}</b><span>دواء ينتظر التدقيق</span></div><div><b>${fmt(gen.length)}</b><span>صنف له نقاط ونوعه عام</span></div></div>
  ${PACK.issues.length?`<h2>ملاحظات على ملف الإكسل</h2><ul class="list">${PACK.issues.slice(0,40).map(x=>`<li style="padding:10px 0">${esc(x)}</li>`).join('')}</ul>`:''}
  <h2>تدقيق الأدوية بالذكاء الاصطناعي</h2><p>يراجع 12 دواءً في كل مرة، ثم تعتمد ما تراه صحيحاً. الأدوية غير المؤكدة لا يظهر لها بديل قبل ذلك.</p><div class="acts"><button class="btn main" id="bat"${unk.length?'':' disabled'}>دقّق الدفعة التالية</button></div><div id="bres" aria-live="polite"></div>
  <h2>أدوية تنتظر التدقيق</h2>${unk.length?listH(unk.slice(0,40)):'<p>لا يوجد.</p>'}
  <h2>أمثلة على التصحيحات</h2><table class="nums"><thead><tr><th>الصنف</th><th>الملف القديم</th><th>بعد التصحيح</th></tr></thead><tbody>${fx.filter(r=>r.x.med).concat(fx.filter(r=>!r.x.med)).slice(0,60).map(r=>`<tr><td class="l"><a style="color:inherit" href="#p-${esc(r.c)}">${esc(r.n)}</a></td><td>${esc(r.bt)}</td><td><b>${esc(r.x.type)}</b></td></tr>`).join('')}</tbody></table>`;
  $('#bat').onclick=async e=>{const box=$('#bres');if(!sample){box.innerHTML=noAI;return}const part=unk.slice(0,12);e.target.disabled=true;box.innerHTML='<div class="note"><p>جارٍ التدقيق… قد يستغرق دقيقة.</p><progress></progress></div>';
    try{const{j,src}=await askJSON(`أنت صيدلي مراجع في السعودية. حدد المادة الفعالة لكل صنف ${web?'بالبحث في مصادر موثوقة':'من معرفتك'}. إن لم تتأكد فاكتب ingredient="unsure" ولا تخمّن.
${part.map(r=>`${r.c}: ${r.n}`).join('\n')}
استعمل هذه المفاتيح إن طابقت: ${Object.keys(Engine.ING).join(', ')}. وإلا فالاسم العلمي بالإنجليزية بحروف صغيرة، والمركّبات مفصولة بعلامة +.
اختر type من: ${medTypes().join('، ')}
أعد JSON فقط: {"items":[{"code":"","ingredient":"","ingredient_ar":"","type":"","rx":false,"use":"دواعي الاستعمال بإيجاز","warn":"أهم تنبيه","confidence":"high|medium|low"}]}`);
      if(!$('#bres'))return;const by=new Map(part.map(r=>[r.c,r])),L=(j.items||[]).filter(x=>x&&by.has(String(x.code)));
      box.innerHTML=`<div class="note"><h3>راجع ثم اعتمد</h3><ul class="list">${L.map((x,i)=>{const sure=x.ingredient&&x.ingredient!=='unsure';return`<li style="padding:10px 0"><label style="display:flex;gap:10px"><input type="checkbox" data-i="${i}" style="width:22px;min-height:22px;flex:none"${sure&&x.confidence==='high'?' checked':''}${sure?'':' disabled'}><span><bdi><b>${esc(by.get(String(x.code)).n)}</b></bdi><br>${sure?`${esc(x.ingredient_ar||x.ingredient)} · ${esc(x.type)} · ${esc(x.use)}`:'<span class="warn">لم يتأكد</span>'}</span></label></li>`}).join('')}</ul>${src.length?`<p class="mut">${src.map(s=>`<a style="color:inherit" target="_blank" rel="noopener" href="${esc(s.url)}">${esc(s.title||s.url)}</a>`).join('، ')}</p>`:''}<div class="acts"><button class="btn main" id="bok">اعتماد المحدد</button></div></div>`;
      $('#bok').onclick=async b=>{const m={};$$('#bres input:checked').forEach(c=>{const x=L[+c.dataset.i],r=by.get(String(x.code));m[r.c]={ing:String(x.ingredient).toLowerCase().trim(),ar:String(x.ingredient_ar||''),type:medTypes().includes(x.type)?x.type:r.x.type,rx:!!x.rx,use:String(x.use||'').slice(0,200),warn:String(x.warn||'').slice(0,200)}});if(!Object.keys(m).length)return toast('لم تحدد أي صنف');b.target.disabled=true;try{await store.fix(m);applyFixIng();for(const c in m)classifyOne(BY.get(c));toast('تم الاعتماد');V.audit()}catch(x){b.target.disabled=false;toast(errText(x))}};
    }catch(x){box.innerHTML=`<div class="note w">${esc(errText(x))}</div>`}finally{e.target.disabled=false}};
};

/* ---------- التحديث ---------- */
let xl=null;const lib=(u,g)=>new Promise((ok,no)=>{if(self[g])return ok();const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>no(new Error('تعذّر تحميل قارئ الملفات. تحقق من الإنترنت.'));document.head.append(s)});
function diff(p){const o=new Map(PACK.items.map(i=>[i[0],i])),n=new Map(p.items.map(i=>[i[0],i])),nm=new Map((p.news||[]).map(x=>[x[0],x[1]])),name=c=>BY.get(c)?.n||nm.get(c)||c;const add=[],up=[],down=[],gone=[];
  for(const[c,i]of n){const q=o.get(c);if(!q)add.push([name(c),0,i[4]]);else if(i[4]>q[4])up.push([name(c),q[4],i[4]]);else if(i[4]<q[4])down.push([name(c),q[4],i[4]])}for(const[c,q]of o)if(!n.has(c))gone.push([name(c),q[4],0]);return{add,up,down,gone}}
V.update=()=>{
  const dis=db&&canWrite===false;
  $('#main').innerHTML=`<h1>ارفع ملف الإكسل، ويتحدث الدليل ${db?'عند كل الفروع':'على هذا الجهاز'}</h1><p class="mut">البيانات الحالية: ${esc(PACK.label)} · ${fmt(PACK.items.length)} صنف في القائمة · ${fmt(PACK.out.length)} خارجها.</p>
  ${dis?'<div class="note w">حسابك للعرض فقط. اطلب من المالك صلاحية التعديل لرفع الملف.</div>':`<label class="drop" id="drop"><b style="font-size:18px">اختر ملف Star Reward List</b><br><span class="mut">بنفس تنسيق Dec Star Reward List (‎.xlsx)، أو اسحبه إلى هنا</span><input type="file" id="file" accept=".xlsx,.xls" hidden></label>`}<div id="prev" aria-live="polite"></div>
  ${db?`<h2>التحديثات السابقة</h2><div id="hist"></div>`:`<div class="note">${L('يُقرأ الملف داخل جهازك. تُحفظ أهداف الفروع والمسابقات على هذا الجهاز ولا تُنشر.','The file is read on your device. Branch targets and contests stay on this device and are never published.')}${SYNC?' '+L('لنشر النقاط لكل من يفتح الرابط تحتاج رمز التحديث.','To publish points to everyone who opens the link you need the update code.'):''}</div>`}`;
  drawHist();if(dis)return;const f=$('#file'),d=$('#drop');f.onchange=()=>f.files[0]&&read(f.files[0]);d.ondragover=e=>{e.preventDefault();d.classList.add('over')};d.ondragleave=()=>d.classList.remove('over');d.ondrop=e=>{e.preventDefault();d.classList.remove('over');e.dataTransfer.files[0]&&read(e.dataTransfer.files[0])};
};
function drawHist(){const h=$('#hist');if(!h)return;h.innerHTML=`<ul class="list">${UPD.map(u=>`<li class="row"><span><b>${esc(u.label)}</b><small>${esc(String(u.at||'').slice(0,16).replace('T',' '))}${u.branch?' · '+esc(u.branch):''} · ${fmt(u.items)} صنف</small></span>${u.id===CURID?'<span class="tag b3">الحالي</span>':canWrite===false?'':`<button class="btn" data-u="${esc(u.id)}">استعادة</button>`}</li>`).join('')}<li class="row"><span><b>قائمة ديسمبر 2026</b><small>النسخة الأصلية المرفقة مع المنصة</small></span>${!CURID?'<span class="tag b3">الحالي</span>':canWrite===false?'':'<button class="btn" data-u="">استعادة</button>'}</li></ul>`;
  h.onclick=async e=>{const b=e.target.closest('[data-u]');if(!b)return;b.disabled=true;try{await db.doc('state/current').set({id:b.dataset.u});toast('تمت الاستعادة')}catch(x){b.disabled=false;toast(errText(x))}}}
async function read(file){
  const box=$('#prev');box.innerHTML='<div class="note"><p>جارٍ قراءة الملف والتحقق منه…</p><progress></progress></div>';
  try{await lib('vendor/xlsx.full.min.js','XLSX');const buf=await file.arrayBuffer();await tick();const wb=XLSX.read(buf,{type:'array',cellStyles:false,cellHTML:false,cellFormula:false});const p=Importer.parse(wb,file.name,new Set(BASE.map(r=>r.c))),d=diff(p);self.__lastPack=p;
    const sec=(t,l)=>l.length?`<details><summary style="padding:10px 0;cursor:pointer"><b>${t}: ${fmt(l.length)}</b></summary><table class="nums"><tbody>${l.slice(0,60).map(x=>`<tr><td class="l">${esc(x[0])}</td><td>${fmt(x[1])} ← ${fmt(x[2])}</td></tr>`).join('')}</tbody></table></details>`:`<p class="mut">${t}: لا يوجد</p>`;
    const big=d.gone.length>PACK.items.length*.3;
    box.innerHTML=`<div class="note"><h3>${esc(file.name)}</h3><p>${fmt(p.items.length)} صنف · ${fmt(p.out.length)} خرجت · ${p.sites.length} فرع · ${p.contest.length} مسابقة · ${p.prem.length} صنف بريميوم · ${p.news.length} صنف جديد على الدليل</p>${sec('أصناف دخلت',d.add)}${sec('ارتفعت نقاطها',d.up)}${sec('انخفضت نقاطها',d.down)}${sec('خرجت من القائمة',d.gone)}${big?'<p class="bad"><b>أكثر من 30% من الأصناف ستخرج. تأكد أن الملف كامل قبل النشر.</b></p>':''}${p.issues.length?`<h3 class="warn">ملاحظات على الملف</h3>${p.issues.slice(0,20).map(x=>`<p class="warn">${esc(x)}</p>`).join('')}`:''}<label class="mut">اسم التحديث<input id="lab"></label><div class="acts"><button class="btn main" id="pub">${'حفظ على هذا الجهاز'}</button><button class="btn" id="can">إلغاء</button></div></div>`;
    $('#lab').value=p.label;if(SYNC){const d=document.createElement('div');d.className='acts';d.innerHTML=`<label class="mut">${L('رمز التحديث','Update code')}<input id="code" type="password" autocomplete="off"></label><button class="btn" id="all">${L('نشر للجميع','Publish to everyone')}</button>`;box.firstElementChild.append(d);$('#all').onclick=async e=>{const c=$('#code').value.trim();if(!c)return $('#code').focus();e.target.disabled=true;p.label=$('#lab').value.trim()||p.label;try{const at=await pub(p,c);await store.publish(p);ls.set('packAt',at);await build(p);toast(L('تم النشر للجميع','Published to everyone'));V.update()}catch(x){e.target.disabled=false;toast(errText(x))}}}$('#can').onclick=()=>box.innerHTML='';
    $('#pub').onclick=async e=>{e.target.disabled=true;p.label=$('#lab').value.trim()||p.label;try{const id=await store.publish(p);CURID=db?id:'';await build(p);toast('تم نشر التحديث');V.update()}catch(x){e.target.disabled=false;toast(errText(x))}};
  }catch(x){box.innerHTML=`<div class="note w">${esc(errText(x))}</div>`}
}

/* ---------- الباركود ---------- */
let qr=null;const stopScan=async()=>{if(qr){try{await qr.stop()}catch{}try{qr.clear()}catch{}qr=null}};
const found=t=>{stopScan();$('#scan').close();const l=search(String(t).replace(/\D/g,''));if(l.length&&(l[0].gt.replace(/^0+/,'')===String(t).replace(/\D/g,'').replace(/^0+/,'')||l[0].c===t))location.hash='p-'+l[0].c;else{Q=String(t);location.hash='search';route();toast('الباركود '+t+' غير موجود في الدليل')}};
const scanLib=()=>lib('vendor/html5-qrcode.min.js','Html5Qrcode');
function openScan(){$('#scanmsg').textContent='';$('#scan').showModal()}
$('#scanx').onclick=()=>{stopScan();$('#scan').close()};$('#scan').onclose=stopScan;
$('#scanlive').onclick=async()=>{try{await scanLib();await stopScan();qr=new Html5Qrcode('cam');await qr.start({facingMode:'environment'},{fps:10,qrbox:{width:260,height:130}},found,()=>{})}catch{qr=null;$('#scanmsg').textContent='الكاميرا المباشرة غير متاحة هنا. استعمل «التقاط صورة للباركود».'}};
$('#scanfile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{await scanLib();await stopScan();const q=new Html5Qrcode('cam');const t=await q.scanFile(f,false);q.clear();found(t)}catch{$('#scanmsg').textContent='لم أقرأ الباركود. قرّب الصورة وتأكد من الإضاءة، ثم أعد المحاولة.'}};

/* ---------- التشغيل ---------- */
function route(){if(!PACK)return;const h=decodeURIComponent(location.hash.slice(1))||'search',p=h.startsWith('p-'),t=p?'search':V[h]&&h!=='product'?h:'search';$$('#nav a').forEach(a=>a.dataset.t===(/^(android|iphone)$/.test(t)?'app':t)?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));V.product.k=null;p?V.product(h.slice(2)):V[t]();scrollTo(0,0)}
addEventListener('hashchange',route);
let SYNC=false;
async function connect(){try{const r=await fetch('api/pack',{cache:'no-store'});if(!r.ok)return;const j=await r.json();SYNC=!!j.enabled;if(location.hash==='#update')route();
  if(j.at&&j.at>ls.get('packAt','')){const f=await fetch('api/pack?full=1',{cache:'no-store'});if(!f.ok)return;const p=await f.json();if(!Array.isArray(p.items)||p.items.length<100)return;await build(p);ls.set('pack',p);ls.set('packAt',j.at);const el=document.activeElement;if(!(el&&/INPUT|TEXTAREA/.test(el.tagName)))route();toast(L('تحدثت البيانات: ','Data updated: ')+p.label)}}catch{}}
const pub=async(p,code)=>{const r=await fetch('api/pack',{method:'POST',headers:{'content-type':'application/json','x-update-code':encodeURIComponent(code)},body:JSON.stringify({label:p.label,at:p.at,items:p.items,out:p.out,news:p.news})});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(r.status===403?L('رمز التحديث غير صحيح.','Wrong update code.'):r.status===429?L('محاولات كثيرة. انتظر 10 دقائق.','Too many attempts. Wait 10 minutes.'):L('تعذّر النشر. أعد المحاولة.','Could not publish. Try again.'));return j.at};
(async()=>{try{
  const[a,t,g,p]=await Promise.all([getJSON('catalog.json'),getJSON('types.json'),getJSON('cats.json'),getJSON('pack.json')]);
  TYPES=new Map(t.map(x=>[x[0],x.slice(1)]));for(const k in BOOST.more)Engine.PAIR[k]=[...new Set([...BOOST.more[k],...(Engine.PAIR[k]||[])])];localize(document.body);BASE=a.map(r=>({c:r[0],n:r[1],b:r[2],g:g[r[3]],bt:r[4]<0?'':t[r[4]][0],gt:r[5]||'',old:r[6]||0}));SEED=p;FIX=ls.get('fix',{});
  const own=ls.get('pack',null);await build(self.claude?.use||!own||own.at<p.at?p:own,true);const hot=self.claude?.hot;hot?.snapshot?.(()=>({q:Q,d:DRAFT&&$('#f1')?{...DRAFT,v:{...DRAFT.v,uses:$('#f1').value,usage:$('#f2').value,warn:$('#f3').value,boost:$('#f4').value}}:null}));
  const boot=d=>{Q=d?.q||Q;route();if(d?.d&&location.hash==='#p-'+d.d.c)setTimeout(()=>$('#aibox')&&editForm(BY.get(d.d.c),d.d.v,d.d.how),4500)};hot?.ready?hot.ready(boot):boot(null);connect();
}catch(x){$('#main').innerHTML=`<div class="note w">تعذّر تحميل البيانات (${esc(x.message)}). تحقق من الإنترنت ثم أعد فتح الصفحة.</div>`}})();
if(!self.claude){for(const[r,h]of[['manifest','manifest.webmanifest'],['apple-touch-icon','icon-192.png']]){const l=document.createElement('link');l.rel=r;l.href=h;document.head.append(l)}}
if('serviceWorker'in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('sw.js').catch(()=>{});
self.PG={all:()=>ALL,by:c=>BY.get(c),pack:()=>PACK,search,esc,ar,L,ls,toast,rowH,useText,boostH,ingName,brandize,errText,views:V,view:(k,f)=>V[k]=f,sample:()=>sample,web:()=>web,gptFor:()=>'https://chatgpt.com/',tr:s=>{if(!DICT)dict();return tr(s)}};
statics();look();matchMedia('(prefers-color-scheme:dark)').addEventListener('change',look);new MutationObserver(()=>look()).observe(root,{attributes:true,attributeFilter:['data-theme']});
}
