// Menu, indirizzo email a richiesta, schede scorrevoli e modulo. Senza JavaScript il sito resta leggibile e navigabile.
const q=s=>document.querySelector(s),menu=q('details.menu');
const chiudi=()=>menu.open=false;
menu.addEventListener('click',e=>e.target.closest('a')&&chiudi());
document.addEventListener('click',e=>menu.contains(e.target)||chiudi());
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){chiudi();menu.firstElementChild.focus()}});

document.querySelectorAll('.mostra').forEach(b=>b.addEventListener('click',()=>{
  const e=[...atob(b.dataset.m)].reverse().join(''),a=document.createElement('a');
  a.href='mailto:'+e;a.textContent=e;b.replaceWith(a);a.focus();
}));

const passi=q('#come ol');
if(passi){const t=()=>passi.scrollWidth>passi.clientWidth+1?passi.tabIndex=0:passi.removeAttribute('tabindex');t();addEventListener('resize',t)}

// Modulo di prova: nessun dato lascia la pagina. Per attivarlo vedi attivazione/2-invio-sicuro-e-controlli.md
const modulo=q('form');
if(modulo){
  modulo.querySelector('button').disabled=false;
  // il numero si vede solo con WhatsApp; senza JavaScript resta sempre visibile con la sua spiegazione
  const num=q('#numero'),tel=q('#tel'),mostra=()=>{const w=modulo.elements.come.value==='whatsapp';num.hidden=!w;tel.required=w;if(!w)tel.value=''};
  modulo.addEventListener('change',mostra);modulo.addEventListener('reset',()=>setTimeout(mostra));addEventListener('pageshow',mostra);mostra();
  modulo.addEventListener('submit',e=>{e.preventDefault();modulo.reset();modulo.querySelector('.ok').textContent='Versione di prova: non è stato inviato né salvato nulla.'});
}
