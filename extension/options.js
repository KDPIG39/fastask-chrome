const $=id=>document.getElementById(id);
const service=$('provider'),model=$('model'),key=$('key'),form=$('config');
let lib,editing=null,busy=false;
const names={'deepseek-flash':'DeepSeek Flash','qwen-plus':'Qwen Plus'};
function notice(msg,bad=false){$('status').classList.toggle('bad',bad);$('status').textContent=msg;}
function list(){
  $('list').replaceChildren();
  for(const p of lib.profiles){
    const b=document.createElement('button');
    b.type='button';b.dataset.id=p.id;b.className='profile';
    b.setAttribute('aria-pressed',String(editing===p.id));
    const title=document.createElement('strong'),note=document.createElement('small');
    title.textContent=names[p.model]||p.model;
    note.textContent=[providers[p.provider].name,lib.active===p.id?'默认':'',!usable(p)?'需填写密钥':''].filter(Boolean).join(' · ');
    b.append(title,note);b.onclick=()=>{if(!busy) select(p.id);};$('list').append(b);
  }
  $('empty').hidden=!!lib.profiles.length;
}
function configure(p){
  const local=service.value==='local',api=providers[service.value];
  $('endpoint').textContent=api.url;
  $('cloud').hidden=local;key.required=!local;
  $('web').value=p?.webMode||'auto';$('fx').checked=p?.fxEnabled??!local;
  model.value=p?.model||api.model;key.value=p?.key||'';$('persist').checked=!!p?.persist;
  $('tip').textContent=local?'请填入已安装的模型名称。本机模型不搜索网页，汇率查询可单独开启。':'切换模型后，下一次追问会将原文和近期对话发送给所选服务。请勿提交敏感内容。';
  notice(p&&!usable(p)?'此模型的会话密钥已失效，重新填写并保存后即可在浮窗中选择。':'',true);
}
function select(id){
  const p=lib.profiles.find(v=>v.id===id);
  editing=p?.id||null;
  service.disabled=!!p;
  service.value=p?.provider||(['deepseek','qwen','local'].find(v=>!lib.profiles.some(t=>t.provider===v))||'deepseek');
  $('formTitle').textContent=p?'编辑模型':'添加模型';
  $('clear').hidden=!p;
  $('default').checked=!lib.active||lib.active===editing;
  $('default').disabled=$('default').checked;
  list();configure(p);
}
async function refresh(id){
  lib=await readLibrary();select(id===undefined?lib.active:id);
}
service.onchange=()=>configure(null);
form.oninput=()=>notice('');
$('add').onclick=()=>{if(!busy){select(null);service.focus();}};
function lock(value){
  busy=value;form.querySelector('fieldset').disabled=value;$('add').disabled=value;
  $('list').querySelectorAll('button').forEach(b=>b.disabled=value);
}
async function save(test){
  if(busy||!form.reportValidity())return;
  const local=service.value==='local';
  if(!model.value.trim()||(!local&&!key.value.trim()))return notice('请填写完整的模型信息。',true);
  if(!/^[a-zA-Z0-9._:/@+-]+$/.test(model.value.trim())||/^sk-/i.test(model.value.trim()))return notice('请检查模型名称，密钥仅填写在 API Key 栏。',true);
  const entry={id:editing,provider:service.value,model:model.value.trim(),persist:!local&&$('persist').checked,
    key:local?'':key.value.trim(),webMode:local?'off':$('web').value,fxEnabled:$('fx').checked};
  const makeDefault=$('default').checked;
  lock(true);
  try{
    const id=await saveProfile(entry,makeDefault);
    await refresh(id);lock(true);
    if(!test)return notice('已保存。回到网页，点击浮窗顶部的模型名称即可切换。');
    notice('已保存，正在连接模型…');
    await new Promise(resolve=>{
      const port=chrome.runtime.connect({name:'fastask'});
      port.onMessage.addListener(res=>{
        if(res.error||res.done){
          notice(res.error||'连接成功，可以回到文章划词查询了。',!!res.error);
          port.disconnect();resolve();
        }
      });
      port.onDisconnect.addListener(()=>{void chrome.runtime.lastError;notice('测试中断，请重新测试。',true);resolve();});
      port.postMessage({type:'test',modelId:id,identity:publicModel(entry).identity});
    });
  }catch(e){notice(e.message||'保存失败，请刷新后重试。',true);}
  finally{lock(false);}
}
form.onsubmit=e=>{e.preventDefault();save(false);};
$('test').onclick=()=>save(true);
$('clear').onclick=async()=>{
  const p=lib.profiles.find(v=>v.id===editing);
  if(!p||busy||!confirm('移除 '+p.model+' 的配置和密钥？其他模型会保留。'))return;
  lock(true);
  try{await removeProfile(p.id);await refresh();notice('已移除该模型。');}
  catch{notice('移除失败，请刷新后重试。',true);}
  finally{lock(false);}
};
refresh().catch(()=>notice('读取配置失败，请刷新重试。',true));
