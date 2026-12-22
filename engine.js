/* Offline rule engine – synthetic data only. No sending or network uses. */
(function(root) {
  'use strict';
  const DAY=86400000;
  const NOW='2026-12-19T12:00:00Z';
  const fixed=(kind,subject,body,cta)=>({kind,subject,body,cta});
  const templates={
    bank: fixed('BANK_DRAFT','Verbinde dein Geschäftskonto','Welche Buchung möchtest du zuerst prüfen? Verbinde dein Geschäftskonto, damit du die Umsätze in boring.tax siehst. Halte für den nächsten Schritt einen passenden Beleg bereit.','Geschäftskonto verbinden'),
    receipt: fixed('RECEIPT_DRAFT','Hast du den Beleg zur ersten Buchung?','Deine Bank ist verbunden. Wähle einen Umsatz, für den du eine Rechnung hast. Lade sie hoch und prüfe, wie die KI die Buchung vorschlägt.','Ersten Beleg hochladen')
  };
  function decide(account,events,now=NOW){
    const t=Date.parse(now);
    const stop=(kind,reason)=>({kind,reason,subject:'',body:'',cta:''});
    if(!account || !account.id || !Array.isArray(events) || !Number.isFinite(t)) return stop('REVIEW','Ungültiger Eingang');
    if(account.eligible!==true || account.contactAllowed!==true || account.unsubscribed===true) return stop('SUPPRESS','Keine gültige Freigabe / nicht im Pilot');
    if(account.variant!=='treatment') return stop('HOLDOUT','Kontrollgruppe erhält nur bestehendes Onboarding');
    const seen=new Map();
    for(const ev of events.filter(e=>e.accountId===account.id)){
      const time=Date.parse(ev.at);
      if(!ev.id || !Number.isFinite(time) || time>t || !['signup','bank_linked','receipt_uploaded','draft_approved','bank_disconnected','receipt_deleted'].includes(ev.type)) return stop('REVIEW','Ungültiges oder künftiges Event');
      const sig=JSON.stringify([ev.type,ev.at,ev.step||'']);
      if(seen.has(ev.id) && seen.get(ev.id).sig!==sig) return stop('REVIEW','Widersprüchliche Event-ID');
      seen.set(ev.id,{...ev,time,sig});
    }
    const a=[...seen.values()].sort((x,y)=>x.time-y.time);
    const signup=a.find(e=>e.type==='signup');
    if(!signup || a.filter(e=>e.type==='signup').length!==1 || a.some(e=>e.time<signup.time)) return stop('REVIEW','Registrierung fehlt oder Event-Reihenfolge unplausibel');
    const age=t-signup.time;
    if(age>=7*DAY) return stop('EXPIRED','Aktivierungsfenster von 7 Tagen beendet');
    const bank=a.filter(e=>['bank_linked','bank_disconnected'].includes(e.type)).at(-1)?.type==='bank_linked';
    const receipt=a.filter(e=>['receipt_uploaded','receipt_deleted'].includes(e.type)).at(-1)?.type==='receipt_uploaded';
    if(bank && receipt) return stop('ACTIVATED','Bank verbunden und Beleg vorhanden');
    if(age<DAY) return stop('WAIT','Frühestens 24 Stunden nach Registrierung');
    const step=bank?'receipt':'bank';
    if(a.some(e=>e.type==='draft_approved' && e.step===step)) return stop('SUPPRESS','Für diesen Schritt bereits freigegeben');
    const prev=a.filter(e=>e.type==='draft_approved').at(-1);
    if(prev && t-prev.time<DAY) return stop('WAIT','Mindestens 24 Stunden Abstand');
    return {...templates[step],reason:bank?'Bank verbunden, Beleg fehlt':'Bankverbindung fehlt'};
  }
  const sample=(id,changes={},extra=[],age=2)=>{const a={id,eligible:true,contactAllowed:true,unsubscribed:false,variant:'treatment',...changes}; const iso=h=>new Date(Date.parse(NOW)-h*3600000).toISOString();const e=[{id:id+'-1',accountId:id,type:'signup',at:iso(age*24)},...extra.map(([type,h,step],i)=>({id:id+'-'+(i+2),accountId:id,type,at:iso(h),...(step?{step}:{})}))];return {account:a,events:e}};
  const cases=[
    {label:'K-101 · Bank fehlt',...sample('K-101')},
    {label:'K-102 · Beleg fehlt',...sample('K-102',{},[['bank_linked',28]])},
    {label:'K-103 · Aktiviert',...sample('K-103',{},[['bank_linked',28],['receipt_uploaded',4]])},
    {label:'K-104 · Abgemeldet',...sample('K-104',{unsubscribed:true})},
    {label:'K-105 · Kontrollgruppe',...sample('K-105',{variant:'control'})},
    {label:'K-106 · Entwurf bereits freigegeben',...sample('K-106',{},[['draft_approved',26,'bank']])},
    {label:'K-107 · Frische Registrierung',...sample('K-107',{},[],0.5)},
    {label:'K-108 · Fenster abgelaufen',...sample('K-108',{},[],8)}
  ];
  const api={decide,cases,sample,NOW};
  if(typeof module!=='undefined') module.exports=api; else root.Activation=api;
})(typeof globalThis!=='undefined'?globalThis:this);
