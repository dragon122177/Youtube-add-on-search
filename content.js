'use strict';
(() => {
  const VIDEO='ytd-video-renderer,ytd-grid-video-renderer,ytd-compact-video-renderer,ytd-rich-item-renderer';
  const SHORT='ytd-reel-shelf-renderer,ytd-reel-item-renderer,ytm-shorts-lockup-view-model,yt-shorts-lockup-view-model';
  const NOISE='ytd-shelf-renderer,ytd-horizontal-card-list-renderer,ytd-playlist-renderer,ytd-radio-renderer,ytd-channel-renderer,ytd-promoted-sparkles-web-renderer,ytd-search-pyv-renderer,ytd-ad-slot-renderer';
  let config=null,observer=null,timer=null,panel=null,enabled=true;
  const mark=(el,on)=>{if(on){if(!el.hasAttribute('data-vh-hidden'))el.setAttribute('data-vh-hidden','');}else el.removeAttribute('data-vh-hidden');};
  const clear=()=>{document.querySelectorAll('[data-vh-hidden]').forEach(e=>mark(e,false));};
  const active=()=>config&&VH.sameSearch(location.href,config.url);
  function buildPanel(){if(panel?.isConnected)return;panel=document.createElement('div');panel.id='vh-search-status';panel.setAttribute('role','region');panel.setAttribute('aria-label','VH Video Finder');const title=document.createElement('strong');title.textContent='VH Video Finder';const status=document.createElement('span');status.id='vh-search-count';const toggle=document.createElement('button');toggle.type='button';toggle.textContent='Pausar filtros';toggle.onclick=()=>{enabled=!enabled;toggle.textContent=enabled?'Pausar filtros':'Reactivar filtros';scan();};panel.append(title,status,toggle);document.body.append(panel);}
  function scan(){
    if(!active())return stop();buildPanel();
    if(!enabled){clear();panel.querySelector('#vh-search-count').textContent='Filtros locales pausados';return;}
    const f=config.filters;let count=0,hidden=0;
    for(const el of document.querySelectorAll(VIDEO)){
      const link=el.querySelector('a#video-title,a#video-title-link,a[href*="/watch?"],a[href*="/shorts/"]');
      if(!link){mark(el,false);continue;}
      const title=link.getAttribute('title')||link.textContent.trim()||link.getAttribute('aria-label')||'';
      const channel=el.querySelector('ytd-channel-name a,#channel-name a,#byline a,a.yt-simple-endpoint[href^="/@"]')?.textContent.trim()||'';
      const isShort=!!el.querySelector('a[href*="/shorts/"],ytd-thumbnail-overlay-time-status-renderer[overlay-style="SHORTS"]');
      const hide=(f.hideShorts&&isShort)||!VH.matchesTitle(title,channel,f);
      mark(el,hide);if(hide)hidden++;else count++;
    }
    document.querySelectorAll(SHORT).forEach(el=>mark(el,f.hideShorts));
    document.querySelectorAll(NOISE).forEach(el=>mark(el,f.hideNoise));
    const status=panel.querySelector('#vh-search-count');const msg=`${count} videos detectados · ${hidden} filtrados`;
    if(status.textContent!==msg)status.textContent=msg;
  }
  function schedule(){if(!timer)timer=setTimeout(()=>{timer=null;scan();},180);}
  function stop(){if(timer){clearTimeout(timer);timer=null;}observer?.disconnect();observer=null;clear();panel?.remove();panel=null;}
  function route(){if(!active()){stop();return;}if(!observer){observer=new MutationObserver(records=>{if(records.some(r=>!panel?.contains(r.target)))schedule();});observer.observe(document.body,{childList:true,subtree:true,characterData:true});}schedule();}
  document.addEventListener('yt-navigate-finish',route);window.addEventListener('popstate',route);
  browser.runtime.sendMessage({type:'vh-config'}).then(data=>{config=data;if(config)route();}).catch(()=>{});
})();
