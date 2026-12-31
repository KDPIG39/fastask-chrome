const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
let registered,provider='qwen',requests=[],variant='normal',saved=true;
function event(){return {addListener(){}}}
const local={async setAccessLevel(){},get:async k=>Array.isArray(k)?{settings:{provider,model:'model',persist:false}}:{}};
const session={get:async()=>saved?{auth:{key:'fixture',provider}}:{}};
const chrome={storage:{local,session},runtime:{id:'mock',onConnect:{addListener:f=>registered=f},onInstalled:event(),onMessage:event()},action:{onClicked:event()}};
async function fetch(url,options){
 const body=JSON.parse(options.body);requests.push({url,headers:options.headers,body});
 if(variant==='401')return new Response('secret',{status:401});
 if(variant==='bad')return new Response('data: {xxx}\n\n');
 if(variant==='cut')return new Response('data: {"choices":[{"delta":{"content":"字"}}]}\n\n');
 if(variant==='json')return Response.json({choices:[{message:{content:'test'}}]});
 return new Response('data: {"choices":[{"delta":{"content":"解读"}}]}\n\ndata: [DONE]\n\n');
}
const code=['providers.js','fx.js','search.js','worker.js'].map(n=>fs.readFileSync('extension/'+n,'utf8')).join('\n');
vm.runInNewContext(code,{chrome,URL,importScripts(){},setTimeout,setInterval,clearTimeout,clearInterval,TextDecoderStream,AbortController,fetch});
const base={context:{term:'关键字',title:'文章',before:'前'.repeat(3500),after:'后'.repeat(5500),heading:'小标题'},history:[]};
async function ask(p=base){
 const out=[];let fn;registered({sender:{id:'mock'},name:'fastask',postMessage:data=>out.push(data),onDisconnect:event(),onMessage:{addListener:f=>fn=f}});
 await fn(p);return out;
}
(async()=>{
 saved=false;assert((await ask()).at(-1).setup);assert(!requests.length);saved=true;
 for(provider of ['qwen','deepseek','local']){
  const out=await ask();
  assert.equal(out.at(-1).done,true);
  const req=requests.at(-1),data=JSON.parse(req.body.messages[1].content);
  assert.equal(data.前文.length,1500);assert.equal(data.后文.length,1500);
  assert.equal(req.headers.Authorization,provider==='local'?undefined:'Bearer fixture');
  assert.equal(req.body.stream,true);
  console.log(req.url,'OK');
 }
 const change=await ask({...base,identity:'qwen / model'});assert(change.at(-1).error.includes('变更'));
 let history=Array.from({length:15},(_,i)=>''+i);
 await ask({...base,history,question:'想继续问'});
 const rows=requests.at(-1).body.messages;
 assert.deepEqual(rows.slice(2).map(x=>x.content),['0','7','8','9','10','11','12','13','14','想继续问']);
 for(variant of ['401','cut','bad','json']){
  const out=await ask();if(variant==='json') assert(out.at(-1).done);
  else {assert(out.at(-1).error);assert(!JSON.stringify(out).includes('secret'));}
 }
 console.log('config, bounds, model switch guard, history limit, error handling and JSON fallback PASS');
})();
