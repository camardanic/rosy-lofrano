/* PROTOTIPO: tutto vive nella memoria della pagina. Non salva, non invia e non contatta nessun servizio.
   Nella versione vera S arriva dal database e il link lo crea Google Calendar. */
const q=(s,r=document)=>r.querySelector(s),finestra=q('#finestra'),vista=q('#vista'),avvisoBox=q('#avviso');
const e=t=>String(t??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const fra=(n,da=new Date())=>{const d=new Date(da);d.setHours(12,0,0,0);d.setDate(d.getDate()+n);return d};
const lunedi=d=>fra(-((d.getDay()+6)%7),d);
const giorno=(s,o={weekday:'long',day:'numeric',month:'long'})=>new Date(s+'T12:00').toLocaleDateString('it-IT',o);
const ORE=['09:00','10:00','11:00','12:00','14:00','15:00','16:00','17:00','18:00','19:00'];
const STATI={fissato:'Fissato',svolto:'Svolto',annullato:'Annullato',assente:'Non presentato'};
let ultimo=100;const id=()=>++ultimo;
// indirizzo finto: ".example" non porta mai a una stanza vera
const link=()=>{const l=n=>Array.from({length:n},()=>'abcdefghijkmnopqrstuvwxyz'[Math.random()*25|0]).join('');return `https://meet.example/${l(3)}-${l(4)}-${l(3)}`};
const lavorativo=n=>{const d=fra(n);return iso(d.getDay()===0?fra(1,d):d)};

const S={persone:[
  {id:1,nome:'Marta Esempio',email:'marta@example.com',come:'WhatsApp',tel:'000 000 0001'},
  {id:2,nome:'Luca Prova',email:'luca@example.com',come:'Email'},
  {id:3,nome:'Giulia Inventata',email:'giulia@example.com',come:'Email'},
  {id:4,nome:'Paolo Finto',email:'paolo@example.com',come:'Email'},
  {id:5,nome:'Sara Campione',email:'sara@example.com',come:'WhatsApp',tel:'000 000 0002'},
  {id:6,nome:'Andrea Modello',email:'andrea@example.com',come:'Email'}],
 richieste:[
  {id:11,p:1,fonte:'Modulo',quando:'Sera',arrivo:iso(fra(0)),stato:'nuova'},
  {id:12,p:2,fonte:'Email',quando:'',arrivo:iso(fra(-1)),stato:'nuova'},
  {id:13,p:3,fonte:'Modulo',quando:'Mattina',arrivo:iso(fra(-3)),stato:'risposto'}],
 app:[]};
const metti=(p,data,ora,stato='fissato',inviato=true)=>{if(!S.app.some(a=>a.data===data&&a.ora===ora&&a.stato!=='annullato'))S.app.push({id:id(),p,data,ora,stato,inviato,link:link()})};
metti(4,lavorativo(-15),'15:00','svolto');metti(4,lavorativo(-8),'15:00','svolto');metti(5,lavorativo(-7),'18:00','assente');metti(6,lavorativo(-9),'10:00','svolto');
metti(4,lavorativo(0),'19:00');metti(5,lavorativo(1),'18:00','fissato',false);metti(6,lavorativo(2),'10:00');metti(4,lavorativo(7),'15:00');

let sezione='oggi',settimana=lunedi(new Date()),scelto=iso(new Date()),filtro='da',cerca='';
if(new Date().getDay()===0){settimana=fra(1);scelto=iso(settimana)}
const persona=i=>S.persone.find(p=>p.id===i),passato=(d,o)=>new Date(`${d}T${o}`)<new Date();
const occupato=(d,o,tranne)=>S.app.find(a=>a.data===d&&a.ora===o&&a.stato!=='annullato'&&a.id!==tranne);
const ordina=l=>[...l].sort((a,b)=>(a.data+a.ora).localeCompare(b.data+b.ora));
const aperte=()=>S.richieste.filter(r=>r.stato==='nuova'||r.stato==='risposto');
const prossimi=()=>ordina(S.app.filter(a=>a.stato==='fissato'&&a.data>=iso(new Date())));

const rigaRichiesta=r=>{const p=persona(r.p);return `<li><div class="riga"><h3>${e(p.nome)}</h3><span class="tag ${r.fonte==='Email'?'email':''}">${e(r.fonte)}</span>${r.stato==='risposto'?'<span class="tag grigio">Hai risposto</span>':r.stato==='nuova'?'':`<span class="tag grigio">${r.stato==='fissata'?'Appuntamento fissato':'Archiviata'}</span>`}</div>
<p class="min">Arrivata ${r.arrivo===iso(new Date())?'oggi':giorno(r.arrivo,{day:'numeric',month:'long'})}. Preferisce ${e(p.come)}${r.quando?`, ${e(r.quando.toLowerCase())}`:''}.</p>
<div class="azioni">${r.stato==='nuova'||r.stato==='risposto'?`<button class="btn" data-fai="fissa" data-id="${r.id}">Fissa appuntamento</button><button class="btn lieve" data-fai="rispondi" data-id="${r.id}">Rispondi</button><button class="btn lieve" data-fai="archivia" data-id="${r.id}">Archivia</button>`:r.stato==='archiviata'?`<button class="btn lieve" data-fai="riapri" data-id="${r.id}">Riapri</button>`:''}</div></li>`};
const rigaApp=a=>`<li><div class="riga"><span class="ora">${a.ora}</span><h3>${e(persona(a.p).nome)}</h3>${a.inviato?'':'<span class="tag">Link da mandare</span>'}</div><p class="min">${giorno(a.data)}</p><div class="azioni"><button class="btn ${a.inviato?'lieve':''}" data-fai="messaggio" data-id="${a.id}">Messaggio e link</button><button class="btn lieve" data-fai="apri" data-id="${a.id}">Apri</button></div></li>`;

const VISTE={
 oggi(){const o=iso(new Date()),pr=prossimi(),og=pr.filter(a=>a.data===o),dopo=pr.filter(a=>a.data>o).slice(0,4),ri=aperte().filter(r=>r.stato==='nuova');
  return `<div class="testa"><h1>Ciao Rosy, oggi è ${giorno(o,{weekday:'long',day:'numeric',month:'long'})}</h1></div><div class="due"><section><h2>Incontri di oggi</h2>${og.length?`<ul class="elenco">${og.map(rigaApp).join('')}</ul>`:'<p class="vuoto">Oggi non hai incontri.</p>'}<h2 style="margin-top:36px">Prossimi</h2>${dopo.length?`<ul class="elenco">${dopo.map(rigaApp).join('')}</ul>`:'<p class="vuoto">Nessun altro incontro fissato.</p>'}</section><section><h2>Richieste nuove</h2>${ri.length?`<ul class="elenco">${ri.map(rigaRichiesta).join('')}</ul>`:'<p class="vuoto">Hai risposto a tutti.</p>'}</section></div>`},
 richieste(){const l=filtro==='da'?aperte():S.richieste.filter(r=>!aperte().includes(r));
  return `<div class="testa"><h1>Richieste</h1><button class="btn" data-fai="nuova-richiesta">Aggiungi richiesta</button></div><div class="azioni" style="margin:0 0 20px" role="group" aria-label="Quali richieste"><button class="btn ${filtro==='da'?'':'lieve'}" aria-pressed="${filtro==='da'}" data-fai="filtro" data-id="da">Da gestire</button><button class="btn ${filtro==='fatte'?'':'lieve'}" aria-pressed="${filtro==='fatte'}" data-fai="filtro" data-id="fatte">Gestite</button></div>${l.length?`<ul class="elenco">${l.map(rigaRichiesta).join('')}</ul>`:`<p class="vuoto">${filtro==='da'?'Nessuna richiesta da gestire.':'Qui trovi le richieste archiviate o con un appuntamento.'}</p>`}`},
 agenda(){const G=Array.from({length:6},(_,i)=>iso(fra(i,settimana))),o=iso(new Date());if(!G.includes(scelto))scelto=G.includes(o)?o:G[0];
  return `<div class="testa"><h1>${giorno(G[0],{day:'numeric',month:'long'})} – ${giorno(G[5],{day:'numeric',month:'long'})}</h1><div class="sett"><button class="btn lieve" data-fai="sett" data-id="-7" aria-label="Settimana precedente">←</button><button class="btn lieve" data-fai="sett" data-id="0">Oggi</button><button class="btn lieve" data-fai="sett" data-id="7" aria-label="Settimana successiva">→</button></div></div>
<div class="giorni" role="group" aria-label="Giorno">${G.map(g=>`<button type="button" aria-pressed="${g===scelto}" aria-label="${giorno(g)}" data-fai="giorno" data-id="${g}">${giorno(g,{weekday:'short'})}<b>${+g.slice(8)}</b></button>`).join('')}</div>
<div class="griglia">${G.map(g=>`<section class="g ${g===o?'oggi':''} ${g===scelto?'scelto':''}"><h3>${giorno(g,{weekday:'long'})} <b>${+g.slice(8)}</b></h3><ul>${ORE.map(h=>{const a=occupato(g,h);return `<li>${a?`<button class="sl preso ${a.stato==='fissato'?'':'fatto'}" data-fai="apri" data-id="${a.id}">${h}<small>${e(persona(a.p).nome)}${a.stato==='fissato'?'':`, ${STATI[a.stato].toLowerCase()}`}</small></button>`:passato(g,h)?`<button class="sl" disabled>${h}</button>`:`<button class="sl" data-fai="libero" data-id="${g} ${h}" aria-label="Fissa ${giorno(g)} alle ${h}">${h} +</button>`}</li>`}).join('')}</ul></section>`).join('')}</div>`},
 pazienti(){return `<div class="testa"><h1>Pazienti</h1></div><div class="c cerca"><label for="cerca">Cerca per nome</label><input id="cerca" type="search" autocomplete="off" value="${e(cerca)}"></div><div id="lista" style="margin-top:22px">${listaPazienti()}</div>`}
};
function listaPazienti(){const l=S.persone.filter(p=>S.app.some(a=>a.p===p.id)&&p.nome.toLowerCase().includes(cerca.toLowerCase().trim())).sort((a,b)=>a.nome.localeCompare(b.nome));
 return l.length?`<ul class="elenco">${l.map(p=>{const A=ordina(S.app.filter(a=>a.p===p.id)),f=A.filter(a=>a.stato==='svolto').length,n=A.find(a=>a.stato==='fissato'&&!passato(a.data,a.ora));return `<li><div class="riga"><h3>${e(p.nome)}</h3></div><p class="min">${f===1?'1 incontro svolto':`${f} incontri svolti`}. ${n?`Prossimo: ${giorno(n.data)} alle ${n.ora}.`:'Nessun incontro in programma.'}</p><div class="azioni"><button class="btn lieve" data-fai="scheda" data-id="${p.id}">Apri storico</button></div></li>`}).join('')}</ul>`:'<p class="vuoto">Nessun paziente con questo nome.</p>'}
function mostra(fuoco){vista.innerHTML=VISTE[sezione]();q('#n-richieste').textContent=aperte().filter(r=>r.stato==='nuova').length||'';document.querySelectorAll('nav button').forEach(b=>b.dataset.vai===sezione?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));if(fuoco){scrollTo(0,0);vista.focus()}}
let timer;function avvisa(t,annulla){clearTimeout(timer);avvisoBox.innerHTML=`<p>${e(t)}${annulla?'<button type="button">Annulla</button>':''}</p>`;if(annulla)q('button',avvisoBox).onclick=()=>{annulla();avvisoBox.innerHTML='';mostra()};timer=setTimeout(()=>avvisoBox.innerHTML='',annulla?9000:5000)}
function apri(titolo,html){finestra.innerHTML=`<h2 id="titolo-finestra">${e(titolo)}</h2>${html}`;if(!finestra.open)finestra.showModal()}
const chiudi=()=>finestra.close(),CHIUDI='<button type="button" class="btn lieve" data-fai="chiudi">Chiudi</button>';

