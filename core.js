/* Pure search helpers. Shared by popup, background and content script. */
(function(root){
  'use strict';
  const clean = x => String(x ?? '').trim().replace(/\s+/g,' ');
  const norm = x => clean(x).normalize('NFKC').toLocaleLowerCase();
  const split = x => String(x ?? '').split(',').map(clean).filter(Boolean);
  const day = x => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(x)) throw Error('Fecha inválida.');
    const d = new Date(x+'T00:00:00Z');
    if (!Number.isFinite(+d) || d.toISOString().slice(0,10)!==x) throw Error('Fecha inválida.');
    return d;
  };
  const shift = (x,n) => {const d=day(x);d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);};
  function range(f,now=new Date()){
    const iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
    const today=iso(now),y=now.getFullYear();
    if(f.mode==='thisYear')return {from:y+'-01-01',to:today};
    if(f.mode==='lastYear')return {from:(y-1)+'-01-01',to:(y-1)+'-12-31'};
    if(['last2Years','last5Years','lastMonth','lastWeek'].includes(f.mode)){const d=new Date(now.getTime());if(f.mode==='lastWeek')d.setDate(d.getDate()-7);else {const n=f.mode==='last2Years'?24:f.mode==='last5Years'?60:1,day=d.getDate();d.setDate(1);d.setMonth(d.getMonth()-n);d.setDate(Math.min(day,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()));}return {from:iso(d),to:today};}
    let from=clean(f.from), to=clean(f.to);
    if(f.mode==='year'||f.mode==='month'){
      const y=String(f.year||''); if(!/^\d{4}$/.test(y)||+y<2005||+y>9998)throw Error('Escribe un año válido (desde 2005).');
      if(f.mode==='year'){from=y+'-01-01';to=y+'-12-31';}
      else{const m=Number(f.month);if(!Number.isInteger(m)||m<1||m>12)throw Error('Elige un mes.');const mm=String(m).padStart(2,'0');from=y+'-'+mm+'-01';const next=m===12?(+y+1)+'-01-01':y+'-'+String(m+1).padStart(2,'0')+'-01';to=shift(next,-1);}
    } else if(f.mode!=='range'){from='';to='';}
    if(from)day(from);if(to)day(to);if(from&&to&&from>to)throw Error('La fecha inicial debe ser anterior o igual a la final.');
    return {from,to};
  }
  function channelPath(value){
    const s=clean(value);if(!s)return '';
    if(/^@[\p{L}\p{N}_.\-·]+$/u.test(s))return '/'+s;
    if(/^UC[A-Za-z0-9_-]{22}$/.test(s))return '/channel/'+s;
    if(!/^https?:\/\//i.test(s)&&! /^(?:www\.)?youtube\.com\//i.test(s))return '';
    let u;try{u=new URL(/^https?:\/\//i.test(s)?s:'https://'+s);}catch{throw Error('URL de canal inválida.');}
    if(!['www.youtube.com','youtube.com','m.youtube.com'].includes(u.hostname)||u.username||u.password)throw Error('Usa una URL de canal de YouTube.');
    const p=u.pathname.split('/').filter(Boolean);const first=decodeURIComponent(p[0]||'');
    if(/^@[\p{L}\p{N}_.\-·]+$/u.test(first))return '/'+encodeURIComponent(first).replace('%40','@');
    if(['channel','c','user'].includes(first)&&p[1]&&/^[\w.-]+$/.test(p[1]))return '/'+first+'/'+p[1];
    throw Error('Usa un enlace de canal, no de un video.');
  }
  function build(f){
    const r=range(f), channel=clean(f.channel), path=channelPath(channel), query=clean(f.query), exact=clean(f.exact), required=split(f.required), excluded=split(f.excluded);
    const parts=[query];if(exact)parts.push('"'+exact.replace(/"/g,'')+'"');
    for(const w of required)parts.push(w.includes(' ')?'"'+w.replace(/"/g,'')+'"':w);
    for(const w of excluded)parts.push('-'+(w.includes(' ')?'"'+w.replace(/"/g,'')+'"':w));
    if(channel&&!path)parts.push('"'+channel.replace(/"/g,'')+'"');
    // Use the following day for the upper boundary; YouTube controls actual interpretation.
    if(r.from)parts.push('after:'+r.from);
    if(r.to)parts.push('before:'+shift(r.to,1));
    const q=parts.filter(Boolean).join(' ');
    if(!q&&!path)throw Error('Escribe una búsqueda, un canal o una fecha.');
    const url=new URL('https://www.youtube.com'+(path?(q?path+'/search':path+'/videos'):'/results'));
    if(q)url.searchParams.set(path?'query':'search_query',q);
    return {url:url.href, filters:{exact,required,excluded,channelName:path?'':channel,hideShorts:!!f.hideShorts,hideNoise:!!f.hideNoise,strict:!!f.strict},range:r};
  }
  function matchesTitle(title,channel,f){
    if(f.channelName&&channel&&!norm(channel).includes(norm(f.channelName)))return false;
    if(f.channelName&&!channel)return false;
    if(!f.strict)return true;
    const t=norm(title);if(f.exact&&!t.includes(norm(f.exact)))return false;
    if(f.required.some(w=>!t.includes(norm(w))))return false;
    if(f.excluded.some(w=>t.includes(norm(w))))return false;
    return true;
  }
  function sameSearch(a,b){try{const x=new URL(a),y=new URL(b);return x.origin===y.origin&&decodeURIComponent(x.pathname).replace(/\/$/,'')===decodeURIComponent(y.pathname).replace(/\/$/,'')&&x.searchParams.get('query')===y.searchParams.get('query')&&x.searchParams.get('search_query')===y.searchParams.get('search_query');}catch{return false;}}
  const api={clean,norm,range,shift,channelPath,build,matchesTitle,sameSearch};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.VH=api;
})(globalThis);
