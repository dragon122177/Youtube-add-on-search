(function chronology(root){
 const norm=x=>String(x??'').normalize('NFKC').replace(/[\u200b\u200e\u200f\u2066-\u2069]/g,'').replace(/\s+/g,' ').trim().toLowerCase();
 const DAY=864e5;
 const months=['january|jan|enero|ene','february|feb|febrero','march|mar|marzo','april|apr|abril|abr','may|mayo','june|jun|junio','july|jul|julio','august|aug|agosto|ago','september|sep|sept|septiembre|setiembre|set','october|oct|octubre','november|nov|noviembre','december|dec|diciembre|dic'];
 function exact(y,m,d){const time=Date.UTC(y,m-1,d);const v=new Date(time);return y>=2005&&v.getUTCFullYear()===y&&v.getUTCMonth()===m-1&&v.getUTCDate()===d?{time,approx:false}:null;}
 function date(s,now=Date.now()){
  let t=norm(s).replace(/^(?:published(?: on)?|uploaded(?: on)?|premiered(?: on)?|streamed(?: live)?(?: on)?|publicado(?: el)?|subido(?: el)?|estrenado(?: el)?|emitido(?: en directo)?|transmitido(?: en vivo| en directo)?)(?:\s*:\s*|\s+)/u,'').trim();
  let m=t.match(/^(\d{4})-(\d{2})-(\d{2})$/);if(m)return exact(+m[1],+m[2],+m[3]);
  m=t.match(/^(\d{1,2}) (?:de )?([a-záéíóú.]+) (?:de )?(\d{4})$/u);if(m){const mon=months.findIndex(x=>x.split('|').includes(m[2].replace(/\.$/,'')));return mon<0?null:exact(+m[3],mon+1,+m[1]);}
  m=t.match(/^([a-záéíóú.]+) (\d{1,2}),? (\d{4})$/u);if(m){const mon=months.findIndex(x=>x.split('|').includes(m[1].replace(/\.$/,'')));return mon<0?null:exact(+m[3],mon+1,+m[2]);}
  if(/^(?:today|just now|ahora mismo|hoy|hace un momento)$/.test(t))return {time:now,approx:true};
  if(/^(?:yesterday|ayer)$/.test(t))return {time:now-DAY,approx:true};
  m=t.match(/^(?:hace )?([\d.,]+|a|an|one|un|una)\s+(seconds?|minutes?|hours?|days?|weeks?|months?|years?|segundos?|minutos?|horas?|d[ií]as?|semanas?|mes(?:es)?|a[nñ]os?)(?: ago)?$/u);
  if(!m||(!t.startsWith('hace ')&&!t.endsWith(' ago')))return null;
  const n=/^\d/.test(m[1])?Number(m[1].replace(/[.,](?=\d{3}(?:[.,]|$))/g,'').replace(',','.')):1;if(!Number.isFinite(n)||n<0)return null;
  const u=m[2],scale=/^(second|segundo)/.test(u)?1000:/^(minute|minuto)/.test(u)?60000:/^(hour|hora)/.test(u)?3600000:/^(day|d[ií]a)/.test(u)?DAY:/^(week|semana)/.test(u)?7*DAY:/^(month|mes)/.test(u)?30.4375*DAY:365.25*DAY;
  const time=now-n*scale;return Number.isFinite(time)&&Math.abs(time)<8.64e15?{time,approx:true,uncertainty:scale}:null;
 }
 function candidates(values){return [...new Set(values.flatMap(v=>String(v??'').split(/[•·‧●|\n]/u)).map(v=>v.trim()).filter(Boolean))];}
 function metadata(values,now=Date.now()){for(const s of candidates(values)){const d=date(s,now);if(d&&!d.approx)return {date:d,label:s};}for(const s of candidates(values)){const d=date(s,now);if(d)return {date:d,label:s};}return {date:null,label:''};}
 function compare(rows,order){const get=order==='oldest'||order==='newest'?r=>r.date?.time:order==='viewsLow'||order==='viewsHigh'?r=>r.views:order==='shortest'||order==='longest'?r=>r.seconds:order==='likesHigh'||order==='likesLow'?r=>r.likes:null;if(!get)return [...rows];const direction=['newest','viewsHigh','longest','likesHigh'].includes(order)?-1:1;return rows.map((r,i)=>({r,i,v:get(r)})).sort((a,b)=>{const x=Number.isFinite(a.v),y=Number.isFinite(b.v);return x&&y?direction*(a.v-b.v)||a.i-b.i:x?-1:y?1:a.i-b.i;}).map(x=>x.r);}
 function better(a,b){if(!a)return b;if(!b)return a;const score=r=>[r.date&&!r.date.approx?2:r.date?1:0,r.views!=null?1:0,r.seconds!=null?1:0,r.channelPath?1:0].reduce((x,y)=>x+y,0);const best=score(b)>score(a)?b:a,other=best===a?b:a;return {...best,date:a.date&&!a.date.approx?a.date:b.date&&!b.date.approx?b.date:best.date||other.date,dateText:a.date&&!a.date.approx?a.dateText:b.date&&!b.date.approx?b.dateText:best.date?best.dateText:other.dateText,views:best.views??other.views,viewsText:best.views!=null?best.viewsText:other.viewsText,seconds:best.seconds??other.seconds,channel:best.channel||other.channel,channelPath:best.channelPath||other.channelPath};}
 const api={date,candidates,metadata,compare,better};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.VHC=api;
})(globalThis);