function finestraFissa({p,data,ora,richiesta,sposta}){
 const d0=data||iso(fra(new Date().getDay()===6?2:1));
 apri(sposta?'Sposta incontro':'Fissa appuntamento',`<form id="f">${p?`<p>Con <b>${e(persona(p).nome)}</b></p>`:`<div class="c"><label for="chi">Con chi</label><select id="chi" name="chi" required><option value="">Scegli</option>${[...S.persone].sort((a,b)=>a.nome.localeCompare(b.nome)).map(x=>`<option value="${x.id}">${e(x.nome)}</option>`).join('')}</select></div>`}
 <div class="coppia"><div class="c"><label for="data">Giorno</label><input id="data" name="data" type="date" required min="${iso(new Date())}" value="${d0}"></div><div class="c"><label for="ora">Ora</label><select id="ora" name="ora" required></select></div></div><p class="err" role="alert"></p><p class="min">${sposta?'Il link resta lo stesso.':'Il link della videochiamata si crea da solo.'}</p><div class="azioni"><button class="btn">${sposta?'Sposta':'Fissa'}</button>${CHIUDI}</div></form>`);
 const f=q('#f'),err=q('.err',f),ore=()=>{const g=f.data.value,l=g?ORE.filter(h=>!passato(g,h)&&!occupato(g,h,sposta?.id)):[];f.ora.innerHTML=l.map(h=>`<option ${h===ora?'selected':''}>${h}</option>`).join('');err.textContent=!g?'':new Date(g+'T12:00').getDay()===0?'La domenica non è in agenda: scegli un altro giorno.':l.length?'':'Quel giorno non ci sono orari liberi.'};
 f.data.onchange=ore;ore();
 f.onsubmit=ev=>{ev.preventDefault();const g=f.data.value,h=f.ora.value;if(err.textContent||!h)return;if(occupato(g,h,sposta?.id)||passato(g,h)){ore();return}
  let a=sposta;if(a)Object.assign(a,{data:g,ora:h,inviato:false});else{a={id:id(),p:p||+f.chi.value,data:g,ora:h,stato:'fissato',inviato:false,link:link()};S.app.push(a);const r=richiesta||aperte().find(x=>x.p===a.p);if(r)r.stato='fissata'}
  settimana=lunedi(new Date(g+'T12:00'));scelto=g;mostra();finestraMessaggio(a,sposta)}
}
function finestraMessaggio(a,spostato){const p=persona(a.p),n=p.nome.split(' ')[0];
 testo(`${spostato?'Spostato':'Messaggio'} per ${n}`,`Ciao ${n},\n${spostato?'il nostro incontro è spostato a':'ti confermo il nostro incontro di'} ${giorno(a.data)} alle ${a.ora}.\n\nCi vediamo qui:\n${a.link}\n\nSe hai bisogno di cambiare orario, rispondi a questo messaggio.\nRosy`,p,()=>{a.inviato=true})}
