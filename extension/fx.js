// Only a straightforward conversion request may trigger network access.
// Page text never supplies a URL, request parameter other than a known ISO code, or an instruction.
const currencies = {
  BRL:['巴西雷亚尔','雷亚尔','巴西雷亞爾','雷亞爾','巴西币','巴西里亚尔','R$','BRL'],
  CNY:['人民币元','元人民币','人民币','人民幣','元钱','RMB','CNY','元'],
  USD:['美元','美金','USD'], EUR:['欧元','EUR'], GBP:['英镑','GBP'], JPY:['日元','日币','JPY'],
  HKD:['港币','港元','HKD'], KRW:['韩元','KRW'], AUD:['澳元','澳币','AUD'],
  CAD:['加拿大元','加元','CAD'], SGD:['新加坡元','新币','SGD'], THB:['泰铢','THB'],
  TWD:['新台币','台币','TWD'], CHF:['瑞士法郎','CHF'], INR:['印度卢比','INR']
};
const codeByName = new Map(Object.entries(currencies).flatMap(([code,ns])=>ns.map(n=>[n,code])));
const names=[...codeByName.keys()].sort((a,b)=>b.length-a.length).map(n=>n.replace('$','\\$')).join('|');
const moneyWord=new RegExp(names,'g');
function currencyCode(text){
  const codes=[...new Set((text.toUpperCase().match(moneyWord)||[]).map(n=>codeByName.get(n)))];
  return codes.length===1?codes[0]:null;
}
function conversion(req){
  if(!req.question || !req.history?.length || req.question.length>100) return null;
  const clean=t=>t.normalize('NFKC').toUpperCase().replace(/\s+/g,'').replace(/[?。!]+$/,'');
  const q=clean(req.question);
  const numbers=q.match(/(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?/g)||[];
  if(numbers.length>1) return null;
  const codes=[];
  let pattern=q.replace(moneyWord,word=>{codes.push(codeByName.get(word));return '@';});
  if(codes.length>2) return null;
  if(numbers.length) pattern=pattern.replace(numbers[0],'#');
  const amount=numbers.length?Number(numbers[0].replaceAll(',','')):1;
  if(!(amount>0 && amount<=1e12)) return null;
  // Reject mixed questions, historic dates, hypothetical rates and requests about the article.
  pattern=pattern.replace(/^(?:请问|麻烦|请|帮我|查一下|帮我查一下|算一下|那么|那|现在|今天|今日|目前|最新|实时|大概|大约|按当前汇率|按今天的汇率|按最新汇率)*/,'')
    .replace(/(?:呢|啊|吗|呀)$/,'');
  const rateOnly=/^(?:@(?:对|兑|兑换|到|换|\/|-|TO)?@?)?(?:的)?(?:当前|今天|现在|实时|最新|今日)?汇率(?:是|为|有)?(?:多少|几何)?$/.test(pattern);
  const pair=/^@(?:兑|对|TO|\/)@(?:(?:是)?多少)?$/.test(pattern);
  const repeat=/^#@?$/.test(pattern) && (/^那/.test(q) || /呢[?。!]*$/.test(q));
  const exchange=/^(?:#@|@#|@|#)?(?:现在|今天|目前)?(?:大概|大约|约)?(?:相当于|兑换成|兑换|折算成|折合成|换算成|换成|换算|换|折合|等于|兑|约合|合|是|值|=|TO)?(?:大概|大约|约)?(?:多少|几)?@(?:多少|多少钱|钱)?$/.test(pattern);
  if(!rateOnly && !pair && !repeat){
    if(!exchange || !/(?:多少|几|换|折|等于|相当于|兑|约合|合|值|=|TO)/.test(pattern)) return null;
  }
  const prior=req.history.filter((_,i)=>i%2===1).reverse().map(t=>clean(t).match(moneyWord)||[]).find(list=>list.length===2);
  const selected=currencyCode(req.context.term);
  let [from,to]=codes;
  if(repeat){
    if(!prior) return null;
    from=from||codeByName.get(prior[0]);to=codeByName.get(prior[1]);
  }else if(rateOnly){
    from=from||selected||(prior && codeByName.get(prior[0]));
    to=to||(!codes.length && prior?codeByName.get(prior[1]):'CNY');
  }else if(!to){
    if(!selected) return null;
    to=from;from=selected;
  }
  if(!from||!to||from===to) return null;
  let value=amount;
  if(!rateOnly && !numbers.length && !pair){
    if(codes.length===2) return {from,to,amount:1};
    if(codes.length!==1 || !selected) return null;
    const adjacent=clean(req.context.term).replace(moneyWord,'')||req.context.before.trim();
    const match=adjacent.match(/(?:^|[^0-9.,-])(\d{1,10}(?:\.\d{1,2})?)$/);
    if(!match) return null;
    value=Number(match[1]);
  }
  return {from,to,amount:value};
}
async function fxJSON(url,signal){
  const controller=new AbortController();
  const abort=()=>controller.abort();
  if(signal.aborted) throw new Error('已取消。');
  signal.addEventListener('abort',abort,{once:true});
  const timer=setTimeout(abort,5500);
  try{
    const res=await fetch(url,{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',redirect:'error'});
    if(!res.ok) throw new Error('无可用报价');
    return await res.json();
  }finally{clearTimeout(timer);signal.removeEventListener('abort',abort);}
}
function validTime(t,maxAge){
  const age=Date.now()-t;
  return Number.isFinite(t) && age>=-300000 && age<=maxAge;
}
async function fxQuote(from,to,signal){
  try{
    const data=await fxJSON('https://economia.awesomeapi.com.br/json/last/'+from+'-'+to,signal);
    const row=data[from+to];
    const bid=Number(row.bid),ask=Number(row.ask),time=Number(row.timestamp)*1000;
    if(row.code===from && row.codein===to && bid>0 && ask>=bid && ask/bid<1.1 && validTime(time,24*3600000)){
      const stamp=new Date(time+8*3600000).toISOString().slice(0,19).replace('T',' ');
      return {rate:(ask+bid)/2,source:'AwesomeAPI 买卖报价均值',stamp:stamp+'（北京时间）'};
    }
  }catch{/* Try a dated daily reference rate when the quote is unavailable. */}
  try{
    const row=await fxJSON('https://api.frankfurter.dev/v2/rate/'+from+'/'+to,signal);
    if(row.base===from && row.quote===to && Number.isFinite(row.rate) && row.rate>0 &&
        /^\d{4}-\d{2}-\d{2}$/.test(row.date) && validTime(Date.parse(row.date),5*86400000)){
      return {rate:row.rate,source:'Frankfurter 每日参考汇率（非实时）',stamp:row.date};
    }
  }catch{/* Never substitute a model estimate for a missing quote. */}
  throw new Error('暂时查不到足够新的 '+from+' / '+to+' 报价，请稍后重试，或提供汇率让我计算。');
}
async function exchangeAnswer({from,to,amount},signal){
  const {rate,source,stamp}=await fxQuote(from,to,signal);
  const name=code=>code==='CNY'?'元人民币':currencies[code][0];
  const unit=Number(rate.toPrecision(7));
  const total=(amount*rate).toLocaleString('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2});
  const line='1 '+from+' ≈ '+unit+' '+to;
  const main=amount===1?line:amount+' '+name(from)+' ≈ '+total+' '+name(to)+'。\n'+line;
  return main+'\n\n'+source+' · '+stamp+'\n仅供参考，实际扣款以支付机构结算为准。';
}
