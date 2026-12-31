const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const env={URL,Response,TextDecoderStream,importScripts(){},chrome:{runtime:{onInstalled:{addListener(){}},onMessage:{addListener(){}},onConnect:{addListener(){}}},action:{onClicked:{addListener(){}}}}};
vm.runInNewContext(['search','worker'].map(n=>fs.readFileSync('extension/'+n+'.js','utf8')).join('\n'),env);
(async()=>{
const ok={enabled:true,mode:'prefer'};
const a={type:'url_citation',url_citation:{title:'A',url:'https://example.org/a'}};
const data={choices:[{message:{content:'已作答',annotations:[a,a],server_tool_calls:[{calls:[{type:'deepseek_web_search',status:'completed',sources:[{url:'https://example.org/b'},a.url_citation]}]}]}}]};
let chunks=[];
const result=await env.streamAnswer(Response.json(data),x=>chunks.push(x),ok);
assert.equal(result.sources.length,1);assert.equal(result.sources[0].url,'https://example.org/a');
assert.equal(result.cited,true);
const bad=new Response('data: {"output":{"choices":[{"message":{"content":"partial"},"finish_reason":"null"}]}}\n\n');
await assert.rejects(env.streamAnswer(bad,()=>{},ok),/连接中断/);
const notfound=await env.streamAnswer(Response.json({output:{search_info:{search_results:[]},choices:[{message:{content:'ok'}}]},usage:{plugins:{search:{count:1}}}}),()=>{},ok);
assert.equal(notfound.state,'empty');
console.log('non-streaming citations, dedup, truncated SSE, zero sources PASS');
})();
