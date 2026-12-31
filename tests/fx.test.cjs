const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const env={setTimeout,clearTimeout,AbortController};vm.runInNewContext(fs.readFileSync('extension/fx.js','utf8'),env);
const history=['巴西货币','139.6雷亚尔等于多少人民币','测试回复'];
const context={term:'雷亚尔',before:'优惠价139.60 '};
function check(q,amount,from='BRL',to='CNY'){
 const req={question:q,history,context};
 const fx=env.conversion(req);
 if(amount==null) assert.equal(fx,null,q);
 else assert.deepEqual({...fx},{from,to,amount},q);
}
for(const q of ['139.6雷亚尔等于多少人民币','139.6 雷亚尔折合人民币多少钱','R$139.60等于多少人民币','换成人民币呢','折合人民币多少','换算成人民币','139.60雷亚尔换算成人民币','139.6雷亚尔是多少人民币','139.60雷亚尔是多少人民币？'])check(q,139.6);
for(const q of ['雷亚尔的汇率','请问雷亚尔对人民币的实时汇率是多少？','今日汇率','巴西雷亚尔兑人民币汇率','雷亚尔兑人民币','BRL/CNY','1雷亚尔多少人民币','现在汇率是多少']) check(q,1);
for(const q of ['雷亚尔为什么贬值','按1.3计算139.6雷亚尔换人民币','按1.3折算','原文提到了汇率吗','139.60人民币','100元人民币','人民币汇率的历史','2022年雷亚尔汇率','汇率为什么波动','当时雷亚尔的汇率是多少','帮我算算原价打几折','这个国家在哪里？']) check(q,null);
check('那349呢',349);check('349雷亚尔呢',349);check('139.6人民币等于多少雷亚尔',139.6,'CNY','BRL');check('人民币对雷亚尔汇率',1,'CNY','BRL');check('100日元等于多少人民币',100,'JPY','CNY');
assert.equal(env.conversion({context,history:[]}),null);
console.log('conversion intent, ordinary question and historical/conditional exclusions passed');
let calls=[];const sig=new AbortController().signal;
let stale=false,missing=false;
env.fetch=async(url,opts)=>{
 calls.push(url); assert.equal(opts.credentials,'omit');assert(!opts.headers && !opts.body && !url.includes('139'));
 return {ok:true,json:async()=>url.includes('awesomeapi')?{BRLCNY:{code:'BRL',codein:'CNY',bid:'1.16525313',ask:'1.16533133',timestamp:(Date.now()-(stale?2*86400000:5000))/1000}}:{base:'BRL',quote:'CNY',rate:1.1746,date:missing?'2020-01-01':new Date().toISOString().slice(0,10)}};
};
(async()=>{
 const req={from:'BRL',to:'CNY',amount:139.6};
 const a=await env.exchangeAnswer(req,sig);assert(a.includes('162.67'));assert.equal(calls.length,1);
 stale=true;const b=await env.exchangeAnswer(req,sig);assert(b.includes('163.97')&&b.includes('非实时'));
 missing=true;await assert.rejects(env.exchangeAnswer(req,sig),/暂时查不到/);
 console.log('normal quote, stale fallback, privacy and no fake data PASS');
})();
