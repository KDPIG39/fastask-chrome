const providers = Object.freeze({
  qwen: {name:'通义千问 · 百炼（北京）', model:'qwen-plus', url:'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions'},
  deepseek: {name:'DeepSeek', model:'deepseek-flash', url:'https://api.deepseek.com/chat/completions'},
  local: {name:'本机 Ollama', model:'qwen3:8b', url:'http://127.0.0.1:11434/v1/chat/completions'}
});
const restrictStorage = chrome.storage.local.setAccessLevel({accessLevel:'TRUSTED_CONTEXTS'});
const usable=p=>!!p&&(p.provider==='local'||!!p.key);
function publicModel(p){
  return {id:p.id,provider:p.provider,model:p.model,identity:p.provider+' / '+p.model,
    webAvailable:p.provider!=='local',defaultMode:p.provider==='local'?'auto':(p.webMode||'auto')};
}
// Only the worker and extension settings page have access to this module.
// Prior releases kept the last service in settings and the key in auth.
async function readLibrary(){
  await restrictStorage;
  const {library,settings,auth}=await chrome.storage.local.get(['library','settings','auth']);
  const temp=await chrome.storage.session.get(['keys','auth']);
  if(!library){
    if(!settings||!Object.hasOwn(providers,settings.provider)) return {profiles:[],active:null};
    const old=settings.persist?auth:temp.auth;
    return {active:'legacy',profiles:[{...settings,id:'legacy',key:old?.provider===settings.provider?old.key:''}]};
  }
  const profiles=library.profiles.filter(p=>Object.hasOwn(providers,p.provider)).map(p=>({
    ...p,key:(p.persist?p.key:temp.keys?.[p.id])||''
  }));
  return {active:library.active,profiles};
}
async function readConfig(id){
  const lib=await readLibrary();
  return lib.profiles.find(p=>p.id===(id||lib.active))||null;
}
async function listPublicModels(){
  const lib=await readLibrary();
  return lib.profiles.filter(usable).map(publicModel);
}
async function updateLibrary(change){
  return navigator.locks.request('fastask-edit',async()=>{
    const lib=await readLibrary();
    const result=change(lib);
    const keys={};
    const profiles=lib.profiles.map(({key,...p})=>{
      if(key && !p.persist) keys[p.id]=key;
      return p.persist?{...p,key}:p;
    });
    // Stage session keys first so a change of storage lifetime cannot lose the old key.
    const current=await chrome.storage.session.get('keys');
    await chrome.storage.session.set({keys:{...current.keys,...keys}});
    await chrome.storage.local.set({library:{profiles,active:lib.active}});
    await chrome.storage.session.set({keys});
    await chrome.storage.local.remove(['settings','auth']);
    await chrome.storage.session.remove('auth');
    return result;
  });
}
function saveProfile(entry,makeDefault){
  return updateLibrary(lib=>{
    const previous=lib.profiles.find(p=>p.id===entry.id);
    if(entry.id && (!previous || previous.provider!==entry.provider)) throw new Error('此配置已变动，请刷新设置页。');
    if(lib.profiles.some(p=>p.id!==entry.id && p.provider===entry.provider && p.model===entry.model))
      throw new Error('该模型已在列表里，请选择它来更新配置。');
    entry.id=entry.id||crypto.randomUUID();
    if(previous) Object.assign(previous,entry);
    else lib.profiles.push(entry);
    if(makeDefault || !lib.active) lib.active=entry.id;
    return entry.id;
  });
}
function removeProfile(id){
  return updateLibrary(lib=>{
    lib.profiles=lib.profiles.filter(p=>p.id!==id);
    if(lib.active===id) lib.active=lib.profiles.find(usable)?.id||lib.profiles[0]?.id||null;
  });
}