function testo(titolo,t,p,fatto){apri(titolo,`<p class="min" style="margin-bottom:12px">Preferisce ${e(p.come)}: ${e(p.come==='WhatsApp'?p.tel:p.email)}</p><div class="c"><label for="t">Testo, puoi cambiarlo</label><textarea id="t"></textarea></div><div class="azioni"><button class="btn" id="copia">Copia messaggio</button>${CHIUDI}</div>`);
 const area=q('#t');area.value=t;q('#copia').onclick=async()=>{try{await navigator.clipboard.writeText(area.value)}catch{area.focus();area.select();if(!document.execCommand('copy')){avvisa('Testo selezionato: copialo tu.');return}}fatto();chiudi();mostra();avvisa('Messaggio copiato. Incollalo e mandalo tu.')}}
function finestraApp(a){const p=persona(a.p),f=passato(a.data,a.ora);
 apri(p.nome,`<p><b>${giorno(a.data)} alle ${a.ora}</b></p><p class="min">${STATI[a.stato]}. Link di esempio: ${e(a.link)}</p><div class="azioni">${a.stato==='fissato'?`<button class="btn" data-fai="messaggio" data-id="${a.id}">Messaggio e link</button>${f?'':`<button class="btn lieve" data-fai="sposta" data-id="${a.id}">Sposta</button>`}<button class="btn lieve" data-fai="stato" data-id="${a.id} svolto">Segna svolto</button><button class="btn lieve" data-fai="stato" data-id="${a.id} assente">Non presentato</button><button class="btn lieve" data-fai="stato" data-id="${a.id} annullato">Annulla incontro</button>`:`<button class="btn lieve" data-fai="scheda" data-id="${p.id}">Apri storico</button>`}${CHIUDI}</div>`)}

