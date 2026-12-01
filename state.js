(function state(root){
 function queue(){const pending=new Map();return (key,fn)=>{const prior=pending.get(key)||Promise.resolve();const next=prior.catch(()=>{}).then(fn);pending.set(key,next);const clean=()=>{if(pending.get(key)===next)pending.delete(key);};next.then(clean,clean);return next;};}
 function merge(previous,incoming,better,valid,limit=500){const map=new Map();for(const r of [...(Array.isArray(previous)?previous:[]),...(Array.isArray(incoming)?incoming:[])]){if(!r||!valid(r)||(!map.has(r.id)&&map.size>=limit))continue;map.set(r.id,better(map.get(r.id),r));}return [...map.values()];}
 function sourceMatches(info,tab,source,same){return !!info&&!!tab&&!!source&&tab.id===source.id&&same(tab.url,source.url);}
 function detailCandidates(rows,cache,retry,limit=10){return [...new Set(rows.map(r=>r.id))].filter(id=>retry?Object.prototype.hasOwnProperty.call(cache,id)&&(cache[id]===null||cache[id].likes==null||!cache[id].date||cache[id].date.source==='uploaded'):!Object.prototype.hasOwnProperty.call(cache,id)).slice(0,limit);}
 const api={queue,merge,sourceMatches,detailCandidates};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.VHS=api;
})(globalThis);
