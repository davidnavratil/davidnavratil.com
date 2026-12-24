
import {createAtlasSearch} from './atlas-search.js';
import connections from '../data/atlas-2026-pairs.json';
const app=document.getElementById('atlas'), $=id=>app.querySelector('#'+id);
const articles=JSON.parse($('data-atlas').textContent);
const names={"Rozhodování": "Myšlení a rozhodování", "Společnost": "Společnost", "Ekonomika": "Ekonomika", "Firmy": "Firmy a práce", "AI": "AI", "Obchod": "Světový obchod", "Škola": "Vzdělávání", "Energie": "Energie a suroviny", "Konflikty": "Geopolitika a konflikty", "Zdraví": "Zdraví", "Rodina": "Rodina a demografie", "Bydlení": "Bydlení"};
const topics=[...new Set(articles.flatMap(a=>a.t))];
const byId=new Map(articles.map(a=>[a.n,a]));
const f=['query','first','second','month','access','sort'];
const ids=f.map($);

const esc=s=>String(s).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const routes={"nejistota":{"label":"Rozhodování v nejistotě","tags":"Rozhodování","steps":[87,18,42,109,113,16,36,117,133,130],"notes":["Začal bych u pocitu, že už mám jasno. Jak poznám, jestli jsem našel dost důkazů, nebo jen vysvětlení, které se mi líbí?","Zkuste sami odhadnout, kdo lže. Záleží i na tom, jestli vám algoritmus poradí předtím, než se na člověka podíváte, nebo až potom.","Teď přizvěte deset ekonomů. Kolik nezávislých názorů dostanete, když všichni vycházejí ze stejného předpokladu?","Podobně se může přepočítat investor, který několikrát vydělal na bytech. Kolikrát vlastně prověřil svůj úsudek, když byly po celou dobu levné hypotéky?","Na příkladu z Duny si zkuste najít předpoklad, který jste při předchozím rozhodování vůbec neprověřovali. Pozor, esej prozrazuje děj prvního románu.","Co byste ve firmě udělali jinak, kdyby ten předpoklad přestal platit? Scénáře pomohou odlišit kroky, které snesou odklad, od těch, s nimiž se vyplatí začít dnes.","Dvě investice mohou v základním scénáři vynášet stejně. U které vám zůstane víc možností změnit plán, pokud se svět vydá jinudy?","Pokus nevyšel. Kdo z lidí, kteří na něm pracovali, si může dovolit doporučit jeho ukončení?","U Titaniku i u krizového plánu vlastní firmy bych se ptal, kdo smí zasáhnout, když předpisy plníme a přesto nám hrozí nebezpečí.","Končím u Komenského. Kde měl člověk pověřený rozhodováním v krizi příležitost trénovat odpovědnost, dokud o tolik nešlo?"]},"ai":{"label":"Kdo nakonec vydělá na AI?","tags":"AI","steps":[145,129,111,101,103,105,136],"notes":["Ze sta známých postupů sestavíte 4 950 dvojic. Který pokus byste zaplatili jako první? Tady může AI začít šetřit peníze.","Při výběru dalšího pokusu by se hodily výsledky těch starých. V jedné farmaceutické firmě měli desítky tisíc záznamů a stejně museli hledat lidi, kteří pokusy prováděli.","Dejme tomu, že model v testu uspěl. Na příkladu mimořádně rychlého programu si ověřte, co vlastně test měřil.","Co když jsou návrhy dobré, ale přibývají rychleji, než je lidé dokážou posoudit a využít? Tady se o úspoře rozhoduje ve vedení firmy.","Ani dobře řízená firma sama neurychlí všechno. Jak brzy se rychlejší návrh léku projeví v tom, co dostanete v lékárně?","Teď už můžeme rozdělit výnos mezi dodavatele, investora a zákazníka. U optických sítí, těžby z břidlic a cloudu dopadlo dělení pokaždé jinak.","A co zůstane vám? Zkuste si u vlastní práce pojmenovat, za co vám zákazník zaplatí, až si část dnešní zakázky zvládne udělat sám."]},"geopolitika":{"label":"Jak se geopolitika dostane do české domácnosti?","tags":"Konflikty","steps":[31,44,45,41,48,33,120,94],"notes":["Začněte u pojišťovny. Aby se rejdař rozhodl neposlat loď do Hormuzu, nemusí v průlivu stát jediná fyzická překážka.","Dejme tomu, že lodě zítra proplují. Kdy budou mít v Kataru co naložit? O tom mohou rozhodovat i svářeči, kteří umějí vyrobit výměník na míru.","Při zpracování zemního plynu se získává i helium. Tady se oklikou přes katarskou továrnu dostaneme k výrobě čipů.","Jak se tentýž výpadek může prodražit při nákupu skříně? Sledujte cestu od metanolu přes formaldehyd až k lepidlu, které drží pohromadě dřevotřísku.","Na účtence za naftu je dopad vidět hned. Kolik ze zdražení by zmizelo, kdyby se pumpa vzdala celé marže?","U hypotéky můžete stejný otřes pocítit mnohem později. Vraťte se k březnovým scénářům a sledujte, kudy by se dražší paliva mohla promítnout do úroků.","A co když doprava funguje, ale dodavatel potřebuje vývozní licenci? Z žádostí evropských firem může Peking vyčíst, komu by výpadek dodávek ublížil nejvíc.","Nakonec si vyberte jednu věc, kterou máte doma. U které součástky by trvalo nejdéle najít jiného výrobce, jinou surovinu nebo jinou cestu?"]},"porodnost":{"label":"Proč se rodí méně dětí?","tags":"Rodina","steps":[4,51,52,54,115,146],"notes":["V debatě o dětech obvykle začínáme u páru. Jenže už tím přeskakujeme první otázku. Potkali se ti dva vůbec?","Když už spolu žijí, mohou rodičovství odložit. V prvním dílu demografického speciálu mě zajímá, kolik z odložených porodů se později skutečně dožene.","Nejdřív se vyprázdní část školek. Teprve za mnoho let budou slabší ročníky znát na trhu práce. Proč se náklady tak snadno přehlédnou?","Co tedy může udělat stát? Porovnejte jednorázovou částku při narození dítěte s výdělkem, o který může rodič přijít během několika let.","Do rodinného rozpočtu teď přidejte nájem. Může rozhodnout už o tom, zda se jeden z budoucích rodičů vůbec přestěhuje za lepší prací.","Na závěr se vraťte k českému páru, který už větší byt má. Co potřebuje vědět o školce, práci a splátce hypotéky, aby nemusel čekat další rok?"]},"prosperita":{"label":"Co rozhoduje o prosperitě zemí?","tags":"Ekonomika","steps":[10,97,122,112,106,69,50,99],"notes":["Začněte u parního stroje. Mezi dnem, kdy do země dorazí první exemplář, a chvílí, kdy technologie změní práci většiny firem, mohou uplynout desetiletí.","Jak to vypadá uvnitř jedné firmy? Řidič může při každém sněžení zastavit a otřít sklo. Anebo někdo jednou vymyslí stěrač.","Přeneste tuhle úsporu do tisíců českých podniků. Vynese státu víc důkladnější kontrola účtenek, nebo vyšší produktivita menších firem?","Podnikatel může vydělat i tím, že zařídí, aby na trh nesměl jeho konkurent. Tady stojí za to vrátit se k Adamu Smithovi a k pravidlům, podle kterých se soutěží.","České děti se mohou ve čtení zhoršit a přitom zůstat nad průměrem OECD. Jak bychom do dnešního rozpočtu zapsali cenu firmy, kterou jednou nikdo nezaloží?","Které dítě by tu firmu jednou mohlo založit? Podívejte se, kde na cestě od nadání k výzkumu a podnikání začnou rozhodovat peníze rodičů.","Co by se změnilo, kdyby vyrůstalo v Orlové nebo ve Frýdlantu? V jednom městě se problémy rodin s dluhy, školou a prací mohou sejít na stejné adrese.","Nakonec se vraťte od českých regionů ke světu. Když se lidé dostanou z nejhorší nouze, podle čeho poznají, že se jim v jejich zemi daří lépe?"]}};
const linked={"Rozhodování":"nejistota","AI":"ai","Energie":"geopolitika","Rodina":"porodnost","Ekonomika":"prosperita","Konflikty":"geopolitika","Obchod":"geopolitika","Škola":"prosperita","Bydlení":"porodnost","Firmy":"ai"};
const course=k=>Object.prototype.hasOwnProperty.call(routes,k)?routes[k]:null;
const searchAtlas=createAtlasSearch(articles,routes,names);
let shared=[];
const dv=['ledna','února','března','dubna','května','června','července','srpna','září','října','listopadu','prosince'];
let view='all',limit=12,selected=[],canStore=true;
const storeKey='dn-atlas-2026-v1';
try{selected=JSON.parse(localStorage.getItem(storeKey)||'[]').filter(x=>byId.has(x))}catch(e){canStore=false}
function save(){try{localStorage.setItem(storeKey,JSON.stringify(selected))}catch(e){canStore=false}}
function clear(){$('primary').checked=false;ids.forEach(el=>el.value='');limit=12}
function show(){
  const dest=$('prehled');
  toggleFilters(false);
  $('prehled').focus({preventScroll:true});
  dest.scrollIntoView({block:'start'});
}
function go(mode,one='',two='',month=''){clear();view=mode;$('primary').checked=!!month;$('first').value=one;$('second').value=two;$('month').value=month;displayList();show()}
function choose(t){
 if(t.dataset.pair!==undefined)go('all',t.dataset.pair,t.dataset.other||'',t.dataset.month||'');
 else if(t.dataset.mode)go(t.dataset.mode);
}