const FAI={
 chiudi,
 filtro:i=>{filtro=i;mostra()},giorno:i=>{scelto=i;mostra()},
 sett:i=>{settimana=+i?fra(+i,settimana):lunedi(new Date().getDay()===0?fra(1):new Date());scelto=iso(+i?settimana:new Date());mostra()},
 archivia:i=>{const r=S.richieste.find(x=>x.id==i),prima=r.stato;r.stato='archiviata';mostra();avvisa('Richiesta archiviata.',()=>r.stato=prima)},
 riapri:i=>{S.richieste.find(x=>x.id==i).stato='nuova';mostra();avvisa('La richiesta è di nuovo da gestire.')},
 rispondi:i=>{const r=S.richieste.find(x=>x.id==i),p=persona(r.p),n=p.nome.split(' ')[0];testo(`Rispondi a ${n}`,`Ciao ${n},\ngrazie per avermi scritto. Quando ti andrebbe bene sentirci?\n\nPuoi propormi due o tre orari${r.quando?`, anche di ${r.quando.toLowerCase()}`:''}.\nRosy`,p,()=>{if(r.stato==='nuova')r.stato='risposto'})},
 fissa:i=>{const r=S.richieste.find(x=>x.id==i);finestraFissa({p:r.p,richiesta:r})},
 libero:i=>{const [data,ora]=i.split(' ');finestraFissa({data,ora})},
 apri:i=>finestraApp(S.app.find(a=>a.id==i)),messaggio:i=>finestraMessaggio(S.app.find(a=>a.id==i)),
 sposta:i=>{const a=S.app.find(x=>x.id==i);finestraFissa({p:a.p,data:a.data,ora:a.ora,sposta:a})},
 stato:i=>{const [n,s]=i.split(' '),a=S.app.find(x=>x.id==n),prima=a.stato;a.stato=s;chiudi();mostra();avvisa(`Incontro: ${STATI[s].toLowerCase()}.`,()=>a.stato=prima)},
 scheda:i=>{const p=persona(+i),A=ordina(S.app.filter(a=>a.p===p.id)).reverse();apri(p.nome,`<p>${e(p.email)}${p.tel?`<br>${e(p.tel)}`:''}</p><p class="min">Preferisce ${e(p.come)}.</p><h3 style="margin-top:18px">Storico degli incontri</h3><ul class="storia">${A.map(a=>`<li><span>${giorno(a.data,{day:'numeric',month:'long',year:'numeric'})}, ${a.ora}</span><span class="min">${STATI[a.stato]}</span></li>`).join('')}</ul><p class="min">Qui non si scrivono note cliniche.</p><div class="azioni"><button class="btn" data-fai="nuovo-app" data-id="${p.id}">Fissa appuntamento</button>${CHIUDI}</div>`)},
 'nuovo-app':i=>finestraFissa({p:+i}),
 'nuova-richiesta'(){apri('Aggiungi richiesta',`<form id="f"><div class="c"><label for="nome">Nome (inventato)</label><input id="nome" name="nome" required maxlength="60" autocomplete="off"></div><div class="c"><label for="email">Email (inventata)</label><input id="email" name="email" type="email" required maxlength="120" autocomplete="off" placeholder="nome@example.com"></div><div class="c"><label for="quando">Quando preferisce</label><select id="quando" name="quando"><option value="">Non lo so</option><option>Mattina</option><option>Pomeriggio</option><option>Sera</option></select></div><div class="azioni"><button class="btn">Aggiungi</button>${CHIUDI}</div></form>`);
  q('#f').onsubmit=ev=>{ev.preventDefault();const f=ev.target,nome=f.nome.value.trim();if(!nome){f.nome.value='';f.nome.reportValidity();return}const p={id:id(),nome,email:f.email.value,come:'Email'};S.persone.push(p);S.richieste.unshift({id:id(),p:p.id,fonte:'A mano',quando:f.quando.value,arrivo:iso(new Date()),stato:'nuova'});filtro='da';chiudi();mostra();avvisa('Richiesta aggiunta.')}}
};
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-fai],[data-vai]');if(!b)return;if(b.dataset.vai){sezione=b.dataset.vai;mostra(true)}else{const chiave=b.dataset.fai,i=b.dataset.id;FAI[chiave](i);if(!finestra.open&&!b.isConnected)(q(`[data-fai="${chiave}"][data-id="${CSS.escape(i??'')}"]`,vista)||vista).focus()}});
document.addEventListener('input',ev=>{if(ev.target.id==='cerca'){cerca=ev.target.value;q('#lista').innerHTML=listaPazienti()}});
mostra();
