(function likes(root){
 const validId=s=>/^[A-Za-z0-9_-]{11}$/.test(s||'');
 function count(s){
  const t=String(s??'').normalize('NFKC').trim().toLowerCase();
  let m=t.match(/^(?:like this video along with\s+)?([\d.,\s]+)\s*(k|m|b|mil|millón|millones)?\s*(?:likes?|me gusta|other people|personas más|personas)?$/);
  if(!m){m=t.match(/^(?:me gusta|like)\s*[:·]?\s*([\d.,\s]+)\s*(k|m|b|mil|millón|millones)?$/);}
  if(!m)return null;const raw=m[1].trim().replace(/\s/g,'');let n;if(m[2])n=Number(raw.replace(',','.'))*({k:1000,m:1e6,b:1e9,mil:1000,'millón':1e6,millones:1e6}[m[2]]);else{if(!/^\d+$|^\d{1,3}(?:[.,]\d{3})+$/.test(raw))return null;n=Number(raw.replace(/[.,]/g,''));}return Number.isFinite(n)&&n>=0?{likes:Math.round(n),likesApprox:!!m[2]}:null;
 }
 function jsonAt(html,name){const re=new RegExp('(?:\\bvar\\s+)?'+name+'\\s*=\\s*');const m=re.exec(html);if(!m)return null;let i=m.index+m[0].length;if(html[i]!=='{')return null;const start=i;let depth=0,str=false,escape=false;for(;i<html.length;i++){const c=html[i];if(str){if(escape)escape=false;else if(c==='\\')escape=true;else if(c==='"')str=false;}else if(c==='"')str=true;else if(c==='{')depth++;else if(c==='}'&&--depth===0){try{return JSON.parse(html.slice(start,i+1));}catch{return null;}}}return null;}
 function textValues(o){const out=[];let seen=0;function visit(v,k){if(++seen>2000||v==null)return;if(typeof v==='string'){if(['title','label','accessibilityText','accessibilityLabel','simpleText','content','text'].includes(k))out.push(v);return;}if(typeof v==='object')for(const [key,x] of Object.entries(v))if(!/command|endpoint|icon|logging|dislike/i.test(key))visit(x,key);}visit(o,'');return out;}
 function parse(html,id){if(!validId(id))return null;const player=jsonAt(html,'ytInitialPlayerResponse');if(player?.videoDetails?.videoId!==id)return null;const data=jsonAt(html,'ytInitialData');if(!data)return null;let found=null,seen=0;
  function scan(o){if(!o||typeof o!=='object'||++seen>80000||found&&!found.likesApprox)return;for(const [k,v] of Object.entries(o)){if(k==='likeButtonViewModel'||k==='likeButton'||k==='toggleButtonRenderer'&&v?.defaultIcon?.iconType==='LIKE'){for(const s of textValues(v)){const n=count(s);if(n&&(!found||found.likesApprox&&!n.likesApprox))found=n;}}else if(!/dislike|secondaryResults|comments|engagementPanels|recommend/i.test(k))scan(v);}}
  const primary=data?.contents?.twoColumnWatchNextResults?.results?.results?.contents; if(primary)scan(primary);
  return found;
 }
 function details(html,id){if(!validId(id))return null;const p=jsonAt(html,'ytInitialPlayerResponse');if(p?.videoDetails?.videoId!==id)return null;const micro=p.microformat?.playerMicroformatRenderer||{},out={};const raw=micro.publishDate||micro.uploadDate;if(typeof raw==='string'&&/^\d{4}-\d{2}-\d{2}(?:T|$)/.test(raw)){const iso=raw.slice(0,10),time=Date.parse(iso+'T00:00:00Z');if(Number.isFinite(time)&&new Date(time).toISOString().slice(0,10)===iso){out.date={time,approx:false,source:micro.publishDate?'published':'uploaded'};out.dateText=iso;}}const v=p.videoDetails.viewCount;if(typeof v==='string'&&/^\d+$/.test(v)&&Number.isSafeInteger(Number(v))){out.views=Number(v);out.viewsText='';}const sec=p.videoDetails.lengthSeconds;if(typeof sec==='string'&&/^\d+$/.test(sec)&&Number.isSafeInteger(Number(sec))&&Number(sec)>0)out.seconds=Number(sec);const l=parse(html,id);if(l)Object.assign(out,l);return Object.keys(out).length?out:null;}
 const api={validId,count,jsonAt,parse,details};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.VHL=api;
})(globalThis);
