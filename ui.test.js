const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');const vm=require('node:vm');const path=require('node:path');
test('UI-Skript: acht Auswahlfälle und Ausführen (DOM-Testdouble)',()=>{
 const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);const nodes=new Map();
 function element(){return {textContent:'',value:'0',hidden:false,children:[],listeners:{},append(...a){this.children.push(...a)},replaceChildren(...a){this.children=a},addEventListener(e,fn){this.listeners[e]=fn}}}
 ids.forEach(id=>nodes.set(id,element()));
 const context=vm.createContext({document:{getElementById:id=>nodes.get(id),createElement:()=>element()}});
 for(const script of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(script[1],context);
 assert.equal(nodes.get('scenario').children.length,8);
 const names=['Bank verbinden','Ersten Beleg hochladen','Aktiviert','Unterdrückt','Kontrollgruppe','Unterdrückt','Abwarten','Fenster beendet'];
 for(let i=0;i<8;i++){const sel=nodes.get('scenario');sel.value=''+i;sel.listeners.change();nodes.get('run').listeners.click();assert.equal(nodes.get('action').textContent,names[i]);assert.equal(nodes.get('mail').hidden,i>1);assert.equal(nodes.get('empty').hidden,i<=1);}
});
