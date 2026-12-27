const $=id=>document.getElementById(id);
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
let undo=[],last='fix';
const msg=t=>$('msg').textContent=t;
const count=()=>$('count').textContent=`${$('text').value.length} / 5000 Zeichen`;
function setText(v){undo.push($('text').value);$('text').value=v.slice(0,5000);count()}

for(const [id,d] of [['key',''],['model','gemini-flash-latest'],['size','17px'],['occ','Arbeit'],['style','professionell'],['num','3']]){
  $(id).value=get(id,d);
  $(id).onchange=()=>{put(id,$(id).value.trim());document.documentElement.style.setProperty('--s',$('size').value)};
}
document.documentElement.style.setProperty('--s',$('size').value);

async function ask(prompt){
  const main=$('model').value.trim();
  let err;
  for(const [i,m] of [main,main,'gemini-flash-lite-latest'].entries()){
    if(i){msg('KI ist überlastet, neuer Versuch …');await new Promise(r=>setTimeout(r,i*2000))}
    const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent`,{
      method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':$('key').value.trim()},
      body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{responseMimeType:'application/json'}})});
    const d=await r.json();
    if(r.ok)return JSON.parse(d.candidates[0].content.parts[0].text);
    err=Error(d.error?.message||r.status);
    if(![429,500,503].includes(r.status))break;
  }
  throw err;
}

async function run(mode){
  const text=$('text').value.trim();
  if(!text)return msg('Bitte zuerst einen Text eingeben.');
  if(!$('key').value.trim()){$('nav').hidden=false;return msg('Bitte oben im Menü den API-Schlüssel eintragen.')}
  last=mode;
  const n=+$('num').value,occ=$('occ').value,info=$('info').value.trim();
  const task=mode==='fix'
    ?'Korrigiere Rechtschreibung, Grammatik und Zeichensetzung. Die erste Variante ändert nur Fehler; weitere Varianten dürfen leicht anders formulieren.'
    :`Schreibe den Text ${$('style').value} um und korrigiere alle Fehler.`;
  const tone={Arbeit:'sachlich, für berufliche Nachrichten',Facebook:'natürlich, für einen Facebook-Beitrag',TikTok:'kurz und locker, für TikTok',Privat:'persönliche Nachricht'}[occ];
  $('fix').disabled=$('rew').disabled=true;msg('Einen Moment …');$('out').replaceChildren();
  try{
    const list=await ask(`${task}\nAnlass: ${tone}. Behalte Sinn und Sprache bei, erfinde nichts dazu.\n${info?'Hintergrund (nicht in den Text übernehmen): '+info+'\n':''}Antworte nur als JSON-Array mit genau ${n} Zeichenketten.\nText:\n"""${text}"""`);
    list.forEach(v=>card(v,text));
    put('hist',[list[0],...get('hist',[])].slice(0,20));history_();msg('');
  }catch(e){msg('Das hat nicht geklappt: '+e.message)}
  $('fix').disabled=$('rew').disabled=false;
}

function btn(label,fn){const b=document.createElement('button');b.textContent=label;b.onclick=fn;return b}
const copy=v=>navigator.clipboard.writeText(v).then(()=>msg('Kopiert.'),()=>msg('Kopieren nicht möglich.'));
function card(v,orig){
  const c=document.createElement('div'),p=document.createElement('p'),r=document.createElement('div'),e=document.createElement('p');
  c.className='card';r.className='row';p.textContent=v;
  r.append(btn('Kopieren',()=>copy(v)),btn('Teilen',()=>navigator.share?navigator.share({text:v}).catch(()=>{}):copy(v)),btn('Übernehmen',()=>setText(v)));
  const why=btn('Was wurde geändert?',async()=>{
    why.disabled=true;e.textContent='…';
    try{e.textContent=(await ask(`Erkläre kurz und einfach auf Deutsch die Änderungen. Antworte als JSON {"e":"..."}.\nVorher: """${orig}"""\nNachher: """${v}"""`)).e}
    catch(x){e.textContent='Fehler: '+x.message;why.disabled=false}
  });
  c.append(p,r,why,e);$('out').append(c);
}
function history_(){$('hist').replaceChildren(...get('hist',[]).map(v=>{const p=document.createElement('p');p.textContent=v;p.onclick=()=>{setText(v);$('nav').hidden=true};return p}))}

$('menu').onclick=()=>$('nav').hidden=!$('nav').hidden;
$('clearHist').onclick=()=>{put('hist',[]);history_()};
$('text').oninput=count;
$('fix').onclick=()=>run('fix');$('rew').onclick=()=>run('rew');
$('del').onclick=()=>{setText('');$('out').replaceChildren();msg('')};
$('undo').onclick=()=>{if(undo.length){$('text').value=undo.pop();count()}};
$('paste').onclick=async()=>{try{setText($('text').value+await navigator.clipboard.readText())}catch{msg('Bitte lange ins Textfeld drücken und Einfügen wählen.')}};
$('mic').onclick=()=>{
  const S=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!S)return msg('Sprechen geht in diesem Browser nicht.');
  const s=new S();s.lang='de-DE';
  s.onresult=e=>setText(($('text').value+' '+e.results[0][0].transcript).trim());
  s.onerror=()=>msg('Mikrofon nicht verfügbar.');s.onend=()=>$('mic').textContent='🎤 Sprechen';
  $('mic').textContent='🎙️ Ich höre …';s.start();
};
const shared=new URLSearchParams(location.search).get('text');
if(shared){$('text').value=shared.slice(0,5000);window.history.replaceState(null,'',location.pathname)}
count();history_();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
