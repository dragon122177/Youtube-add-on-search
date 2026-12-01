const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),S=require('../state'),F=require('../filters'),C=require('../chronology'),A=require('../archive');
async function exercise(code,S,F,C,A,assert){
 const store={},tabs=new Map(),listeners={},updates=[];let serialId=0,uuid=0;
 const event=k=>({addListener:fn=>{listeners[k]=fn;}});
 const storage={get:async keys=>{const o={};for(const k of Array.isArray(keys)?keys:[keys])if(k in store)o[k]=JSON.parse(JSON.stringify(store[k]));return o;},set:async o=>{for(const [k,v] of Object.entries(o))store[k]=JSON.parse(JSON.stringify(v));},remove:async keys=>{for(const k of Array.isArray(keys)?keys:[keys])delete store[k];}};
 const browser={storage:{session:storage,local:storage},runtime:{getURL:p=>'moz-extension://test/'+p,onMessage:event('message')},tabs:{create:async props=>{const t={id:++serialId,...props};tabs.set(t.id,t);return t;},get:async id=>{if(!tabs.has(id))throw Error('missing tab');return {...tabs.get(id)};},update:async(id,p)=>{if(!tabs.has(id))throw Error('missing tab');Object.assign(tabs.get(id),p);updates.push([id,p]);return tabs.get(id);},remove:async id=>{tabs.delete(id);listeners.removed(id);},onRemoved:event('removed'),onUpdated:event('updated')}};
 const VH={build:f=>({url:'https://www.youtube.com/results?search_query='+f.query,range:{from:'',to:''}}),sameSearch:(a,b)=>a===b},VHL={validId:id=>/^[a-z]{11}$/.test(id)},VHI={get:async()=>'en'},crypto={randomUUID:()=> 'run-'+(++uuid)};
 new Function('browser','VH','VHF','VHC','VHS','VHL','VHI','VHA','crypto','AbortController',code)(browser,VH,F,C,S,VHL,VHI,A,crypto,class{constructor(){this.signal={aborted:false}}abort(){this.signal.aborted=true}});
 const send=(m,s)=>listeners.message(m,s),popup={url:'moz-extension://test/popup/index.html'},dash={url:'moz-extension://test/results/index.html?run=run-1',tab:{id:1}};
 assert.equal(await send({type:'vh-open',form:{query:'q'}},popup),true);
 const source={tab:{id:2},url:'https://www.youtube.com/results?search_query=q'},a={id:'abcdefghijk',title:'A',url:'https://www.youtube.com/watch?v=abcdefghijk'},b={id:'bcdefghijkl',title:'B',url:'https://www.youtube.com/watch?v=bcdefghijkl'};
 const msg=rows=>({type:'vh-rows',url:source.url,rows});
 assert.deepEqual(await Promise.all([send(msg([a]),source),send(msg([b]),source)]),[true,true]);
 assert.deepEqual(store['rows:run-1:2'].map(r=>r.id),[a.id,b.id]);
 assert.equal(await send(msg([b]),source),true);assert.equal(store['rows:run-1:2'].length,2);
 const saved=await send({type:'vh-save-archive',run:'run-1'},dash);assert.equal(saved.count,2);const index=await send({type:'vh-archives'},popup);assert.equal(index.length,1);assert.equal(index[0].count,2);assert.equal(await send({type:'vh-save-archive',run:'run-1'},{...dash,tab:{id:99}}),false);
 tabs.get(2).url='https://www.youtube.com/watch?v=abcdefghijk';
 assert.equal(await send({type:'vh-source',run:'run-1',id:2},dash),false);
 assert.equal(await send({type:'vh-close-sources',run:'run-1'},dash),true);assert.ok(tabs.has(2));
 await browser.tabs.remove(1);
 for(let n=0;n<20;n++)await Promise.resolve();
 assert.equal(await send(msg([a]),source),false);
 assert.ok(!('run:run-1' in store));assert.ok(!('rows:run-1:2' in store));
 assert.equal(await send({type:'vh-open-archive',id:index[0].id},popup),true);assert.equal(store['run:run-3'].archived,true);assert.equal(store['rows:run-3:-1'].length,2);assert.equal(tabs.size,2);await send({type:'vh-delete-archive',id:index[0].id},popup);assert.equal((await send({type:'vh-archives'},popup)).length,0);assert.equal(store['rows:run-3:-1'].length,2);
 const quickSender={url:source.url,tab:{id:2}};assert.equal(await send({type:'vh-quick',form:{query:'new',mode:'any'},inline:true},quickSender),true);assert.equal(store['search:5'].inline,true);assert.equal(store['run:run-4'].dashboard,4);assert.equal(updates[updates.length-1][0],5);assert.equal(updates[updates.length-1][1].active,true);const qs={url:'https://www.youtube.com/results?search_query=new',tab:{id:5}};assert.equal(await send({type:'vh-rows',url:qs.url,rows:[a]},qs),true);assert.equal((await send({type:'vh-inline-data'},qs)).rows.length,1);assert.equal(await send({type:'vh-inline-data'},{...qs,url:'https://www.youtube.com/watch?v=abcdefghijk'}),null);assert.deepEqual(await send({type:'vh-inline-block',channel:'@example'},qs),['@example']);assert.deepEqual(await send({type:'vh-inline-unblock',channel:'@Example'},qs),[]);assert.equal(await send({type:'vh-inline-save'},{...qs,url:'https://www.youtube.com/watch?v=abcdefghijk'}),false);const savedInline=await send({type:'vh-inline-save'},qs);assert.equal(savedInline.count,1);assert.equal(await send({type:'vh-inline-likes',ids:[]},qs),true);assert.equal(await send({type:'vh-inline-likes',ids:[]},{...qs,tab:{id:99}}),false);assert.equal(await send({type:'vh-inline-cancel'},qs),true);assert.equal(await send({type:'vh-inline-cancel'},{...qs,tab:{id:99}}),false);
 return true;
}
test('background preserves rows, validates sources and cleans ended sessions',()=>exercise(fs.readFileSync(path.join(__dirname,'../background.js'),'utf8'),S,F,C,A,assert));