function getRows(){
 const [q,a,b,m,access,sort]=ids.map(el=>el.value);
 const matches=searchAtlas(q);
 let list=articles.filter(r=>(!course(view)||course(view).steps.includes(r.n))&&(view!=='ideas'||r.rank)&&(view!=='saved'||selected.includes(r.n))&&(!a||($('primary').checked?r.t[0]===a:r.t.includes(a)))&&(!b||r.t.includes(b))&&(!m||r.m===+m)&&(!access|| (access==='free'?r.free:access==='paid'?!r.free:access==='cz'?r.cz:!!r.series))&&(view!=='shared'||shared.includes(r.n))&&matches(r));
 if(sort==='old')list.sort((l,r)=>l.n-r.n);
 else if(sort==='az')list.sort((l,r)=>l.title.localeCompare(r.title,'cs'));
 else if(!sort&&course(view))list.sort((l,r)=>course(view).steps.indexOf(l.n)-course(view).steps.indexOf(r.n));
 else if(!sort&&view==='ideas')list.sort((l,r)=>l.rank-r.rank);
 else list.sort((l,r)=>r.n-l.n);
 return list;
}
function item(a){
 const marked=selected.includes(a.n), idea=view==='ideas', group=course(view),step=group?group.steps.indexOf(a.n)+1:0;
 const button='<button type="button" class="at-save" data-save="'+a.n+'" aria-pressed="'+marked+'" aria-label="'+(marked?'Odebrat z výběru':'Uložit na později')+' · '+esc(a.title)+'">'+(marked?'✓ Uloženo':'+ Uložit')+'</button>';
 const anchor='<a rel="noopener noreferrer" target="_blank" href="'+esc(a.url)+'">';
 return '<li><div class="at-meta">'+(idea||step?'<b>'+String(step||a.rank).padStart(2,'0')+'</b>':'')+'<time datetime="'+a.date+'">'+Number(a.date.slice(-2))+'. '+dv[a.m-1]+'</time><span>'+(a.free?'Volně':'Předplatné')+'</span></div><div class="at-entry"><h3>'+anchor+esc(idea?a.idea:a.title)+'&nbsp;↗</a></h3><p>'+esc(idea?a.body:group?group.notes[step-1]:a.thesis)+'</p>'+(idea?'<div class="at-kicker">'+anchor+esc(a.title)+'</a>'+(a.other?'<a target="_blank" rel="noopener noreferrer" href="'+esc(byId.get(a.other).url)+'">'+esc(byId.get(a.other).title)+' ↗</a>':'')+'</div>':'')+'<div class="at-kicker">'+a.t.map(t=>'<button type="button" data-pair="'+esc(t)+'">'+esc(names[t])+'</button>').join('')+(a.series?'<span>Cyklus · '+esc(a.series)+'</span>':'')+'</div></div>'+button+'</li>';
}
function render(){
 const first=$('first').value,second=$('second').value, row=getRows(), n=row.length;
 const pick=[first,second].filter(Boolean);
 toggleFilters($('filters').classList.contains('expanded'));
 $('find-top').value=$('query').value;
 $('find-count').textContent='';
 $('share-list').disabled=view==='saved'&&!selected.length;
 if(first && $('mobile-topic').value!==first) mobileConnections(first);
 $('at-title').textContent=course(view)?course(view).label:view==='ideas'?'Původní desítka':view==='saved'?'Uložené články':view==='shared'?'Sdílený výběr':pick.length?pick.map(t=>names[t]).join(' × '):$('query').value?'Výsledky hledání':'Všechny eseje';
 const broad=view==='all' && first==='Rozhodování' && !second;
 const key=view==='all'&&first&&!second?linked[first]:null, route=course(view);
 $('related').hidden=!key&&!route;
 $('to-path').hidden=!key;
 $('to-full').hidden=!route;
 if(key){$('to-path').href='#'+key;$('to-path').textContent='Doporučená četba · '+routes[key].label+' →'}
 if(route){
 const t=route.tags;
 $('to-full').setAttribute('data-pair',t);
 $('to-full').textContent=names[t]+' · všechny články k tématu ('+articles.filter(a=>a.t.includes(t)).length+') →';
 }
 $('saved').textContent='Uložené ('+selected.length+')';
 $('download').hidden=view!=='saved'||!selected.length;
 $('sort').options[0].textContent=course(view)?'Doporučené pořadí':view==='ideas'?'Pořadí výběru':'Výchozí';
 $('primary').disabled=!first;if(!first)$('primary').checked=false;
 app.querySelectorAll('[data-mode]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.mode===view)));
 app.querySelectorAll('.at-net button').forEach(x=>{let v=x.dataset.pair;x.setAttribute('aria-pressed',String(pick.includes(v)));x.classList.toggle('at-off',!!pick.length&&!pick.includes(v)&&!articles.some(r=>r.t.includes(v)&&r.t.includes(pick[0])))});
 app.querySelectorAll('.at-edge').forEach(l=>{let pair=l.dataset.link.split('|');l.classList.toggle('hot',pick.length?pick.every(a=>pair.includes(a)):l.dataset.main==='1')});
 $('count').textContent='Nalezeno '+n+' z '+(route?route.steps.length:view==='ideas'?10:view==='saved'?selected.length:view==='shared'?shared.length:articles.length);
 $('hint').textContent=route?'Čísla u článků označují doporučené pořadí četby.':view==='saved'?(canStore?'Výběr se ukládá jen v tomto prohlížeči.':'Výběr zůstane jen do zavření stránky. Stáhněte si ho jako soubor.'):view==='ideas'?'Z těchto deseti myšlenek vznikla kratší bilance roku. Titulek otevře původní esej.':broad?'Jak hodnotíme důkazy, co nám připadá fér a čemu věnujeme pozornost.':'Přístup v archivu k 22. prosinci. Celé texty se otevírají na Substacku.';
 $('items').innerHTML=row.slice(0,limit).map(item).join('');
 $('empty').hidden=!!n;
 $('empty').textContent=view==='saved'&&!selected.length?'U eseje stiskněte „+ Uložit“. Potom ji tu najdete.':'Této kombinaci nic neodpovídá. Zkuste zrušit některý filtr.';
 $('more').hidden=n<=limit;
 $('more').textContent='Zobrazit další ('+Math.max(0,n-limit)+')';
}
app.addEventListener('click',e=>{
 let target=e.target.closest('button');if(!target)return;
 if(target.dataset.save){
  const n=+target.dataset.save;
  selected=selected.includes(n)?selected.filter(x=>x!==n):[...selected,n];save();render();
  const btn=app.querySelector('[data-save="'+n+'"]');if(btn){btn.focus({preventScroll:true})}else{$('saved').focus({preventScroll:true})}
 }else if(target.dataset.export){
   const group=course(target.dataset.export);if(!group)return;
   const md='# '+group.label+'\n\n'+group.steps.map((n,i)=>{const a=byId.get(n);
    return (i+1)+'. ['+a.title.replaceAll('[','\\[').replaceAll(']','\\]')+']('+a.url+') · '+(a.free?'Volně':'Předplatné')+'\n\n   '+group.notes[i]}).join('\n\n');
   const u=URL.createObjectURL(new Blob([md],{type:'text/markdown;charset=utf-8'}));let link=document.createElement('a');link.href=u;link.download='Atlas-2026-'+target.dataset.export+'.md';link.click();setTimeout(()=>URL.revokeObjectURL(u),1200)
 }else if(target.id==='more'){const old=limit;limit+=12;render();$('items').children[old]?.querySelector('h3 a')?.focus({preventScroll:true})}
 else if(target.id==='reset')go('all');
 else if(target.id==='download'){
   const md='# Atlas myšlenek 2026\n\n'+selected.map(n=>byId.get(n)).map(a=>'* ['+a.title.replaceAll('[','\\[').replaceAll(']','\\]')+']('+a.url+')\n  '+a.thesis).join('\n\n');
   const u=URL.createObjectURL(new Blob([md],{type:'text/markdown;charset=utf-8'}));let link=document.createElement('a');link.href=u;link.download='Muj-vyber-2026.md';link.click();setTimeout(()=>URL.revokeObjectURL(u),1200)
 } else choose(target);
});
function openCourse(id){
 if(!course(id))return;
 const box=$(id);box.open=true;
 box.querySelector('summary').focus({preventScroll:true});box.scrollIntoView({block:'start'});
}
// Jedna adresa pro každou kombinaci filtrů. Samotné záložky patří čtenáři:
// jejich seznam se do odkazu dostane jen po výslovném zkopírování.
const fields = ['q','tema','dalsi','mesic','pristup','razeni'];
function listHash(forSharing=false) {
  const params=new URLSearchParams();
  if (view==='saved' && !forSharing) return '#ulozene';
  if (view==='shared' || view==='saved') params.set('clanky',(view==='shared'?shared:selected).join(','));
  else if (view!=='all') params.set('vyber',view);
  ids.forEach((input,i)=>{ if(input.value) params.set(fields[i],input.value) });
  if ($('primary').checked) params.set('hlavni','1');
  const search=params.toString();
  return search==='vyber=ideas' ? '#desitka' : search ? '#vyber?'+search : '#prehled';
}
function setHash(hash,replace=false) {
  if(location.hash!==hash) history[replace?'replaceState':'pushState'](null,'',hash);
}
function displayList(replace=false) {
  render();
  setHash(listHash(),replace);
}
function readList(hash) {
  clear();
  const params=new URLSearchParams(hash.split('?')[1]||'');
  const mode=params.get('vyber');
  shared=[...new Set((params.get('clanky')||'').split(',').map(Number).filter(n=>byId.has(n)))];
  view=hash==='#ulozene'?'saved':shared.length?'shared':hash==='#desitka'||mode==='ideas'?'ideas':course(mode)?mode:'all';
  ids.forEach((el,i)=>{
    const val=(params.get(fields[i])||'').slice(0,160);
    el.value=i===0||Array.from(el.options).some(opt=>opt.value===val)?val:'';
  });
  sanitizeTopics();
  $('primary').checked=!!$('first').value && params.get('hlavni')==='1';
  render();
  show();
}
function toggleFilters(open){
  $('filters').classList.toggle('expanded',open);
  $('toggle-filters').setAttribute('aria-expanded',String(open));
  const n=['first','second','month','access'].filter(key=>$(key).value).length;
  $('toggle-filters').textContent=open?'Skrýt filtry':n?'Filtry ('+n+')':'Další filtry';
}
$('toggle-filters').addEventListener('click',()=>toggleFilters(!$('filters').classList.contains('expanded')));
function sanitizeTopics(){
  if(!$('first').value && $('second').value){$('first').value=$('second').value;$('second').value=''}
  if($('first').value===$('second').value)$('second').value='';
}
let shareTimer;
async function copyLink(hash){
  const url=new URL(location.pathname,location.origin);
  url.hash=hash;
  try {
    await navigator.clipboard.writeText(url.href);
    $('share-status').textContent='Odkaz zkopírován';
    clearTimeout(shareTimer);
    shareTimer=setTimeout(()=>{$('share-status').textContent=''},2600);
  } catch {
    window.prompt('Zkopírujte si odkaz',url.href);
  }
}
$('share-list').addEventListener('click',()=>copyLink(listHash(true)));
app.querySelectorAll('.at-courses details').forEach(box=>{
  const button=document.createElement('button');
  button.type='button';
  button.textContent='Kopírovat odkaz na výběr';
  button.addEventListener('click',()=>copyLink('#'+box.id));
  box.querySelector('.at-actions').append(button);
});
$('find-top').addEventListener('input',()=>{
  const text=$('find-top').value.trim();
  const count=articles.filter(searchAtlas(text)).length;
  $('find-count').textContent=!text?'':count?'Nalezeno '+count+' ze 146':'Zkuste jiný výraz nebo vyberte téma na mapě.';
});
$('find-form').addEventListener('submit',e=>{
  e.preventDefault();
  clear();
  view='all';
  $('query').value=$('find-top').value.trim();
  displayList();
  show();
});
function onFilters(){
  sanitizeTopics();
  limit=12;
  displayList(location.hash.startsWith('#vyber?') || location.hash==='#prehled');
}
$('primary').addEventListener('change',onFilters);
ids.forEach(el=>el.addEventListener(el.id==='query'?'input':'change',onFilters));

// Přepínání mezi sítí témat a sousedy jednoho zvoleného tématu na telefonu.
const figure=app.querySelector('.at-fig');
function mobileMode(links){
  figure.toggleAttribute('data-show-links',links);
  $('mobile-edges').hidden=!links;
  $('mobile-legend').textContent=links?'Číslo u spojnice udává počet společných esejů. Klepnutím na řádek si je otevřete. ':'Každý článek má dvě témata. Čísla udávají počet esejů k tématu. ';
  $('tab-links').setAttribute('aria-pressed',String(links));
  $('tab-topics').setAttribute('aria-pressed',String(!links));
}
function mobileConnections(first){
  const list=articles.filter(a=>a.t.includes(first));
  const neighbors=topics.filter(t=>t!==first).map(t=>[t,list.filter(a=>a.t.includes(t)).length])
    .filter(([,n])=>n).sort((a,b)=>b[1]-a[1]||names[a[0]].localeCompare(names[b[0]],'cs'));
  $('mobile-topic').value=first;
  $('branches').replaceChildren(...neighbors.map(([t,n])=>{
    const button=document.createElement('button');
    button.type='button';
    button.dataset.pair=first;
    button.dataset.other=t;
    button.setAttribute('aria-label',names[first]+' a '+names[t]+', společných článků '+n);
    button.style.setProperty('--bar',100*n/neighbors[0][1]+'%');
    button.style.setProperty('--line',Math.min(7,1+n*.5)+'px');
    button.innerHTML='<span>'+esc(names[t])+'</span><b>'+n+'</b>';
    return button;
  }));
  $('all-related').dataset.pair=first;
  $('all-related').textContent='Všechny články k tématu ('+list.length+') →';
}
for(const [id,title] of Object.entries(names)) $('mobile-topic').add(new Option(title,id));
$('mobile-topic').addEventListener('change',e=>mobileConnections(e.target.value));
$('tab-links').addEventListener('click',()=>mobileMode(true));
$('tab-topics').addEventListener('click',()=>mobileMode(false));
mobileMode(true);
mobileConnections('Rozhodování');

// Dvojice jsou redakční výběr. Losování projde všech dvanáct bez opakování.
let currentPair, returnTo, available=connections.slice();
function showPair(entry,replace=false) {
  currentPair=entry;
  available=available.filter(x=>x!==entry);
  $('pair-title').textContent=entry.title;
  $('pair-why').textContent=entry.text;
  $('pair-number').textContent=String(connections.indexOf(entry)+1).padStart(2,'0')+' / '+connections.length;
  $('two-essays').innerHTML=entry.pair.map((id,i)=>{
    const a=byId.get(id);
    return '<li><b>0'+(i+1)+'</b><a href="'+esc(a.url)+'" target="_blank" rel="noopener noreferrer">'+esc(a.title)+' ↗</a><small>'+Number(a.date.slice(-2))+'. '+dv[a.m-1]+' · '+(a.free?'Volně':'Předplatné')+'</small></li>';
  }).join('');
  $('objev').hidden=false;
  setHash('#dvojice-'+entry.id,replace);
  $('pair-title').focus({preventScroll:true});
  $('objev').scrollIntoView({block:'start'});
}
function newPair(replace=false){
  if(!available.length){
    available=connections.slice();
    const others=available.filter(x=>x!==currentPair);
    return showPair(others[Math.floor(Math.random()*others.length)],replace);
  }
  showPair(available[Math.floor(Math.random()*available.length)],replace);
}
$('surprise').addEventListener('click',()=>{returnTo=$('surprise');newPair()});
app.querySelectorAll('[data-example]').forEach(button=>button.addEventListener('click',()=>{
  returnTo=button;
  showPair(connections.find(entry=>entry.id===button.dataset.example));
}));
$('next-pair').addEventListener('click',()=>newPair());
$('share-pair').addEventListener('click',()=>copyLink('#dvojice-'+currentPair.id));
$('close-pair').addEventListener('click',()=>{
  $('objev').hidden=true;
  history.replaceState(null,'',location.pathname+location.search);
  (returnTo||$('surprise')).focus({preventScroll:true});
  app.querySelector('.at-top').scrollIntoView({block:'start'});
});
function restore(){
  const hash=location.hash;
  if(hash==='#prekvapte-me')return newPair(true);
  const entry=connections.find(x=>'#dvojice-'+x.id===hash);
  if(entry)return showPair(entry,true);
  $('objev').hidden=true;
  if(['#desitka','#ulozene','#prehled'].includes(hash)||hash.startsWith('#vyber?')) return readList(hash);
  if(course(hash.slice(1)))return openCourse(hash.slice(1));
  if(!hash){clear();view='all';render()}
}
window.addEventListener('hashchange',restore);
app.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');
  if(a && a.hash===location.hash)openCourse(a.hash.slice(1));
});
render();
// Při prvním otevření z newsletteru se po načtení písma mění výška nadpisů.
const initialHash=location.hash;
if(initialHash){
  const align=()=>{if(location.hash===initialHash)restore()};
  if(document.fonts) document.fonts.ready.then(align);
  else align();
}
