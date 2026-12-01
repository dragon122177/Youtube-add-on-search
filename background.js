'use strict';
const key = id => 'search:'+id;
browser.runtime.onMessage.addListener((message,sender)=>{
  if(message?.type==='vh-open' && sender.url?.startsWith(browser.runtime.getURL('popup/'))){
    return (async()=>{
      const data=VH.build(message.form);
      const tab=await browser.tabs.create({url:'about:blank',active:true});
      try{await browser.storage.session.set({[key(tab.id)]:data});await browser.tabs.update(tab.id,{url:data.url});}
      catch(e){await browser.storage.session.remove(key(tab.id));await browser.tabs.remove(tab.id).catch(()=>{});throw e;}
      return true;
    })();
  }
  if(message?.type==='vh-config'&&Number.isInteger(sender.tab?.id)){
    return browser.storage.session.get(key(sender.tab.id)).then(x=>x[key(sender.tab.id)]||null);
  }
});
browser.tabs.onRemoved.addListener(id=>browser.storage.session.remove(key(id)).catch(()=>{}));
