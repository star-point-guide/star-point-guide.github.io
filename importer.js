/* قراءة ملف «Dec Star Reward List» الشهري: يتعرف على الأوراق من عناوين الأعمدة لا من ترتيبها */
(function(){
const cl=v=>String(v==null?'':v).replace(/\s+/g,' ').trim();
const num=v=>typeof v==='number'?v:(v==null||cl(v)==='')?0:(parseFloat(String(v).replace(/[, ]/g,''))||0);
const has=v=>v!=null&&cl(v)!=='';
const key=s=>cl(s).toUpperCase().replace(/\(.*/,'').replace(/[^A-Z0-9]/g,'')||cl(s);
const ymd=s=>{const m=cl(s).match(/^(\d{1,2})[.\/-](\d{1,2})[.\/-](\d{4})$/);return m?m[3]+m[2].padStart(2,'0')+m[1].padStart(2,'0'):''};
function table(ws){
  const a=XLSX.utils.sheet_to_json(ws,{header:1,defval:null,raw:true,blankrows:false});
  for(let i=0;i<Math.min(6,a.length);i++){const h=(a[i]||[]).map(x=>cl(x).toUpperCase());if(h.filter(Boolean).length>=4&&h.some(x=>/SAP CODE|ITEMCODE|ITEM CODE|^SITE$|CONTEST FLAG/.test(x)))return{h,rows:a.slice(i+1),pre:a.slice(0,i)}}
  return null;
}
const col=(h,...res)=>{for(const re of res){const i=h.findIndex(x=>re.test(x));if(i>=0)return i}return -1};
function parse(wb,fileName,known){
  const S={},issues=[];
  for(const n of wb.SheetNames){const t=table(wb.Sheets[n]);if(!t)continue;const H=t.h,h=r=>H.some(x=>r.test(x));let k='';
    if(h(/REWARD 1/))k='inner';else if(h(/^FINAL STAR LIST/)&&h(/SAP CODE/))k=/OUT/i.test(n)?'out':'basic';
    else if(h(/^SITE$/)&&h(/INCENTIVE/))k='sites';else if(h(/^SITE$/)&&h(/^ARTICLE$/))k='prem';else if(h(/^SITE$/)&&h(/CONTEST FLAG/))k='contest';else if(h(/CONTEST FLAG/)&&h(/START DATE/))k='sum';
    if(k&&!S[k])S[k]={...t,n}}
  if(!S.basic)throw new Error('لم أجد ورقة النقاط الأساسية (أعمدة SAP Code و Final Star List و Basic Reward Points).');
  const flags=[],items=[],news=[],seen=new Set();let h=S.basic.h;
  const c={c:col(h,/SAP CODE/),n:col(h,/^DESCRIPTION/),d:col(h,/^DIVISION/),b:col(h,/^BRAND/),s:col(h,/FINAL STAR/),f:col(h,/CONTEST FLAG/),p:col(h,/^BASIC REWARD/),t:col(h,/REWARD POINTS \+|\+ ?BASIC/)};
  if(c.p<0||c.t<0)throw new Error('أعمدة النقاط (Basic Reward Points / Reward Points + Basic) غير موجودة في ورقة '+S.basic.n);
  let dup=0;
  for(const r of S.basic.rows){if(!has(r[c.c]))continue;const code=cl(r[c.c]);if(seen.has(code)){dup++;continue}seen.add(code);
    const f=cl(r[c.f]);let i=-1;if(f){i=flags.indexOf(f);if(i<0)i=flags.push(f)-1}
    const b=num(r[c.p]);let t=has(r[c.t])?num(r[c.t]):b;if(t<b){issues.push(`${code}: الإجمالي ${t} أقل من الأساسي ${b} — اعتُمد الأساسي`);t=b}
    items.push([code,has(r[c.s])?1:0,i,b,t]);if(known&&!known.has(code))news.push([code,cl(r[c.n]),cl(r[c.b]),cl(r[c.d]).toUpperCase()])}
  if(dup)issues.push(`أكواد مكررة في ورقة ${S.basic.n}: ${dup} — اعتُمد الظهور الأول`);
  const out=[];if(S.out){const o=col(S.out.h,/SAP CODE/);for(const r of S.out.rows)if(has(r[o])){const code=cl(r[o]);if(seen.has(code))issues.push(`${code}: موجود في القائمة وفي Item Out معاً — اعتُمدت القائمة`);else out.push(code)}}
  const sites=[],ix=new Map(),addSite=(id,n,a,t,i)=>{if(!ix.has(id)){ix.set(id,sites.length);sites.push([id,n,a,t,i])}};
  if(S.sites){h=S.sites.h;const a=[col(h,/^SITE$/),col(h,/STORE ?NAME/),col(h,/AREA MANAGER/),col(h,/TARGET/),col(h,/INCENTIVE/)];for(const r of S.sites.rows)if(num(r[a[0]]))addSite(num(r[a[0]]),cl(r[a[1]]),cl(r[a[2]]),num(r[a[3]]),num(r[a[4]]))}
  for(const k of['prem','contest'])if(S[k]){h=S[k].h;const a=[col(h,/^SITE$/),col(h,/STORE ?NAME/),col(h,/AREA MANAGER/)];for(const r of S[k].rows)if(num(r[a[0]]))addSite(num(r[a[0]]),cl(r[a[1]]),cl(r[a[2]]),0,0)}
  const prem=new Map();if(S.prem){h=S.prem.h;const a={s:col(h,/^SITE$/),c:col(h,/^ARTICLE$/),n:col(h,/^DESCRIPTION/),b:col(h,/^BRAND/),q:col(h,/TARGET QTY/),v:col(h,/TARGET VALUE/)};
    for(const r of S.prem.rows){if(!num(r[a.s])||!has(r[a.c])&&!has(r[a.b]))continue;const code=has(r[a.c])?cl(r[a.c]):'@'+cl(r[a.b]).toUpperCase(),k=has(r[a.q])?'q':'v';let p=prem.get(code);if(!p)prem.set(code,p=[code,cl(r[a.n])||cl(r[a.b]),cl(r[a.b]),k,Array(sites.length).fill(0)]);p[4][ix.get(num(r[a.s]))]=num(r[k==='q'?a.q:a.v])}}
  const con=new Map(),pct=v=>typeof v==='number'?v:cl(v);
  if(S.contest){h=S.contest.h;const a={s:col(h,/^SITE$/),f:col(h,/CONTEST FLAG/),b:col(h,/^BASIC/),x:col(h,/^CONTEST \+/),q:col(h,/TARGET QTY/),v:col(h,/TARGET VALUE/)};
    for(const r of S.contest.rows){if(!num(r[a.s])||!has(r[a.f]))continue;const f=cl(r[a.f]),k=has(r[a.v])?'v':'q';let p=con.get(f);if(!p)con.set(f,p={f,k,basic:pct(r[a.b]),full:pct(r[a.x]),s:'',e:'',v:Array(sites.length).fill(0)});p.v[ix.get(num(r[a.s]))]=num(r[k==='v'?a.v:a.q])}}
  if(S.sum){h=S.sum.h;const a={f:col(h,/CONTEST FLAG/),b:col(h,/^BASIC/),x:col(h,/^CONTEST \+/),s:col(h,/START/),e:col(h,/END/)};
    for(const r of S.sum.rows){if(!has(r[a.f]))continue;const f=cl(r[a.f]);let m=[...con.values()].find(x=>key(x.f)===key(f));if(!m)con.set(f,m={f,k:'',basic:0,full:0,s:'',e:'',v:[]});m.s=cl(r[a.s]);m.e=cl(r[a.e]);m.basic=pct(r[a.b]);m.full=pct(r[a.x]);
      if(ymd(m.e)&&ymd(m.s)&&ymd(m.e)<ymd(m.s))issues.push(`مسابقة ${f}: تاريخ الانتهاء ${m.e} قبل تاريخ البدء ${m.s} — صحّح الملف`)}}
  let inner={tiers:[],items:[]};if(S.inner){const v=(S.inner.pre[0]||[]).filter(has);for(let i=0;i+1<v.length;i+=2)inner.tiers.push([num(v[i]),cl(v[i+1])]);const a=col(S.inner.h,/SAP CODE/);inner.items=S.inner.rows.filter(r=>has(r[a])).map(r=>cl(r[a]))}
  for(const[k,n]of[['out','Item Out'],['sites','Star Target & Incentive'],['prem','Premium'],['contest','Q4 Contest Target']])if(!S[k])issues.push(`ورقة ${n} غير موجودة في الملف`);
  return{v:1,label:fileName.replace(/\.[^.]+$/,''),src:fileName,at:new Date().toLocaleDateString('en-CA'),flags,items,out,news,sites,prem:[...prem.values()],contest:[...con.values()],inner,issues};
}
self.Importer={parse,key};
})();
