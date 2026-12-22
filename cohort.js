// Fixed synthetic assignments. Each account appears once. Events use hours after signup.
// A7 = first simultaneous presence of bank and receipt before hour 168.
function summarize(rows){
 const seen=new Set(),out={};
 for(const {id,group,age,events} of rows){
  if(!id||seen.has(id)||!['A','B'].includes(group)||!Number.isFinite(age)||age<0)throw Error('assignment');
  seen.add(id);
  const x=out[group]??={n7:0,activated:0,n30:0,paid:0};
  let bank=false,receipt=false,a=false,p=false;
  for(const [h,type] of [...events].sort((a,b)=>a[0]-b[0])){
   if(!Number.isFinite(h)||h<0||h>age)throw Error('time');
   if(type==='paid'&&h<720)p=true;
   if(h>=168)continue;
   if(type==='bank_linked')bank=true;
   if(type==='bank_disconnected')bank=false;
   if(type==='receipt_uploaded')receipt=true;
   if(type==='receipt_deleted')receipt=false;
   if(bank&&receipt)a=true;
  }
  if(age>=168){x.n7++;x.activated+=Number(a)}
  if(age>=720){x.n30++;x.paid+=Number(p)}
 }
 return out;
}
module.exports=summarize;
if(require.main===module)console.log(summarize(require('./sample.json')));
